// Los magos contra los que se juega en la azotea. Cuando el duelo sea entre personas,
// aquí no cambia nada: esto es solo para los rivales que maneja el juego.
import { ACCESORIOS, ORDEN_ACCESORIOS } from './accesorios.js';
import { ORDEN_COMPANEROS } from './companeros.js';
import { ORDEN_PERSONAJES } from './personajes.js';
import { ORDEN_CONJUNTOS } from './ropa.js';
import { ORDEN_VARITAS } from './varitas.js';

const todo = (c) => ({ prenda: c, tunica: c, botas: c });

// "saludo" lo dice al empezar; "gana" y "pierde", al terminar.
export const RIVALES = {
  nima: {
    ropa: todo('nima'), varita: 'laton', companero: 'gota', accesorios: { hombros: 'bufanda' },
    saludo: 'Voy despacito, ¿sí? Pero voy.',
    gana: '¡Me salió! Digo... buen duelo.',
    pierde: 'Tu triángulo quedó precioso. El mío parecía queso.',
  },
  bruno: {
    ropa: { prenda: 'bruno', tunica: 'jardin', botas: 'bruno' }, varita: 'nube', companero: 'roco', accesorios: { espalda: 'farito' },
    saludo: 'Sin prisa. Las plantas tampoco la tienen.',
    gana: 'Paciencia. A mí también me regaron así.',
    pierde: 'Creciste rápido. ¿Qué te echan?',
  },
  tadeo: {
    ropa: todo('tormenta'), varita: 'tormenta', companero: 'vela', accesorios: { cabeza: 'visor' },
    saludo: 'El viento ya me contó cómo dibujas.',
    gana: 'Te faltó escuchar.',
    pierde: 'Eso no me lo había contado el viento.',
  },
  coralia: {
    ropa: todo('medusa'), varita: 'vidrio', companero: 'lumbre', accesorios: { cabeza: 'corona' },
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

// Un mago al azar, con ropa, varita, animal y nivel sorpresa.
export function rivalSorpresa(personaje, azar = Math.random) {
  const uno = (lista) => lista[Math.min(lista.length - 1, Math.floor(azar() * lista.length))];
  const id = uno(ORDEN_PERSONAJES.filter((x) => x !== personaje));
  const conjunto = uno(ORDEN_CONJUNTOS);
  const accesorios = {};
  for (let i = 0; i < 2; i++) { const a = ACCESORIOS[uno(ORDEN_ACCESORIOS)]; accesorios[a.lugar] = a.id; }
  return {
    ...RIVALES[id],
    id,
    nivel: uno(['facil', 'normal', 'normal', 'dificil']),
    ropa: azar() < 0.65 ? todo(conjunto) : { prenda: uno(ORDEN_CONJUNTOS), tunica: conjunto, botas: conjunto },
    varita: uno(ORDEN_VARITAS),
    companero: uno(ORDEN_COMPANEROS),
    accesorios,
    sorpresa: true,
  };
}
