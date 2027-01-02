"""Las canciones de Academia Trazaluz. Todas comparten el mismo motivo marinero en re.

  python3 herramientas/musica/canciones.py            hace todas
  python3 herramientas/musica/canciones.py vela       hace solo una

Deja los .mp3 en public/musica y los puntos de repetición en src/sonido/canciones.js.
"""
import json
import os
import sys

import numpy as np

from orquesta import SR, Cancion, guarda, mezcla, midi, sonoridad

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(os.path.dirname(AQUI))
COLA = 2.5  # segundos tras la repetición en los que ya se apagaron los ecos de lo anterior

# ---------- posturas ----------
UKE = {'Dm': [69, 62, 65, 69], 'C': [67, 60, 64, 72], 'F': [69, 60, 65, 69], 'G': [67, 62, 67, 71], 'Am': [69, 60, 64, 69], 'A': [69, 61, 64, 69], 'A7': [67, 61, 64, 69], 'Bb': [70, 62, 65, 70], 'Gm': [67, 62, 67, 70], 'C/E': [67, 60, 64, 72], 'F/A': [69, 60, 65, 69], 'D': [69, 62, 66, 69]}
MANDO = {'Dm': [57, 62, 69, 77], 'C': [55, 64, 72, 76], 'F': [60, 65, 69, 77], 'G': [55, 62, 71, 79], 'Am': [57, 64, 72, 76], 'A': [57, 64, 73, 76], 'A7': [57, 64, 73, 79], 'Bb': [58, 65, 74, 77], 'Gm': [55, 62, 70, 79], 'D': [57, 62, 69, 78]}
GUIT = {'Dm': [57, 62, 65], 'C': [55, 60, 64], 'F': [57, 60, 65], 'G': [55, 59, 62], 'Am': [57, 60, 64], 'A': [57, 61, 64], 'A7': [55, 61, 64], 'Bb': [58, 62, 65], 'Gm': [55, 58, 62], 'C/E': [55, 60, 64], 'F/A': [57, 60, 65], 'D': [57, 62, 66]}
MANTO = {'Dm': [50, 57, 62, 65], 'C': [48, 55, 60, 64], 'F': [53, 57, 60, 65], 'G': [50, 55, 59, 67], 'Am': [52, 57, 60, 64], 'A': [52, 57, 61, 64], 'A7': [49, 55, 57, 64], 'Bb': [53, 58, 62, 65], 'Gm': [50, 55, 58, 62], 'C/E': [52, 55, 60, 67], 'F/A': [57, 60, 65, 69], 'D': [50, 57, 62, 66]}
RAICES = {'Dm': 38, 'C': 36, 'F': 41, 'G': 43, 'Am': 45, 'A': 45, 'A7': 45, 'Bb': 46, 'Gm': 43, 'C/E': 40, 'F/A': 45, 'D': 38}
QUINTA = {'Dm': 45, 'C': 43, 'F': 36, 'G': 38, 'Am': 40, 'A': 40, 'A7': 40, 'Bb': 41, 'Gm': 38, 'C/E': 43, 'F/A': 41, 'D': 45}


def manto(c, parte, t, acordes, v, dur=None, voces=MANTO, sube=0):
    for ac in acordes:
        for n in voces[ac]:
            c.pon(parte, t, (dur or c.compas) * 0.99, n + sube, v)
        t += c.compas


# ==================== Inicio: «Mañana en el faro», vals a 150 ====================
def faro():
    c, I = Cancion('faro', 400000, 3), 12
    A = 'Dm C Dm F G Dm C Dm'.split()
    B = 'F G Am F Dm G A Dm'.split()
    P = 'F C/E Dm Am Bb F/A Gm C F Bb Dm Bb Gm C A A7'.split()
    a1 = 'd5:2~ a5:1 | g5:2 e5:1 | f5:1 g5:1 a5:1 | c6:3 | b5:2~ g5:1 | a5:1 f5:1 e5:1 | d5:1 e5:1 c5:1 | d5:3'
    a2 = 'd5:1.5> e5:.5 a5:1 | g5:1 f5:.5 e5:.5 c5:1 | f5:1 g5:1 a5:.5 b5:.5 | c6:2> a5:1 | b5:1> a5:.5 g5:.5 b5:1 | a5:1 f5:1 e5:.5 d5:.5 | c5:1 e5:1 g5:.5 e5:.5 | d5:2 a4:1'
    b1 = 'f5:2~ c6:1 | b5:1 a5:1 g5:1 | a5:2~ e5:1 | f5:3 | d5:1 f5:1 a5:1 | c6:1> b5:1 g5:1 | e5:1 f5:1 c#5:1 | d5:3'
    b2 = 'f5:1> a5:1 c6:1 | d6:1> b5:.5 a5:.5 g5:1 | a5:1 c6:.5 a5:.5 e5:1 | f5:2 e5:.5 f5:.5 | d5:1> f5:1 a5:1 | c6:1> b5:.5 a5:.5 g5:1 | e5:1 f5:.5 e5:.5 c#5:1 | d5:3'
    contra = 'c4:3 | b3:3 | c4:3 | a3:2 c4:1 | f4:3 | g4:2 f4:1 | e4:3 | d4:3'
    alto = 'a5:1 d6:2 | c6:3 | d6:1 c6:1 a5:1 | a5:2 c6:1 | g5:1 b5:1 d6:1 | d6:2 a5:1 | g5:3 | a5:3'
    alto_b = 'a5:3 | g5:1 d6:2 | c6:2 b5:1 | c6:3 | a5:1 d6:2 | g5:1 d6:1 b5:1 | a5:2 g5:1 | f5:3'
    puente1 = 'a5:2 c6:1 | g5:3 | f5:2 a5:1 | e5:3 | d5:1 f5:1 bb5:1 | a5:2 f5:1 | g5:1 a5:1 bb5:1 | c6:3'
    puente2 = 'a4:2 c5:1 | d5:2 c5:1 | a4:1 f4:1 d4:1 | bb4:3 | d5:1 c5:1 bb4:1 | a4:1 g4:1 e4:1 | a4:2 g4:1 | e4:1 c#4:1 e4:1'

    def bajo(t, acordes, parte='contrabajo', v=88, camina=True):
        for i, ac in enumerate(acordes):
            r, sig = RAICES[ac], RAICES[acordes[(i + 1) % len(acordes)]]
            c.pon(parte, t, 1.7, r if i % 2 == 0 or not camina else (QUINTA[ac] if ac == acordes[i - 1] else r), v)
            if camina and sig != r and i % 2:
                c.pon(parte, t + 2, 0.85, sig + (-2 if sig - 2 != r else 2), v - 14)
            elif camina:
                c.pon(parte, t + 2, 0.7, QUINTA[ac], v - 20)
            t += 3

    def percusion(t, compases, fuerte=1.0, palmas=False, pandero=True):
        for k in range(compases):
            u = t + 3 * k
            c.patron('bombo', u, 36, '7.....' if k % 2 else '8....4', 0.5, 0.4, fuerte)
            c.patron('escobillas', u, 38, '..5.53' if k % 4 != 3 else '..5355', 0.5, 0.2, fuerte)
            c.patron('sonaja', u, 82, '625353', 0.5, 0.2, 0.9 * fuerte)
            if pandero:
                c.patron('pandero', u, 54, '..4.6.' if k % 2 else '....6.', 0.5, 0.2, fuerte)
            if palmas:
                c.patron('palmas', u, 39, '..7.7.', 0.5, 0.2)

    # Entrada: el faro se enciende
    for k, ac in enumerate('Dm C Bb A'.split()):
        ns = MANTO[ac] + [n + 12 for n in MANTO[ac]]
        for i, j in enumerate((0, 1, 2, 3, 5, 6)):
            c.pon('arpa', 3 * k + i * 0.5, 1.8, ns[j] + 12 * (k // 2 > 0 and i > 3), 62 + 6 * k + 2 * i)
    manto(c, 'cuerdas', 0, 'Dm C Bb A'.split(), 74)
    c.expresion('cuerdas', (0, 40), (11.5, 118), (12, 96), (203.9, 96))
    c.melodia('campanas', 0, 'd6:3 | e6:3 | f6:1 d6:1 f6:1 | e6:1 c#6:1 a5:1', 66)
    c.melodia('flauta', 9, 'r:1 e5:.5 f5:.5 g5:.5 g#5:.5', 84)
    c.redoble('plato', 8, 3.9, 49, 16, 58, 0.25, 1.5)

    t = I  # 1. La flauta sola con el ukelele
    c.melodia('flauta', t, a1, 90)
    c.rasgueo('ukelele', t, A, '..B.ba', UKE, 74)
    for i, ac in enumerate(A):
        c.pon('guitarra', t + 3 * i, 2.4, RAICES[ac] + 12, 84)
        c.pon('guitarra', t + 3 * i + 1.5, 1.2, GUIT[ac][1], 54)
    for k in range(8):
        c.patron('sonaja', t + 3 * k, 82, '423232', 0.5, 0.2, 0.8)
    c.melodia('campanas', t + 9, 'r:1 a6:.5 g6:.5 f6:.5 c6:.5', 60)
    c.melodia('campanas', t + 21, 'r:1 d6:.5 f6:.5 a6:.5 d7:.5', 62)

    t += 24  # 2. Entra el acordeón
    c.melodia('acordeon', t, a2, 92)
    c.melodia('acordeon', t, a2, 66, -1)
    c.rasgueo('ukelele', t, A, '..B.ba', UKE, 72)
    c.rasgueo('mandolina', t, A, '..b.b.', MANDO, 62)
    bajo(t, A)
    percusion(t, 8, 0.85)
    c.melodia('flauta', t + 12, 'r:1 d6:1~ r:1 | r:3 | r:1 c6:.5 b5:.5 g5:1 | a5:3^', 74)

    t += 24  # 3. El violín
    c.melodia('violin', t, b1, 92, desliza=True)
    manto(c, 'cuerdas', t, B, 62)
    for i, ac in enumerate(B):
        for b in (1, 2):
            for n in GUIT[ac]:
                c.pon('acordes', t + 3 * i + b, 0.55, n, 70)
    c.rasgueo('ukelele', t, B, '..b.ba', UKE, 68)
    bajo(t, B)
    percusion(t, 8, 0.95)

    t += 24  # 4. Todos
    c.melodia('violin', t, b2, 94, desliza=True)
    c.melodia('acordeon', t, b2, 86)
    c.melodia('flauta', t, alto_b, 62, 0)
    c.melodia('corno', t, contra, 84)
    manto(c, 'cuerdas', t, B, 72)
    c.rasgueo('ukelele', t, B, '..B.ba', UKE, 74)
    c.rasgueo('mandolina', t, B, 'b.b.ba', MANDO, 66)
    bajo(t, B, v=94)
    percusion(t, 8, 1.05)
    c.patron('timbal', t + 18, 45, '7...5.', 0.5, 1.2)
    c.pon('timbal', t + 21, 2.5, 38, 96)
    c.redoble('plato', t - 2, 1.9, 49, 14, 46, 0.25, 1.5)
    c.pon('plato', t, 3, 49, 74)

    t += 24  # 5. Puente: la cajita de música, como de sueño
    c.melodia('cajita', t, puente1, 88, 1)
    for i, ac in enumerate(P):
        ns = MANTO[ac] + [n + 12 for n in MANTO[ac][1:]]
        for j, q in enumerate((0, 1, 2, 3, 4, 3) if i < 8 else (0, 2, 3, 4, 5, 4)):
            c.pon('arpa', t + 3 * i + j * 0.5, 1.6, ns[q], 64 + (8 if j == 0 else 0))
        c.pon('pizz', t + 3 * i, 0.5, RAICES[ac] + 12, 82)
        for b in (1, 2):
            for n in GUIT[ac][1:]:
                c.pon('pizz', t + 3 * i + b, 0.4, n + 12, 56)
        if i % 2 == 0:
            c.pon('triangulo', t + 3 * i, 1.5, 81, 60)
    manto(c, 'cuerdas', t, P, 58)
    c.melodia('clarinete', t + 24, puente2, 88, 0)
    c.melodia('cajita', t + 24, 'r:1 a5:1 c6:1 | r:1 d6:1 f6:1 | r:1 a5:1 d6:1 | r:1 f5:1 bb5:1 | r:1 d6:1 bb5:1 | r:1 e5:1 g5:1 | r:3 | r:3', 62, 1)
    c.melodia('corno', t + 24, 'c4:3 | d4:3 | f4:3 | d4:3 | d4:3 | e4:3 | e4:3 | g4:3', 60)
    bajo(t + 36, P[12:], camina=False, v=80)
    c.redoble('escobillas', t + 42, 5.5, 38, 24, 84, 0.25)
    c.redoble('plato', t + 42, 5.9, 49, 12, 64, 0.25, 1.5)
    c.melodia('flauta', t + 45, 'r:1 e5:.5 f5:.5 g5:.5 g#5:.5', 88)

    t += 48  # 6. Vuelve el tema con palmas
    c.pon('plato', t, 3, 49, 88)
    c.melodia('violin', t, a2, 96, desliza=True)
    c.melodia('acordeon', t, a2, 90)
    c.melodia('flauta', t, alto, 68)
    c.melodia('corno', t, 'f4:3 | e4:3 | f4:3 | c4:3 | d4:3 | f4:3 | e4:3 | d4:3', 78)
    manto(c, 'cuerdas', t, A, 70)
    c.rasgueo('ukelele', t, A, 'b.B.ba', UKE, 76)
    c.rasgueo('mandolina', t, A, 'b.baba', MANDO, 68)
    bajo(t, A, v=96)
    percusion(t, 8, 1.1, palmas=True)

    t += 24  # 7. Y el cierre, que empalma con el inicio
    c.melodia('violin', t, b2, 96, desliza=True)
    c.melodia('acordeon', t, b2, 90)
    c.melodia('acordeon', t, b2, 66, -1)
    c.melodia('flauta', t, alto_b, 68)
    c.melodia('corno', t, contra, 84)
    manto(c, 'cuerdas', t, B, 74)
    c.rasgueo('ukelele', t, B, 'b.B.ba', UKE, 76)
    c.rasgueo('mandolina', t, B, 'b.baba', MANDO, 68)
    bajo(t, B, v=96)
    percusion(t, 7, 1.1, palmas=True)
    c.pon('bombo', t + 21, 1, 36, 104)
    c.pon('plato', t, 3, 49, 80)
    c.pon('timbal', t + 18, 1, 45, 92)
    c.pon('timbal', t + 21, 2, 38, 100)
    c.melodia('campanas', t + 21, 'd7:.5 a6:.5 f6:.5 d6:.5 a5:1', 66)
    return c, {
        'bombo': dict(sf='f', b=128, p=48, nivel=-7, hp=45, salon=.12),
        'contrabajo': dict(sf='f', b=0, p=32, nivel=-4, hp=45, eq=[('pico', 850, 4, .8)], comp=12, cuarto=.06, salon=.03, mono=True, cede=True),
        'timbal': dict(afina=True, sf='f', b=0, p=47, nivel=-9, hp=45, salon=.3),
        'escobillas': dict(sf='f', b=128, p=40, nivel=-12, hp=160, pan=.1, cuarto=.2),
        'sonaja': dict(sf='f', b=128, p=0, nivel=-17, hp=1500, pan=-.35, cuarto=.15),
        'pandero': dict(sf='f', b=128, p=0, nivel=-15, hp=900, pan=.4, cuarto=.25),
        'palmas': dict(sf='f', b=128, p=0, nivel=-12, hp=350, pan=-.1, cuarto=.4, salon=.15),
        'plato': dict(sf='f', b=128, p=48, nivel=-16, hp=350, salon=.25),
        'triangulo': dict(sf='f', b=128, p=0, nivel=-17, hp=900, pan=.5, salon=.3),
        'guitarra': dict(sf='f', b=0, p=24, nivel=-4.5, hp=80, pan=.25, cuarto=.15),
        'ukelele': dict(sf='f', b=8, p=24, nivel=-6, hp=200, pan=-.3, cuarto=.18),
        'mandolina': dict(sf='f', b=16, p=25, nivel=-10, hp=260, pan=.45, cuarto=.18),
        'acordes': dict(sf='f', b=0, p=21, nivel=-10, hp=220, pan=-.45, cuarto=.18),
        'acordeon': dict(afina=True, sf='f', b=8, p=21, nivel=-1, hp=200, pan=.12, eq=[('pico', 1500, 1.5, .8)], cuarto=.16, salon=.12),
        'flauta': dict(afina=True, sf='f', b=0, p=74, nivel=-2, hp=300, pan=-.12, vib=18, cuarto=.12, salon=.24),
        'violin': dict(afina=True, sf='m', b=0, p=110, nivel=-1, hp=220, pan=-.18, vib=30, eq=[('pico', 3200, -1.5, 1)], cuarto=.18, salon=.2),
        'clarinete': dict(sf='f', b=0, p=71, nivel=-2, hp=140, pan=.15, vib=12, salon=.26),
        'corno': dict(sf='f', b=0, p=60, nivel=-9, hp=110, pan=.3, salon=.35),
        'cuerdas': dict(sf='m', b=0, p=49, nivel=-12, hp=150, salon=.3),
        'pizz': dict(sf='m', b=0, p=45, nivel=-9, hp=110, pan=.2, cuarto=.2, salon=.22),
        'arpa': dict(sf='f', b=0, p=46, nivel=-7, hp=110, pan=-.25, salon=.3),
        'cajita': dict(sf='f', b=0, p=10, nivel=-3, hp=350, pan=.1, salon=.35),
        'campanas': dict(sf='f', b=0, p=9, nivel=-11, hp=500, pan=.3, salon=.35),
    }, I, 192


# ==================== Batalla: «A toda vela», a 143 ====================
def vela():
    c, I = Cancion('vela', 420000, 4), 6  # la entrada dura lo mismo que el «3, 2, 1»
    D = dict(unidad=0.25)
    A = 'Dm Dm Bb C Dm F G A'.split()
    A2 = 'Dm Dm Bb C Gm Dm A Dm'.split()
    B = 'Bb C Dm Dm Bb C A A'.split()
    C = 'Dm Dm G G Bb F C A'.split()
    a1 = """d5:3> d5:1 f5:2 a5:4> g5:2 f5:2 e5:2 | f5:2 d5:4> a4:2 d5:6 r:2 | d5:3> d5:1 f5:2 bb5:4> a5:2 g5:2 f5:2 | g5:2 e5:4> c5:2 e5:4 g5:4
            a5:3> a5:1 c6:2 d6:4> c6:2 a5:2 g5:2 | a5:2 f5:4> c5:2 f5:4 a5:4 | b5:3> b5:1 a5:2 g5:4> b5:2 d6:2 b5:2 | c#6:4> a5:4 e5:4 a5:4"""
    a2 = """d5:3> d5:1 f5:2 a5:4> g5:2 f5:2 e5:2 | f5:2 d5:4> a4:2 d5:2 e5:1 f5:1 e5:2 d5:2 | d5:3> d5:1 f5:2 bb5:4> a5:2 g5:2 f5:2 | g5:2 e5:4> c5:2 e5:2 f5:2 g5:2 a5:2
            bb5:3> bb5:1 a5:2 g5:4> d5:2 g5:2 bb5:2 | a5:2 f5:4> d5:2 a5:6 r:2 | g5:3> g5:1 e5:2 c#5:4> e5:2 g5:2 e5:2 | d5:4> r:2 d5:2> d5:4> r:4"""
    b = 'f5:6 d5:2 f5:4 bb5:4 | g5:12 e5:4 | a5:6 f5:2 d5:4 a5:4 | f5:12 e5:4 | d5:6 f5:2 bb5:8 | c6:6 bb5:2 a5:4 g5:4 | a5:16 | e5:4> c#5:4> e5:4> a5:4>'
    alto = 'a5:8 d6:8 | a5:4 f5:4 a5:8 | bb5:8 d6:8 | c6:8 g5:8 | f6:8 d6:8 | c6:8 a5:8 | d6:8 g6:8 | e6:8 c#6:8'
    EN3 = {'Dm': (62, 65, 69), 'G': (67, 71, 74), 'Bb': (70, 74, 77), 'F': (69, 72, 77), 'C': (67, 72, 76), 'A': (69, 73, 76)}

    def bajo(t, acordes, v=96, modo='332'):
        for i, ac in enumerate(acordes):
            r, q = RAICES[ac], QUINTA[ac]
            if r > 43:
                r -= 12 if modo != '332' else 0
            sig = RAICES[acordes[(i + 1) % len(acordes)]]
            if modo == '332':
                for p, n, d, k in ((0, r, .7, 8), (3, r, .6, -4), (6, r + 12, .4, -2), (8, r, .7, 6), (11, r, .6, -4), (14, q if sig == r else sig - 2 * (1 if sig > r else -1), .4, -6)):
                    c.pon('bajo', t + p * .25, d, n, v + k)
                for p in range(0, 16, 2):
                    c.pon('chelos', t + p * .25, .22, r + (12 if r < 43 else 0), 78 + (16 if p in (0, 6, 8, 14) else 0))
            elif modo == 'largo':
                c.pon('bajo', t, 3.4, r, v + 6)
                c.pon('bajo', t + 3.5, .45, r, v - 8)
                for p in range(0, 16, 2):
                    c.pon('chelos', t + p * .25, .22, r + (12 if r < 43 else 0), 76 + (18 if p in (0, 6, 12) else 0))
            else:
                for p, n, d, k in ((0, r, .4, 8), (3, r, .2, -6), (4, r + 12, .2, -4), (6, r, .4, 2), (10, r, .4, 4), (11, r + 12, .2, -8), (13, q, .2, -6), (14, r, .4, 0)):
                    c.pon('bajo', t + p * .25, d, n, v + k)
            t += 4

    def bateria(t, compases, fuerte=1.0, relleno='toms', pandero=True):
        for k in range(compases):
            u, fin = t + 4 * k, k == compases - 1
            c.patron('bombo', u, 36, ('9.....7.8..6..5.' if k % 2 == 0 else '9.....7.8.6...7.'), v=fuerte)
            c.patron('caja', u, 38, ('....9..2.2..9..3' if k % 4 != 3 else '....9..2.2..9.45') if not fin else '....9..29.....', v=fuerte)
            c.patron('platillo', u, 42, '6.3.6.3.6.3.6.35' if k % 2 else '6.3563.36.3563.3', d=.1, v=fuerte)
            c.patron('taiko', u, 48, '8..5..6.7..5..6.', d=.5, v=fuerte)
            if pandero:
                c.patron('pandero', u, 54, '....7..2....7.3.', v=fuerte)
        u = t + 4 * (compases - 1)
        if relleno == 'toms':
            for p, n, v in ((9, 48, 84), (10, 48, 96), (11, 47, 92), (12, 45, 104), (13, 45, 92), (14, 43, 108), (15, 41, 112)):
                c.pon('toms', u + p * .25, .4, n, v)
        elif relleno == 'redoble':
            c.redoble('caja', u + 2, 1.95, 38, 46, 112, .125)

    def golpes(t, acorde, pasos, d=.3, v=104):
        for p in pasos:
            for n in (RAICES[acorde] + 12, *GUIT[acorde], GUIT[acorde][0] + 12):
                c.pon('metales', t + p * .25, d, n, v)

    # Entrada: tres golpes para el «3, 2, 1» y una subida hasta el «¡Ya!»
    for k, (ac, v) in enumerate((('Dm', 92), ('C', 102), ('A', 114))):
        golpes(2 * k, ac, (0,), .5, v)
        c.pon('taiko', 2 * k, 1, 45, v)
        c.pon('bombo', 2 * k, .5, 36, v)
        c.pon('timbal', 2 * k, 1.5, {'Dm': 38, 'C': 36, 'A': 45}[ac], v)
        c.pon('bajo', 2 * k, 1.4, RAICES[ac], v)
        c.patron('taiko', 2 * k + 1, 50, '5.67', d=.3)
    c.redoble('caja', 3.5, 2.45, 38, 20, 110, .125)
    c.redoble('plato', 3, 2.9, 57, 14, 78, .25, 1.5)
    c.melodia('violines', 4, 'a4:1 b4:1 c#5:1 d5:1 e5:1 f5:1 g5:1 g#5:1', 100, **D)

    t = I  # 1. El tema
    c.pon('plato', t, 3, 49, 104)
    c.melodia('violin', t, a1, 98, desliza=True, **D)
    c.melodia('acordeon', t, a1, 92, **D)
    bajo(t, A)
    bateria(t, 8)
    c.rasgueo('mandolina', t, A, 'B..ab.a.B..ab.a.', MANDO, 72, .25)
    manto(c, 'cuerdas', t, A, 66)
    golpes(t + 12, 'C', (8, 11, 14))
    golpes(t + 28, 'A', (0, 4, 8), .3)
    c.redoble('timbal', t + 30, 1.9, 45, 50, 104, .125, .2)

    t += 32  # 2. El tema otra vez, con flautín y metales
    c.pon('plato', t, 3, 49, 100)
    c.melodia('violin', t, a2, 98, desliza=True, **D)
    c.melodia('acordeon', t, a2, 92, **D)
    c.melodia('flauta', t, a2, 84, 1, **D)
    bajo(t, A2)
    bateria(t, 8, relleno='')
    c.rasgueo('mandolina', t, A2, 'B..ab.a.B..ab.a.', MANDO, 74, .25)
    manto(c, 'cuerdas', t, A2, 70)
    for k, ac in ((0, 'Dm'), (2, 'Bb'), (4, 'Gm')):
        golpes(t + 4 * k, ac, (0, 3), .25, 96)
    golpes(t + 12, 'C', (8, 11, 14))
    golpes(t + 28, 'Dm', (0, 6, 8), .3, 110)
    for p in (0, 6, 8):
        c.pon('toms', t + 28 + p * .25, .5, 43, 104)

    t += 32  # 3. Mar abierto: los cornos cantan
    c.pon('plato', t, 3, 57, 104)
    c.melodia('cornos', t, b, 104, -1, ligado=1.02, **D)
    c.melodia('trompeta', t + 16, 'd5:6 f5:2 bb5:8 | c6:6 bb5:2 a5:4 g5:4 | a5:16 | e5:4> c#5:4> e5:4> a5:4>', 84, ligado=1.0, **D)
    bajo(t, B, modo='largo')
    for i, ac in enumerate(B):
        a, e, o = EN3[ac]
        for p, n in enumerate((a, o, e, o, a, o, e, o)):
            c.pon('violines', t + 4 * i + p * .5, .3, n, 74 + (20 if p in (0, 3, 6) else 0))
        c.patron('bombo', t + 4 * i, 36, '9.........8.....')
        c.patron('caja', t + 4 * i, 38, '........9....2.3')
        c.patron('taiko', t + 4 * i, 45, '9..6..8..6..8.7.' if i % 2 else '9..6..8.....6.7.', d=.5)
        c.patron('platillo', t + 4 * i, 51, '7...5...7...5...', d=.3)
        c.pon('timbal', t + 4 * i, 1.2, {'Bb': 46, 'C': 36, 'Dm': 38, 'A': 45}[ac], 96)
    manto(c, 'cuerdas', t, B, 84)
    c.redoble('timbal', t + 28, 3.9, 45, 54, 112, .125, .2)
    c.redoble('caja', t + 30, 1.95, 38, 40, 106, .125)

    t += 32  # 4. En cubierta: marimba, palmas y la flauta que contesta
    c.pon('plato', t, 3, 49, 96)
    for i, ac in enumerate(C):
        a, e, o = EN3[ac]
        pasa = {'Dm': (67, 64), 'G': (72, 69), 'Bb': (76, 72), 'F': (76, 69), 'C': (74, 67), 'A': (74, 76)}[ac]
        for p, n, d, v in ((0, a, .4, 100), (2, e, .4, 84), (4, o, .4, 92), (6, e, .2, 78), (7, a, .2, 74), (8, e, .4, 92), (10, o, .2, 90), (11, pasa[0], .2, 78), (12, e, .4, 88), (14, pasa[1], .4, 82)):
            c.pon('marimba', t + 4 * i + p * .25, d, n, v)
            c.pon('pizz', t + 4 * i + p * .25, d, n - 12, v - 10)
        for p in (3, 6, 11, 14):
            for n in GUIT[ac]:
                c.pon('acordes', t + 4 * i + p * .25, .18, n + 12, 82 if p in (6, 14) else 72)
        c.patron('bombo', t + 4 * i, 36, '9..6..8...6.7...')
        c.patron('palmas', t + 4 * i, 39, '....9.......9...' if i % 4 != 3 else '....9.......9.79')
        c.patron('sonaja', t + 4 * i, 82, '5263526352635263', d=.1)
        c.patron('bloque', t + 4 * i, 76, '..5..5.4..5..5.4', d=.1)
    bajo(t, C, modo='salta')
    for k, x in ((1, 'a5:1 b5:1 c6:1 b5:1 a5:2 f5:2'), (3, 'd6:1 c6:1 b5:1 a5:1 b5:2 g5:2'), (5, 'c6:1 d6:1 c6:1 a5:1 f5:2 a5:2')):
        c.melodia('flauta', t + 4 * k + 2, x, 92, 1, **D)
    c.melodia('flauta', t + 28, 'e5:2 g5:2 a5:2 c#6:2 e6:8^', 90, 0, **D)
    c.redoble('caja', t + 28, 3.95, 38, 18, 114, .125)
    c.redoble('plato', t + 28, 3.9, 57, 12, 84, .25, 1.5)
    c.melodia('violines', t + 30, 'a4:1 b4:1 c#5:1 d5:1 e5:1 f5:1 g5:1 g#5:1', 100, **D)
    c.redoble('timbal', t + 30, 1.9, 45, 50, 110, .125, .2)

    t += 32  # 5. Todos a la vez
    c.pon('plato', t, 3, 49, 112)
    c.pon('plato', t + 16, 3, 57, 96)
    c.melodia('violin', t, a1, 102, desliza=True, **D)
    c.melodia('acordeon', t, a1, 96, **D)
    c.melodia('cornos', t, a1, 88, -1, **D)
    c.melodia('flauta', t, alto, 88, 0, **D)
    bajo(t, A, v=100)
    bateria(t, 8, 1.05)
    c.rasgueo('mandolina', t, A, 'B.bab.baB.bab.ba', MANDO, 74, .25)
    manto(c, 'cuerdas', t, A, 76)
    for k in range(8):
        c.patron('palmas', t + 4 * k, 39, '....8.......8...')
    golpes(t + 12, 'C', (8, 11, 14), v=108)
    golpes(t + 28, 'A', (0, 4, 8, 12), .3, 110)
    c.redoble('timbal', t + 30, 1.9, 45, 54, 108, .125, .2)
    return c, {
        'bombo': dict(sf='f', b=128, p=16, nivel=-3.5, hp=42, eq=[('pico', 3200, 5, .9), ('pico', 320, -3, .9)], comp=9, cuarto=.04, salon=0, mono=True),
        'bajo': dict(sf='f', b=0, p=33, nivel=-4, hp=42, eq=[('pico', 900, 5, .8), ('repisa_alta', 3000, -3)], comp=12, cuarto=.03, salon=0, mono=True, cede=True),
        'chelos': dict(sf='m', b=40, p=48, nivel=-8, hp=90, eq=[('pico', 1100, 3, .8)], pan=.15, cuarto=.15, salon=.1, cede=True),
        'caja': dict(sf='f', b=128, p=16, nivel=-4.5, hp=140, eq=[('pico', 210, 2, 1), ('pico', 4200, 2.5, .8)], comp=10, cuarto=.22, salon=.05),
        'platillo': dict(sf='f', b=128, p=0, nivel=-16, hp=2500, pan=.3, cuarto=.08),
        'sonaja': dict(sf='f', b=128, p=0, nivel=-15, hp=1500, pan=-.4, cuarto=.1),
        'pandero': dict(sf='f', b=128, p=0, nivel=-14, hp=900, pan=-.35, cuarto=.2),
        'bloque': dict(sf='f', b=128, p=0, nivel=-15, hp=500, pan=.45, cuarto=.3),
        'palmas': dict(sf='f', b=128, p=0, nivel=-8, hp=350, pan=0, cuarto=.35, salon=.12),
        'taiko': dict(sf='f', b=0, p=116, nivel=-8, hp=55, eq=[('pico', 1400, 4, .8)], pan=-.15, cuarto=.15, salon=.18),
        'toms': dict(sf='f', b=128, p=16, nivel=-5, hp=60, eq=[('pico', 2400, 4, .9)], pan=.1, cuarto=.2, salon=.1),
        'plato': dict(sf='f', b=128, p=16, nivel=-13, hp=380, pan=-.2, salon=.15),
        'timbal': dict(afina=True, sf='f', b=0, p=47, nivel=-9, hp=48, eq=[('pico', 700, 3, .8)], salon=.25),
        'mandolina': dict(sf='f', b=16, p=25, nivel=-11, hp=280, pan=.5, cuarto=.15),
        'acordes': dict(sf='f', b=0, p=21, nivel=-10, hp=260, pan=-.45, cuarto=.2),
        'cuerdas': dict(sf='m', b=0, p=48, nivel=-13, hp=170, salon=.22),
        'violines': dict(sf='m', b=20, p=48, nivel=-7, hp=240, pan=-.3, cuarto=.18, salon=.15),
        'metales': dict(sf='f', b=0, p=61, nivel=-6, hp=110, pan=.2, cuarto=.2, salon=.16),
        'cornos': dict(sf='f', b=0, p=60, nivel=-2.5, hp=110, pan=.18, eq=[('pico', 1400, 3, .8)], salon=.28),
        'trompeta': dict(sf='f', b=0, p=56, nivel=-9, hp=220, pan=-.15, salon=.24),
        'acordeon': dict(afina=True, sf='f', b=8, p=21, nivel=-2.5, hp=230, pan=.15, eq=[('pico', 1700, 2, .8)], cuarto=.14, salon=.08),
        'violin': dict(afina=True, sf='m', b=0, p=110, nivel=-2, hp=250, pan=-.15, vib=24, eq=[('pico', 3200, -1, 1)], cuarto=.16, salon=.12),
        'flauta': dict(afina=True, sf='f', b=0, p=72, nivel=-7, hp=420, pan=-.05, vib=14, cuarto=.14, salon=.2),
        'marimba': dict(sf='f', b=0, p=12, nivel=-3, hp=180, pan=.1, eq=[('pico', 2200, 3, .8)], cuarto=.2, salon=.1),
        'pizz': dict(sf='m', b=0, p=45, nivel=-8, hp=120, pan=-.2, cuarto=.2, salon=.1),
    }, I, 160


# ==================== Remates del final de la batalla ====================
def gana():
    c, D = Cancion('gana', 420000, 4), dict(unidad=0.25)
    m = 'd5:3> d5:1 f#5:2 a5:4> g5:2 f#5:2 e5:2 | f#5:2> a5:4> b5:2 c#6:4> e6:4> | d6:12>'
    for p, o, v in (('violin', 0, 100), ('acordeon', 0, 94), ('trompeta', 0, 96), ('cornos', -1, 98)):
        c.melodia(p, 0, m, v, o, **D)
    c.melodia('flauta', 0, 'a5:8 d6:8 | d6:8 e6:4 a6:4 | f#6:12^', 86, **D)
    c.melodia('campanas', 8, 'd6:1 f#6:1 a6:1 d7:1 f#6:1 a6:1 d7:1 a6:1 d7:4', 76, **D)
    for t, ac, d in ((0, 'D', 2), (2, 'G', 2), (4, 'D', 1.5), (5.5, 'G', .5), (6, 'A', 2), (8, 'D', 3.4)):
        for n in MANTO[ac] + [MANTO[ac][-1] + 12]:
            c.pon('cuerdas', t, d, n, 88)
            c.pon('metales', t, min(d, 1.2 if t < 8 else 3), n, 88)
        c.pon('bajo', t, d * .9, RAICES[ac], 104)
    c.rasgueo('mandolina', 0, ['D', 'D'], 'B..ab.baB..ab.ba', MANDO, 76, .25)
    c.patron('bombo', 0, 36, '9.....7.8..6..7. 9.....7.9...9... 9')
    c.patron('caja', 0, 38, '....9..2.2..9.45 ....9..29.999999 9')
    c.patron('taiko', 0, 45, '9..6..8.9..6..8. 9..6..8.9.9.9.9. 9', d=.6)
    c.redoble('timbal', 6, 1.9, 45, 60, 112, .125, .2)
    c.redoble('timbal', 8, 2.2, 38, 112, 40, .125, .2)
    c.pon('plato', 0, 3, 49, 100)
    c.pon('plato', 8, 5, 57, 116)
    c.redoble('plato', 5, 2.9, 49, 12, 70, .25, 1)
    c.patron('palmas', 0, 39, '....8.......8... ....8.......8...')
    return c, {k: v for k, v in vela()[1].items()} | {'campanas': dict(sf='f', b=0, p=9, nivel=-7, hp=500, pan=.25, salon=.3)}, 99, 0


def pierde():
    c, D = Cancion('pierde', 480000, 4), dict(unidad=0.25)
    c.melodia('clarinete', 0, 'd5:3 d5:1 f5:2 a5:4 g5:2 f5:2 e5:2 | f5:2 d5:4 c#5:2 d5:8', 90, ligado=1.0, **D)
    c.melodia('fagot', 0, 'd4:8 bb3:8 | g3:6 a3:2 d3:8', 88, ligado=1.0, **D)
    c.melodia('campanas', 6, 'r:2 a5:2 f5:2 d5:2', 58, **D)
    for t, ac, d in ((0, 'Dm', 2), (2, 'Bb', 2), (4, 'Gm', 1.5), (5.5, 'A', .5), (6, 'Dm', 2.4)):
        for n in MANTO[ac]:
            c.pon('cuerdas', t, d, n, 66)
            c.pon('pizz', t, .5, n, 84)
        c.pon('contrabajo', t, d * .9, RAICES[ac], 92)
    c.pon('timbal', 6, 2, 38, 78)
    c.pon('bombo', 0, 1, 36, 70)
    return c, faro()[1] | {'fagot': dict(sf='f', b=0, p=70, nivel=-6, hp=80, pan=-.2, salon=.25)}, 99, 0


TODAS = {'faro': (faro, 2, -15.5), 'vela': (vela, 2, -14.5), 'gana': (gana, 1, -14), 'pierde': (pierde, 1, -16)}


def hace(nombre, vista=None):
    f, vueltas, obj = TODAS[nombre]
    c, partes, intro, vuelta = f()
    seg = c.pulso / 1e6
    if vuelta:
        dur = (intro + vuelta) * seg + COLA + 0.6
        largo = (intro + 2 * vuelta) * seg
        a = mezcla(c, partes, intro, vuelta, vueltas, min(largo, dur + 3), obj, vista)[:int(dur * SR)]
        puntos = dict(desde=round(intro * seg + COLA, 4), hasta=round((intro + vuelta) * seg + COLA, 4))
    else:
        dur = max(t + d for p in c.notas.values() for t, d, *_ in p) * seg + 1.6
        a = mezcla(c, partes, intro, 0, 1, dur, obj, vista)
        n = int(0.9 * SR)
        a[-n:] *= np.linspace(1, 0, n)[:, None] ** 1.5
        puntos = {}
    return a, puntos, c, partes


if __name__ == '__main__':
    ficha = os.path.join(RAIZ, 'src/sonido/canciones.js')
    datos = json.loads(open(ficha).read().split('=', 1)[1].rstrip().rstrip(';')) if os.path.exists(ficha) else {}
    for n in sys.argv[1:] or TODAS:
        a, puntos, *_ = hace(n)
        sal = os.path.join(RAIZ, 'public/musica', f'{n}.mp3')
        guarda(a, sal)
        datos[n] = puntos
        print(f'{n}: {len(a) / SR:.1f} s, {sonoridad(a):.1f} LUFS, {os.path.getsize(sal) / 1024:.0f} KB', puntos or '')
    with open(ficha, 'w') as f:
        f.write('// Lo escribe herramientas/musica/canciones.py: dónde se repite cada canción, en segundos.\nexport const CANCIONES = ' + json.dumps(datos) + ';\n')
