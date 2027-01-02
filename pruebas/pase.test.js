// El pase del mes, las misiones de la semana y el cambio de fecha.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../src/nucleo/progreso.js';
import * as A from '../src/nucleo/pase.js';
import * as M from '../src/nucleo/misiones.js';
import { ponAlDia } from '../src/nucleo/calendario.js';
import { diaDe, lunesDe, mesDe, nombreMes, quedanDias } from '../src/nucleo/dias.js';
import { crearAzar } from '../src/nucleo/azar.js';
import { EXTRA, NIVELES, PREMIOS, PUNTOS, PUNTOS_DIA, PUNTOS_SEMANA, SIN_ROPA, TEMPORADAS, YA_LA_TIENE } from '../src/datos/pase.js';
import { GRUPOS_SEMANA, SEMANALES } from '../src/datos/misiones.js';
import { SKINS } from '../src/datos/skins.js';
import { ORDEN } from '../src/datos/magos.js';

const dia = (m, d, h = 9) => new Date(2027, m - 1, d, h), copia = (p) => P.revisar(JSON.parse(JSON.stringify(p)));
const nueva = (ids = ['bruno'], d = dia(1, 2)) => { const p = P.partidaNueva(); ids.forEach((i) => { p.magos[i] = P.magoNuevo(i); }); p.mago = ids[0]; ponAlDia(p, d); return p; };
const batalla = (b) => ({ modo: 'faro', mago: 'bruno', derrotas: 0, dano: 0, trazos: 0, entregas: 0, meta: 0, acabo: true, buena: false, destacado: false, ...b });

test('el pase tiene 30 premios, termina en la ropa exclusiva y se completa con quince días de misiones', () => {
  assert.equal(PREMIOS.length, NIVELES); assert.equal(PREMIOS.at(-1).t, 'exclusiva'); assert.equal(PREMIOS.filter((c) => c.t === 'exclusiva').length, 1); for (const c of PREMIOS) assert.ok(['ropa', 'exclusiva'].includes(c.t) || c.n > 0);
  const semanas = 4 * 3 * PUNTOS_SEMANA; assert.ok(semanas + 15 * 3 * PUNTOS_DIA >= NIVELES * PUNTOS, 'con todas las de la semana y quince días'); assert.ok(28 * 3 * PUNTOS_DIA < NIVELES * PUNTOS, 'solo con las del día no alcanza en febrero');
});
test('cada ropa exclusiva existe, es de un mago distinto seguido y no se vende ni sale en sobres', () => {
  const vistas = new Set(); TEMPORADAS.forEach(({ mago, skin }, i) => { assert.equal(SKINS[mago][skin].pase, true, skin); assert.ok(!SKINS[mago][skin].precio); assert.ok(!vistas.has(skin)); vistas.add(skin); assert.notEqual(mago, TEMPORADAS[(i + 1) % TEMPORADAS.length].mago); });
  for (const id of ORDEN) for (const [k, s] of Object.entries(SKINS[id])) if (s.pase) assert.ok(vistas.has(k), `${k} no toca en ningún mes`); const p = nueva(ORDEN); for (const [id, k] of A.ropaLibre(p)) assert.ok(SKINS[id][k].precio);
  assert.deepEqual(A.exclusivaDe('2027-01'), TEMPORADAS[0]); assert.deepEqual(A.exclusivaDe('2027-06'), TEMPORADAS[5]); assert.deepEqual(A.exclusivaDe('2027-07'), TEMPORADAS[0]); assert.deepEqual(A.exclusivaDe('2026-12'), TEMPORADAS[5]); assert.deepEqual(A.exclusivaDe('2029-02'), TEMPORADAS[25 % TEMPORADAS.length]);
});
test('los puntos suben de nivel y cada premio se cobra una sola vez, también al recargar', () => {
  let p = nueva(); const mo = p.monedas; assert.equal(A.nivelPase(p), 0); assert.equal(A.cobrarNivel(p, 1), null); assert.ok(!A.sumaPuntos(p, PUNTOS - 1).subio); assert.ok(A.sumaPuntos(p, 1).subio); assert.deepEqual(A.nivelesListos(p), [1]); assert.equal(A.cobrarNivel(p, 2), null);
  const c = A.cobrarNivel(p, 1); assert.deepEqual(c, PREMIOS[0]); assert.equal(p.monedas, mo + PREMIOS[0].n); assert.equal(A.cobrarNivel(p, 1), null); p = copia(p); assert.equal(A.cobrarNivel(p, 1), null); assert.equal(A.nivelPase(p), 1); assert.equal(A.porCobrarPase(p), 0);
});
test('se pueden cobrar en cualquier orden y el último da la ropa del mes', () => {
  const p = nueva(['bruno', 'tadeo']); A.sumaPuntos(p, NIVELES * PUNTOS); assert.equal(A.nivelesListos(p).length, NIVELES); const c = A.cobrarNivel(p, NIVELES); assert.deepEqual(c, { t: 'ropa', mago: 'tadeo', skin: 'polar', exclusiva: true, nuevo: false }); assert.ok(p.magos.tadeo.skins.includes('polar')); assert.ok(copia(p).magos.tadeo.skins.includes('polar')); assert.ok(A.cobrarNivel(p, 3)); assert.equal(A.nivelesListos(p).length, NIVELES - 2);
});
test('si te falta el mago de la ropa exclusiva también te lo llevas, y si ya era tuya son sobres', () => {
  const p = nueva(['bruno']); A.sumaPuntos(p, NIVELES * PUNTOS); const c = A.cobrarNivel(p, NIVELES); assert.ok(c.nuevo); assert.equal(p.magos.tadeo.n, 1); assert.ok(p.magos.tadeo.skins.includes('polar'));
  const q = nueva(['tadeo']); q.magos.tadeo.skins.push('polar'); A.sumaPuntos(q, NIVELES * PUNTOS); const s = q.sobres.guardados; assert.deepEqual(A.cobrarNivel(q, NIVELES), { t: 'sobre', n: YA_LA_TIENE }); assert.equal(q.sobres.guardados, s + YA_LA_TIENE);
});
test('la ropa sorpresa es una que no tenías; con todas, son monedas', () => {
  const n = PREMIOS.findIndex((c) => c.t === 'ropa') + 1, r = crearAzar(4); for (let i = 0; i < 40; i++) { const p = nueva(['nima', 'lua']); p.magos.nima.skins.push('chicle'); A.sumaPuntos(p, NIVELES * PUNTOS); const c = A.cobrarNivel(p, n, r); assert.ok(SKINS[c.mago][c.skin].precio && !(c.mago === 'nima' && c.skin === 'chicle')); assert.ok(p.magos[c.mago].skins.includes(c.skin)); }
  const p = nueva(['nima']); p.magos.nima.skins.push('chicle', 'limon'); A.sumaPuntos(p, NIVELES * PUNTOS); const mo = p.monedas; assert.equal(A.cobrarNivel(p, n).n, SIN_ROPA); assert.equal(p.monedas, mo + SIN_ROPA);
});
test('después del último nivel, cada nivel de más da monedas en el momento', () => { const p = nueva(); A.sumaPuntos(p, NIVELES * PUNTOS - 5); const mo = p.monedas; assert.equal(A.sumaPuntos(p, 10).extra, 0); assert.equal(A.nivelPase(p), NIVELES); assert.equal(A.sumaPuntos(p, PUNTOS * 2).extra, 2 * EXTRA); assert.equal(p.monedas, mo + 2 * EXTRA); assert.equal(A.nivelPase(p), NIVELES); });

test('al cambiar de mes se entrega lo que faltaba cobrar y empieza otro pase', () => {
  const p = nueva(['bruno', 'tadeo']); A.sumaPuntos(p, 3 * PUNTOS + 7); A.cobrarNivel(p, 2); const mo = p.monedas, so = p.sobres.guardados; assert.equal(A.renovarPase(p, dia(1, 31, 23)), null); const f = A.renovarPase(p, dia(2, 1, 0));
  assert.equal(f.mes, '2027-01'); assert.equal(f.nivel, 3); assert.equal(f.dados.length, 2); assert.equal(p.monedas, mo + PREMIOS[0].n); assert.equal(p.sobres.guardados, so + PREMIOS[2].n); assert.deepEqual(p.pase, { mes: '2027-02', puntos: 0, cobrados: [] }); assert.equal(A.renovarPase(p, dia(2, 1, 0)), null);
});
test('atrasar el reloj no reinicia el pase ni la semana', () => { const p = nueva(); A.sumaPuntos(p, 200); p.semana.lista[0].va = 3; for (const d of [new Date(2019, 4, 1), new Date(2026, 11, 30), dia(1, 1)]) { assert.equal(A.renovarPase(p, d), null); assert.equal(A.renovarSemana(p, d), null); } assert.equal(p.pase.puntos, 200); assert.equal(p.semana.lista[0].va, 3); });
test('cada misión del día da 40 monedas y 10 puntos, y cuenta para la de la semana', () => { const p = nueva(); p.semana.lista[2] = { k: 'cumple', va: 0, con: [], cobrada: false }; p.misiones.lista[0].va = 99; const r = M.cobrar(p, 0); assert.equal(r.puntos, PUNTOS_DIA); assert.equal(p.pase.puntos, PUNTOS_DIA); assert.equal(p.semana.lista[2].va, 1); });

test('las misiones de la semana: una de cada grupo, sin repetir la anterior', () => {
  const p = nueva(ORDEN); let antes = null; for (let i = 0; i < 60; i++) { const l = A.deLaSemana(p, new Date(2027, 0, 4 + i * 7)).map((m) => m.k); l.forEach((k, g) => assert.ok(GRUPOS_SEMANA[g].includes(k))); if (antes) l.forEach((k, g) => assert.notEqual(k, antes[g], `semana ${i}`)); antes = l; } const vistas = new Set(); for (let i = 0; i < 30; i++) A.deLaSemana(p, new Date(2027, 0, 4 + i * 7)).forEach((m) => vistas.add(m.k)); assert.equal(vistas.size, Object.keys(SEMANALES).length);
  const q = nueva(['bruno']); for (let i = 0; i < 12; i++) assert.ok(!A.deLaSemana(q, new Date(2027, 0, 4 + i * 7)).some((m) => m.k === 'tresmagos'), 'con un solo mago no se puede');
});
test('toda la semana es la misma y el lunes cambia', () => { for (let d = 4; d <= 10; d++) assert.equal(diaDe(lunesDe(dia(1, d, 23))), '2027-01-04'); assert.equal(diaDe(lunesDe(dia(1, 3))), '2026-12-28'); assert.equal(diaDe(lunesDe(dia(1, 11, 0))), '2027-01-11'); });
test('una batalla suma a cada misión lo que le toca', () => {
  const p = nueva(ORDEN); p.semana.lista = ['ganas', 'vencen', 'danos', 'tresmodos', 'tresmagos', 'destaca', 'abre', 'cumple', 'poderes'].map((k) => ({ k, va: 0, con: [], cobrada: false })); const v = () => Object.fromEntries(p.semana.lista.map((m) => [m.k, m.va]));
  A.avanzarSemana(p, batalla({ derrotas: 4, dano: 31234.6, trazos: 2, buena: true, destacado: true })); assert.deepEqual(v(), { ganas: 1, vencen: 4, danos: 31235, tresmodos: 1, tresmagos: 1, destaca: 1, abre: 0, cumple: 0, poderes: 2 });
  A.avanzarSemana(p, batalla({ buena: true })); assert.equal(v().tresmodos, 1, 'el mismo modo no cuenta dos veces'); assert.equal(v().tresmagos, 1); A.avanzarSemana(p, batalla({ modo: 'ultimo', mago: 'lua' })); assert.equal(v().tresmodos, 1, 'perder no cuenta'); assert.equal(v().tresmagos, 2); A.avanzarSemana(p, batalla({ modo: 'ultimo', mago: 'nima', buena: true })); const l = A.avanzarSemana(p, batalla({ modo: 'estrellas', mago: 'fanal', buena: true })); assert.ok(l.find((x) => x.k === 'tresmodos').cumplida); assert.equal(v().tresmagos, 3);
  for (let i = 0; i < 40; i++) A.avanzarSemana(p, batalla({ derrotas: 9, dano: 9e4, trazos: 9, buena: true, destacado: true })); for (const m of p.semana.lista) assert.ok(m.va <= SEMANALES[m.k].meta, m.k);
});
test('abrir sobres cuenta y cobrar la de la semana da 50 puntos una sola vez', () => { const p = nueva(); p.semana.lista[2] = { k: 'abre', va: 0, con: [], cobrada: false }; p.sobres.guardados = 20; for (let i = 0; i < 12; i++) P.abrirSobre(p, crearAzar(i + 1)); assert.equal(p.semana.lista[2].va, 12); assert.equal(A.porCobrarPase(p), 1); assert.equal(A.cobrarSemana(p, 2).puntos, PUNTOS_SEMANA); assert.equal(A.cobrarSemana(p, 2), null); assert.equal(A.cobrarSemana(copia(p), 2), null); assert.equal(A.cobrarSemana(p, 0), null); assert.equal(p.pase.puntos, PUNTOS_SEMANA); });
test('el lunes se pagan solas las de la semana que quedaron cumplidas', () => { const p = nueva(); p.semana.lista[0].va = SEMANALES[p.semana.lista[0].k].meta; assert.equal(A.renovarSemana(p, dia(1, 3)), null); assert.equal(A.renovarSemana(p, dia(1, 4)).puntos, PUNTOS_SEMANA); assert.equal(p.pase.puntos, PUNTOS_SEMANA); assert.ok(p.semana.lista.every((m) => m.va === 0 && !m.cobrada)); });

test('al terminar el mes, lo de ayer entra al pase que se cierra y queda guardado para contarlo', () => {
  const p = nueva(['bruno'], dia(1, 31)); p.misiones.lista.forEach((m) => { m.va = 99999; }); p.semana.lista.forEach((m) => { m.va = SEMANALES[m.k].meta; }); A.sumaPuntos(p, PUNTOS - 30 - 150 + 35 * 9); const r = ponAlDia(p, dia(2, 1)); assert.equal(r.ayer.monedas, 120);
  assert.equal(p.cierre.mes, '2027-01'); assert.equal(p.cierre.nivel, 10, 'con los puntos de las misiones llegó al 10'); assert.equal(p.cierre.dados.length, 10); assert.equal(p.cierre.liga, null); assert.equal(p.pase.mes, '2027-02'); assert.equal(p.pase.puntos, 0); assert.equal(copia(p).cierre.mes, '2027-01'); assert.equal(ponAlDia(p, dia(2, 1, 20)), null);
});
test('una partida de antes abre igual y recibe su pase, su semana y su liga', () => {
  const vieja = P.partidaNueva(); vieja.nombre = 'Gerson'; vieja.magos.lua = { ...P.magoNuevo('lua'), n: 6, c: 133, max: 140 }; vieja.mago = 'lua'; vieja.monedas = 812; for (const k of ['pase', 'semana', 'liga', 'cierre']) delete vieja[k]; const p = copia(vieja); assert.equal(p.monedas, 812); assert.equal(p.magos.lua.c, 133); assert.deepEqual(p.pase, A.sinPase()); const r = ponAlDia(p, dia(1, 15)); assert.ok(r); assert.equal(p.pase.mes, '2027-01'); assert.equal(p.semana.dia, '2027-01-11'); assert.equal(p.cierre, null, 'no hay ningún mes que cerrar'); assert.equal(p.monedas, 812);
});
test('un pase o una semana rotos vuelven a un valor sano sin tocar lo demás', () => { const p = nueva(['bruno', 'lua']); p.monedas = 77; for (const rota of [null, 5, [], { mes: 'x' }, { mes: '2027-01', puntos: 'a', cobrados: 'b' }, { mes: '2027-01', puntos: 40, cobrados: [1, 1, 9, -2, 'x'] }]) { const q = P.revisar(JSON.parse(JSON.stringify({ ...p, pase: rota }))); assert.ok(Number.isFinite(q.pase.puntos)); assert.ok(q.pase.cobrados.every((n) => n === 1)); assert.equal(q.monedas, 77); } for (const rota of [null, {}, { dia: '2027-01-04', lista: [{}, {}, {}] }, { dia: '2027-01-04', lista: [{ k: 'abre' }, { k: 'abre' }, { k: 'abre' }] }]) assert.deepEqual(P.revisar(JSON.parse(JSON.stringify({ ...p, semana: rota }))).semana, A.sinSemana()); });
test('los días que quedan y los nombres de los meses', () => { assert.equal(quedanDias('2027-01', dia(1, 2)), 30); assert.equal(quedanDias('2027-01', dia(1, 31, 23)), 1); assert.equal(quedanDias('2027-02', dia(1, 31)), 29); assert.equal(quedanDias('2027-01', dia(3, 4)), 1); assert.equal(mesDe(dia(1, 31, 23)), '2027-01'); assert.equal(nombreMes('2027-12'), 'diciembre'); });
