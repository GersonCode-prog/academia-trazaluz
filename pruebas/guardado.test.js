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
  assert.deepEqual({ ...partida }, { ...DE_LA_0_1_0, personaje: 'nima', monedas: 50, armario: [] });
});

test('El hechicero elegido sigue ahí al volver a abrir, y cambiarlo no toca el progreso', async () => {
  const antes = await abrir(DE_LA_0_1_0);
  antes.guardarPartida({ personaje: 'bruno' });
  const { partida } = await abrir();
  assert.equal(partida.personaje, 'bruno');
  assert.deepEqual({ ...partida }, { ...DE_LA_0_1_0, personaje: 'bruno', monedas: 50, armario: [] });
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

test('La ropa de cada hechicero sigue puesta al cerrar, abrir y cambiar de hechicero', async () => {
  const antes = await abrir({ ...DE_LA_0_1_0, personaje: 'coralia' });
  const mezcla = { prenda: 'vitral', tunica: 'farero', botas: 'jardin' };
  antes.ponerRopa(mezcla);
  antes.elegirPersonaje('bruno');

  const juego = await abrir();
  assert.deepEqual(juego.ropaPuesta(), { prenda: 'bruno', tunica: 'bruno', botas: 'bruno' });
  assert.deepEqual(juego.ropaPuesta('coralia'), mezcla);
  juego.elegirPersonaje('coralia');
  assert.deepEqual(juego.ropaPuesta(), mezcla);
  assert.deepEqual(enCaja().pisos, DE_LA_0_1_0.pisos);
});

test('Mirar o mezclar la ropa sin tocar "Listo" no cambia lo guardado', async () => {
  const juego = await abrir({ ...DE_LA_0_1_0, personaje: 'nima', ropa: { nima: { prenda: 'farero', tunica: 'nima', botas: 'nima' } } });
  juego.ropaPuesta().prenda = 'tormenta'; // el guardarropa mezcla sobre esta copia
  juego.guardarPartida();
  assert.equal(juego.ropaPuesta().prenda, 'farero');
  assert.equal(enCaja().ropa.nima.prenda, 'farero');

  const elegida = { prenda: 'vitral', tunica: 'vitral', botas: 'vitral' };
  juego.ponerRopa(elegida);
  elegida.prenda = 'tormenta'; // seguir mezclando después de guardar tampoco
  assert.equal(juego.ropaPuesta().prenda, 'vitral');
});

test('Con la ropa guardada dañada, cada hechicero sale con la suya', async () => {
  const suya = { prenda: 'tadeo', tunica: 'tadeo', botas: 'tadeo' };
  for (const ropa of [null, 'vitral', 7, [], { tadeo: null }, { tadeo: 'vitral' }, { tadeo: {} }, { tadeo: { prenda: 4, tunica: null } }]) {
    const juego = await abrir({ ...DE_LA_0_1_0, personaje: 'tadeo', ropa });
    assert.equal(juego.partida.nombre, 'Luz');
    assert.deepEqual(juego.ropaPuesta(), suya, JSON.stringify(ropa));
  }
});

test('Empezar de cero también quita la ropa puesta y el nombre prestado', async () => {
  const juego = await abrir({ ...DE_LA_0_1_0, nombre: 'Nima', nombrePrestado: true, personaje: 'nima' });
  juego.ponerRopa({ prenda: 'vitral', tunica: 'vitral', botas: 'vitral' });
  juego.borrarPartida();
  assert.equal('ropa' in enCaja(), false);
  assert.equal('nombrePrestado' in enCaja(), false);
  juego.elegirPersonaje('nima');
  juego.empezarPartida({ nombre: 'Luz', companero: 'roco' });
  juego.elegirPersonaje('bruno');
  assert.equal(enCaja().nombre, 'Luz');
});

test('Las monedas y la ropa comprada siguen ahí al cerrar, abrir y cambiar de hechicero', async () => {
  const antes = await abrir({ ...DE_LA_0_1_0, personaje: 'coralia', monedas: 500, armario: [] });
  assert.equal(antes.comprarRopa({ prenda: 'vitral', tunica: 'coralia', botas: 'coralia' }, ['prenda']).ok, true);
  antes.cobrarDuelo({ gana: true, nota: 80 });

  const juego = await abrir();
  assert.equal(juego.partida.monedas, 500 - 320 + 80);
  assert.deepEqual(juego.partida.armario, ['vitral.prenda']);
  assert.equal(juego.ropaPuesta().prenda, 'vitral');
  juego.elegirPersonaje('bruno');
  assert.equal(juego.esMia('vitral', 'prenda'), true);
  assert.equal(juego.esMia('coralia', 'prenda'), false, 'la ropa propia de Coralia solo es gratis para ella');
  assert.equal(juego.ropaPuesta().prenda, 'bruno', 'comprar no viste a los demás');
});

test('Una partida del turno 2 recibe sus monedas y su ropa una sola vez, aunque se abra muchas veces', async () => {
  const mezcla = { prenda: 'tormenta', tunica: 'nima', botas: 'farero' };
  caja.set(CLAVE, JSON.stringify({ ...DE_LA_0_1_0, personaje: 'nima', ropa: { nima: mezcla } }));
  for (let i = 0; i < 3; i++) {
    const juego = await abrir();
    assert.equal(juego.partida.monedas, 50);
    assert.deepEqual([...juego.partida.armario].sort(), ['farero.botas', 'tormenta.prenda']);
    assert.deepEqual(juego.ropaPuesta(), mezcla);
    if (i) juego.guardarPartida(); // la primera vez se cierra sin guardar nada
  }
  // Gastarlas no hace que vuelvan a llegar.
  (await abrir()).guardarPartida({ monedas: 0 });
  assert.equal((await abrir()).partida.monedas, 0);
});

test('Una partida del turno 3 abre igual: con su varita de latón, sin accesorios ni meta', async () => {
  const vieja = { ...DE_LA_0_1_0, personaje: 'nima', monedas: 310, armario: ['vitral.prenda', 'vitral.tunica'], ropa: { nima: { prenda: 'vitral', tunica: 'vitral', botas: 'nima' } } };
  const juego = await abrir(vieja);
  assert.deepEqual({ ...juego.partida }, vieja);
  assert.deepEqual(juego.extrasPuestos(), { varita: 'laton', accesorios: {} });
  assert.equal(juego.verMeta(), null);
  assert.deepEqual(juego.misDuelos(), { jugados: 0, ganados: 0, racha: 0, mejorRacha: 0 });
});

test('Varita, animal, accesorios, meta y racha siguen ahí al cerrar y abrir', async () => {
  const antes = await abrir({ ...DE_LA_0_1_0, personaje: 'tadeo', monedas: 3000, armario: [] });
  antes.comprarArticulos(['varita.vidrio']);
  antes.comprarArticulos(['animal.lumbre']);
  antes.comprarArticulos(['accesorio.alas']);
  antes.ponerMeta(['accesorio.globo']);
  antes.cobrarMago({ gana: true }, { pago: 70 });
  const juego = await abrir();
  assert.deepEqual(juego.extrasPuestos(), { varita: 'vidrio', accesorios: { espalda: 'alas' } });
  assert.equal(juego.partida.companero, 'lumbre');
  assert.equal(juego.verMeta().nombre, 'Globo de viaje');
  assert.equal(juego.misDuelos().racha, 1);
  assert.equal(juego.partida.monedas, 3000 - 650 - 900 - 480 + 70);
  // Empezar de cero no deja nada de eso.
  juego.borrarPartida();
  for (const k of ['varita', 'accesorios', 'meta', 'duelos', 'diaGanado', 'sabeDuelo', 'ropa']) assert.equal(k in enCaja(), false, k);
});

test('Salirse de un duelo de magos queda guardado, también en una partida que nunca había jugado uno', async () => {
  const antes = await abrir({ ...DE_LA_0_1_0, personaje: 'tadeo', monedas: 120, armario: [] });
  antes.abandonarMago();
  const juego = await abrir();
  assert.deepEqual(juego.misDuelos(), { jugados: 1, ganados: 0, racha: 0, mejorRacha: 0 });
  assert.equal(juego.partida.monedas, 120);
  assert.equal('diaGanado' in enCaja(), false, 'no gasta la primera victoria del día');
});

test('Lo que se guardó pero no es suyo no se usa: ni la varita, ni el animal, ni los accesorios', async () => {
  const juego = await abrir({ ...DE_LA_0_1_0, personaje: 'nima', companero: 'vela', monedas: 0, armario: ['varita.coral'], varita: 'tormenta', accesorios: { nima: { cabeza: 'corona' } } });
  assert.equal(juego.partida.companero, 'tizne');
  assert.deepEqual(juego.extrasPuestos(), { varita: 'laton', accesorios: {} });
  for (const varita of [null, 7, {}, 'toString', 'otra']) assert.equal((await abrir({ ...DE_LA_0_1_0, varita })).varitaPuesta(), 'laton');
});

test('Los cuatro hechizos: los de siempre mientras no se aprenda Lazo, y cambiarlos se recuerda', async () => {
  const siempre = ['chispa', 'halo', 'eco', 'prisma'];
  const juego = await abrir(DE_LA_0_1_0);
  assert.deepEqual(juego.misHechizos(), siempre);
  assert.equal(juego.cambiarHechizo('eco', 'lazo'), false, 'todavía no sabe Lazo');
  assert.equal(juego.partida.hechizos, undefined);
  juego.guardarPartida({ sabeLazo: true });
  assert.deepEqual(juego.misHechizos(), siempre, 'aprenderlo no cambia nada por su cuenta');
  assert.deepEqual(juego.hechizosFuera(), ['lazo']);
  assert.equal(juego.cambiarHechizo('chispa', 'lazo'), false, 'Chispa va siempre');
  assert.equal(juego.cambiarHechizo('halo', 'eco'), false, 'ese ya va');
  assert.equal(juego.cambiarHechizo('eco', 'lazo'), true);
  const otra = await abrir();
  assert.deepEqual(otra.misHechizos(), ['chispa', 'halo', 'prisma', 'lazo']);
  assert.deepEqual(otra.hechizosFuera(), ['eco']);
  assert.equal(otra.partida.pisos.biblioteca.nota, 81);
});

test('Una lista de hechizos dañada no deja a nadie sin duelo', async () => {
  for (const hechizos of ['lazo', [], [null, 3], ['lazo', 'lazo'], { a: 1 }, ['halo', 'eco', 'prisma', 'lazo']]) {
    for (const sabeLazo of [undefined, true]) {
      const { misHechizos } = await abrir({ ...DE_LA_0_1_0, hechizos, sabeLazo });
      const van = misHechizos();
      assert.equal(new Set(van).size, 4, JSON.stringify(hechizos));
      assert.ok(van.includes('chispa'));
      if (!sabeLazo) assert.ok(!van.includes('lazo'));
    }
  }
});

test('Los hechizos elegidos son los mismos con cualquier hechicero, y empezar de cero los olvida', async () => {
  const juego = await abrir({ ...DE_LA_0_1_0, sabeLazo: true, hechizos: ['chispa', 'halo', 'eco', 'lazo'] });
  juego.elegirPersonaje('bruno');
  assert.deepEqual((await abrir()).misHechizos(), ['chispa', 'halo', 'eco', 'lazo']);
  const otra = await abrir();
  otra.borrarPartida();
  const nueva = await abrir();
  assert.deepEqual(nueva.misHechizos(), ['chispa', 'halo', 'eco', 'prisma']);
  assert.equal(nueva.sabeHechizo('lazo'), false);
  assert.ok(!('hechizos' in enCaja()) && !('sabeLazo' in enCaja()));
});
