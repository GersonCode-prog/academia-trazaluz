// Medidas base del juego. Todo se dibuja como si la pantalla midiera 720 de ancho;
// el alto cambia según el teléfono (de 1180 en adelante).
export const ANCHO = 720;
export const ALTO_MIN = 1180;

// Nitidez: en pantallas de celular se dibuja con más pixeles.
const marco = typeof document === 'undefined' ? null : document.getElementById('marco');
const pixeles = marco ? marco.clientWidth * Math.min(window.devicePixelRatio || 1, 3) : ANCHO;
export const NITIDEZ = Math.min(1.5, Math.max(1, Math.round((pixeles / ANCHO) * 4) / 4));

export const COLOR = {
  tinta: 0x0b2a2e,
  teal: 0x17575a,
  crema: 0xfff3e1,
  limon: 0xfff3a3,
  limonFuerte: 0xffe45c,
  persimo: 0xee6a43,
  menta: 0x8fe0c8,
  coral: 0xff9a7a,
  vino: 0x8a2740,
};

export const MENOS_MOVIMIENTO = typeof matchMedia !== 'undefined'
  && matchMedia('(prefers-reduced-motion: reduce)').matches;
