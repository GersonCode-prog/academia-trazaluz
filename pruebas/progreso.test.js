import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../src/nucleo/progreso.js';
import { crearAzar } from '../src/nucleo/azar.js';
import { CATEGORIAS, CATS, MAGOS, PODERES, ORDEN } from '../src/datos/magos.js';
import { SKINS } from '../src/datos/skins.js';
const nueva = (id = 'bruno') => { const p = P.partidaNueva(); p.magos[id] = P.magoNuevo(id); p.mago = id; return p; };

test('las probabilidades del sobre suman 100', () => assert.equal(P.SORPRESAS.reduce((s, x) => s + x.p, 0), 100));
test('hay tres sobres por día y al día siguiente se renuevan', () => {
  const p = nueva(); assert.ok(P.ganarSobre(p, 'entrar', 'a')); assert.ok(!P.ganarSobre(p, 'entrar', 'a')); assert.ok(P.ganarSobre(p, 'jugar', 'a')); assert.ok(P.ganarSobre(p, 'ganar', 'a')); assert.equal(p.sobres.guardados, 3); assert.ok(P.ganarSobre(p, 'entrar', 'b')); assert.equal(p.sobres.guardados, 4);
});
test('el sobre trae fichas, monedas y una sorpresa, y se gasta', () => {
  const p = nueva(); p.sobres.guardados = 1; const c = P.abrirSobre(p, crearAzar(3)); assert.equal(c.length, 3); assert.equal(c[0].t, 'fichas'); assert.equal(c[1].t, 'monedas'); assert.equal(p.sobres.guardados, 0); assert.equal(P.abrirSobre(p), null);
});
test('las sorpresas salen con la probabilidad anunciada', () => {
  const r = crearAzar(11), n = 20000, c = { fichas: 0, poder: 0, ropa: 0, mago: 0 }; for (let i = 0; i < n; i++) { const p = nueva(); p.sobres.guardados = 1; c[P.abrirSobre(p, r)[2].t]++; } for (const s of P.SORPRESAS) assert.ok(Math.abs((c[s.id] / n) * 100 - s.p) < 1.2, `${s.id}: ${(c[s.id] / n) * 100}`);
});
test('nunca pasan más de 30 sobres sin un mago nuevo', () => {
  const r = () => 0.5; const p = nueva(); p.sobres.guardados = 200; let sin = 0, peor = 0; while (P.faltan(p).length) { const c = P.abrirSobre(p, r)[2]; sin++; if (c.t === 'mago') { peor = Math.max(peor, sin); sin = 0; } } assert.equal(peor, 30);
});
test('lo repetido se vuelve fichas', () => { const p = nueva(); p.magos.bruno.p = [...MAGOS.bruno.poderes]; p.sobres.guardados = 1; const s = [0, 0, 0, 0.7, 0]; let i = 0; const c = P.abrirSobre(p, () => s[i++] ?? 0.7); assert.equal(c[2].t, 'fichas'); assert.ok(c[2].repetido); });
test('se sube del 1 al 10 y el 10 es el máximo, con skin maestra', () => {
  const p = nueva(); p.monedas = 99999; p.magos.bruno.f = 99999; let n = 0, u; while (P.puedeSubir(p, 'bruno').puede) { u = P.subirNivel(p, 'bruno'); n++; } assert.equal(n, 9); assert.equal(p.magos.bruno.n, 10); assert.ok(u.maestra); assert.ok(p.magos.bruno.skins.includes('maestra')); assert.equal(P.subirNivel(p, 'bruno'), null);
});
test('sin fichas o sin monedas no se sube, y el comodín completa', () => { const p = nueva(); p.monedas = 0; p.magos.bruno.f = 10; assert.ok(!P.puedeSubir(p, 'bruno').puede); p.monedas = 20; p.magos.bruno.f = 4; assert.ok(!P.puedeSubir(p, 'bruno').puede); p.comodin = 6; assert.ok(P.subirNivel(p, 'bruno')); assert.equal(p.comodin, 0); assert.equal(p.magos.bruno.f, 0); assert.equal(p.monedas, 0); });
test('las copas nunca bajan de cero y el total es la suma', () => { const p = nueva(); for (let i = 0; i < 9; i++) P.cobrarBatalla(p, 'bruno', 'ultimo', { lugar: 8 }, 'x'); assert.equal(p.magos.bruno.c, 0); p.magos.nima = P.magoNuevo('nima'); P.cobrarBatalla(p, 'bruno', 'faro', { gana: true }, 'x'); P.cobrarBatalla(p, 'nima', 'faro', { gana: true }, 'x'); assert.equal(P.totalCopas(p), 18); });
test('el camino de copas entrega cada premio una vez', () => { const p = nueva(); p.magos.bruno.c = p.magos.bruno.max = 30; let n = 0, c; while ((c = P.cobrarCamino(p, 'tadeo'))) n++; assert.equal(n, 3); assert.ok(p.magos.tadeo); assert.equal(p.monedas, 100 + 60 + 80); });
test('quien ya había ganado mapas recibe una sola vez los premios que quedaron en su lugar', () => {
  const vieja = { ...nueva(), mapas: ['terraza', 'muelle', 'niebla', 'invernadero', 'faroles'], camino: 9 }; const p = P.revisar(JSON.parse(JSON.stringify(vieja))); assert.equal(p.monedas, 180); assert.equal(p.comodin, 0); assert.equal(p.sobres.guardados, 1); assert.equal(p.camino, 9); assert.ok(!('mapas' in p));
  const q = P.revisar(JSON.parse(JSON.stringify(p))); assert.equal(q.monedas, 180); assert.equal(q.sobres.guardados, 1);
});
test('se cuentan las derrotas seguidas y una victoria las borra', () => { const p = nueva(); for (let i = 0; i < 3; i++) P.cobrarBatalla(p, 'bruno', 'faro', { gana: false }, 'x'); assert.equal(p.cuenta.perdidas, 3); P.cobrarBatalla(p, 'bruno', 'faro', { empate: true }, 'x'); assert.equal(p.cuenta.perdidas, 3); P.cobrarBatalla(p, 'bruno', 'faro', { gana: true }, 'x'); assert.equal(p.cuenta.perdidas, 0); });
test('una partida rota o vieja se arregla sola', () => {
  const p = P.revisar({ version: 2, monedas: -5, magos: { bruno: { n: 99, f: 'x', c: -3, usa: 'nada', skins: ['maestra', 'rara'], skin: 'rara' }, falso: {} }, mago: 'falso', sobres: { guardados: NaN } }); assert.equal(p.monedas, 0); assert.equal(p.magos.bruno.n, 10); assert.equal(p.magos.bruno.skin, 'base'); assert.equal(p.mago, 'bruno'); assert.equal(p.sobres.guardados, 0); assert.ok(!p.magos.falso);
  const v = P.desdeLaAnterior({ nombre: 'Gerson', personaje: 'nima', monedas: 230, ajustes: { musica: false } }); assert.equal(v.nombre, 'Gerson'); assert.equal(v.mago, 'nima'); assert.equal(v.monedas, 330); assert.equal(v.ajustes.musica, false);
});
test('cada mago tiene tres poderes propios y ropa con precio', () => { for (const id of ORDEN) { assert.equal(MAGOS[id].poderes.length, 3); for (const x of MAGOS[id].poderes) assert.equal(PODERES[x].mago, id); assert.ok(SKINS[id].maestra.maestra && !SKINS[id].maestra.precio); } });
test('la oferta del día se compra una sola vez', () => { const p = nueva(); p.monedas = 500; const o = P.ofertas(p, '2027-01-01')[0]; assert.ok(P.comprarOferta(p, o.k, '2027-01-01')); assert.equal(P.comprarOferta(p, o.k, '2027-01-01'), null); });

test('cada mago tiene su categoría y los pesos suman 100', () => { assert.equal(Object.values(CATEGORIAS).reduce((s, c) => s + c.peso, 0), 100); let a = -1; for (const id of ORDEN) { const i = CATS.indexOf(MAGOS[id].cat); assert.ok(i >= a, `${id}: las cartas van de la más común a la más rara`); a = i; } for (const c of CATS) assert.ok(ORDEN.some((id) => MAGOS[id].cat === c), c); let p = 101; for (const c of CATS) { assert.ok(CATEGORIAS[c].peso < p); p = CATEGORIAS[c].peso; } });
test('los magos salen en los sobres con la probabilidad anunciada', () => {
  const r = crearAzar(21), c = {}; let n = 0; for (let i = 0; i < 60000; i++) { const p = nueva(); p.sobres.guardados = 1; const x = P.abrirSobre(p, r)[2]; if (x.t === 'mago') { n++; c[MAGOS[x.mago].cat] = (c[MAGOS[x.mago].cat] || 0) + 1; } } for (const q of P.probMagos(nueva())) assert.ok(Math.abs((c[q.cat] / n) * 100 - q.p) < 3, `${q.cat}: ${(c[q.cat] / n) * 100} y se anuncia ${q.p}`);
  const p = nueva(); p.magos.tadeo = P.magoNuevo('tadeo'); assert.deepEqual(P.probMagos(p).map((q) => q.cat), ['raro', 'epico', 'legendario']); assert.ok(Math.abs(P.probMagos(p).reduce((s, q) => s + q.p, 0) - 100) < 1e-9); ORDEN.forEach((id) => { p.magos[id] = P.magoNuevo(id); }); assert.deepEqual(P.probMagos(p), []);
});
test('en el camino se elige hasta la categoría que dice, y siempre hay a quién elegir', () => {
  const con = (...l) => { const p = P.partidaNueva(); l.forEach((id) => { p.magos[id] = P.magoNuevo(id); }); p.mago = l[0]; return p; }; assert.deepEqual(P.paraElegir(con('bruno'), 'raro'), ['tadeo', 'nima', 'coralia']); assert.deepEqual(P.paraElegir(con('bruno', 'tadeo', 'nima', 'coralia'), 'raro'), ['fanal']); assert.deepEqual(P.paraElegir(con('bruno', 'tadeo', 'nima', 'coralia', 'fanal'), 'raro'), ['lua']); assert.deepEqual(P.paraElegir(con('bruno', 'tadeo'), 'legendario'), ['nima', 'coralia', 'fanal', 'lua']); assert.deepEqual(P.paraElegir(con(...ORDEN), 'raro'), []);
  const p = con('bruno'); p.magos.bruno.max = 30; p.camino = 2; assert.deepEqual(P.cobrarCamino(p, 'lua').elige, ['tadeo', 'nima', 'coralia'], 'a la legendaria no se llega con 30 copas'); assert.ok(!p.magos.lua); assert.equal(P.cobrarCamino(p, 'nima').mago, 'nima'); for (const c of P.CAMINO) if (c.t === 'mago') assert.ok(CATS.includes(c.hasta)); assert.equal(P.CAMINO.filter((c) => c.t === 'mago').length, 5);
});
test('quien ya tenía a un épico o a una legendaria los conserva', () => { const p = nueva('lua'); p.magos.fanal = { ...P.magoNuevo('fanal'), n: 5, c: 90, max: 90 }; const q = P.revisar(JSON.parse(JSON.stringify(p))); assert.equal(q.magos.fanal.n, 5); assert.ok(q.magos.lua); assert.equal(q.mago, 'lua'); });
