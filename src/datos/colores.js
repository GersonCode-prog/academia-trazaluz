// Colores de la magia de cada mago: a es el centro, b la orilla, c un acento.
const N = {
  bruno: { a: '#e6ff8a', b: '#4fae4a', c: '#b07a48' }, tadeo: { a: '#ffffff', b: '#5cc6f2', c: '#a8ecff' }, nima: { a: '#fffbd0', b: '#ff9a2a', c: '#ff6a4a' },
  coralia: { a: '#e8fffb', b: '#2fc0d4', c: '#ff8ab0' }, fanal: { a: '#fffde4', b: '#ffbb33', c: '#ff8a2a' }, lua: { a: '#fffbe0', b: '#8f78f5', c: '#ffd560' },
};
const MAESTRA = {
  bruno: { a: '#ffe0f2', b: '#ff6fb7', c: '#8fd66a' }, tadeo: { a: '#fffbd0', b: '#ffc22e', c: '#7a86e8' }, nima: { a: '#f0ffff', b: '#5cb8ff', c: '#ff5fb0' },
  coralia: { a: '#fff4fa', b: '#ff7cb8', c: '#ffcf4a' }, fanal: { a: '#f4ffff', b: '#4ec4f8', c: '#ff6a5a' }, lua: { a: '#ffffff', b: '#8fb4ff', c: '#ffcf5c' },
};
export const magiaDe = (id, skin) => (skin === 'maestra' ? MAESTRA : N)[id];
export const BANDO = { yo: '#ffe45c', amigo: '#39d0c8', rival: '#ff5a55' };
