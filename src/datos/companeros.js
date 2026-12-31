// Compañeros: criaturas que viven en la lámpara del faro. Se cargan con trazos precisos.
export const COMPANEROS = {
  tizne: {
    id: 'tizne',
    nombre: 'Tizne',
    especie: 'Zorro de brasa',
    poder: 'Llamarada',
    detalle: 'Golpea fuerte, sin importar qué haga el enemigo.',
    efecto: { tipo: 'golpe', valor: 34 },
    color: 0xf0693f,
    antes: 'Huelo polvo de alas. Está arriba, entre los estantes.',
  },
  gota: {
    id: 'gota',
    nombre: 'Gota',
    especie: 'Medusa de aire',
    poder: 'Marea',
    detalle: 'Te devuelve vida y te llena de luz.',
    efecto: { tipo: 'cura', valor: 36 },
    color: 0x7fd4cb,
    antes: 'Se está bebiendo las lámparas una por una. Pobrecitas.',
  },
  roco: {
    id: 'roco',
    nombre: 'Roco',
    especie: 'Caracol de piedra',
    poder: 'Coraza',
    detalle: 'Te cubre por completo y frena al enemigo.',
    efecto: { tipo: 'coraza', valor: 5.5 },
    color: 0xb9a893,
    antes: 'Despacio. Ya nos vio.',
  },
};

export const ORDEN_COMPANEROS = ['tizne', 'gota', 'roco'];
