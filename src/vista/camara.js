// Cuentas de la cámara de la batalla. No dibujan nada: así se pueden probar.
export const ANGULO = 51; // qué tan desde arriba se ve la batalla, en grados
const TAN = Math.tan((15 * Math.PI) / 180), MARCADOR = 41 / 390, PLACA = 0.82; // media apertura, alto que ocupa el marcador y alto del nombre con su barra

// Qué tan lejos va la cámara según la forma de la pantalla (ancho entre alto).
export const lejosPara = (a) => { const ancho = 18.6 * Math.pow(Math.max(1.2, Math.min(2.3, a)) / 2.1, 0.45); return ancho / 2 / (TAN * a); };

// Junto a la orilla de arriba: hasta dónde puede mirar la cámara sin que el marcador tape el nombre de un mago
// parado en z. «alto» es a qué altura flota su nombre. En pantallas bajas y con magos altos tiene que subir más.
export function miraArriba(lejos, z, alto) {
  const r = (ANGULO * Math.PI) / 180, cy = Math.sin(r) * lejos, cz = Math.cos(r) * lejos, n = Math.hypot(cy - 0.5, cz), fy = -(cy - 0.5) / n, fz = -cz / n, k = (1 - 2 * MARCADOR) * TAN;
  return z - cz - ((alto - cy) * (fz + k * fy) - PLACA) / (fy - k * fz);
}
