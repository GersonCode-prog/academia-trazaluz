import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dibujoBrazo, dibujoEspalda, dibujoFrente, dibujoPieza } from '../src/arte/vestuario.js';
import { BOTAS, CAPAS, TUNICAS } from '../src/arte/ropa.js';
import { ORDEN_PERSONAJES } from '../src/datos/personajes.js';
import { CONJUNTOS, ORDEN_CONJUNTOS, ORDEN_RANURAS } from '../src/datos/ropa.js';
import { borrarPartida, partida, ponerRopa, ropaPuesta } from '../src/nucleo/guardado.js';

const archivo = (clave) => readFileSync(new URL(`../src/arte/${clave}.svg`, import.meta.url), 'utf8');
const todo = (c) => ({ prenda: c, tunica: c, botas: c });

test('Con su propia ropa, cada hechicero sale igual que el dibujo aprobado', () => {
  for (const id of ORDEN_PERSONAJES) {
    assert.equal(dibujoFrente(id, todo(id)), archivo(`personajes/${id}-frente`), `${id} de frente`);
    assert.equal(dibujoBrazo(id, todo(id)), archivo(`personajes/${id}-brazo`), `brazo de ${id}`);
    if (id !== 'nima') assert.equal(dibujoEspalda(id, todo(id)), archivo(`personajes/${id}-espalda`), `${id} de espalda`);
  }
  // La espalda de Nima se dibujó a mano: se comparan sus formas, en orden.
  const formas = (svg) => [...svg.replace(/<defs>[\s\S]*?<\/defs>/, '').replaceAll('#cap)', '#tela)').replaceAll('#pel)', '#pelo)').matchAll(/<(?:path|circle|ellipse)[^>]*>/g)]
    .map(([forma]) => forma.replace(/\s+\/>/, '/>'));
  assert.deepEqual(formas(dibujoEspalda('nima', todo('nima'))), formas(archivo('estudiante-cuerpo')));
});

test('Hay doce conjuntos con nombre, detalle y sus tres piezas dibujadas', () => {
  assert.equal(ORDEN_CONJUNTOS.length, 12);
  for (const piezas of [CAPAS, TUNICAS, BOTAS]) assert.deepEqual(Object.keys(piezas), ORDEN_CONJUNTOS);
  for (const id of ORDEN_PERSONAJES) assert.ok(CONJUNTOS[id], `falta la ropa propia de ${id}`);
  const nombres = ORDEN_CONJUNTOS.flatMap((c) => [CONJUNTOS[c].nombre, ...ORDEN_RANURAS.map((r) => CONJUNTOS[c].piezas[r])]);
  assert.ok(nombres.every(Boolean));
  assert.equal(new Set(nombres).size, nombres.length, 'nombre repetido');
  for (const c of ORDEN_CONJUNTOS) assert.ok(CONJUNTOS[c].detalle.length <= 45, `${c}: el detalle debe caber en una línea`);
});

test('Cualquier mezcla le queda a los cuatro, sin piezas rotas', () => {
  const sano = (svg, cual) => {
    assert.doesNotMatch(svg, /undefined|NaN|null|<script|<image|<text|href=/, cual);
    const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, `${cual}: id repetido`);
    for (const [, usado] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(usado), `${cual}: falta ${usado}`);
  };
  for (const id of ORDEN_PERSONAJES) {
    for (const prenda of ORDEN_CONJUNTOS) {
      for (const tunica of ORDEN_CONJUNTOS) {
        const ropa = { prenda, tunica, botas: ORDEN_CONJUNTOS[(ORDEN_CONJUNTOS.indexOf(tunica) + 3) % ORDEN_CONJUNTOS.length] };
        const cual = `${id} con ${Object.values(ropa)}`;
        sano(dibujoFrente(id, ropa), cual);
        sano(dibujoEspalda(id, ropa), cual);
        sano(dibujoBrazo(id, ropa), cual);
      }
    }
  }
  for (const c of ORDEN_CONJUNTOS) for (const r of ['conjunto', ...ORDEN_RANURAS]) sano(dibujoPieza(r, c), `${r} de ${c}`);
});

test('Cada hechicero recuerda su ropa, y lo que falte o no exista es la suya', () => {
  Object.assign(partida, { nombre: 'Luz', personaje: 'bruno', practica: true });
  assert.deepEqual(ropaPuesta(), todo('bruno')); // partida de antes: no tiene "ropa"
  ponerRopa({ prenda: 'vitral', tunica: 'bruno', botas: 'farero' });
  assert.deepEqual(ropaPuesta('bruno'), { prenda: 'vitral', tunica: 'bruno', botas: 'farero' });
  assert.deepEqual(ropaPuesta('nima'), todo('nima'));
  ponerRopa(todo('jardin'), 'nima');
  assert.equal(ropaPuesta('bruno').prenda, 'vitral');
  assert.equal(partida.practica, true);
  partida.ropa.nima = { prenda: 'otra', tunica: 'toString', botas: 'tormenta' };
  assert.deepEqual(ropaPuesta('nima'), { prenda: 'nima', tunica: 'nima', botas: 'tormenta' });
  borrarPartida();
  assert.deepEqual(ropaPuesta('bruno'), todo('bruno'));
});
