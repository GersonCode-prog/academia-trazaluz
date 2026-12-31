// Hechiceros que puede usar quien juega. Solo cambian cómo te ves: todos trazan
// con la misma fuerza. Los dibujos están en src/arte (ver herramientas/dibujar-personajes.mjs):
// "frente" sale en los menús; "espalda" y "brazo", en el duelo.
export const PERSONAJES = {
  nima: {
    id: 'nima',
    nombre: 'Nima',
    oficio: 'Hechicera',
    detalle: 'Bordó un sol en su capelina para no perderse de noche.',
    frente: 'personajes/nima-frente',
    espalda: 'estudiante-cuerpo',
    brazo: 'personajes/nima-brazo',
  },
  coralia: {
    id: 'coralia',
    nombre: 'Coralia',
    oficio: 'Hechicera',
    detalle: 'Viene de los arrecifes de nube. Se ríe hasta de los truenos.',
    frente: 'personajes/coralia-frente',
    espalda: 'personajes/coralia-espalda',
    brazo: 'personajes/coralia-brazo',
  },
  tadeo: {
    id: 'tadeo',
    nombre: 'Tadeo',
    oficio: 'Hechicero',
    detalle: 'Habla poco y mira mucho. El viento le cuenta las noticias.',
    frente: 'personajes/tadeo-frente',
    espalda: 'personajes/tadeo-espalda',
    brazo: 'personajes/tadeo-brazo',
  },
  bruno: {
    id: 'bruno',
    nombre: 'Bruno',
    oficio: 'Hechicero',
    detalle: 'Cuida las plantas del faro. Tiene paciencia para todo.',
    frente: 'personajes/bruno-frente',
    espalda: 'personajes/bruno-espalda',
    brazo: 'personajes/bruno-brazo',
  },
};

export const ORDEN_PERSONAJES = ['nima', 'coralia', 'tadeo', 'bruno'];

// Con quién siguen las partidas de antes, cuando todavía no se podía elegir.
export const PERSONAJE_INICIAL = 'nima';
