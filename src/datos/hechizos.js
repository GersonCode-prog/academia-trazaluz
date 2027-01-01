// Los hechizos del juego. "figura" es el trazo que hay que dibujar (ver nucleo/trazos.js) y
// "contraMago", lo que hace en los duelos de magos.
export const HECHIZOS = {
  chispa: {
    id: 'chispa',
    nombre: 'Chispa',
    figura: 'triangulo',
    trazo: 'un triángulo',
    luz: 22,
    efecto: 'Ataca',
    contraMago: 'Pega. Si choca con la suya, gana quien trace mejor.',
    color: 0xffe45c,
    css: '#ffe45c',
    leccion: 'Chispa es un triángulo. Sale disparada hacia lo que tengas enfrente.',
  },
  halo: {
    id: 'halo',
    nombre: 'Halo',
    figura: 'circulo',
    trazo: 'un círculo',
    luz: 18,
    efecto: 'Protege',
    contraMago: 'Te cubre de un golpe.',
    color: 0x8fe0c8,
    css: '#8fe0c8',
    leccion: 'Halo es un círculo. Te cubre por unos segundos.',
  },
  eco: {
    id: 'eco',
    nombre: 'Eco',
    figura: 'onda',
    trazo: 'una onda, como una W',
    luz: 18,
    efecto: 'Corta',
    contraMago: 'Le corta el trazo y lo marea.',
    color: 0xff9a7a,
    css: '#ff9a7a',
    leccion: 'Eco es una onda, como una W. Corta lo que el otro está preparando.',
  },
  prisma: {
    id: 'prisma',
    nombre: 'Prisma',
    figura: 'cuadro',
    trazo: 'un cuadrado',
    luz: 24,
    efecto: 'Rompe',
    contraMago: 'Le rompe el Halo.',
    color: 0xc9a5ff,
    css: '#c9a5ff',
    leccion: 'Prisma es un cuadrado. Rompe el Halo de otro mago.',
  },
  lazo: {
    id: 'lazo',
    nombre: 'Lazo',
    figura: 'infinito',
    trazo: 'un infinito, como un ocho acostado',
    luz: 30,
    efecto: 'Cura',
    contraMago: 'Te devuelve vida y luego descansa.',
    color: 0xff9fd0,
    css: '#ff9fd0',
    leccion: 'Lazo es un infinito, como un ocho acostado. Te devuelve vida: mientras más limpio, más cura.',
  },
};

export const ORDEN_HECHIZOS = ['chispa', 'halo', 'eco'];
// En los duelos de magos también se usan Prisma, porque el rival sabe cubrirse, y Lazo.
export const HECHIZOS_DE_MAGO = [...ORDEN_HECHIZOS, 'prisma', 'lazo'];

// A cada duelo de magos se llevan cuatro. Chispa va siempre: sin ella no hay con qué atacar
// ni choque de luz. Los de siempre son los que se llevan mientras no se elija otra cosa.
export const CUANTOS_SE_LLEVAN = 4;
export const HECHIZO_FIJO = 'chispa';
export const HECHIZOS_DE_SIEMPRE = ['chispa', 'halo', 'eco', 'prisma'];

// Deja una lista en cuatro hechizos que existen, sin repetir y en su orden. Lo que falte se
// completa con los de siempre.
export function cuatroHechizos(lista) {
  const pedidos = Array.isArray(lista) ? lista.filter((id) => HECHIZOS_DE_MAGO.includes(id)) : [];
  const van = [...new Set([HECHIZO_FIJO, ...pedidos, ...HECHIZOS_DE_SIEMPRE])].slice(0, CUANTOS_SE_LLEVAN);
  return HECHIZOS_DE_MAGO.filter((id) => van.includes(id));
}
