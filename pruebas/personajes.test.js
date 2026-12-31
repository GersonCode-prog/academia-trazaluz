import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ORDEN_PERSONAJES, PERSONAJES, PERSONAJE_INICIAL } from '../src/datos/personajes.js';
import { ponerAlDia } from '../src/nucleo/guardado.js';

const medidas = (clave) => {
  const svg = readFileSync(new URL(`../src/arte/${clave}.svg`, import.meta.url), 'utf8');
  return ['width', 'height'].map((m) => Number(svg.match(new RegExp(`${m}="([\\d.]+)"`))[1]));
};

test('Hay cuatro hechiceros y cada uno tiene sus tres dibujos con la medida correcta', () => {
  assert.deepEqual([...ORDEN_PERSONAJES].sort(), Object.keys(PERSONAJES).sort());
  assert.equal(ORDEN_PERSONAJES.length, 4);
  for (const id of ORDEN_PERSONAJES) {
    const p = PERSONAJES[id];
    assert.equal(p.id, id);
    assert.ok(p.nombre && p.oficio && p.detalle);
    assert.deepEqual(medidas(p.frente), [300, 440], `${id} de frente`);
    assert.deepEqual(medidas(p.espalda), [250, 350], `${id} de espalda`);
    assert.deepEqual(medidas(p.brazo), [140, 190], `brazo de ${id}`);
  }
});

test('Una partida de antes queda como Nima y conserva su progreso', () => {
  const vieja = { version: 1, nombre: 'Luz', companero: 'gota', practica: true, pisos: { biblioteca: { nota: 81 } } };
  const p = ponerAlDia(structuredClone(vieja));
  assert.equal(PERSONAJE_INICIAL, 'nima');
  assert.deepEqual(p, { ...vieja, personaje: 'nima', monedas: 50, armario: [] });
});

test('Se respeta el hechicero elegido, uno desconocido vuelve a Nima y sin partida no hay ninguno', () => {
  assert.equal(ponerAlDia({ nombre: 'Luz', personaje: 'bruno' }).personaje, 'bruno');
  assert.equal(ponerAlDia({ nombre: 'Luz', personaje: 'otro' }).personaje, 'nima');
  assert.equal(ponerAlDia({ nombre: 'Luz', personaje: 'toString' }).personaje, 'nima');
  assert.equal(ponerAlDia({ nombre: '', personaje: null }).personaje, null);
  assert.equal(ponerAlDia({ nombre: '', personaje: 'tadeo' }).personaje, 'tadeo');
});

test('Los nombres de los hechiceros caben donde se escribe el nombre de quien juega', () => {
  // Quien no escribe nombre usa el de su hechicero, y el campo admite 12 letras.
  for (const id of ORDEN_PERSONAJES) assert.ok(PERSONAJES[id].nombre.length <= 12, id);
});

test('Los dibujos de los hechiceros no dependen de nada de afuera ni repiten nombres internos', () => {
  for (const id of ORDEN_PERSONAJES) {
    for (const parte of ['frente', 'espalda', 'brazo']) {
      const clave = PERSONAJES[id][parte];
      const svg = readFileSync(new URL(`../src/arte/${clave}.svg`, import.meta.url), 'utf8');
      assert.doesNotMatch(svg, /<script|<image|<foreignObject|<text|href="(?!#)|url\((?!#)/, clave);
      const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
      assert.equal(new Set(ids).size, ids.length, `${clave}: id repetido`);
      for (const [, usado] of svg.matchAll(/(?:url\(#|href="#)([^)"]+)/g)) assert.ok(ids.includes(usado), `${clave}: falta ${usado}`);
    }
  }
});
