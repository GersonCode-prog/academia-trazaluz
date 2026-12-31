// Los accesorios del mercado. Se lleva uno por lugar: cabeza, hombros y espalda. Ninguno
// ayuda en el duelo: su gracia es verse bien, y algunos dan unas monedas más al terminar
// (ver "extras" en nucleo/monedas.js). Los dibujos están en src/arte/accesorios.js.
export const LUGARES = { cabeza: 'Cabeza', hombros: 'Hombros', espalda: 'Espalda' };
export const ORDEN_LUGARES = Object.keys(LUGARES);

export const ACCESORIOS = {
  visor: {
    id: 'visor', nombre: 'Visor de vidrio', lugar: 'cabeza', precio: 260,
    detalle: 'Para mirar la lámpara de frente sin llorar.',
    plus: '+1 moneda por cada trazo de 90% o más',
    extra: { tipo: 'perfectos', valor: 1, tope: 15 },
  },
  sombrero: {
    id: 'sombrero', nombre: 'Sombrero de farero', lugar: 'cabeza', precio: 320,
    detalle: 'Aquí arriba llueve de lado.',
    plus: '+10% de monedas en cada duelo',
    extra: { tipo: 'parte', valor: 0.1 },
  },
  corona: {
    id: 'corona', nombre: 'Corona de coral', lugar: 'cabeza', precio: 520,
    detalle: 'La perla dice la verdad si le preguntas bajito.',
    plus: '+15 monedas cuando ganas',
    extra: { tipo: 'ganar', valor: 15 },
  },
  antena: {
    id: 'antena', nombre: 'Antena abisal', lugar: 'cabeza', precio: 640,
    detalle: 'Se la prestó un pez que nunca vio el sol.',
    plus: 'Tu primera victoria del día paga doble',
    extra: { tipo: 'diaria' },
  },
  bufanda: {
    id: 'bufanda', nombre: 'Bufanda de nube', lugar: 'hombros', precio: 240,
    detalle: 'Abriga hasta el orgullo.',
    plus: '+15 monedas cuando pierdes',
    extra: { tipo: 'perder', valor: 15 },
  },
  focos: {
    id: 'focos', nombre: 'Collar de focos', lugar: 'hombros', precio: 300,
    detalle: 'Los colgó alguien que extrañaba las fiestas.',
    plus: '+10 monedas si encadenas 5 trazos',
    extra: { tipo: 'cadena', valor: 10, desde: 5 },
  },
  nautilo: {
    id: 'nautilo', nombre: 'Hombrera nautilo', lugar: 'hombros', precio: 380,
    detalle: 'Si acercas el oído, te da consejos malísimos.',
    plus: '+8 monedas por cada choque de luz que ganes',
    extra: { tipo: 'choques', valor: 8 },
  },
  alas: {
    id: 'alas', nombre: 'Alas de papel', lugar: 'espalda', precio: 480,
    detalle: 'Mapas viejos doblados con mucha paciencia.',
    plus: 'Entras volando a los duelos de magos',
  },
  farito: {
    id: 'farito', nombre: 'Mochila faro', lugar: 'espalda', precio: 560,
    detalle: 'Un faro chiquito por si se apaga el grande.',
    plus: 'Alumbra más cuando la sala queda a oscuras',
  },
  globo: {
    id: 'globo', nombre: 'Globo de viaje', lugar: 'espalda', precio: 680,
    detalle: 'No te levanta del todo, pero lo intenta.',
    plus: 'Te hace flotar un poquito',
  },
};
export const ORDEN_ACCESORIOS = Object.keys(ACCESORIOS);
