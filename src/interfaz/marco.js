// El juego siempre va acostado. Si el teléfono está parado, se gira la pantalla completa
// y los toques se traducen, así funciona aunque la rotación esté bloqueada.
export const marco = { girado: false, w: 844, h: 390 };
const el = () => document.getElementById('marco');
// Los márgenes de la muesca. Chrome en iPhone ya aparta la página y además avisa el margen: si sobra
// pantalla fuera de la página, ese margen ya está puesto y no se aplica otra vez.
let sonda;
function margenes() {
  if (!sonda) { sonda = document.createElement('div'); sonda.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)'; document.body.append(sonda); }
  const c = getComputedStyle(sonda), n = (v) => parseFloat(v) || 0, m = { arriba: n(c.paddingTop), der: n(c.paddingRight), abajo: n(c.paddingBottom), izq: n(c.paddingLeft) }, W = window.innerWidth, H = window.innerHeight, largo = Math.max(screen.width, screen.height), corto = Math.min(screen.width, screen.height);
  let x = (W > H ? largo : corto) - W; const y = (W > H ? corto : largo) - H; if (x >= m.izq) { x -= m.izq; m.izq = 0; } if (x >= m.der) m.der = 0; if (y >= m.arriba) m.arriba = 0; return m;
}
export function medir(alCambiar) {
  const W = window.innerWidth, H = window.innerHeight; marco.girado = H > W * 1.02; marco.w = Math.max(W, H); marco.h = Math.min(W, H); if (!marco.girado) { marco.w = W; marco.h = H; }
  const e = el(), m = margenes(), [si, sd, sa, sb] = marco.girado ? [m.arriba, m.abajo, m.der, m.izq] : [m.izq, m.der, m.arriba, m.abajo]; e.classList.toggle('girado', marco.girado); e.style.width = `${marco.w}px`; e.style.height = `${marco.h}px`;
  for (const [k, v] of [['--si', si], ['--sd', sd], ['--sa', sa], ['--sb', sb]]) e.style.setProperty(k, `${v}px`);
  e.classList.toggle('angosto', (marco.w - si - sd) / Math.min(marco.h / 390, marco.w / 720) < 830); alCambiar?.(marco.w, marco.h); // angosto: falta espacio para los textos que son un extra
}
export const local = (e) => (marco.girado ? { x: e.clientY, y: window.innerWidth - e.clientX } : { x: e.clientX, y: e.clientY });
// Pantalla completa y acostada donde el navegador lo permita.
export async function pantallaCompleta() { try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape'); } catch { /* en iPhone no se puede: se gira solo */ } }
export const $ = (s, d = document) => d.querySelector(s);
export const $$ = (s, d = document) => [...d.querySelectorAll(s)];
export const limpio = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const miles = (n) => Math.round(n).toLocaleString('es-GT');
export const plural = (n, uno, varios) => (Math.abs(n) === 1 ? uno : varios);
