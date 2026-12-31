import test from 'node:test';
import assert from 'node:assert/strict';
import { cobrar, comprar, PAGO, pagoDuelo, pagoMago, saldo, sumarExtras, TOPE } from '../src/nucleo/monedas.js';
import { CLAVES_ROPA, CONJUNTOS, ORDEN_CONJUNTOS, ORDEN_RANURAS } from '../src/datos/ropa.js';
import { borrarPartida, cobrarDuelo, comprarRopa, esMia, partida, ponerAlDia, ropaPuesta } from '../src/nucleo/guardado.js';

const todo = (c) => ({ prenda: c, tunica: c, botas: c });
const precios = ORDEN_CONJUNTOS.flatMap((c) => ORDEN_RANURAS.map((r) => CONJUNTOS[c].precios[r]));

test('Un duelo ganado da tantas monedas como la nota, y perder también da algo', () => {
  assert.deepEqual(pagoDuelo({ gana: true, nota: 82 }), { duelo: 82, premio: 0, total: 82 });
  assert.deepEqual(pagoDuelo({ gana: true, nota: 82, primera: true }), { duelo: 82, premio: PAGO.premio, total: 82 + PAGO.premio });
  assert.equal(pagoDuelo({ gana: true, nota: 3 }).total, PAGO.minimo);
  // Perder nunca conviene más que ganar, ni da el premio del piso.
  assert.deepEqual(pagoDuelo({ gana: false, nota: 0, primera: true }), { duelo: PAGO.perder, premio: 0, total: PAGO.perder });
  assert.ok(PAGO.perder < PAGO.minimo);
});

test('La primera compra se alcanza en dos o tres duelos, no en uno', () => {
  const barata = Math.min(...precios);
  assert.ok(barata > pagoDuelo({ gana: true, nota: 100, primera: true }).total, 'ni con el mejor primer duelo');
  const dos = pagoDuelo({ gana: true, nota: 60, primera: true }).total + pagoDuelo({ gana: true, nota: 60 }).total;
  assert.ok(dos >= barata, 'dos duelos con nota de 60');
  const tres = pagoDuelo({ gana: false }).total + pagoDuelo({ gana: true, nota: 50, primera: true }).total + pagoDuelo({ gana: true, nota: 50 }).total;
  assert.ok(tres >= barata, 'perder uno y ganar dos con nota de 50');
});

test('Todas las piezas tienen precio entero y mayor que cero', () => {
  assert.equal(precios.length, ORDEN_CONJUNTOS.length * 3);
  for (const p of precios) assert.ok(Number.isInteger(p) && p > 0);
  assert.equal(new Set(CLAVES_ROPA).size, precios.length);
});

test('Un duelo de magos paga según el rival, la racha y la sorpresa', () => {
  assert.deepEqual(pagoMago({ gana: true, pago: 70, racha: 1 }), { duelo: 70, premio: 0, total: 70 });
  assert.equal(pagoMago({ gana: true, pago: 70, racha: 3 }).premio, 2 * PAGO.racha);
  assert.equal(pagoMago({ gana: true, pago: 70, racha: 500 }).premio, PAGO.rachaTope * PAGO.racha, 'la racha tiene tope');
  assert.equal(pagoMago({ gana: true, pago: 40, racha: 2, sorpresa: true }).total, 40 + PAGO.racha + PAGO.sorpresa);
  // Perder da lo mismo contra cualquiera, y siempre menos que ganar.
  assert.deepEqual(pagoMago({ gana: false, pago: 110, racha: 0, sorpresa: true }), { duelo: PAGO.perder, premio: 0, total: PAGO.perder });
});

test('Los accesorios suman unas monedas, cada uno a su manera', () => {
  const pago = { duelo: 70, premio: 0, total: 70 };
  const con = (extra, resumen) => sumarExtras(pago, [extra], resumen).extra;
  assert.equal(con({ tipo: 'parte', valor: 0.1 }, { gana: true }), 7);
  assert.deepEqual([con({ tipo: 'ganar', valor: 15 }, { gana: true }), con({ tipo: 'ganar', valor: 15 }, { gana: false })], [15, 0]);
  assert.deepEqual([con({ tipo: 'perder', valor: 15 }, { gana: true }), con({ tipo: 'perder', valor: 15 }, { gana: false })], [0, 15]);
  assert.deepEqual([4, 40].map((perfectos) => con({ tipo: 'perfectos', valor: 1, tope: 15 }, { gana: true, perfectos })), [4, 15]);
  assert.deepEqual([4, 5].map((cadena) => con({ tipo: 'cadena', valor: 10, desde: 5 }, { gana: true, cadena })), [0, 10]);
  assert.equal(con({ tipo: 'choques', valor: 8 }, { gana: false, choques: 2 }), 16);
  assert.deepEqual([true, false].map((primeraDelDia) => con({ tipo: 'diaria' }, { gana: true, primeraDelDia })), [70, 0]);
  assert.equal(con({ tipo: 'diaria' }, { gana: false, primeraDelDia: true }), 0);
  // Se suman entre sí, y lo desconocido no rompe la cuenta.
  assert.deepEqual(sumarExtras(pago, [{ tipo: 'ganar', valor: 15 }, { tipo: 'otra' }, undefined], { gana: true }), { duelo: 70, premio: 0, extra: 15, total: 85 });
});

test('El saldo nunca es negativo, con decimales ni pasa del tope', () => {
  for (const malo of [undefined, null, NaN, Infinity, -1, -500, 'abc', '40', {}, []]) assert.equal(saldo(malo), 0, String(malo));
  assert.equal(saldo(12.9), 12);
  assert.equal(saldo(TOPE + 1), TOPE);
  assert.equal(cobrar({ monedas: 10, armario: [] }, -50).monedas, 10);
  assert.equal(cobrar({ monedas: TOPE, armario: [] }, 90).monedas, TOPE);
});

test('Comprar descuenta el precio, y sin saldo no cambia nada', () => {
  const cuenta = Object.freeze({ monedas: 200, armario: Object.freeze([]) });
  const compra = comprar(cuenta, [{ clave: 'a', precio: 160 }]);
  assert.equal(compra.ok, true);
  assert.deepEqual(compra.cuenta, { monedas: 40, armario: ['a'] });
  const no = comprar(compra.cuenta, [{ clave: 'b', precio: 41 }]);
  assert.deepEqual([no.ok, no.motivo, no.faltan], [false, 'saldo', 1]);
  assert.equal(no.cuenta, compra.cuenta);
  assert.equal(comprar(compra.cuenta, [{ clave: 'b', precio: 40 }]).cuenta.monedas, 0);
});

test('Nada se cobra dos veces: ni lo que ya se tiene ni lo repetido en la misma compra', () => {
  const cuenta = { monedas: 500, armario: ['a'] };
  assert.equal(comprar(cuenta, [{ clave: 'a', precio: 100 }]).motivo, 'repetido');
  assert.equal(comprar(cuenta, []).ok, false);
  const c = comprar(cuenta, [{ clave: 'a', precio: 100 }, { clave: 'b', precio: 60 }, { clave: 'b', precio: 60 }]);
  assert.deepEqual([c.total, c.cuenta], [60, { monedas: 440, armario: ['a', 'b'] }]);
});

test('Un precio dañado no regala nada ni suma monedas', () => {
  for (const precio of [0, -50, NaN, undefined, 1.5, '10']) {
    const c = comprar({ monedas: 100, armario: [] }, [{ clave: 'a', precio }]);
    assert.deepEqual([c.ok, c.cuenta], [false, { monedas: 100, armario: [] }], String(precio));
  }
});

test('La ropa propia es gratis; la comprada queda puesta y les sirve a todos', () => {
  borrarPartida();
  Object.assign(partida, { nombre: 'Luz', personaje: 'nima', monedas: 400 });
  for (const r of ORDEN_RANURAS) {
    assert.equal(esMia('nima', r), true);
    assert.equal(esMia('coralia', r), false);
    assert.equal(esMia('vitral', r), false);
  }
  assert.equal(comprarRopa({ ...todo('nima'), prenda: 'vitral' }, ['prenda']).ok, true);
  assert.equal(partida.monedas, 400 - CONJUNTOS.vitral.precios.prenda);
  assert.deepEqual(ropaPuesta(), { prenda: 'vitral', tunica: 'nima', botas: 'nima' });
  assert.equal(esMia('vitral', 'prenda', 'bruno'), true);
  assert.equal(esMia('nima', 'prenda', 'bruno'), false);
  // El segundo intento, por ejemplo con un doble toque, no cobra otra vez.
  const queda = partida.monedas;
  assert.equal(comprarRopa({ ...todo('nima'), prenda: 'vitral' }, ['prenda']).motivo, 'repetido');
  assert.equal(partida.monedas, queda);
  // Lo que no alcanza ni se compra ni se pone.
  assert.equal(comprarRopa(todo('tormenta'), ORDEN_RANURAS).motivo, 'saldo');
  assert.equal(partida.monedas, queda);
  assert.deepEqual(ropaPuesta(), { prenda: 'vitral', tunica: 'nima', botas: 'nima' });
});

test('Completar un conjunto solo cobra las piezas que faltan', () => {
  borrarPartida();
  Object.assign(partida, { nombre: 'Luz', personaje: 'tadeo', monedas: 1000, armario: ['farero.botas'] });
  const { prenda, tunica } = CONJUNTOS.farero.precios;
  assert.equal(comprarRopa(todo('farero'), ORDEN_RANURAS).total, prenda + tunica);
  assert.equal(partida.monedas, 1000 - prenda - tunica);
  assert.deepEqual(ropaPuesta(), todo('farero'));
});

test('Cobrar un duelo suma a lo guardado, y empezar de cero lo borra', () => {
  borrarPartida();
  partida.personaje = 'bruno';
  assert.equal(cobrarDuelo({ gana: true, nota: 70 }, true).total, 70 + PAGO.premio);
  cobrarDuelo({ gana: false, nota: 0 });
  assert.equal(partida.monedas, 70 + PAGO.premio + PAGO.perder);
  partida.armario = ['vitral.botas'];
  borrarPartida();
  assert.equal(partida.monedas, 0);
  assert.deepEqual(partida.armario, []);
});

test('Las partidas de antes de las monedas conservan lo que llevaban puesto y cobran sus pisos ganados', () => {
  const p = ponerAlDia({
    nombre: 'Luz', personaje: 'nima', pisos: { biblioteca: { nota: 70 } },
    ropa: { nima: { prenda: 'vitral', tunica: 'nima', botas: 'bruno' }, tadeo: { prenda: 'tadeo', tunica: 'otra', botas: 'vitral' }, bruno: null },
  });
  assert.deepEqual([...p.armario].sort(), ['bruno.botas', 'vitral.botas', 'vitral.prenda']);
  assert.equal(p.monedas, PAGO.premio);
  // Solo pasa una vez: al volver a abrir no se regala nada más.
  const otra = ponerAlDia(structuredClone({ ...p, ropa: { nima: todo('jardin') } }));
  assert.deepEqual(otra.armario, p.armario);
  assert.equal(otra.monedas, p.monedas);
});

test('Con las monedas o la ropa comprada dañadas, la partida abre igual', () => {
  for (const malo of [null, 'x', 7, {}, ['nada', 4, null, 'vitral.sombrero']]) {
    const p = ponerAlDia({ nombre: 'Luz', personaje: 'nima', monedas: -30, armario: malo });
    assert.deepEqual([p.monedas, p.armario], [0, []], JSON.stringify(malo));
  }
  assert.deepEqual(ponerAlDia({ nombre: 'Luz', personaje: 'nima', monedas: 5, armario: ['vitral.botas', 'vitral.botas'] }).armario, ['vitral.botas']);
});

test('En muchas partidas al azar las cuentas siempre cuadran', () => {
  // Azar con semilla: si falla, falla siempre igual.
  let semilla = 20261231;
  const azar = () => { semilla = (semilla * 1103515245 + 12345) % 2147483648; return semilla / 2147483648; };
  const uno = (lista) => lista[Math.floor(azar() * lista.length)];
  const precio = (clave) => { const [c, r] = clave.split('.'); return CONJUNTOS[c].precios[r]; };
  for (let vuelta = 0; vuelta < 60; vuelta++) {
    borrarPartida();
    Object.assign(partida, { nombre: 'Luz', personaje: 'nima' });
    let ganado = 0;
    for (let i = 0; i < 80; i++) {
      if (azar() < 0.5) ganado += cobrarDuelo({ gana: azar() < 0.7, nota: Math.round(azar() * 100) }, i === 0).total;
      else {
        partida.personaje = uno(['nima', 'coralia', 'tadeo', 'bruno']);
        const mezcla = Object.fromEntries(ORDEN_RANURAS.map((r) => [r, uno(ORDEN_CONJUNTOS)]));
        const antes = structuredClone({ ...partida });
        const compra = comprarRopa(mezcla, uno([ORDEN_RANURAS, ['prenda'], ['tunica'], ['botas']]));
        if (!compra.ok) assert.deepEqual({ ...partida }, antes, 'una compra que no se hizo no cambia nada');
      }
      assert.ok(Number.isInteger(partida.monedas) && partida.monedas >= 0);
      assert.equal(new Set(partida.armario).size, partida.armario.length, 'nada comprado dos veces');
      assert.equal(partida.monedas, ganado - partida.armario.reduce((s, c) => s + precio(c), 0));
      for (const r of ORDEN_RANURAS) assert.ok(esMia(ropaPuesta()[r], r), 'solo se lleva puesto lo que es suyo');
    }
  }
});
