// Los magos contra los que se juega en la azotea: solo los que maneja el juego. Cuando se reta
// a un amigo, su mago llega por la sala (ver "limpiarFicha" en nucleo/red.js).
import { ACCESORIOS, ORDEN_ACCESORIOS } from './accesorios.js';
import { ORDEN_COMPANEROS } from './companeros.js';
import { HECHIZO_FIJO, HECHIZOS_DE_MAGO, HECHIZOS_DE_SIEMPRE } from './hechizos.js';
import { ORDEN_PERSONAJES } from './personajes.js';
import { ORDEN_CONJUNTOS } from './ropa.js';
import { ORDEN_VARITAS } from './varitas.js';

const todo = (c) => ({ prenda: c, tunica: c, botas: c });

// "saludo" lo dice al empezar; "gana" y "pierde", al terminar. "hechizos" son los cuatro que trae.
export const RIVALES = {
  nima: {
    ropa: todo('nima'), varita: 'laton', companero: 'gota', accesorios: { hombros: 'bufanda' },
    hechizos: ['chispa', 'halo', 'eco', 'lazo'],
    saludo: 'Voy despacito, ¿sí? Pero voy.',
    gana: '¡Me salió! Digo... buen duelo.',
    pierde: 'Tu triángulo quedó precioso. El mío parecía queso.',
  },
  bruno: {
    ropa: { prenda: 'bruno', tunica: 'jardin', botas: 'bruno' }, varita: 'nube', companero: 'roco', accesorios: { espalda: 'farito' },
    hechizos: ['chispa', 'halo', 'prisma', 'lazo'],
    saludo: 'Sin prisa. Las plantas tampoco la tienen.',
    gana: 'Paciencia. A mí también me regaron así.',
    pierde: 'Creciste rápido. ¿Qué te echan?',
  },
  tadeo: {
    ropa: todo('tormenta'), varita: 'tormenta', companero: 'vela', accesorios: { cabeza: 'visor' },
    hechizos: HECHIZOS_DE_SIEMPRE,
    saludo: 'El viento ya me contó cómo dibujas.',
    gana: 'Te faltó escuchar.',
    pierde: 'Eso no me lo había contado el viento.',
  },
  coralia: {
    ropa: todo('medusa'), varita: 'vidrio', companero: 'lumbre', accesorios: { cabeza: 'corona' },
    hechizos: HECHIZOS_DE_SIEMPRE,
    saludo: '¡Por fin alguien que no se asusta con los truenos!',
    gana: '¡Ja! Y eso que me estaba riendo.',
    pierde: '¡Otra vez! Ahora sí voy en serio.',
  },
};
const DE_FACIL_A_DIFICIL = ['nima', 'bruno', 'tadeo', 'coralia'];
const NIVELES = ['facil', 'normal', 'dificil'];

// Los tres rivales de quien juega: nunca le toca contra sí mismo.
export function rivalesPara(personaje) {
  return DE_FACIL_A_DIFICIL.filter((id) => id !== personaje).slice(0, 3).map((id, i) => ({ id, nivel: NIVELES[i], ...RIVALES[id] }));
}

// Un mago al azar, con ropa, varita, animal, hechizos y nivel sorpresa.
export function rivalSorpresa(personaje, azar = Math.random) {
  const uno = (lista) => lista[Math.min(lista.length - 1, Math.floor(azar() * lista.length))];
  const id = uno(ORDEN_PERSONAJES.filter((x) => x !== personaje));
  const conjunto = uno(ORDEN_CONJUNTOS);
  const accesorios = {};
  const deja = uno(HECHIZOS_DE_MAGO.filter((h) => h !== HECHIZO_FIJO)); // el que no trae hoy
  for (let i = 0; i < 2; i++) { const a = ACCESORIOS[uno(ORDEN_ACCESORIOS)]; accesorios[a.lugar] = a.id; }
  return {
    ...RIVALES[id],
    id,
    nivel: uno(['facil', 'normal', 'normal', 'dificil']),
    ropa: azar() < 0.65 ? todo(conjunto) : { prenda: uno(ORDEN_CONJUNTOS), tunica: conjunto, botas: conjunto },
    varita: uno(ORDEN_VARITAS),
    companero: uno(ORDEN_COMPANEROS),
    accesorios,
    hechizos: HECHIZOS_DE_MAGO.filter((h) => h !== deja),
    sorpresa: true,
  };
}
