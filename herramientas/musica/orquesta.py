"""Taller de música: convierte partituras escritas en texto en canciones listas para el juego.

Los instrumentos son grabaciones con licencia MIT (FluidR3 GM y MuseScore General).
Necesita: apt install fluidsynth fluid-soundfont-gm musescore-general-soundfont ffmpeg
          pip install numpy scipy mido
"""
import os
import re
import subprocess
import tempfile
import zlib

import mido
import numpy as np
from scipy import ndimage, signal

SR = 48000
FUENTES = {'f': '/usr/share/sounds/sf2/FluidR3_GM.sf2', 'm': '/usr/share/sounds/sf3/MuseScore_General_Full.sf3'}
NOTAS = {'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7, 'a': 9, 'b': 11}


def midi(n):
    """'d5' -> 74, 'bb4' -> 70, 'c#6' -> 85."""
    m = re.fullmatch(r'([a-g])(#|b)?(\d)', n)
    return NOTAS[m[1]] + {'#': 1, 'b': -1, None: 0}[m[2]] + 12 * (int(m[3]) + 1)


class Cancion:
    """Partes con notas medidas en pulsos. `pulso` son microsegundos por negra."""

    def __init__(self, nombre, pulso, compas):
        self.nombre, self.pulso, self.compas = nombre, pulso, compas
        self.notas, self.cc, self.dobla = {}, {}, {}

    def azar(self, *clave):
        return np.random.default_rng(zlib.crc32(repr((self.nombre, *clave)).encode()))

    def pon(self, parte, t, d, n, v):
        self.notas.setdefault(parte, []).append([t, d, int(n), float(np.clip(v, 1, 127))])

    # ---------- maneras de tocar ----------
    def melodia(self, parte, t, texto, v=92, octava=0, unidad=1.0, ligado=0.97, suelto=7, desliza=False):
        """'d5:2 a5:1> | r:3': nota:duración. > acento, ' corta, ~ con apoyatura, ^ trino."""
        r = self.azar(parte, t, 'mel')
        for x in texto.replace('|', ' ').split():
            m = re.fullmatch(r"(r|[a-g][#b]?\d):([\d.]+)([>'~^]*)", x)
            d = float(m[2]) * unidad
            if m[1] != 'r':
                n, f = midi(m[1]) + 12 * octava, m[3]
                vel = v + (13 if '>' in f else 0) + r.normal(0, 4)
                ini = t + r.normal(0, suelto / 1000) * 1e6 / self.pulso
                largo = d * (0.45 if "'" in f else ligado)
                if '~' in f:
                    g = 0.055 * 1e6 / self.pulso
                    self.pon(parte, ini - g * 0.4, g, n + (2 if (n % 12) in (0, 2, 5, 7, 9) else 1), vel - 16)
                    ini, largo = ini + g * 0.6, largo - g * 0.6
                if '^' in f:
                    g = 0.075 * 1e6 / self.pulso
                    for k in range(int(largo / g)):
                        self.pon(parte, ini + k * g, g * 1.05, n + (0 if k % 2 == 0 else (2 if (n % 12) in (0, 2, 5, 7, 9) else 1)), vel - (0 if k == 0 else 12))
                else:
                    self.pon(parte, ini, largo, n, vel)
                if desliza and (d >= 1 or '>' in f):
                    self.dobla.setdefault(parte, []).append((ini, 0.07 * 1e6 / self.pulso))
            t += d
        return t

    def rasgueo(self, parte, t, acordes, patron, postura, v=70, paso=0.5, largo=0.9, peine=0.013):
        """Un acorde por compás. El patrón usa B (abajo fuerte), b (abajo suave), a (arriba), x (apagado) y '.'."""
        r = self.azar(parte, t, 'ras')
        for ac in acordes:
            cuerdas = postura[ac]
            for i, c in enumerate(patron):
                if c == '.':
                    continue
                sig = next((k for k in range(i + 1, len(patron)) if patron[k] != '.'), len(patron))
                orden = cuerdas if c in 'Bbx' else list(reversed(cuerdas))[:3]
                fuerza = v + {'B': 12, 'b': 0, 'a': -10, 'x': -6}[c] + r.normal(0, 3)
                dura = 0.12 if c == 'x' else (sig - i) * paso * largo
                for k, n in enumerate(orden):
                    ini = t + i * paso + (k * peine * (0.8 + 0.4 * r.random()) + r.normal(0, 0.004)) * 1e6 / self.pulso
                    self.pon(parte, ini, max(0.08, dura - k * 0.01), n, fuerza - k * 1.5 + r.normal(0, 2))
            t += self.compas
        return t

    def patron(self, parte, t, n, pasos, paso=0.25, d=0.2, v=1.0, veces=1, suelto=4):
        """'9..5..7.': cada cifra es la fuerza del golpe."""
        r = self.azar(parte, t, n, pasos)
        pasos = pasos.replace(' ', '')
        for k in range(veces):
            for i, c in enumerate(pasos):
                if c != '.':
                    self.pon(parte, t + (k * len(pasos) + i) * paso + r.normal(0, suelto / 1000) * 1e6 / self.pulso, d, n, (18 + int(c) * 12) * v + r.normal(0, 3))
        return t + veces * len(pasos) * paso

    def redoble(self, parte, t, dur, n, v0, v1, cada=0.125, d=0.12):
        r = self.azar(parte, t, 'red')
        k = int(round(dur / cada))
        for i in range(k):
            self.pon(parte, t + i * cada, d, n, v0 + (v1 - v0) * i / max(1, k - 1) + r.normal(0, 3))

    def expresion(self, parte, *puntos):
        """Crece y baja: (pulso, valor de 0 a 127)."""
        self.cc.setdefault(parte, []).extend(puntos)

    # ---------- de la partitura al sonido ----------
    def graba(self, parte, ins, vueltas, largo_vuelta, intro, dur):
        """La vuelta se escribe una vez y se repite idéntica, para que el final empalme con el inicio."""
        ev = []
        eje = 480 / 1.0
        canal = 9 if ins['b'] == 128 else 0
        ajuste = desvios(ins, {n for _, _, n, _ in self.notas.get(parte, [])}) if ins.get('afina') else {}
        rueda = {n: int(-c / 200 * 8192) for n, c in ajuste.items()}
        inicios = sorted((t, n) for t, _, n, _ in self.notas.get(parte, []))

        def copias(t):
            return [t] if t < intro - 0.2 else [t + k * largo_vuelta for k in range(vueltas)]

        for t, d, n, v in self.notas.get(parte, []):
            for u in copias(t):
                a = max(0, u)
                if rueda:
                    ev.append((max(0, a - 0.004), 0.4, mido.Message('pitchwheel', channel=canal, pitch=rueda[n])))
                ev += [(a, 1, mido.Message('note_on', channel=canal, note=n, velocity=int(round(v)))), (a + max(0.02, d), 0, mido.Message('note_off', channel=canal, note=n))]
        for t, g in self.dobla.get(parte, []):
            base = rueda.get(min(inicios, key=lambda x: abs(x[0] - t))[1], 0)
            for u in copias(t):
                for k in range(6):
                    ev.append((max(0, u + g * k / 5 - 0.002), 0.5, mido.Message('pitchwheel', channel=canal, pitch=base + int(-1500 * (1 - k / 5)))))
        pts = sorted(self.cc.get(parte, []))
        for (t0, a), (t1, b) in zip(pts, pts[1:]):
            for u in copias(t0):
                pasos = max(1, int((t1 - t0) * 8))
                for k in range(pasos + 1):
                    ev.append((u + (t1 - t0) * k / pasos, 0.2, mido.Message('control_change', channel=canal, control=11, value=int(a + (b - a) * k / pasos))))
        if ins.get('vib'):
            ev.append((0, 0.1, mido.Message('control_change', channel=canal, control=1, value=ins['vib'])))
        m = mido.MidiFile(ticks_per_beat=480)
        tr = mido.MidiTrack()
        m.tracks.append(tr)
        tr.append(mido.MetaMessage('set_tempo', tempo=self.pulso))
        if canal != 9:
            tr.append(mido.Message('control_change', channel=canal, control=0, value=ins['b']))
        tr.append(mido.Message('program_change', channel=canal, program=ins['p']))
        ant = 0
        for t, _, x in sorted(ev, key=lambda e: (round(e[0] * eje), e[1])):
            k = int(round(t * eje))
            tr.append(x.copy(time=k - ant))
            ant = k
        with tempfile.TemporaryDirectory() as tmp:
            m.save(f'{tmp}/p.mid')
            subprocess.run(['fluidsynth', '-ni', '-q', '-g', '0.5', '-r', str(SR), '-R', '0', '-C', '0', '-o', 'synth.polyphony=512', '-T', 'raw', '-O', 'float', '-E', 'little', '-F', f'{tmp}/p.raw', FUENTES[ins['sf']], f'{tmp}/p.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            a = np.fromfile(f'{tmp}/p.raw', np.float32).reshape(-1, 2).astype(np.float64)
        n = int(dur * SR)
        return a[:n] if len(a) >= n else np.vstack([a, np.zeros((n - len(a), 2))])


_AFINADOS = {}


def desvios(ins, notas):
    """Afinador: toca cada nota sola y mide cuántas centésimas se aparta de la afinación exacta."""
    clave, res = (ins['sf'], ins['b'], ins['p']), {}
    faltan = sorted(n for n in notas if (clave, n) not in _AFINADOS)
    if faltan:
        c = Cancion('afinador', 500000, 4)
        for k, n in enumerate(faltan):
            c.pon('a', k * 3, 2.2, n, 92)
        a = c.graba('a', dict(sf=ins['sf'], b=ins['b'], p=ins['p']), 1, 0, 1e6, len(faltan) * 1.5 + 1).mean(1)
        for k, n in enumerate(faltan):
            x, f0 = a[int((k * 1.5 + 0.12) * SR):int((k * 1.5 + 0.8) * SR)], 440 * 2 ** ((n - 69) / 12)
            picos = []
            for h in (1, 2, 3):  # el promedio de la frecuencia al instante, para que el vibrato no engañe
                z = signal.hilbert(signal.sosfiltfilt(signal.butter(2, [f0 * h * 0.94, f0 * h * 1.06], 'band', fs=SR, output='sos'), x))[2400:-2400]
                fi, w = np.diff(np.unwrap(np.angle(z))) * SR / 2 / np.pi, np.abs(z[1:]) ** 2
                picos.append((w.mean(), 1200 * np.log2((fi * w).sum() / w.sum() / (f0 * h))))
            _AFINADOS[clave, n] = float(max(picos)[1])
    for n in notas:
        res[n] = _AFINADOS[clave, n]
    return res


# ---------- mesa de mezcla ----------
def filtro(a, tipo, f, g=0.0, q=0.707):
    w = 2 * np.pi * f / SR
    A, al, c = 10 ** (g / 40), np.sin(w) / (2 * q), np.cos(w)
    if tipo == 'alto':
        b, d = [(1 + c) / 2, -(1 + c), (1 + c) / 2], [1 + al, -2 * c, 1 - al]
    elif tipo == 'bajo':
        b, d = [(1 - c) / 2, 1 - c, (1 - c) / 2], [1 + al, -2 * c, 1 - al]
    elif tipo == 'pico':
        b, d = [1 + al * A, -2 * c, 1 - al * A], [1 + al / A, -2 * c, 1 - al / A]
    else:
        s = 2 * np.sqrt(A) * al
        k = 1 if tipo == 'repisa_baja' else -1
        b = [A * ((A + 1) - k * (A - 1) * c + s), 2 * k * A * ((A - 1) - k * (A + 1) * c), A * ((A + 1) - k * (A - 1) * c - s)]
        d = [(A + 1) + k * (A - 1) * c + s, -2 * k * ((A - 1) + k * (A + 1) * c), (A + 1) + k * (A - 1) * c - s]
    return signal.lfilter(np.array(b) / d[0], np.array(d) / d[0], a, axis=0)


def sonoridad(a):
    """LUFS integrado (BS.1770)."""
    k = filtro(filtro(a, 'repisa_alta', 1682, 4.0, 0.7072), 'alto', 38.1, 0, 0.5)
    n, h = int(0.4 * SR), int(0.1 * SR)
    e = np.cumsum(np.vstack([np.zeros(k.shape[1]), k ** 2]), axis=0)
    if len(e) <= n:
        return -70.0
    z = ((e[n::h] - e[:-n:h][:len(e[n::h])]) / n).sum(1)
    z = z[z > 10 ** ((-70 + 0.691) / 10)]
    if not len(z):
        return -70.0
    z = z[z > z.mean() * 0.1]
    return -0.691 + 10 * np.log10(z.mean())


def sala(seg, brillo, semilla, pre=0.016):
    """Respuesta de una sala: ecos tempranos y una cola que pierde brillo."""
    r, n = np.random.default_rng(semilla), int((seg * 1.25 + pre) * SR)
    t, ir = np.arange(n) / SR, np.zeros((n, 2))
    for lo, hi, k in ((120, 400, 0.95), (400, 1500, 1.0), (1500, 5000, 0.75), (5000, 14000, 0.45 * brillo)):
        b = signal.butter(2, [lo, hi], 'band', fs=SR, output='sos')
        ir += signal.sosfilt(b, r.normal(size=(n, 2)), axis=0) * np.exp(-6.9 * t / (seg * k))[:, None]
    ir *= np.clip(t / 0.012, 0, 1)[:, None]
    for k in range(9):
        i = int((0.006 + 0.008 * k + r.random() * 0.006) * SR)
        ir[i, k % 2] += ir.std() * 9 * 0.84 ** k
    ir = np.roll(ir, int(pre * SR), axis=0)
    ir[:int(pre * SR)] = 0
    return ir / np.sqrt((ir ** 2).sum() / 2)


def convoluciona(a, ir):
    return np.stack([signal.fftconvolve(a[:, c], ir[:, c])[:len(a)] for c in (0, 1)], 1)


def compresor(a, umbral, razon, ataque=0.012, suelta=0.14, clave=None):
    """Junta la mezcla: baja lo que se dispara. Trabaja por bloques de 32 muestras."""
    B, x = 32, np.abs(a if clave is None else clave).max(1)
    n = len(x) // B
    pico = x[:n * B].reshape(n, B).max(1)
    ca, cs = np.exp(-B / SR / ataque), np.exp(-B / SR / suelta)
    env, y = 0.0, np.empty(n)
    for i, p in enumerate(pico):
        env = p + (env - p) * (ca if p > env else cs)
        y[i] = env
    db = 20 * np.log10(y + 1e-9)
    g = np.where(db > umbral, (umbral - db) * (1 - 1 / razon), 0.0)
    return a * (10 ** (np.interp(np.arange(len(a)), np.arange(n) * B + B / 2, g) / 20))[:, None]


def tope(a, techo=-1.5, mira=0.004):
    """Limitador que se adelanta a los golpes para que nada reviente."""
    lim, n = 10 ** (techo / 20), int(mira * SR) | 1
    nec = np.minimum(1, lim / np.maximum(np.abs(signal.resample_poly(a, 2, 1, axis=0)).reshape(-1, 2, 2).max((1, 2))[:len(a)], 1e-9))
    g = ndimage.minimum_filter1d(nec, n * 2 + 1)
    g = ndimage.uniform_filter1d(g, n)
    suelta = ndimage.minimum_filter1d(g, int(0.03 * SR))
    g = np.minimum(g, ndimage.uniform_filter1d(suelta, int(0.03 * SR)))
    return a * g[:, None]


def lado(a, p):
    """Ubica el instrumento de izquierda (-1) a derecha (1) sin perder su ancho."""
    return a * np.array([np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4)]) * np.sqrt(2)


def mezcla(cancion, partes, intro, vuelta, vueltas, dur, objetivo=-15.0, vista=None):
    """Cada parte se lleva a su sonoridad (`nivel`, en LU bajo la mezcla) y después se juntan todas."""
    seg = cancion.pulso / 1e6
    seco, cuarto, salon = (np.zeros((int(dur * SR), 2)) for _ in range(3))
    bombo = None
    for nombre, ins in partes.items():
        if nombre not in cancion.notas:
            continue
        a = cancion.graba(nombre, ins, vueltas, vuelta, intro, dur)
        a = filtro(a, 'alto', ins.get('hp', 60))
        for e in ins.get('eq', []):
            a = filtro(a, *e)
        if ins.get('comp'):
            a = compresor(a, 20 * np.log10(np.abs(a).max() + 1e-9) - ins['comp'], 3.5, 0.008, 0.12)
        if ins.get('mono'):
            a = np.repeat(a.mean(1, keepdims=True), 2, 1)
        a = lado(a * 10 ** ((-20 + ins['nivel'] - sonoridad(a)) / 20), ins.get('pan', 0))
        if nombre == 'bombo':
            bombo = a
        elif ins.get('cede') and bombo is not None:
            a = compresor(a, 20 * np.log10(np.abs(bombo).max()) - 16, 2.2, 0.003, 0.09, clave=bombo)
        seco += a
        cuarto += a * ins.get('cuarto', 0.12)
        salon += a * ins.get('salon', 0.1)
        if vista is not None:
            vista[nombre] = a
    m = seco + filtro(convoluciona(filtro(cuarto, 'alto', 220), sala(0.55, 1.1, 3, 0.006)), 'alto', 180) + filtro(convoluciona(filtro(salon, 'alto', 260), sala(1.7, 0.8, 7, 0.022)), 'alto', 220)
    m = filtro(filtro(filtro(filtro(m, 'alto', 38), 'repisa_baja', 130, -1.5), 'pico', 2600, 1.6, 0.7), 'repisa_alta', 8500, 2.0)
    m *= 10 ** ((-18 - sonoridad(m)) / 20)
    m = compresor(m, -14, 2.0, 0.02, 0.16)
    for _ in range(4):
        x = tope(m)
        m *= 10 ** ((objetivo - sonoridad(x)) / 20)
    return tope(m)


def guarda(a, salida, kbps=128):
    with tempfile.TemporaryDirectory() as tmp:
        np.asarray(a, np.float32).tofile(f'{tmp}/a.raw')
        os.makedirs(os.path.dirname(salida), exist_ok=True)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', f'{tmp}/a.raw', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', '-map_metadata', '-1', '-id3v2_version', '0', salida], check=True)
