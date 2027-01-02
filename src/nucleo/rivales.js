// Qué tan difíciles salen los rivales. Depende de las copas y del nivel del mago que llevas: al principio
// casi no aciertan, pegan menos y aguantan menos; después suben poco a poco. Se mide con herramientas/reto.mjs.
import { MAXIMO } from '../datos/magos.js';
const tope = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mezcla = (a, b, t) => a + (b - a) * t;

// De 0 (recién llegado) a 1. Perder varias seguidas lo baja un poco, hasta que vuelvas a ganar.
export const reto = ({ copas = 0, nivel = 1, perdidas = 0 }) => tope((0.27 * copas) / (copas + 55) + copas / 4600 + 0.009 * (nivel - 1) - Math.min(0.12, 0.04 * Math.max(0, perdidas - 1)));
// En el competitivo depende solo de las luces: todos pelean al mismo nivel y cada liga trae rivales más hábiles.
export const retoLiga = (l = 0) => tope(mezcla(0.12, 0.52, tope(l / 45) ** 0.8) + tope(l - 45, 0, 90) * 0.004);
export const GRADOS = [{ hasta: 0.1, nombre: 'Novatos' }, { hasta: 0.22, nombre: 'Aprendices' }, { hasta: 0.36, nombre: 'Expertos' }, { hasta: 0.55, nombre: 'Maestros' }, { hasta: 2, nombre: 'Leyendas' }];
export const grado = (r) => GRADOS.findIndex((g) => r < g.hasta);

/** Cómo se arma un mago del juego. amigo: pelea de tu lado. igual: todos del mismo nivel. */
export function preparaBot(r, nivel, azar, amigo = false, igual = false) {
  const k = tope(r / 0.42); // la ventaja para quien empieza se acaba a media categoría de Maestros
  return {
    nivel: igual ? nivel : tope(nivel + azar.entero(-1, r > 0.5 ? 1 : 0), 1, MAXIMO),
    destreza: tope(mezcla(0.08, 0.02 + 0.92 * r, k) + azar.entre(-0.07, 0.07) + (amigo ? mezcla(0.12, 0.06, k) : 0), 0, 0.95),
    fuerza: mezcla(amigo ? 0.85 : 0.6, 1, k), vigor: amigo ? 1 : mezcla(0.78, 1, k), // tus compañeros ayudan, pero no te ganan la batalla solos
  };
}
