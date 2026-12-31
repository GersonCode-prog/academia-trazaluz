import test from 'node:test';
import assert from 'node:assert/strict';

// Un teléfono de mentira: lo que el juego guarda queda en "caja".
const CLAVE = 'trazaluz.v1';
const caja = new Map();
globalThis.localStorage = {
  getItem: (k) => caja.get(k) ?? null,
  setItem: (k, v) => { caja.set(k, String(v)); },
};

// Cada llamada es como volver a abrir el juego, con la memoria limpia.
let vez = 0;
const abrir = async (guardado) => {
  if (guardado !== undefined) caja.set(CLAVE, typeof guardado === 'string' ? guardado : JSON.stringify(guardado));
  const juego = await import(`../src/nucleo/guardado.js?vez=${++vez}`);
  await juego.cargarPartida();
  return juego;
};
const enCaja = () => JSON.parse(caja.get(CLAVE));

const DE_LA_0_1_0 = {
  version: 1,
  nombre: 'Luz',
  companero: 'gota',
  practica: true,
  pisos: { biblioteca: { nota: 81, rango: 'Brillante', precision: 80, tiempo: 64 } },
  ajustes: { musica: false, efectos: true, vibracion: false, ritmo: 'dificil' },
};

test('La primera vez no hay nombre, hechicero ni compañero', async () => {
  caja.clear();
  const { partida } = await abrir();
  assert.equal(partida.nombre, '');
  assert.equal(partida.personaje, null);
  assert.equal(partida.companero, null);
});

test('Una partida de la 0.1.0 abre como Nima, sin perder notas, compañero ni ajustes', async () => {
  const { partida } = await abrir(DE_LA_0_1_0);
  assert.deepEqual({ ...partida }, { ...DE_LA_0_1_0, personaje: 'nima' });
});

test('El hechicero elegido sigue ahí al volver a abrir, y cambiarlo no toca el progreso', async () => {
  const antes = await abrir(DE_LA_0_1_0);
  antes.guardarPartida({ personaje: 'bruno' });
  const { partida } = await abrir();
  assert.equal(partida.personaje, 'bruno');
  assert.deepEqual({ ...partida }, { ...DE_LA_0_1_0, personaje: 'bruno' });
});

test('Si se cierra el juego antes de escribir el nombre, se recuerda el hechicero', async () => {
  caja.clear();
  (await abrir()).guardarPartida({ personaje: 'coralia' });
  const { partida } = await abrir();
  assert.equal(partida.nombre, '');
  assert.equal(partida.personaje, 'coralia');
});

test('Empezar de cero borra todo menos los ajustes', async () => {
  const juego = await abrir({ ...DE_LA_0_1_0, personaje: 'tadeo' });
  juego.borrarPartida();
  for (const p of [juego.partida, enCaja()]) {
    assert.equal(p.nombre, '');
    assert.equal(p.personaje, null);
    assert.equal(p.companero, null);
    assert.equal(p.practica, false);
    assert.deepEqual(p.pisos, {});
    assert.deepEqual(p.ajustes, DE_LA_0_1_0.ajustes);
  }
});

test('Solo se guarda una nota si es mejor que la anterior', async () => {
  const juego = await abrir(DE_LA_0_1_0);
  assert.equal(juego.guardarNota('biblioteca', { nota: 60, rango: 'Tenue', precision: 50, tiempo: 90 }), false);
  assert.equal(enCaja().pisos.biblioteca.nota, 81);
  assert.equal(juego.guardarNota('biblioteca', { nota: 92, rango: 'Radiante', precision: 95, tiempo: 50 }), true);
  assert.equal(enCaja().pisos.biblioteca.nota, 92);
});

test('Con datos dañados o de otra versión se empieza de cero, sin errores', async () => {
  for (const malo of ['{"version":1,"nomb', 'null', '[]', '{"version":99,"nombre":"X"}']) {
    const { partida } = await abrir(malo);
    assert.equal(partida.nombre, '', malo);
    assert.equal(partida.personaje, null, malo);
  }
});

test('El nombre cambia con el hechicero solo si salió de él', async () => {
  caja.clear();
  const juego = await abrir();
  juego.elegirPersonaje('nima');
  juego.empezarPartida({ nombre: '  ', companero: 'gota' });
  assert.equal(juego.partida.nombre, 'Nima');
  const otra = await abrir(); // también después de cerrar y abrir
  otra.elegirPersonaje('bruno');
  assert.equal(enCaja().nombre, 'Bruno');

  caja.clear();
  const escrito = await abrir();
  escrito.elegirPersonaje('nima');
  escrito.empezarPartida({ nombre: ' Luz ', companero: 'roco' });
  escrito.elegirPersonaje('tadeo');
  assert.equal(enCaja().nombre, 'Luz');
  assert.equal(enCaja().personaje, 'tadeo');
  assert.equal(enCaja().companero, 'roco');
});
