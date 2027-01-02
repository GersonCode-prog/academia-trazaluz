// Las ligas del competitivo, de la más baja a la más alta, y lo que da cada una al terminar el mes.
export const LIGAS = [
  { id: 'chispa', nombre: 'Chispa', sobres: 1, monedas: 100 }, { id: 'vela', nombre: 'Vela', sobres: 2, monedas: 200 }, { id: 'farol', nombre: 'Farol', sobres: 3, monedas: 300 },
  { id: 'faro', nombre: 'Faro', sobres: 4, monedas: 450 }, { id: 'estrella', nombre: 'Estrella', sobres: 6, monedas: 700 }, { id: 'aurora', nombre: 'Aurora', sobres: 8, monedas: 1000 },
];
export const ABRE = 60; // copas entre todos tus magos para entrar
export const NIVEL_LIGA = 10; // aquí todos pelean como si fueran de este nivel
export const LUCES = 3, PASOS = 3; // tres luces por paso y tres pasos por liga; en Aurora las luces se siguen sumando
export const RACHA = 3; // desde la tercera victoria seguida se gana una luz más
