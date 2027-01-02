// Las misiones del día: cuáles tocan, cuándo suman, qué pagan y que nadie pierda nada.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../src/nucleo/misiones.js';
import * as P from '../src/nucleo/progreso.js';
import { GRUPOS, MISIONES, PAGO_LUCES, PAGO_MISION } from '../src/datos/misiones.js';
import { MODOS } from '../src/nucleo/modos.js';
import { diaDe, faltaParaManana, numeroDeDia } from '../src/nucleo/dias.js';
import { Mundo, PASO } from '../src/nucleo/mundo.js';
import { Cerebro } from '../src/nucleo/bots.js';

const HOY = new Date(2027, 0, 2, 9, 30), dia = (n, h = 9) => new Date(2027, 0, 2 + n, h);
const nueva = (...ids) => { const p = P.partidaNueva(); for (const id of ids.length ? ids : ['bruno']) p.magos[id] = P.magoNuevo(id); p.mago = ids[0] || 'bruno'; M.renovar(p, HOY); return p; };
const batalla = (o = {}) => ({ modo: 'faro', mago: 'bruno', derrotas: 0, dano: 0, trazos: 0, entregas: 0, meta: 0, acabo: true, buena: false, ...o });
const claves = (p) => p.misiones.lista.map((m) => m.k);
const llena = (p, ...cuales) => { for (const i of cuales) p.misiones.lista[i].va = MISIONES[p.misiones.lista[i].k].meta; };
const pone = (p, i, k) => { Object.assign(p.misiones.lista[i], { k, va: 0, cobrada: false }); };

test('una partida nueva tiene tres misiones, una de cada grupo', () => {
  const p = nueva(); assert.deepEqual(claves(p), ['vence', 'faro', 'conmago']); assert.equal(p.misiones.lista[2].mago, 'bruno'); assert.equal(p.misiones.dia, '2027-01-02'); assert.ok(!p.misiones.cambio && !p.misiones.luces); assert.equal(M.porCobrar(p), 0); assert.equal(M.renovar(p, HOY), null);
});
test('sin magos todavía no hay misiones, y nada falla', () => { const p = P.partidaNueva(); assert.equal(M.renovar(p, HOY), null); assert.equal(M.porCobrar(p), 0); assert.equal(M.cobrar(p, 0), null); assert.equal(M.cambiar(p, 0), null); assert.deepEqual(M.avanzar(p, batalla()), []); });
test('cada misión pide algo que existe y su texto dice la meta', () => {
  assert.deepEqual(GRUPOS.map((g) => g.length), [4, 3, 2]); for (const [k, d] of Object.entries(MISIONES)) { assert.ok(d.meta > 0, k); if (d.grupo === 1) assert.ok(MODOS[d.modo], k); assert.ok(d.texto.includes(String(d.miles ? d.meta / 1000 : d.meta)), k); }
});
test('en todo un año nunca se repite la de ayer ni falta un grupo', () => {
  for (const ids of [['bruno'], ['bruno', 'nima'], ['bruno', 'tadeo', 'nima', 'coralia', 'fanal', 'lua']]) { const p = nueva(...ids); let antes = claves(p); const magos = new Set([p.misiones.lista[2].mago]);
    for (let i = 1; i < 366; i++) { assert.ok(M.renovar(p, dia(i)), `día ${i}`); const c = claves(p); c.forEach((k, g) => { assert.ok(GRUPOS[g].includes(k)); assert.notEqual(k, antes[g], `día ${i}`); }); assert.ok(ids.includes(p.misiones.lista[2].mago)); magos.add(p.misiones.lista[2].mago); antes = c; } assert.equal(magos.size, ids.length); }
});
test('el número de día sube de uno en uno y dice lo que falta para mañana', () => { for (let i = 0; i < 800; i++) assert.equal(numeroDeDia(dia(i, 23)) + 1, numeroDeDia(dia(i + 1, 0))); assert.equal(faltaParaManana(new Date(2027, 0, 2, 18, 48)), (5 * 60 + 12) * 6e4); assert.equal(diaDe(new Date(2027, 8, 5)), '2027-09-05'); });

test('la batalla suma a las que tocan, también si se pierde', () => {
  const p = nueva(), r = M.avanzar(p, batalla({ derrotas: 5, meta: 12.4 })); assert.deepEqual(p.misiones.lista.map((m) => m.va), [5, 12, 1]); assert.equal(r.length, 3); assert.ok(r.every((x) => x.antes === 0 && !x.cumplida));
});
test('cada clave suma lo suyo y solo en su modo o con su mago', () => {
  const da = (i, k, b, mago) => { const p = nueva('bruno', 'nima'); pone(p, i, k); if (mago) p.misiones.lista[i].mago = mago; M.avanzar(p, batalla(b)); return p.misiones.lista[i].va; };
  assert.equal(da(0, 'vence', { derrotas: 4 }), 4); assert.equal(da(0, 'trazos', { trazos: 2 }), 2); assert.equal(da(0, 'dano', { dano: 12345.6 }), 12346); assert.equal(da(0, 'juega', {}), 1);
  assert.equal(da(1, 'faro', { modo: 'faro', meta: 19.6 }), 20); assert.equal(da(1, 'faro', { modo: 'ultimo', meta: 4 }), 0); assert.equal(da(1, 'llamas', { modo: 'ultimo', meta: 4 }), 4); assert.equal(da(1, 'llamas', { modo: 'faro', meta: 30 }), 0);
  assert.equal(da(1, 'estrellas', { modo: 'estrellas', entregas: 3, meta: 7 }), 3, 'los robos no cuentan'); assert.equal(da(2, 'conmago', {}, 'bruno'), 1); assert.equal(da(2, 'conmago', {}, 'nima'), 0);
  assert.equal(da(2, 'ganacon', { buena: true }, 'bruno'), 1); assert.equal(da(2, 'ganacon', { buena: false }, 'bruno'), 0); assert.equal(da(2, 'ganacon', { buena: true }, 'nima'), 0);
});
test('nunca pasa de la meta y una ya cumplida no vuelve a avanzar', () => { const p = nueva(); M.avanzar(p, batalla({ derrotas: 50, meta: 300 })); assert.deepEqual(p.misiones.lista.map((m) => m.va), [8, 30, 1]); const r = M.avanzar(p, batalla({ derrotas: 5, meta: 40 })); assert.deepEqual(r.map((x) => x.k), ['conmago']); });
test('en el resultado van primero las cumplidas y luego la que va más adelante', () => { const p = nueva(); assert.deepEqual(M.avanzar(p, batalla({ derrotas: 2, meta: 30 })).map((x) => x.k), ['faro', 'conmago', 'vence']); });
test('durante la batalla avisa al llegar a la meta, sin guardar nada', () => {
  const p = nueva(); p.misiones.lista[0].va = 5; const b = batalla({ acabo: false }); assert.deepEqual(M.cumplidasCon(p, b), []); b.derrotas = 3; b.meta = 29.2; assert.deepEqual(M.cumplidasCon(p, b).map((m) => m.k), ['vence']); assert.equal(p.misiones.lista[0].va, 5); b.derrotas = 2; b.meta = 30; assert.deepEqual(M.cumplidasCon(p, b).map((m) => m.k), ['faro']);
  p.misiones.lista[2].va = 1; assert.ok(!M.cumplidasCon(p, b).some((m) => m.k === 'conmago'), 'jugar una batalla cuenta hasta que termina');
});

test('cobrar suma 40 monedas exactas y una sola vez', () => {
  const p = nueva(), antes = p.monedas; assert.equal(M.cobrar(p, 0), null, 'sin terminar no se cobra'); llena(p, 0); assert.equal(M.porCobrar(p), 1); assert.deepEqual(M.cobrar(p, 0), { monedas: 40, comodines: 0, luces: false }); assert.equal(M.cobrar(p, 0), null); assert.equal(p.monedas, antes + 40); assert.equal(p.comodin, 0); assert.equal(M.porCobrar(p), 0);
  const q = P.revisar(JSON.parse(JSON.stringify(p))); assert.equal(M.cobrar(q, 0), null, 'tampoco al recargar'); assert.equal(q.monedas, antes + 40); assert.equal(M.cobrar(p, 7), null);
});
test('la tercera enciende las luces y da 15 comodines una sola vez', () => {
  let p = nueva(); const antes = p.monedas; llena(p, 0, 1, 2); M.cobrar(p, 2); M.cobrar(p, 0); assert.ok(!p.misiones.luces); const r = M.cobrar(p, 1); assert.ok(r.luces); assert.equal(r.comodines, 15); assert.ok(p.misiones.luces); assert.equal(p.comodin, 15); assert.equal(p.monedas, antes + 120);
  p = P.revisar(JSON.parse(JSON.stringify(p))); assert.ok(p.misiones.luces, 'siguen encendidas al recargar'); for (const i of [0, 1, 2]) assert.equal(M.cobrar(p, i), null); assert.equal(p.comodin, 15); const pago = M.renovar(p, dia(1)); assert.equal(pago.monedas + pago.comodines, 0); assert.ok(!p.misiones.luces); assert.equal(p.comodin, 15);
});
test('los sobres siguen siendo tres al día: las misiones no dan', () => { const p = nueva(); llena(p, 0, 1, 2); [0, 1, 2].forEach((i) => M.cobrar(p, i)); assert.equal(p.sobres.guardados, 0); assert.equal(P.SOBRES_DIA.length, 3); });

test('al cambiar el día se paga lo que quedó sin cobrar', () => {
  const p = nueva(), antes = p.monedas; llena(p, 0, 1); p.misiones.lista[2].va = 1; M.cobrar(p, 0); const r = M.renovar(p, dia(1)); assert.deepEqual(r, { monedas: 40, comodines: 0, ayer: true }); assert.equal(p.monedas, antes + 80); assert.equal(p.comodin, 0); assert.deepEqual(claves(p), ['trazos', 'estrellas', 'ganacon']); assert.ok(p.misiones.lista.every((m) => m.va === 0 && !m.cobrada)); assert.equal(M.renovar(p, dia(1)), null);
  const q = nueva(); llena(q, 0, 1, 2); M.cobrar(q, 1); const s = M.renovar(q, dia(4)); assert.deepEqual(s, { monedas: 80, comodines: 15, ayer: false }); assert.equal(q.comodin, 15);
});
test('una batalla que cruza la medianoche suma a las misiones con las que empezó', () => { const p = nueva(); p.misiones.lista[0].va = 6; M.avanzar(p, batalla({ derrotas: 2 })); const r = M.renovar(p, dia(1, 0)); assert.equal(r.monedas, PAGO_MISION); });

test('cambiar funciona una vez al día, solo sin terminar y desde cero', () => {
  const p = nueva('bruno', 'nima'); p.misiones.lista[0].va = 7; llena(p, 1); assert.ok(!M.puedeCambiar(p, 1)); assert.equal(M.cambiar(p, 1), null); assert.ok(M.cambiar(p, 0)); assert.equal(p.misiones.lista[0].k, 'trazos'); assert.equal(p.misiones.lista[0].va, 0); assert.ok(![0, 1, 2].some((i) => M.puedeCambiar(p, i))); assert.equal(M.cambiar(p, 2), null);
  const q = P.revisar(JSON.parse(JSON.stringify(p))); assert.ok(q.misiones.cambio); M.renovar(q, dia(1)); assert.ok(M.puedeCambiar(q, 0));
});
test('la del mago pasa al siguiente mago; con uno solo cambia lo que pide', () => { const p = nueva('bruno', 'nima'), m = { ...p.misiones.lista[2] }; M.cambiar(p, 2); assert.equal(p.misiones.lista[2].k, m.k); assert.notEqual(p.misiones.lista[2].mago, m.mago); const q = nueva(); M.cambiar(q, 2); assert.equal(q.misiones.lista[2].k, 'ganacon'); assert.equal(q.misiones.lista[2].mago, 'bruno'); });
test('cambiar da la vuelta completa al grupo', () => { const p = nueva(), vistas = new Set(); for (let i = 0; i < 4; i++) { vistas.add(p.misiones.lista[0].k); p.misiones.cambio = false; M.cambiar(p, 0); } assert.deepEqual([...vistas], GRUPOS[0]); assert.equal(p.misiones.lista[0].k, 'vence'); });

test('una partida guardada de antes abre con todo y recibe sus misiones', () => {
  const p = nueva('bruno', 'lua'); p.nombre = 'Gerson'; p.monedas = 812; p.comodin = 44; p.magos.lua.c = p.magos.lua.max = 77; p.magos.bruno.n = 6; p.sobres.guardados = 3; p.camino = 2; const g = JSON.parse(JSON.stringify(p)); delete g.misiones; const q = P.revisar(g); assert.deepEqual(q.misiones, M.sinMisiones()); M.renovar(q, HOY); assert.equal(q.misiones.lista.length, 3); delete q.misiones; assert.deepEqual(q, g);
  const r = P.revisar(JSON.parse(JSON.stringify(p))); assert.deepEqual(r.misiones, p.misiones);
});
test('unas misiones rotas se vacían o se arreglan, sin regalar nada', () => {
  const p = nueva(), con = (f) => { const g = JSON.parse(JSON.stringify(p)); f(g.misiones, g); return P.revisar(g).misiones; }, vacia = M.sinMisiones();
  assert.deepEqual(con((m) => { m.lista[0].k = 'nada'; }), vacia); assert.deepEqual(con((m) => { m.lista[0].k = 'toString'; }), vacia); assert.deepEqual(con((m) => { m.lista[2].mago = 'lua'; }), vacia, 'mago que no es tuyo'); assert.deepEqual(con((m) => { m.lista.pop(); }), vacia); assert.deepEqual(con((m) => { m.lista.reverse(); }), vacia); assert.deepEqual(con((m) => { m.dia = 5; }), vacia); assert.deepEqual(con((m, g) => { g.misiones = 'x'; }), vacia); assert.deepEqual(con((m) => { m.lista[1] = null; }), vacia);
  const a = con((m) => { m.lista[0].va = 999; m.lista[1].va = 'x'; m.lista[1].cobrada = true; m.lista[2].va = -4; m.luces = true; m.cambio = 1; }); assert.deepEqual(a.lista.map((m) => m.va), [8, 0, 0]); assert.ok(!a.lista[1].cobrada && !a.luces && !a.cambio);
});
test('los textos salen completos', () => {
  const p = nueva('coralia'); assert.deepEqual(p.misiones.lista.map((m) => M.textoMision(m)), ['Vence a 8 rivales', 'Enciende el faro 30 segundos', 'Juega 2 batallas con Coralia']); const t = { k: 'trazos', va: 2 }; assert.equal(M.textoMision(t, true), 'Dibuja bien 5 poderes'); assert.equal(M.textoMision(t, false), 'Lanza 5 poderes'); assert.equal(M.avanceMision(t), '2/5'); assert.equal(M.avanceMision({ k: 'dano', va: 24999 }), '24/30 mil'); assert.equal(M.avanceMision({ k: 'dano', va: 29999 }), '29/30 mil'); assert.equal(PAGO_LUCES, 15);
});
test('las batallas de verdad hacen avanzar: el mundo cuenta lo que piden las misiones', () => {
  const cuenta = { faro: 0, estrellas: 0, ultimo: 0 }; for (const [mapa, modo] of [['terraza', 'faro'], ['muelle', 'estrellas'], ['niebla', 'ultimo']]) for (let s = 1; s <= 3; s++) {
    const solo = modo === 'ultimo', ids = ['bruno', 'tadeo', 'nima', 'coralia', 'fanal', 'lua', ...(solo ? ['bruno', 'nima'] : [])], w = new Mundo({ mapa, semilla: s, magos: ids.map((id, i) => ({ id, equipo: solo ? i : i % 2, destreza: 0.5 })) }), c = w.magos.map((m) => new Cerebro(w, m)); let entregas = 0;
    while (!w.fin && w.t < 260) { c.forEach((b) => b.paso(PASO)); w.paso(); for (const e of w.eventos) if (e.t === 'entrega') entregas++; w.eventos.length = 0; }
    cuenta[modo] += modo === 'estrellas' ? entregas : w.magos.reduce((a, m) => a + m.cuenta.meta, 0); assert.ok(w.magos.some((m) => m.cuenta.derrotas > 0 && m.cuenta.dano > 0), mapa);
  } for (const k in cuenta) assert.ok(cuenta[k] > 0, k);
});
