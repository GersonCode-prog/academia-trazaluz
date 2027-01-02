// La dificultad sube con las copas y el nivel, y al principio se gana casi siempre.
import test from 'node:test';
import assert from 'node:assert/strict';
import { crearAzar } from '../src/nucleo/azar.js';
import { GRADOS, grado, preparaBot, reto, retoLiga } from '../src/nucleo/rivales.js';
import { batalla } from '../herramientas/reto.mjs';
import { ORDEN } from '../src/datos/magos.js';

test('el reto empieza en cero, sube con copas y con nivel, y no se pasa de uno', () => { assert.equal(reto({}), 0); let a = -1; for (const copas of [0, 10, 40, 100, 250, 600, 1500, 5000]) { const r = reto({ copas }); assert.ok(r > a && r <= 1, copas); a = r; } assert.ok(reto({ copas: 100, nivel: 5 }) > reto({ copas: 100, nivel: 2 })); assert.equal(reto({ copas: 1e6, nivel: 10 }), 1); });
test('perder seguido lo baja un poco y nunca de cero', () => { const b = { copas: 200, nivel: 5 }; assert.equal(reto({ ...b, perdidas: 1 }), reto(b)); assert.ok(reto({ ...b, perdidas: 2 }) < reto(b)); assert.equal(reto({ ...b, perdidas: 9 }), reto({ ...b, perdidas: 4 })); assert.ok(reto(b) - reto({ ...b, perdidas: 99 }) < 0.13); assert.equal(reto({ perdidas: 50 }), 0); });
test('los cinco grados van en orden', () => { assert.equal(GRADOS.length, 5); assert.equal(grado(0), 0); assert.equal(grado(1), 4); let a = 0; for (let r = 0; r <= 1; r += 0.01) { assert.ok(grado(r) >= a); a = grado(r); } });
test('los rivales de principiante pegan y aguantan menos; los tuyos no', () => { const az = crearAzar(4); for (let i = 0; i < 200; i++) { const n = preparaBot(0, 1, az), m = preparaBot(0, 1, az, true), x = preparaBot(1, 10, az); assert.ok(n.destreza <= 0.15 && n.fuerza < 0.7 && n.vigor < 0.9 && n.nivel === 1); assert.ok(m.destreza >= 0.13 && m.destreza < 0.3 && m.fuerza > 0.8 && m.vigor === 1); assert.ok(x.destreza > 0.8 && x.destreza <= 0.95 && x.fuerza === 1 && x.vigor === 1 && x.nivel >= 9 && x.nivel <= 10); } });
const gana = (o, n = 30) => { const az = crearAzar(o.semilla || 9); let g = 0; for (let i = 0; i < n; i++) g += batalla({ mano: 0.1, ...o, mapa: o.mapas[i % o.mapas.length], mago: ORDEN[i % 6], semilla: az.entero(1, 1e9) }).gana; return g / n; };
test('quien nunca ha jugado gana casi todas las primeras batallas', () => { assert.ok(gana({ mapas: ['terraza', 'caldera'], copas: 0, nivel: 1 }) >= 0.9); assert.ok(gana({ mapas: ['muelle', 'oasis'], copas: 20, nivel: 1 }) >= 0.9); assert.ok(gana({ mapas: ['niebla', 'lago'], copas: 0, nivel: 1 }) >= 0.5); });
test('más adelante la misma persona ya no gana siempre', () => { const a = gana({ mapas: ['terraza', 'cumbre'], copas: 500, nivel: 8 }); assert.ok(a < 0.65, `${a}`); });
test('en el competitivo cada liga trae rivales más hábiles y todos son del mismo nivel', () => { let a = 0; for (let l = 0; l <= 160; l++) { const r = retoLiga(l); assert.ok(r >= a && r <= 1, l); a = r; } assert.ok(retoLiga(0) < 0.15); assert.ok(retoLiga(18) < retoLiga(36) - 0.1); const az = crearAzar(8); for (let i = 0; i < 100; i++) for (const r of [0.1, 0.5, 1]) assert.equal(preparaBot(r, 10, az, i % 2 === 0, true).nivel, 10); });
test('en Chispa se gana casi siempre y en Estrella ya no', () => { assert.ok(gana({ mapas: ['terraza', 'muelle'], luces: 0 }, 20) >= 0.9); assert.ok(gana({ mapas: ['terraza', 'muelle'], luces: 40 }, 30) < 0.6); });
