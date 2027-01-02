// Qué mapa toca a cada hora. Cada modo tiene su propia fila de mapas y cambia cada dos horas, igual para todos.
// En cada vuelta salen todos una vez, en otro orden, y nunca se repite el que acaba de salir.
import { MAPAS } from './mapas.js';
import { crearAzar } from './azar.js';

export const HORAS = 2;
const TURNO = HORAS * 36e5;
const deModo = (modo) => Object.keys(MAPAS).filter((k) => MAPAS[k].modo === modo);
function vuelta(modo, n) {
  const l = deModo(modo), orden = (v) => crearAzar((v * 7919 + modo.length * 104729 + 13) >>> 0).revuelve(l), o = orden(n);
  if (l.length > 2 && o[0] === orden(n - 1).at(-1)) [o[0], o[1]] = [o[1], o[0]]; return o;
}
const enTurno = (modo, t) => { const k = deModo(modo).length; return vuelta(modo, Math.floor(t / k))[t % k]; };
export const mapaDe = (modo, ahora = Date.now()) => enTurno(modo, Math.floor(ahora / TURNO));
export const mapaQueSigue = (modo, ahora = Date.now()) => enTurno(modo, Math.floor(ahora / TURNO) + 1);
export const faltaCambio = (ahora = Date.now()) => TURNO - (ahora % TURNO);
export const turnoDe = (ahora = Date.now()) => Math.floor(ahora / TURNO);
export const enPalabras = (ms) => { const m = Math.max(1, Math.ceil(ms / 6e4)); return m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h`; };
