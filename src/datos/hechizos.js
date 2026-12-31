// Los hechizos del juego. "figura" es el trazo que hay que dibujar (ver nucleo/trazos.js).
export const HECHIZOS = {
  chispa: {
    id: 'chispa',
    nombre: 'Chispa',
    figura: 'triangulo',
    trazo: 'un triángulo',
    luz: 22,
    efecto: 'Ataca',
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
    color: 0xc9a5ff,
    css: '#c9a5ff',
    leccion: 'Prisma es un cuadrado. Rompe el Halo de otro mago.',
  },
};

export const ORDEN_HECHIZOS = ['chispa', 'halo', 'eco'];
// En los duelos de magos también se usa Prisma, porque el rival sabe cubrirse.
export const HECHIZOS_DE_MAGO = [...ORDEN_HECHIZOS, 'prisma'];
