// El juego siempre va acostado. Si el teléfono está parado, se gira la pantalla completa
// y los toques se traducen, así funciona aunque la rotación esté bloqueada.
export const marco = { girado: false, w: 844, h: 390 };
const el = () => document.getElementById('marco');
export function medir(alCambiar) {
  const W = window.innerWidth, H = window.innerHeight; marco.girado = H > W * 1.02; marco.w = Math.max(W, H); marco.h = Math.min(W, H); if (!marco.girado) { marco.w = W; marco.h = H; }
  const e = el(); e.classList.toggle('girado', marco.girado); e.style.width = `${marco.w}px`; e.style.height = `${marco.h}px`; alCambiar?.(marco.w, marco.h);
}
export const local = (e) => (marco.girado ? { x: e.clientY, y: window.innerWidth - e.clientX } : { x: e.clientX, y: e.clientY });
// Pantalla completa y acostada donde el navegador lo permita.
export async function pantallaCompleta() { try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape'); } catch { /* en iPhone no se puede: se gira solo */ } }
export const $ = (s, d = document) => d.querySelector(s);
export const $$ = (s, d = document) => [...d.querySelectorAll(s)];
export const limpio = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const miles = (n) => Math.round(n).toLocaleString('es-GT');
