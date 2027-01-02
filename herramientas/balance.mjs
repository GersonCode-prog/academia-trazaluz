// Juega cientos de batallas entre bots y cuenta quién gana. Uso: node herramientas/balance.mjs [batallas]
import { Mundo, PASO } from '../src/nucleo/mundo.js';
import { Cerebro, piensan } from '../src/nucleo/bots.js';
import { MAPAS } from '../src/nucleo/mapas.js';
import { MAGOS, ORDEN } from '../src/datos/magos.js';
import { crearAzar } from '../src/nucleo/azar.js';
const N = +process.argv[2] || 120, azar = crearAzar(+process.argv[3] || 7), q = +(process.argv[4] || 0.6);
const m = Object.fromEntries(ORDEN.map((k) => [k, { j: 0, g: 0, dano: 0, cura: 0, k: 0, c: 0, lugar: 0, u: 0 }])), pod = {}, modos = {};
const t0 = Date.now(); let pasos = 0;
for (const mapa of Object.keys(MAPAS)) for (let n = 0; n < N; n++) {
  const modo = MAPAS[mapa].modo, solo = modo === 'ultimo'; const ids = solo ? azar.revuelve([...ORDEN, azar.uno(ORDEN), azar.uno(ORDEN)]) : [...azar.revuelve(ORDEN).slice(0, 3), ...azar.revuelve(ORDEN).slice(0, 3)];
  const w = new Mundo({ mapa, semilla: azar.entero(1, 1e9), magos: ids.map((id, i) => ({ id, equipo: solo ? i : i < 3 ? 0 : 1, poder: azar.uno(MAGOS[id].poderes), destreza: q })) });
  const c = w.magos.map((x) => new Cerebro(w, x)); while (!w.fin && w.t < 260) { piensan(c, PASO, w.turno & 2); w.paso(); w.eventos.length = 0; pasos++; }
  const M = (modos[mapa] ??= { n: 0, t: 0, emp: 0, a: 0, k: 0 }); M.n++; M.t += w.t; if (w.fin?.gana === -1) M.emp++; if (w.fin?.gana === 0) M.a++; M.k += w.magos.reduce((s, x) => s + x.cuenta.derrotas, 0);
  for (const x of w.magos) { const s = m[x.id], P = (pod[x.poder] ??= { j: 0, g: 0 }); if (solo) { s.u++; s.lugar += x.lugar || 1; continue; } s.j++; P.j++; if (w.fin.gana === x.eq) { s.g++; P.g++; } if (w.fin.gana === -1) { s.g += 0.5; P.g += 0.5; } s.dano += x.cuenta.dano; s.cura += x.cuenta.cura; s.k += x.cuenta.derrotas; s.c += x.cuenta.caidas; }
}
console.table(Object.fromEntries(Object.entries(m).map(([k, s]) => [k, { 'gana%': +((s.g / s.j) * 100).toFixed(1), dano: Math.round(s.dano / s.j), cura: Math.round(s.cura / s.j), derrotas: +(s.k / s.j).toFixed(2), caidas: +(s.c / s.j).toFixed(2), 'lugar(8)': +(s.lugar / s.u).toFixed(2) }])));
console.log(Object.entries(pod).map(([k, s]) => `${k} ${((s.g / s.j) * 100).toFixed(0)}%`).join('  '));
console.table(Object.fromEntries(Object.entries(modos).map(([k, s]) => [k, { dura: +(s.t / s.n).toFixed(0), empates: s.emp, 'gana izq%': +((s.a / s.n) * 100).toFixed(0), derrotas: +(s.k / s.n).toFixed(1) }])));
console.log(`${((Date.now() - t0) / 1000).toFixed(1)} s, ${pasos} pasos`);
