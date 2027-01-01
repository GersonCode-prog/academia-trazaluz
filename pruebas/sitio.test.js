import test from 'node:test';
import assert from 'node:assert/strict';
import { buscarSitio, cajaLetrero } from '../src/nucleo/sitio.js';

const LIMITES = { x0: 10, x1: 710, y0: 0, y1: 1180 };
const mover = (c, { dx, dy }) => ({ x0: c.x0 + dx, x1: c.x1 + dx, y0: c.y0 + dy, y1: c.y1 + dy });
const chocan = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

test('Un letrero que no tapa a nadie se queda en su sitio', () => {
  const caja = cajaLetrero({ x: 300, y: 500, ancho: 120, alto: 60, sube: 90 });
  assert.deepEqual(caja, { x0: 240, x1: 360, y0: 380, y1: 530 });
  assert.deepEqual(buscarSitio(caja, [], LIMITES), { dx: 0, dy: 0 });
  assert.deepEqual(buscarSitio(caja, [cajaLetrero({ x: 300, y: 700, ancho: 120, alto: 60, sube: 40 })], LIMITES), { dx: 0, dy: 0 });
});

test('Lo que cura Lazo y el golpe que llega con él se leen los dos', () => {
  const cura = cajaLetrero({ x: 340, y: 620, ancho: 110, alto: 84, sube: 70 });
  const golpe = cajaLetrero({ x: 320, y: 620, ancho: 160, alto: 100, sube: 90 });
  const p = buscarSitio(golpe, [cura], LIMITES);
  assert.ok(p.dx || p.dy);
  assert.equal(chocan(mover(golpe, p), cura), false);
});

test('Con varios a la vez, el nuevo no tapa a ninguno ni se sale de la pantalla', () => {
  let s = 7;
  const azar = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let vuelta = 0; vuelta < 400; vuelta++) {
    const puestos = [];
    for (let i = 0; i < 4; i++) {
      const ancho = 90 + azar() * 170;
      const caja = cajaLetrero({ x: 10 + ancho / 2 + azar() * (700 - ancho), y: 400 + azar() * 300, ancho, alto: 50 + azar() * 40, sube: 40 + azar() * 60 });
      const final = mover(caja, buscarSitio(caja, puestos, LIMITES));
      for (const o of puestos) assert.equal(chocan(final, o), false);
      assert.ok(final.x0 >= 9.99 && final.x1 <= 710.01 && final.y0 >= -0.01 && final.y1 <= 1180.01);
      puestos.push(final);
    }
  }
});

test('En los duelos, un aviso que se hace a un lado no se mete detrás del tablero', () => {
  const techo = 780;
  const uno = cajaLetrero({ x: 420, y: techo - 60, ancho: 400, alto: 46, sube: 40 });
  const dos = cajaLetrero({ x: 420, y: techo - 60, ancho: 340, alto: 46, sube: 40 });
  const final = mover(dos, buscarSitio(dos, [uno], { ...LIMITES, y1: techo }));
  assert.equal(chocan(final, uno), false);
  assert.ok(final.y1 <= techo);
});

test('Lo que tapa un cartel se corre de lado sin cambiar de altura', () => {
  const cartel = { x0: 16, x1: 418, y0: 420, y1: 640 };
  const numero = cajaLetrero({ x: 300, y: 560, ancho: 110, alto: 60, sube: 56 });
  const p = buscarSitio(numero, [cartel], { x0: 10, x1: 710, y0: Infinity, y1: -Infinity });
  assert.equal(p.dy, 0);
  assert.equal(chocan(mover(numero, p), cartel), false);
  assert.ok(mover(numero, p).x1 <= 710);
});

test('Si ya no cabe en ningún lado, se queda donde iba', () => {
  const caja = cajaLetrero({ x: 360, y: 590, ancho: 300, alto: 60, sube: 40 });
  assert.deepEqual(buscarSitio(caja, [LIMITES], LIMITES), { dx: 0, dy: 0 });
});
