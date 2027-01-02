// Las misiones de cada día: qué piden, cuánto y qué dan. Aquí se ajustan los números y los textos.
// Hay una de cada grupo: cualquier modo, un modo y uno de tus magos (esa lleva su cara en vez de un dibujo).
export const MISIONES = {
  vence: { grupo: 0, meta: 8, dibujo: 'copa', texto: 'Vence a 8 rivales' },
  trazos: { grupo: 0, meta: 5, dibujo: 'ficha', texto: 'Dibuja bien 5 poderes', sinTrazo: 'Lanza 5 poderes' },
  dano: { grupo: 0, meta: 30000, dibujo: 'ficha', texto: 'Haz 30 mil de daño', miles: true },
  juega: { grupo: 0, meta: 3, dibujo: 'copa', texto: 'Juega 3 batallas' },
  faro: { grupo: 1, meta: 30, dibujo: 'faro', modo: 'faro', texto: 'Enciende el faro 30 segundos' },
  estrellas: { grupo: 1, meta: 5, dibujo: 'estrellas', modo: 'estrellas', texto: 'Lleva 5 estrellas a tu base' },
  llamas: { grupo: 1, meta: 5, dibujo: 'niebla', modo: 'ultimo', texto: 'Consigue 5 llamas' },
  conmago: { grupo: 2, meta: 2, texto: 'Juega 2 batallas con (nombre)' },
  ganacon: { grupo: 2, meta: 1, texto: 'Gana 1 batalla con (nombre)' },
};
export const GRUPOS = [0, 1, 2].map((g) => Object.keys(MISIONES).filter((k) => MISIONES[k].grupo === g));
export const PAGO_MISION = 40; // monedas por cada una
export const PAGO_LUCES = 15; // comodines al cobrar la tercera
export const TRAZO_BUENO = 0.5; // un trazo cuenta desde «¡Bien!»
