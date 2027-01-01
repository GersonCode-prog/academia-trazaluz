// Sonido hecho en el momento con WebAudio: no hay archivos que descargar.
// Si pones tus propias canciones en datos/musica.js, las usa en su lugar.
import { PISTAS } from '../datos/musica.js';
import { partida } from './guardado.js';

let ctx = null;
let maestro, busEfectos, busMusica, ruido, eco;

export function despertarSonido() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ctx = new AC({ latencyHint: 'interactive' }); } catch { return; }
    maestro = ctx.createDynamicsCompressor();
    maestro.threshold.value = -14;
    maestro.ratio.value = 5;
    maestro.connect(ctx.destination);
    busEfectos = ctx.createGain();
    busMusica = ctx.createGain();
    busEfectos.connect(maestro);
    busMusica.connect(maestro);
    // Un poco de sala para que todo suene dentro del faro.
    eco = ctx.createDelay(0.6);
    eco.delayTime.value = 0.23;
    const vuelta = ctx.createGain();
    vuelta.gain.value = 0.32;
    const suave = ctx.createBiquadFilter();
    suave.type = 'lowpass';
    suave.frequency.value = 2400;
    eco.connect(suave).connect(vuelta).connect(eco);
    vuelta.connect(maestro);
    ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = ruido.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    aplicarAjustes();
    if (pendiente) { const p = pendiente; pendiente = null; ponerMusica(p); }
  }
  if (ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {});
}

export function aplicarAjustes() {
  if (!ctx) return;
  const t = ctx.currentTime;
  busEfectos.gain.setTargetAtTime(partida.ajustes.efectos ? 0.9 : 0, t, 0.03);
  busMusica.gain.setTargetAtTime(partida.ajustes.musica ? 0.5 : 0, t, 0.08);
  if (pista) pista.volume = partida.ajustes.musica ? 0.7 : 0;
}

document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) { ctx.suspend().catch(() => {}); pista?.pause(); } else { ctx.resume().catch(() => {}); pista?.play().catch(() => {}); }
});

const nota = (m) => 440 * 2 ** ((m - 69) / 12);

function tono(frecuencia, { t = 0, dura = 0.2, tipo = 'sine', vol = 0.2, hasta = null, ataque = 0.005, sala = 0, bus = busEfectos, filtro = 0 } = {}) {
  if (!ctx) return;
  const t0 = Math.max(ctx.currentTime, 0) + t;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(frecuencia, t0);
  if (hasta) o.frequency.exponentialRampToValueAtTime(Math.max(20, hasta), t0 + dura);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dura);
  let salida = o;
  if (filtro) {
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = filtro;
    salida = o.connect(f);
  }
  salida.connect(g).connect(bus);
  if (sala) { const s = ctx.createGain(); s.gain.value = sala; g.connect(s).connect(eco); }
  o.start(t0);
  o.stop(t0 + dura + 0.05);
}

function soplo({ t = 0, dura = 0.2, vol = 0.2, de = 1200, a = 400, tipo = 'bandpass', q = 1, bus = busEfectos } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + t;
  const s = ctx.createBufferSource();
  s.buffer = ruido;
  s.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = tipo;
  f.Q.value = q;
  f.frequency.setValueAtTime(de, t0);
  f.frequency.exponentialRampToValueAtTime(Math.max(30, a), t0 + dura);
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dura);
  s.connect(f).connect(g).connect(bus);
  s.start(t0, Math.random() * 0.5);
  s.stop(t0 + dura + 0.05);
}

// ---------- Efectos ----------
let voz = null; // el sonido continuo mientras se dibuja

export const suena = {
  boton() { tono(nota(76), { dura: 0.09, tipo: 'triangle', vol: 0.16 }); tono(nota(83), { t: 0.05, dura: 0.12, tipo: 'triangle', vol: 0.12 }); },
  pasa() { tono(nota(71), { dura: 0.07, tipo: 'triangle', vol: 0.1 }); },
  trazoInicia() {
    if (!ctx || voz) return;
    const g = ctx.createGain();
    g.gain.value = 0.0001;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 900;
    f.Q.value = 2.2;
    const a = ctx.createOscillator();
    const b = ctx.createOscillator();
    a.type = 'triangle';
    b.type = 'sine';
    a.frequency.value = nota(69);
    b.frequency.value = nota(81.06);
    a.connect(f); b.connect(f);
    f.connect(g).connect(busEfectos);
    const s = ctx.createGain(); s.gain.value = 0.5; g.connect(s).connect(eco);
    a.start(); b.start();
    voz = { a, b, f, g };
  },
  // alto: 0 abajo, 1 arriba. rapidez: 0 quieto, 1 rápido.
  trazoMueve(alto, rapidez) {
    if (!voz) return;
    const escala = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81];
    const m = escala[Math.max(0, Math.min(escala.length - 1, Math.round(alto * (escala.length - 1))))];
    const t = ctx.currentTime;
    voz.a.frequency.setTargetAtTime(nota(m), t, 0.03);
    voz.b.frequency.setTargetAtTime(nota(m + 12.06), t, 0.03);
    voz.f.frequency.setTargetAtTime(700 + rapidez * 2200, t, 0.05);
    voz.g.gain.setTargetAtTime(0.05 + rapidez * 0.17, t, 0.04);
  },
  trazoTermina() {
    if (!voz) return;
    const v = voz;
    voz = null;
    const t = ctx.currentTime;
    v.g.gain.cancelScheduledValues(t);
    v.g.gain.setTargetAtTime(0.0001, t, 0.05);
    v.a.stop(t + 0.4); v.b.stop(t + 0.4);
  },
  hechizo(id, p) {
    const acordes = { chispa: [76, 81, 88], halo: [64, 71, 76], eco: [62, 69, 74], prisma: [73, 80, 85], lazo: [69, 76, 81] };
    acordes[id].forEach((m, i) => tono(nota(m), { t: i * 0.035, dura: 0.38, tipo: 'triangle', vol: 0.1 + p * 0.07, sala: 0.5 }));
    if (p > 0.88) tono(nota(100), { t: 0.12, dura: 0.5, vol: 0.06, sala: 0.8 });
    if (id === 'chispa') soplo({ dura: 0.22, vol: 0.16, de: 900, a: 5200, q: 1.4 });
    if (id === 'halo') tono(nota(52), { dura: 0.7, vol: 0.18, hasta: nota(59), sala: 0.4 });
    if (id === 'prisma') [0, 0.06, 0.12, 0.18].forEach((t, i) => tono(nota(85 + [0, 4, 7, 12][i]), { t, dura: 0.22, tipo: 'square', vol: 0.03, filtro: 3600, sala: 0.6 }));
    if (id === 'lazo') [81, 85, 88, 85, 81, 88].forEach((m, i) => tono(nota(m), { t: 0.08 + i * 0.075, dura: 0.42, vol: 0.07, sala: 0.8 }));
    if (id === 'eco') [0, 0.08, 0.16].forEach((t) => tono(nota(57), { t, dura: 0.3, tipo: 'sawtooth', vol: 0.05, hasta: nota(69), filtro: 1500 }));
  },
  falla() { tono(nota(52), { dura: 0.16, tipo: 'triangle', vol: 0.16, hasta: nota(47) }); soplo({ dura: 0.18, vol: 0.07, de: 600, a: 200 }); },
  sinLuz() { tono(nota(45), { dura: 0.12, tipo: 'square', vol: 0.06, filtro: 700 }); tono(nota(45), { t: 0.13, dura: 0.12, tipo: 'square', vol: 0.05, filtro: 700 }); },
  impacto(fuerte) { tono(170, { dura: 0.2, vol: 0.32, hasta: 58 }); soplo({ dura: 0.16, vol: fuerte ? 0.3 : 0.2, de: 3200, a: 500, q: 0.7 }); if (fuerte) tono(nota(88), { dura: 0.25, tipo: 'triangle', vol: 0.09, sala: 0.6 }); },
  preparaPolvo() { [72, 75, 79, 82].forEach((m, i) => tono(nota(m), { t: i * 0.09, dura: 0.3, vol: 0.07, sala: 0.5 })); },
  preparaZumbido(dura) {
    if (!ctx) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator(); const m = ctx.createOscillator(); const mg = ctx.createGain(); const g = ctx.createGain(); const f = ctx.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(82, t); o.frequency.linearRampToValueAtTime(150, t + dura);
    m.frequency.value = 27; mg.gain.value = 26; m.connect(mg).connect(o.frequency);
    f.type = 'lowpass'; f.frequency.setValueAtTime(300, t); f.frequency.linearRampToValueAtTime(1500, t + dura);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.13, t + dura * 0.9); g.gain.linearRampToValueAtTime(0.0001, t + dura + 0.1);
    o.connect(f).connect(g).connect(busEfectos);
    o.start(t); m.start(t); o.stop(t + dura + 0.15); m.stop(t + dura + 0.15);
    zumbido = { g, o, m };
  },
  cortaZumbido() {
    if (!zumbido) return;
    const t = ctx.currentTime;
    zumbido.g.gain.cancelScheduledValues(t);
    zumbido.g.gain.setTargetAtTime(0.0001, t, 0.02);
    zumbido = null;
  },
  bloqueo(justo) { tono(nota(76), { dura: 0.3, tipo: 'triangle', vol: 0.18, sala: 0.6 }); tono(nota(justo ? 88 : 83), { t: 0.03, dura: 0.4, tipo: 'triangle', vol: 0.12, sala: 0.6 }); soplo({ dura: 0.12, vol: 0.12, de: 5000, a: 1800 }); },
  herida() { tono(130, { dura: 0.3, tipo: 'sawtooth', vol: 0.16, hasta: 46, filtro: 900 }); soplo({ dura: 0.26, vol: 0.26, de: 900, a: 120, q: 0.6 }); },
  mareo() { [84, 79, 76, 71, 67].forEach((m, i) => tono(nota(m), { t: i * 0.06, dura: 0.16, tipo: 'square', vol: 0.05, filtro: 2600 })); tono(nota(40), { dura: 0.8, vol: 0.24, sala: 0.5 }); },
  furia() { tono(60, { dura: 1.5, tipo: 'sawtooth', vol: 0.2, hasta: 32, filtro: 500 }); soplo({ dura: 1.4, vol: 0.24, de: 4200, a: 80, q: 0.5 }); [59, 56, 53, 50].forEach((m, i) => tono(nota(m), { t: 0.1 + i * 0.16, dura: 0.6, tipo: 'triangle', vol: 0.1, sala: 0.6 })); },
  listo() { [79, 84, 88, 91].forEach((m, i) => tono(nota(m), { t: i * 0.05, dura: 0.3, tipo: 'triangle', vol: 0.09, sala: 0.6 })); },
  // ---------- Duelo de magos ----------
  versus() { tono(nota(33), { dura: 0.9, tipo: 'sawtooth', vol: 0.2, filtro: 700 }); soplo({ dura: 0.7, vol: 0.2, de: 300, a: 5200, q: 0.7 }); [45, 52, 57, 64].forEach((m) => tono(nota(m), { t: 0.42, dura: 1, tipo: 'sawtooth', vol: 0.075, filtro: 2400, sala: 0.5 })); tono(120, { t: 0.42, dura: 0.4, vol: 0.4, hasta: 40 }); },
  trazaRival(dura) { [67, 70, 74].forEach((m, i) => tono(nota(m), { t: (dura * i) / 3, dura: 0.24, vol: 0.05, sala: 0.5 })); },
  lanzaRival(id) { const m = { chispa: 72, eco: 60, prisma: 78 }[id] ?? 72; tono(nota(m), { dura: 0.3, tipo: 'triangle', vol: 0.12, hasta: nota(m - 7), sala: 0.4 }); soplo({ dura: 0.3, vol: 0.1, de: 2600, a: 700 }); },
  rompe() { [96, 91, 99, 88, 94].forEach((m, i) => tono(nota(m), { t: i * 0.028, dura: 0.22, tipo: 'square', vol: 0.045, filtro: 6000, sala: 0.6 })); soplo({ dura: 0.3, vol: 0.24, de: 7000, a: 2200, tipo: 'highpass' }); },
  // Zumbido que sube mientras dura el choque.
  choque(dura) {
    this.cortaChoque();
    if (!ctx) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator(); const o2 = ctx.createOscillator(); const m = ctx.createOscillator(); const mg = ctx.createGain(); const g = ctx.createGain(); const f = ctx.createBiquadFilter();
    o.type = 'sawtooth'; o2.type = 'triangle';
    o.frequency.setValueAtTime(110, t); o.frequency.linearRampToValueAtTime(220, t + dura);
    o2.frequency.setValueAtTime(331, t); o2.frequency.linearRampToValueAtTime(660, t + dura);
    m.frequency.value = 13; mg.gain.value = 9; m.connect(mg).connect(o.frequency);
    f.type = 'lowpass'; f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(2200, t + dura);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.09, t + 0.2); g.gain.linearRampToValueAtTime(0.13, t + dura);
    o.connect(f); o2.connect(f); f.connect(g).connect(busEfectos);
    for (const x of [o, o2, m]) { x.start(t); x.stop(t + dura + 0.4); }
    zumbaChoque = { g };
    tono(150, { dura: 0.35, vol: 0.34, hasta: 50 }); soplo({ dura: 0.3, vol: 0.24, de: 4200, a: 700, q: 0.7 });
  },
  cortaChoque() {
    if (!zumbaChoque) return;
    const t = ctx.currentTime;
    zumbaChoque.g.gain.cancelScheduledValues(t);
    zumbaChoque.g.gain.setTargetAtTime(0.0001, t, 0.04);
    zumbaChoque = null;
  },
  empuja(p, mio) { const m = mio ? 76 : 64; tono(nota(m), { dura: 0.18, tipo: 'triangle', vol: 0.12 + p * 0.06, hasta: nota(m + (mio ? 7 : -5)), sala: 0.4 }); soplo({ dura: 0.12, vol: 0.1 + p * 0.08, de: 1800, a: mio ? 5200 : 600 }); },
  finChoque(gana) { tono(180, { dura: 0.6, vol: 0.42, hasta: 34 }); soplo({ dura: 0.7, vol: 0.34, de: 5200, a: 160, q: 0.5 }); (gana ? [76, 81, 88, 93] : [64, 60, 55]).forEach((m, i) => tono(nota(m), { t: 0.05 + i * 0.06, dura: 0.6, tipo: 'triangle', vol: 0.13, sala: 0.7 })); },

  compra() { [72, 76, 79, 84, 88].forEach((m, i) => tono(nota(m), { t: i * 0.045, dura: 0.26, tipo: 'triangle', vol: 0.12, sala: 0.5 })); [96, 100].forEach((m, i) => tono(nota(m), { t: 0.26 + i * 0.07, dura: 0.4, vol: 0.05, sala: 0.8 })); },
  companero() { [64, 71, 76, 83, 88].forEach((m, i) => tono(nota(m), { t: i * 0.055, dura: 0.5, tipo: 'triangle', vol: 0.13, sala: 0.7 })); soplo({ dura: 0.5, vol: 0.18, de: 500, a: 6000, q: 0.8 }); },
  gana() { [[69, 0], [72, 0.14], [76, 0.28], [81, 0.42], [79, 0.7], [84, 0.84], [88, 1.02]].forEach(([m, t]) => { tono(nota(m), { t, dura: 0.7, tipo: 'triangle', vol: 0.15, sala: 0.7 }); tono(nota(m - 12), { t, dura: 0.6, vol: 0.09 }); }); },
  pierde() { [[64, 0], [62, 0.22], [59, 0.46], [52, 0.78]].forEach(([m, t]) => tono(nota(m), { t, dura: 0.9, tipo: 'triangle', vol: 0.13, sala: 0.6 })); },
  cuenta() { tono(nota(88), { dura: 0.04, tipo: 'square', vol: 0.03, filtro: 4000 }); },
};
let zumbido = null;
let zumbaChoque = null;

// ---------- Música ----------
let pista = null; // <audio> si el usuario puso su canción
let pendiente = null;
let actual = null;
let reloj = null;
let paso = 0;
let cuando = 0;
let tension = 0;

// Cada tema: compases con acorde, bajo y una melodía corta en pasos de semicorchea.
const TEMAS = {
  faro: {
    bpm: 82,
    acordes: [[57, 64, 71, 72], [53, 60, 67, 72], [50, 57, 65, 72], [52, 59, 66, 74]],
    bajo: [33, 29, 38, 40],
    melodia: [
      [0, 84], [3, 83], [6, 79], [10, 76], [16, 77], [19, 79], [22, 84],
      [32, 81], [35, 77], [38, 76], [42, 74], [48, 71], [52, 74], [56, 78], [60, 79],
    ],
  },
  duelo: {
    bpm: 124,
    acordes: [[57, 60, 64, 71], [53, 57, 64, 69], [55, 59, 62, 69], [52, 56, 62, 71]],
    bajo: [33, 29, 31, 28],
    melodia: [
      [0, 76], [3, 81], [6, 83], [8, 84], [11, 83], [14, 81],
      [16, 77], [19, 81], [22, 84], [26, 88], [28, 86],
      [32, 83], [35, 79], [38, 86], [40, 84], [43, 83], [46, 79],
      [48, 80], [51, 83], [54, 86], [56, 88], [60, 80],
    ],
  },
  // Duelo de magos: re menor, con aire de reto.
  arena: {
    bpm: 132,
    acordes: [[62, 65, 69, 74], [58, 62, 65, 70], [60, 64, 67, 72], [57, 61, 64, 69]],
    bajo: [38, 34, 36, 33],
    melodia: [
      [0, 74], [3, 77], [6, 81], [10, 79], [12, 77],
      [16, 74], [19, 77], [22, 82], [26, 81], [28, 77],
      [32, 79], [35, 76], [38, 84], [42, 82], [44, 79],
      [48, 81], [51, 85], [54, 88], [58, 85], [60, 81], [62, 76],
    ],
  },
};

function programar() {
  const tema = TEMAS[actual];
  if (!ctx || !tema || ctx.state !== 'running') return;
  const semi = 60 / tema.bpm / 4;
  if (cuando < ctx.currentTime) cuando = ctx.currentTime + 0.06;
  while (cuando < ctx.currentTime + 0.22) {
    const t = cuando - ctx.currentTime;
    const p = paso % 64;
    const compas = Math.floor(p / 16);
    const q = p % 16;
    const ac = tema.acordes[compas];
    const m = { bus: busMusica };
    if (actual === 'faro') {
      if (q === 0) ac.forEach((n, i) => tono(nota(n), { ...m, t: t + i * 0.03, dura: semi * 17, tipo: 'triangle', vol: 0.12, ataque: 0.5, filtro: 1100 }));
      if (q === 0 || q === 10) tono(nota(tema.bajo[compas] + 12), { ...m, t, dura: semi * 8, vol: 0.32, ataque: 0.03 });
      if (q % 2 === 0) tono(nota(ac[(q / 2) % 4] + 12), { ...m, t, dura: 0.5, vol: 0.09 + (q % 4 === 0 ? 0.04 : 0), sala: 0.5 });
      if (paso >= 64) tema.melodia.filter(([s]) => s === p).forEach(([, n]) => tono(nota(n), { ...m, t, dura: 1.1, vol: 0.17, sala: 0.7 }));
    } else {
      if (q % 4 === 0) { tono(148, { ...m, t, dura: 0.2, vol: 0.42, hasta: 44 }); }
      if (q % 4 === 2) soplo({ t, dura: 0.05, vol: 0.07, de: 9000, a: 7000, tipo: 'highpass', bus: busMusica });
      if (q === 4 || q === 12) soplo({ t, dura: 0.14, vol: 0.13, de: 2400, a: 1300, q: 0.8, bus: busMusica });
      if (q % 4 !== 0) tono(nota(tema.bajo[compas] + (q % 8 === 6 ? 12 : 0)), { ...m, t, dura: semi * 1.3, tipo: 'sawtooth', vol: 0.13, filtro: 340 + tension * 420 });
      tono(nota(ac[q % 4] + (q % 8 > 3 ? 12 : 0)), { ...m, t, dura: 0.13, tipo: 'square', vol: 0.022 + tension * 0.012, filtro: 1500 + tension * 1700, sala: 0.25 });
      if (q === 0) ac.forEach((n) => tono(nota(n), { ...m, t, dura: semi * 15, tipo: 'sawtooth', vol: 0.02, ataque: 0.12, filtro: 1100 + tension * 700 }));
      if (paso >= 64 || tension > 0) tema.melodia.filter(([s]) => s === p).forEach(([, n]) => tono(nota(n - (tension ? 0 : 12)), { ...m, t, dura: 0.34, tipo: 'triangle', vol: 0.075, sala: 0.5 }));
    }
    cuando += semi;
    paso++;
  }
}

export function ponerMusica(nombre) {
  tension = 0;
  if (!ctx) { pendiente = nombre; return; }
  if (actual === nombre) return;
  actual = nombre;
  paso = 0;
  cuando = ctx.currentTime + 0.1;
  clearInterval(reloj);
  if (pista) { pista.pause(); pista = null; }
  if (!nombre) return;
  if (PISTAS[nombre]) {
    pista = new Audio(PISTAS[nombre]);
    pista.loop = true;
    pista.volume = partida.ajustes.musica ? 0.7 : 0;
    pista.play().catch(() => {});
  } else {
    reloj = setInterval(programar, 70);
  }
}

export function ponerTension(v) { tension = v; }

export function vibrar(patron) {
  if (partida.ajustes.vibracion) { try { navigator.vibrate?.(patron); } catch { /* no disponible */ } }
}
