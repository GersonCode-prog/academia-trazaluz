// El pase de cada mes: cuántos puntos pide, qué da y cuál es su ropa exclusiva. Aquí se ajustan los números.
export const NIVELES = 30;
export const PUNTOS = 35; // los que pide cada nivel
export const PUNTOS_DIA = 10, PUNTOS_SEMANA = 50; // lo que da cada misión del día y cada una de la semana
export const EXTRA = 60; // monedas por cada nivel de más, después del último
// Con las misiones de la semana hechas, bastan unos quince días de misiones para llegar al final.

const m = (n) => ({ t: 'monedas', n }), c = (n) => ({ t: 'comodin', n }), s = (n) => ({ t: 'sobre', n });
export const PREMIOS = [
  m(80), c(10), s(1), m(100), c(10), m(120), s(1), c(15), m(150), s(2),
  c(20), m(150), s(1), c(20), { t: 'ropa' }, m(180), s(1), c(25), m(200), s(3),
  c(25), m(200), s(1), c(30), m(300), s(1), c(30), m(250), s(2), { t: 'exclusiva' },
];
export const SIN_ROPA = 300; // monedas si ya tienes toda la ropa del mercado de tus magos
export const YA_LA_TIENE = 5; // sobres si la ropa exclusiva ya era tuya

// La ropa exclusiva de cada mes, empezando en enero de 2027. Cuando se acaba la lista, vuelve a empezar.
// Una ropa nueva se agrega en src/datos/skins.js con pase: true, y aquí en el mes que le toca.
export const DESDE = [2027, 1];
export const TEMPORADAS = [
  { mago: 'tadeo', skin: 'polar' }, { mago: 'coralia', skin: 'perla' }, { mago: 'bruno', skin: 'cerezo' },
  { mago: 'nima', skin: 'feria' }, { mago: 'fanal', skin: 'jade' }, { mago: 'lua', skin: 'eclipse' },
];
