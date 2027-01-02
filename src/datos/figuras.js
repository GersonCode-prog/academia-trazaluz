// El sello de cada poder: una figura sencilla para reconocerlo en el botón y en la ficha.
const giro = (n, f) => Array.from({ length: n + 1 }, (_, i) => f((i / n) * Math.PI * 2));
export const FIGURAS = { // puntos en un cuadro de 1 x 1 y cuánto más ancha que alta
  triangulo: { p: [[0.5, 0], [1, 1], [0, 1], [0.5, 0]], ancho: 1.12 },
  circulo: { p: giro(48, (a) => [0.5 + Math.sin(a) * 0.5, 0.5 - Math.cos(a) * 0.5]), ancho: 1 },
  onda: { p: [[0, 0], [0.25, 1], [0.5, 0], [0.75, 1], [1, 0]], ancho: 1.7, abierta: true },
  cuadro: { p: [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]], ancho: 1 },
  infinito: { p: giro(64, (a) => [0.5 + Math.cos(a) * 0.5, 0.5 + Math.sin(a * 2) * 0.5]), ancho: 2 },
};
// La figura como atributo "d" de un <path> de SVG.
export function figuraSvg(figura, w = 100, h = 100, margen = 14) {
  const f = FIGURAS[figura], alto = Math.min((w - margen * 2) / f.ancho, h - margen * 2), ancho = alto * f.ancho, x0 = (w - ancho) / 2, y0 = (h - alto) / 2;
  const d = f.p.map(([x, y], i) => `${i ? 'L' : 'M'}${(x0 + x * ancho).toFixed(1)} ${(y0 + y * alto).toFixed(1)}`).join(''); return f.abierta ? d : `${d}Z`;
}
