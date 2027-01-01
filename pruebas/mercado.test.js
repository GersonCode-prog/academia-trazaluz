import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DIBUJOS, dibujoAccesorio } from '../src/arte/accesorios.js';
import { dibujoEspalda, dibujoFrente } from '../src/arte/vestuario.js';
import { ACCESORIOS, ORDEN_ACCESORIOS, ORDEN_LUGARES } from '../src/datos/accesorios.js';
import { articulo, CLAVES, claveAccesorio, claveAnimal, claveVarita } from '../src/datos/catalogo.js';
import { COMPANEROS, COMPANEROS_LIBRES, ORDEN_COMPANEROS } from '../src/datos/companeros.js';
import { ORDEN_PERSONAJES } from '../src/datos/personajes.js';
import { ORDEN_RANURAS } from '../src/datos/ropa.js';
import { fuerzaVarita, ORDEN_VARITAS, reglasDe, VARITA_INICIAL, VARITAS } from '../src/datos/varitas.js';
import {
  abandonarMago, accesoriosDe, borrarPartida, cobrarDuelo, cobrarMago, comprarArticulos, esMiaVarita, esMio, extrasPuestos, guardarPartida, misDuelos,
  partida, ponerAccesorios, ponerMeta, ropaPuesta, varitaPuesta, verMeta,
} from '../src/nucleo/guardado.js';

const archivo = (ruta) => readFileSync(new URL(`../src/arte/${ruta}.svg`, import.meta.url), 'utf8');
const todo = (c) => ({ prenda: c, tunica: c, botas: c });
const nueva = (cambios = {}) => { borrarPartida(); guardarPartida({ nombre: 'Luz', personaje: 'nima', companero: 'tizne', ...cambios }); };
const sano = (svg, cual) => {
  assert.doesNotMatch(svg, /undefined|NaN|null|<script|<image|<text|<foreignObject|href="(?!#)|url\((?!#)/, cual);
  const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, `${cual}: id repetido`);
  for (const [, usado] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(usado), `${cual}: falta ${usado}`);
};

// ---------- Catálogo ----------
test('Cada artículo del mercado tiene una clave, un nombre y un precio entero', () => {
  assert.equal(new Set(CLAVES).size, CLAVES.length);
  for (const c of CLAVES) {
    const x = articulo(c);
    assert.equal(x.clave, c);
    assert.ok(x.nombre, c);
    assert.ok(Number.isInteger(x.precio) && x.precio > 0, c);
  }
  for (const mala of ['varita.laton', 'animal.tizne', 'accesorio.otro', 'toString', '', undefined, null, 7]) assert.equal(articulo(mala), null, String(mala));
});

test('Las varitas, accesorios y animales están completos y sus textos caben', () => {
  for (const id of ORDEN_VARITAS) {
    const v = VARITAS[id];
    assert.equal(v.id, id);
    assert.ok(v.nombre && v.detalle.length <= 50 && v.ventaja.length <= 40 && v.costo.length <= 40, id);
    sano(archivo(`varitas/${id}`), id);
  }
  for (const id of ORDEN_ACCESORIOS) {
    const a = ACCESORIOS[id];
    assert.equal(a.id, id);
    assert.ok(ORDEN_LUGARES.includes(a.lugar), id);
    assert.ok(a.detalle.length <= 50 && a.plus.length <= 48, id);
  }
  for (const id of ORDEN_COMPANEROS) {
    const c = COMPANEROS[id];
    assert.equal(c.id, id);
    assert.ok(c.nombre && c.especie && c.poder && c.antes && c.detalle.length <= 60, id);
    sano(archivo(id), id);
  }
  assert.deepEqual(COMPANEROS_LIBRES, ['tizne', 'gota', 'roco']);
});

// ---------- Varitas ----------
test('La varita de latón no cambia nada y las demás tienen una ventaja y un costo', () => {
  assert.equal(VARITA_INICIAL, 'laton');
  assert.equal(VARITAS.laton.precio, 0);
  for (const p of [0.2, 0.7, 1]) for (const h of ['chispa', 'eco']) assert.equal(fuerzaVarita(reglasDe('laton'), h, p), 1);
  assert.deepEqual(reglasDe('otra'), {});
  // Más alto es mejor en todas, menos en "gasto".
  const mejora = (k, v) => (k === 'gasto' ? v < 1 : k === 'halo' ? v > 0 : v > 1);
  for (const id of ORDEN_VARITAS.filter((x) => x !== 'laton')) {
    const r = Object.entries(VARITAS[id].reglas);
    assert.ok(r.some(([k, v]) => mejora(k, v)), `${id}: sin ventaja`);
    assert.ok(r.some(([k, v]) => !mejora(k, v)), `${id}: sin costo`);
  }
});

test('Ninguna varita cambia el daño más de una cuarta parte', () => {
  for (const id of ORDEN_VARITAS) {
    for (const h of ['chispa', 'eco', 'prisma']) {
      for (const p of [0, 0.3, 0.59, 0.6, 0.84, 0.85, 1]) {
        const f = fuerzaVarita(reglasDe(id), h, p);
        assert.ok(f >= 0.75 && f <= 1.25, `${id}, ${h}, ${p}: ${f}`);
      }
    }
  }
});

// ---------- Dibujos ----------
test('Cada accesorio tiene sus dibujos y le queda a los cuatro, solo o mezclado', () => {
  assert.deepEqual(Object.keys(DIBUJOS).sort(), [...ORDEN_ACCESORIOS].sort());
  const por = Object.fromEntries(ORDEN_LUGARES.map((l) => [l, ORDEN_ACCESORIOS.filter((a) => ACCESORIOS[a].lugar === l)]));
  const mezclas = [
    ...ORDEN_ACCESORIOS.map((a) => ({ [ACCESORIOS[a].lugar]: a })),
    ...por.cabeza.map((cabeza, i) => ({ cabeza, hombros: por.hombros[i % por.hombros.length], espalda: por.espalda[i % por.espalda.length] })),
  ];
  for (const a of ORDEN_ACCESORIOS) sano(dibujoAccesorio(a), a);
  for (const id of ORDEN_PERSONAJES) {
    for (const accesorios of mezclas) {
      for (const varita of ORDEN_VARITAS) {
        const cual = `${id} con ${Object.values(accesorios)} y varita de ${varita}`;
        const de = dibujoFrente(id, todo('medusa'), { varita: archivo(`varitas/${varita}`), accesorios });
        sano(de, cual);
        assert.notEqual(de, dibujoFrente(id, todo('medusa'), { varita: archivo(`varitas/${varita}`) }), `${cual}: no se ve`);
      }
      sano(dibujoEspalda(id, todo('medusa'), { accesorios }), `${id} de espalda con ${Object.values(accesorios)}`);
    }
    // Sin accesorios ni varita, el dibujo es el de siempre.
    assert.equal(dibujoFrente(id, todo(id), { accesorios: {} }), dibujoFrente(id, todo(id)));
    assert.equal(dibujoEspalda(id, todo(id), { accesorios: {} }), dibujoEspalda(id, todo(id)));
  }
});

// ---------- Comprar y ponerse ----------
test('Lo comprado queda puesto y solo se cobra una vez', () => {
  nueva({ monedas: 3000 });
  assert.equal(varitaPuesta(), 'laton');
  assert.deepEqual([esMiaVarita('coral'), esMio('vela'), esMio('gota')], [false, false, true]);
  assert.equal(comprarArticulos([claveVarita('coral')]).ok, true);
  assert.equal(varitaPuesta(), 'coral');
  assert.equal(comprarArticulos([claveAnimal('vela')]).ok, true);
  assert.equal(partida.companero, 'vela');
  assert.equal(comprarArticulos([claveAccesorio('sombrero'), claveAccesorio('focos')]).ok, true);
  assert.deepEqual(accesoriosDe(), { cabeza: 'sombrero', hombros: 'focos' });
  assert.equal(partida.monedas, 3000 - 650 - 1400 - 320 - 300);
  assert.equal(comprarArticulos([claveVarita('coral')]).motivo, 'repetido');
  assert.equal(partida.monedas, 330);
  assert.deepEqual(extrasPuestos(), { varita: 'coral', accesorios: { cabeza: 'sombrero', hombros: 'focos' } });
});

test('Si no alcanza, no se cobra, no se pone y no se pierde nada', () => {
  nueva({ monedas: 500 });
  for (const c of [[claveVarita('nube')], [claveAnimal('lana')], [claveAccesorio('visor'), claveAccesorio('focos')]]) {
    const antes = structuredClone({ ...partida });
    assert.equal(comprarArticulos(c).motivo, 'saldo', c.join());
    assert.deepEqual({ ...partida }, antes);
  }
  assert.equal(comprarArticulos(['varita.otra']).ok, false);
});

test('Los accesorios los recuerda cada hechicero, y no se puede llevar lo que no es suyo', () => {
  nueva({ monedas: 2000 });
  comprarArticulos([claveAccesorio('corona')]);
  assert.deepEqual(accesoriosDe('bruno'), {}, 'comprar no se los pone a los demás');
  ponerAccesorios({ cabeza: 'corona' }, 'bruno');
  ponerAccesorios({});
  assert.deepEqual([accesoriosDe(), accesoriosDe('bruno')], [{}, { cabeza: 'corona' }]);
  // Uno sin comprar, uno en otro lugar y uno que no existe no se ponen.
  for (const malo of [{ cabeza: 'antena' }, { hombros: 'corona' }, { cabeza: 'toString' }, 'x', 7, null]) {
    partida.accesorios = { nima: malo };
    assert.deepEqual(accesoriosDe(), {}, JSON.stringify(malo));
  }
});

// ---------- La meta ----------
test('La meta cuenta lo que falta, sirve para un conjunto y se va al comprarla', () => {
  nueva({ monedas: 100 });
  assert.equal(verMeta(), null);
  ponerMeta([claveVarita('tormenta')]);
  assert.deepEqual([verMeta().falta, verMeta().precio, verMeta().tipo, verMeta().nombre], [700, 800, 'varita', 'Varita de Tormenta']);
  const conjunto = ORDEN_RANURAS.map((r) => `medusa.${r}`);
  ponerMeta(conjunto);
  assert.deepEqual([verMeta().nombre, verMeta().conjunto, verMeta().precio], ['Conjunto Medusa', 'medusa', 1000]);
  // Comprar una parte baja la meta; comprar el resto la termina.
  guardarPartida({ monedas: 1000 });
  comprarArticulos(['medusa.botas']);
  assert.equal(verMeta().precio, 760);
  assert.equal(verMeta().falta, 0);
  comprarArticulos(['medusa.prenda', 'medusa.tunica']);
  assert.equal(verMeta(), null);
  assert.deepEqual(ropaPuesta(), todo('medusa'));
  // Guardada con daños, no hay meta y ya.
  for (const mala of ['x', 7, {}, ['nada'], [null]]) { partida.meta = mala; assert.equal(verMeta(), null, JSON.stringify(mala)); }
});

// ---------- Monedas con lo que se lleva puesto ----------
test('Salirse de un duelo de magos lo cuenta como perdido: corta la racha y no paga', () => {
  borrarPartida();
  for (let i = 0; i < 3; i++) cobrarMago({ gana: true }, { pago: 40 });
  const { monedas } = partida;
  abandonarMago();
  assert.deepEqual(misDuelos(), { jugados: 4, ganados: 3, racha: 0, mejorRacha: 3 });
  assert.equal(partida.monedas, monedas);
  assert.equal(cobrarMago({ gana: true }, { pago: 40 }).total, 40, 'el siguiente triunfo empieza de cero');
});

test('Ganarles a otros magos lleva la cuenta de la racha y perder la corta', () => {
  nueva();
  const gana = { gana: true };
  assert.equal(cobrarMago(gana, { pago: 40 }).total, 40);
  assert.equal(cobrarMago(gana, { pago: 70 }).total, 75);
  assert.equal(cobrarMago(gana, { pago: 70, sorpresa: true }).total, 100);
  assert.deepEqual(misDuelos(), { jugados: 3, ganados: 3, racha: 3, mejorRacha: 3 });
  assert.equal(cobrarMago({ gana: false }, { pago: 110 }).total, 15);
  assert.deepEqual(misDuelos(), { jugados: 4, ganados: 3, racha: 0, mejorRacha: 3 });
  assert.equal(partida.monedas, 40 + 75 + 100 + 15);
  for (const malo of ['x', 7, { racha: 'muchas', ganados: -4 }]) { partida.duelos = malo; assert.deepEqual(misDuelos(), { jugados: 0, ganados: 0, racha: 0, mejorRacha: 0 }); }
});

test('La Antena abisal dobla solo la primera victoria de cada día', () => {
  nueva({ armario: [claveAccesorio('antena')] });
  ponerAccesorios({ cabeza: 'antena' });
  assert.equal(cobrarMago({ gana: false }, { pago: 40 }, '2027-01-01').total, 15, 'perder no la gasta');
  assert.equal(cobrarMago({ gana: true }, { pago: 40 }, '2027-01-01').total, 80);
  assert.equal(cobrarDuelo({ gana: true, nota: 70 }, false, '2027-01-01').total, 70);
  assert.equal(cobrarDuelo({ gana: true, nota: 70 }, false, '2027-01-02').total, 140);
});
