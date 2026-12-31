// Nota del duelo, de 0 a 100: precisión 45, defensa 35 y tiempo 20.
import { REGLAS } from './combate.js';

const TIEMPO_BUENO = 55; // segundos o menos: puntos completos
const TIEMPO_LARGO = 140; // de aquí en adelante, cero puntos de tiempo

export const RANGOS = [
  { desde: 90, nombre: 'Sobresaliente' },
  { desde: 76, nombre: 'Notable' },
  { desde: 60, nombre: 'Bien' },
  { desde: 0, nombre: 'Aprobado' },
];

const entre = (v) => Math.min(1, Math.max(0, v));

export function calificar(estado) {
  const { cuentas, tiempo, terminado } = estado;
  const intentos = cuentas.trazos + cuentas.fallados;
  const precision = intentos ? cuentas.precision / intentos : 0;
  const defensa = entre(1 - cuentas.danoRecibido / REGLAS.vida);
  const rapidez = entre((TIEMPO_LARGO - tiempo) / (TIEMPO_LARGO - TIEMPO_BUENO));
  const gana = terminado === 'gana';
  const nota = gana ? Math.round(precision * 45 + defensa * 35 + rapidez * 20) : 0;
  return {
    gana,
    nota,
    rango: gana ? RANGOS.find((r) => nota >= r.desde).nombre : 'Por repetir',
    precision: Math.round(precision * 100),
    dano: cuentas.danoRecibido,
    tiempo: Math.round(tiempo),
    cadena: cuentas.mejorCadena,
    trazos: cuentas.trazos,
    toques: cuentas.toques,
    perfectos: cuentas.perfectos,
    consejo: consejo({ gana, precision, defensa, rapidez, cuentas }),
  };
}

function consejo({ gana, precision, defensa, cuentas, rapidez }) {
  if (cuentas.toques > cuentas.trazos / 2) return 'Dibuja en vez de tocar las fichas: un trazo limpio pega casi el doble.';
  if (!gana && cuentas.bloqueos < 2) return 'Cuando el anillo se cierre sobre la polilla, dibuja Halo.';
  if (!gana && cuentas.cortes < 1) return 'Si empieza a zumbar, corta el ataque con Eco.';
  if (precision < 0.7) return 'Dibuja un poco más grande y sin apuro: el tiempo va más lento mientras trazas.';
  if (defensa < 0.6) return 'Guarda algo de luz para Halo. Bloquear también carga a tu compañero.';
  if (cuentas.cortes < 1) return 'Prueba Eco contra el zumbido: la deja mareada y recibe más daño.';
  if (rapidez < 0.5) return 'Encadena Chispas cuando esté mareada, ahí duelen más.';
  return 'Buen pulso. Inténtalo con el ritmo difícil.';
}
