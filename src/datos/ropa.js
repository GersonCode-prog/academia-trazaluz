// La ropa de la tienda. Solo cambia cómo te ves: ninguna pieza da ventaja.
// Los dibujos de cada pieza están en src/arte/ropa.js, con el mismo nombre de conjunto.
export const RANURAS = {
  prenda: 'Capa',
  tunica: 'Túnica',
  botas: 'Botas',
};
export const ORDEN_RANURAS = Object.keys(RANURAS);

// Lo que cuesta cada pieza, en monedas. La más barata se alcanza en dos o tres duelos.
const DE_HECHICERO = { prenda: 220, tunica: 180, botas: 160 };
const DEL_FARO = { prenda: 320, tunica: 240, botas: 200 };
const UNICOS = { prenda: 460, tunica: 300, botas: 240 };

// Los cuatro primeros son la ropa propia de cada hechicero: por eso llevan su nombre.
// A cada quien la suya le sale gratis; para usar la de otro, se compra.
export const CONJUNTOS = {
  nima: {
    nombre: 'Conjunto de Nima',
    detalle: 'El sol bordado calienta un poquito.',
    piezas: { prenda: 'Capelina de sol', tunica: 'Túnica de trigo', botas: 'Botas de camino' },
    precios: DE_HECHICERO,
  },
  coralia: {
    nombre: 'Conjunto de Coralia',
    detalle: 'En sus bolsillos se oyen olas.',
    piezas: { prenda: 'Abrigo de arrecife', tunica: 'Túnica de espuma', botas: 'Botas de muelle' },
    precios: DE_HECHICERO,
  },
  tadeo: {
    nombre: 'Conjunto de Tadeo',
    detalle: 'Deja un brazo libre para trazar rápido.',
    piezas: { prenda: 'Media capa de brisa', tunica: 'Túnica de vino', botas: 'Botas de mirador' },
    precios: DE_HECHICERO,
  },
  bruno: {
    nombre: 'Conjunto de Bruno',
    detalle: 'Huele a tierra mojada, incluso aquí arriba.',
    piezas: { prenda: 'Poncho de hojas', tunica: 'Túnica de miel', botas: 'Botas de huerto' },
    precios: DE_HECHICERO,
  },
  farero: {
    nombre: 'Conjunto Farero',
    detalle: 'Lona y latón, para cualquier clima.',
    piezas: { prenda: 'Chaquetón de lona', tunica: 'Camisa de rayas', botas: 'Botas de lluvia' },
    precios: DEL_FARO,
  },
  vitral: {
    nombre: 'Conjunto Vitral',
    detalle: 'Vidrios de las viejas ventanas del faro.',
    piezas: { prenda: 'Capa de vitral', tunica: 'Túnica de ciruela', botas: 'Botas de taller' },
    precios: DEL_FARO,
  },
  tormenta: {
    nombre: 'Conjunto Tormenta',
    detalle: 'El viento se quedó a vivir en la capa.',
    piezas: { prenda: 'Capa de tormenta', tunica: 'Túnica de trueno', botas: 'Botas de charco' },
    precios: DEL_FARO,
  },
  jardin: {
    nombre: 'Conjunto Jardín de nubes',
    detalle: 'Algodón de nube y una enredadera en flor.',
    piezas: { prenda: 'Capa de algodón', tunica: 'Túnica de brotes', botas: 'Botas de musgo' },
    precios: DEL_FARO,
  },
  polilla: {
    nombre: 'Conjunto Polilla de luna',
    detalle: 'Los ojos de las alas parecen seguirte.',
    piezas: { prenda: 'Alas de polilla', tunica: 'Túnica de penumbra', botas: 'Botas de polen' },
    precios: UNICOS,
  },
  medusa: {
    nombre: 'Conjunto Medusa',
    detalle: 'Flota un poquito cuando nadie mira.',
    piezas: { prenda: 'Campana de medusa', tunica: 'Túnica de marea', botas: 'Botas de perla' },
    precios: UNICOS,
  },
  farol: {
    nombre: 'Conjunto Farol',
    detalle: 'Lleva una llama que calienta y no quema.',
    piezas: { prenda: 'Farol de latón', tunica: 'Túnica de llama', botas: 'Botas de hollín' },
    precios: UNICOS,
  },
  constelacion: {
    nombre: 'Conjunto Constelación',
    detalle: 'Cada noche amanece con una estrella más.',
    piezas: { prenda: 'Capa de estrellas', tunica: 'Túnica de alba', botas: 'Botas de luna' },
    precios: UNICOS,
  },
};
export const ORDEN_CONJUNTOS = Object.keys(CONJUNTOS);

// Con esta clave se anota cada pieza comprada en partida.armario.
export const claveRopa = (conjunto, ranura) => `${conjunto}.${ranura}`;
export const CLAVES_ROPA = ORDEN_CONJUNTOS.flatMap((c) => ORDEN_RANURAS.map((r) => claveRopa(c, r)));
