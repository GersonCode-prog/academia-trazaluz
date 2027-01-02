// Las misiones de cada día y de cada semana: qué piden, cuánto y qué dan. Aquí se ajustan los números y los textos.
// 'corto' es el texto de la lista del pase, que va en un renglón.
// Hay una de cada grupo: cualquier modo, un modo y uno de tus magos (esa lleva su cara en vez de un dibujo).
export const MISIONES = {
  vence: { grupo: 0, meta: 8, dibujo: 'copa', texto: 'Vence a 8 rivales' },
  trazos: { grupo: 0, meta: 5, dibujo: 'ficha', texto: 'Lanza 5 poderes' },
  dano: { grupo: 0, meta: 30000, dibujo: 'ficha', texto: 'Haz 30 mil de daño', miles: true },
  juega: { grupo: 0, meta: 3, dibujo: 'copa', texto: 'Juega 3 batallas' },
  faro: { grupo: 1, meta: 30, dibujo: 'faro', modo: 'faro', texto: 'Enciende el faro 30 segundos', corto: 'Enciende el faro 30 s' },
  estrellas: { grupo: 1, meta: 5, dibujo: 'estrellas', modo: 'estrellas', texto: 'Lleva 5 estrellas a tu base', corto: 'Guarda 5 estrellas' },
  llamas: { grupo: 1, meta: 5, dibujo: 'niebla', modo: 'ultimo', texto: 'Consigue 5 llamas' },
  conmago: { grupo: 2, meta: 2, texto: 'Juega 2 batallas con (nombre)', corto: '2 batallas con (nombre)' },
  ganacon: { grupo: 2, meta: 1, texto: 'Gana 1 batalla con (nombre)', corto: 'Gana 1 con (nombre)' },
};
export const GRUPOS = [0, 1, 2].map((g) => Object.keys(MISIONES).filter((k) => MISIONES[k].grupo === g));
export const PAGO_MISION = 40; // monedas por cada una
export const PAGO_LUCES = 15; // comodines al cobrar la tercera

// Las de la semana, una de cada grupo. Empiezan los lunes y dan puntos del pase.
export const SEMANALES = {
  ganas: { grupo: 0, meta: 10, dibujo: 'copa', texto: 'Gana 10 batallas' },
  vencen: { grupo: 0, meta: 60, dibujo: 'competir', texto: 'Vence a 60 rivales' },
  danos: { grupo: 0, meta: 300000, dibujo: 'ficha', texto: 'Haz 300 mil de daño', miles: true },
  tresmodos: { grupo: 1, meta: 3, dibujo: 'faro', texto: 'Gana en los 3 modos' },
  tresmagos: { grupo: 1, meta: 3, dibujo: 'ropa', texto: 'Juega con 3 magos' },
  destaca: { grupo: 1, meta: 4, dibujo: 'estrellas', texto: 'Queda destacado 4 veces', corto: 'Destaca 4 veces' },
  abre: { grupo: 2, meta: 12, dibujo: 'sobre', texto: 'Abre 12 sobres' },
  cumple: { grupo: 2, meta: 9, dibujo: 'mision', texto: 'Cobra 9 misiones del día', corto: 'Cobra 9 del día' },
  poderes: { grupo: 2, meta: 30, dibujo: 'ficha', texto: 'Lanza 30 poderes' },
};
export const GRUPOS_SEMANA = [0, 1, 2].map((g) => Object.keys(SEMANALES).filter((k) => SEMANALES[k].grupo === g));
