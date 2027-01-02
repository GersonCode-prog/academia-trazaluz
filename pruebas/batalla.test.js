import test from 'node:test';
import assert from 'node:assert/strict';
import { Mundo, PASO } from '../src/nucleo/mundo.js';
import { Cerebro } from '../src/nucleo/bots.js';
import { MAPAS, leerMapa } from '../src/nucleo/mapas.js';
import { repartePuestos } from '../src/nucleo/modos.js';
import { MAGOS, PODERES, ORDEN } from '../src/datos/magos.js';
const mundo = (a = 'bruno', b = 'nima', o = {}) => new Mundo({ mapa: 'terraza', semilla: 4, magos: [{ id: a, equipo: 0, ...o }, { id: b, equipo: 1 }] });
const junta = (w, d = 2) => { const [a, b] = w.magos; a.x = 12.5; a.z = 7.5; b.x = 12.5 + d; b.z = 7.5; };
const corre = (w, s) => { for (let i = 0; i < s / PASO; i++) w.paso(); };

test('los mapas son parejos: los dos lados tienen lo mismo', () => { for (const k of Object.keys(MAPAS)) { const m = leerMapa(k); for (let z = 0; z < m.H; z++) for (let x = 0; x < m.W; x++) assert.equal(m.celdas[z * m.W + x], m.celdas[(m.H - 1 - z) * m.W + (m.W - 1 - x)], `${k} ${x},${z}`); } });
test('cada mago le pega a un rival cercano', () => { for (const id of ORDEN) { const w = mundo(id, 'bruno'); junta(w); assert.ok(w.atacar(w.magos[0], 1, 0), id); corre(w, 1.2); assert.ok(w.magos[1].vida < w.magos[1].max, id); } });
test('sin cargas no se ataca y se recargan solas', () => { const w = mundo(); for (let i = 0; i < 3; i++) { assert.ok(w.atacar(w.magos[0], 0, 1)); corre(w, 0.4); w.magos[0].cargas = Math.floor(w.magos[0].cargas); } assert.ok(!w.atacar(w.magos[0], 0, 1)); corre(w, 1.7); assert.ok(w.magos[0].cargas >= 1); });
test('los 18 poderes se lanzan, hacen algo y dejan el mundo sano', () => {
  for (const [k, p] of Object.entries(PODERES)) { const w = mundo(p.mago, 'bruno', { poder: k }); junta(w, 2.6); const [a, b] = w.magos; a.vida = a.max * 0.5; a.especial = 1; const x0 = a.x, v0 = a.vida; assert.ok(w.lanzar(a, 1, 0, 2.6 / p.alcance, 0.9), k); assert.ok(a.especial < 0.2, k); let hubo = false; for (let i = 0; i < 4 / PASO; i++) { w.paso(); if (b.vida < b.max || a.vida > v0 || a.escudo > 0 || a.sigilo > 0 || a.rapido > 0 || Math.abs(a.x - x0) > 1 || w.muros.length) hubo = true; for (const m of w.magos) assert.ok(Number.isFinite(m.x + m.z + m.vida), k); } assert.ok(hubo, `${k} no hizo nada`); }
});
test('un mejor trazo hace un poder más fuerte', () => { const pega = (pr) => { const w = mundo('fanal', 'bruno', { poder: 'fogonazo' }); junta(w); w.magos[0].especial = 1; w.lanzar(w.magos[0], 1, 0, 1, pr); corre(w, 0.1); return w.magos[1].max - w.magos[1].vida; }; assert.ok(pega(1) > pega(0.3) * 1.15); });
test('el muro de zarzas frena a los rivales y deja pasar a los amigos', () => { const w = mundo(); junta(w, 4); const [a, b] = w.magos; a.especial = 1; w.lanzar(a, 1, 0, 1, 1); b.mx = -1; corre(w, 1.5); assert.ok(b.x > 14.2, `pasó: ${b.x}`); b.mx = 0; b.x = 20; b.z = 15.5; a.mx = 1; corre(w, 1.2); assert.ok(a.x > 14.6); });
test('escondido en un arbusto no te ven de lejos', () => { const w = mundo(); const [a, b] = w.magos; b.x = 7.5; b.z = 1.5; a.x = 12.5; a.z = 2.5; w.paso(); assert.ok(b.enArbusto); assert.ok(!w.visible(b, 0)); a.x = 9; assert.ok(w.visible(b, 0)); });
test('nadie atraviesa paredes ni sale del mapa', () => { const w = mundo('tadeo', 'lua'); const r = w.azar; for (let i = 0; i < 4000; i++) { if (i % 20 === 0) for (const m of w.magos) { m.mx = r() * 2 - 1; m.mz = r() * 2 - 1; if (r() < 0.1) { m.kx = r() * 20 - 10; m.kz = r() * 20 - 10; } } w.paso(); for (const m of w.magos) if (m.vivo) assert.ok(w.pisable(m.x, m.z), `${m.x},${m.z}`); } });
test('el nivel mejora vida y daño, pero poquito', () => { const a = mundo().magos[0], b = mundo('bruno', 'nima', { nivel: 10 }).magos[0]; assert.ok(b.max / a.max > 1.3 && b.max / a.max < 1.4); });
test('si caes pronto en «Último mago en pie», los que siguen peleando no tienen puesto: están en pie', () => {
  const w = new Mundo({ mapa: 'niebla', semilla: 3, magos: [...ORDEN, 'bruno', 'nima'].map((id, i) => ({ id, equipo: i })) }), [yo, otro] = w.magos; w.danar(otro, 1e5, null); w.danar(yo, 1e5, null); assert.equal(otro.lugar, 8); assert.equal(yo.lugar, 7);
  repartePuestos(w.magos); assert.ok(!yo.enPie && !otro.enPie); const l = w.magos.slice(2); assert.ok(l.every((m) => m.enPie)); assert.deepEqual(w.magos.map((m) => m.lugar).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8]);
});
for (const mapa of Object.keys(MAPAS)) test(`se puede jugar completo: ${MAPAS[mapa].nombre}`, () => {
  const solo = MAPAS[mapa].modo === 'ultimo', ids = solo ? [...ORDEN, 'bruno', 'nima'] : [...ORDEN]; for (let s = 1; s <= 3; s++) { const w = new Mundo({ mapa, semilla: s, magos: ids.map((id, i) => ({ id, equipo: solo ? i : i % 2, destreza: 0.5, poder: MAGOS[id].poderes[s % 3] })) }), c = w.magos.map((m) => new Cerebro(w, m)); while (!w.fin && w.t < 260) { c.forEach((b) => b.paso(PASO)); w.paso(); w.eventos.length = 0; } assert.ok(w.fin, 'no terminó'); if (solo) assert.deepEqual(w.magos.map((m) => m.lugar).sort((x, y) => x - y), [1, 2, 3, 4, 5, 6, 7, 8]); }
});
