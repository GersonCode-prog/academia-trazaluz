// Hechiceros que puede usar quien juega. Solo cambian cómo te ves: todos trazan
// con la misma fuerza. En el juego los arma src/arte/vestuario.js con la ropa que lleven
// puesta; "frente", "espalda" y "brazo" son los archivos de los dibujos aprobados, con su
// propia ropa, y las pruebas los usan de referencia.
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
