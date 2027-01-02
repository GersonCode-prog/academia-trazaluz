// Los mapas cambian cada dos horas y salen todos.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPAS } from '../src/nucleo/mapas.js';
import { MODOS } from '../src/nucleo/modos.js';
import { HORAS, enPalabras, faltaCambio, mapaDe, mapaQueSigue, turnoDe } from '../src/nucleo/turnos.js';
const T = HORAS * 36e5, T0 = Math.floor(Date.UTC(2027, 0, 2) / T) * T;

test('cada modo tiene al menos cuatro mapas y no se repiten los nombres', () => { for (const modo of Object.keys(MODOS)) assert.ok(Object.values(MAPAS).filter((m) => m.modo === modo).length >= 4, modo); assert.equal(new Set(Object.values(MAPAS).map((m) => m.nombre)).size, Object.keys(MAPAS).length); });
test('el mapa dura el turno completo y cambia al terminar', () => { for (const modo of Object.keys(MODOS)) for (let i = 0; i < 400; i++) { const a = mapaDe(modo, T0 + i * T); assert.equal(MAPAS[a].modo, modo); assert.equal(mapaDe(modo, T0 + i * T + T - 1), a); assert.equal(mapaQueSigue(modo, T0 + i * T + 5), mapaDe(modo, T0 + (i + 1) * T)); assert.notEqual(mapaDe(modo, T0 + (i + 1) * T), a, `${modo} repite en ${i}`); } });
test('en cada vuelta salen todos una vez', () => { for (const modo of Object.keys(MODOS)) { const n = Object.values(MAPAS).filter((m) => m.modo === modo).length, v = Math.ceil(turnoDe(T0) / n) * n; for (let k = 0; k < 60; k++) assert.equal(new Set(Array.from({ length: n }, (_, i) => mapaDe(modo, (v + k * n + i) * T))).size, n); } });
test('no sale siempre en el mismo orden', () => { const n = Object.values(MAPAS).filter((m) => m.modo === 'faro').length, v = Math.ceil(turnoDe(T0) / n) * n; assert.ok(new Set(Array.from({ length: 30 }, (_, k) => Array.from({ length: n }, (_, i) => mapaDe('faro', (v + k * n + i) * T)).join())).size > 5); });
test('lo que falta se dice en palabras', () => { assert.equal(faltaCambio(T0), T); assert.equal(faltaCambio(T0 + T - 1), 1); assert.equal(enPalabras(T), `${HORAS} h`); assert.equal(enPalabras(T - 60e3 * 37), '1 h 23 min'); assert.equal(enPalabras(60e3 * 60), '1 h'); assert.equal(enPalabras(60e3 * 59.2), '1 h'); assert.equal(enPalabras(60e3 * 12), '12 min'); assert.equal(enPalabras(1), '1 min'); });
