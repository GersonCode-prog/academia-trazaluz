// La ropa del guardarropa. Solo cambia cómo te ves: ninguna pieza da ventaja.
// Los dibujos de cada pieza están en src/arte/ropa.js, con el mismo nombre de conjunto.
export const RANURAS = {
  prenda: 'Capa',
  tunica: 'Túnica',
  botas: 'Botas',
};
export const ORDEN_RANURAS = Object.keys(RANURAS);

// Los cuatro primeros son la ropa propia de cada hechicero: por eso llevan su nombre.
export const CONJUNTOS = {
  nima: {
    nombre: 'Conjunto de Nima',
    detalle: 'El sol bordado calienta un poquito.',
    piezas: { prenda: 'Capelina de sol', tunica: 'Túnica de trigo', botas: 'Botas de camino' },
  },
  coralia: {
    nombre: 'Conjunto de Coralia',
    detalle: 'En sus bolsillos se oyen olas.',
    piezas: { prenda: 'Abrigo de arrecife', tunica: 'Túnica de espuma', botas: 'Botas de muelle' },
  },
  tadeo: {
    nombre: 'Conjunto de Tadeo',
    detalle: 'Deja un brazo libre para trazar rápido.',
    piezas: { prenda: 'Media capa de brisa', tunica: 'Túnica de vino', botas: 'Botas de mirador' },
  },
  bruno: {
    nombre: 'Conjunto de Bruno',
    detalle: 'Huele a tierra mojada, incluso aquí arriba.',
    piezas: { prenda: 'Poncho de hojas', tunica: 'Túnica de miel', botas: 'Botas de huerto' },
  },
  farero: {
    nombre: 'Conjunto Farero',
    detalle: 'Lona y latón, para cualquier clima.',
    piezas: { prenda: 'Chaquetón de lona', tunica: 'Camisa de rayas', botas: 'Botas de lluvia' },
  },
  vitral: {
    nombre: 'Conjunto Vitral',
    detalle: 'Vidrios de las viejas ventanas del faro.',
    piezas: { prenda: 'Capa de vitral', tunica: 'Túnica de ciruela', botas: 'Botas de taller' },
  },
  tormenta: {
    nombre: 'Conjunto Tormenta',
    detalle: 'El viento se quedó a vivir en la capa.',
    piezas: { prenda: 'Capa de tormenta', tunica: 'Túnica de trueno', botas: 'Botas de charco' },
  },
  jardin: {
    nombre: 'Conjunto Jardín de nubes',
    detalle: 'Algodón de nube y una enredadera en flor.',
    piezas: { prenda: 'Capa de algodón', tunica: 'Túnica de brotes', botas: 'Botas de musgo' },
  },
};
export const ORDEN_CONJUNTOS = Object.keys(CONJUNTOS);
