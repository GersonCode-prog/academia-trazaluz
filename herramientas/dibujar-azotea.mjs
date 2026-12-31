// Dibuja la azotea del faro, donde se baten los magos: el piso con su rosa de los
// vientos y los faroles de la baranda.
// Uso: node herramientas/dibujar-azotea.mjs
import { writeFileSync } from 'node:fs';

const DESTINO = new URL('../src/arte/', import.meta.url);
const n = (v) => Math.round(v * 10) / 10;
const guardar = (nombre, ancho, alto, dentro) => writeFileSync(new URL(nombre, DESTINO), `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}">\n${dentro}\n</svg>\n`);

// ---------------- Piso ----------------
// Mide 720 x 1000. El borde de atrás es una curva: la azotea es redonda.
const W = 720;
const H = 1000;
const borde = 'M0 62Q360 -18 720 62';
let piso = `<defs>
<linearGradient id="tabla" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b6a72"/><stop offset=".22" stop-color="#24505a"/><stop offset=".6" stop-color="#143840"/><stop offset="1" stop-color="#0b262c"/></linearGradient>
<linearGradient id="tapete" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9573c"/><stop offset=".55" stop-color="#a8332d"/><stop offset="1" stop-color="#7a1f2c"/></linearGradient>
<radialGradient id="claro" cx=".5" cy=".3" r=".6"><stop offset="0" stop-color="#ffcf8a" stop-opacity=".42"/><stop offset="1" stop-color="#ffcf8a" stop-opacity="0"/></radialGradient>
<clipPath id="redondo"><path d="${borde}V${H}H0Z"/></clipPath></defs>
<g clip-path="url(#redondo)"><rect width="${W}" height="${H}" fill="url(#tabla)"/>`;
// Tablas que se abren hacia quien mira.
for (let i = -9; i <= 9; i++) {
  const a = 360 + i * 46;
  const b = 360 + i * 150;
  piso += `<path d="M${a} 0L${b} ${H}" stroke="#071f24" stroke-width="${n(3 + Math.abs(i) * 0.2)}" opacity=".55"/><path d="M${a + 5} 0L${b + 13} ${H}" stroke="#7fb0ae" stroke-width="2" opacity=".16"/>`;
}
for (let k = 0; k < 9; k++) {
  const y = 78 + k * k * 9.5 + k * 30;
  const i = [-5, 3, -2, 6, -7, 1, 4, -4, 0][k];
  const x = (j) => 360 + j * (46 + (104 * y) / H);
  piso += `<path d="M${n(x(i))} ${n(y)}L${n(x(i + 1))} ${n(y)}" stroke="#071f24" stroke-width="4" opacity=".6"/>`;
}
piso += '</g>';
// Tapete con la rosa de los vientos, en perspectiva.
const cy = 268;
const elipse = (rx, extra) => `<ellipse cx="360" cy="${cy}" rx="${rx}" ry="${n(rx * 0.4)}" ${extra}/>`;
piso += elipse(352, 'fill="#04191c" opacity=".45" transform="translate(0 12)"') + elipse(348, 'fill="url(#tapete)"')
  + elipse(330, 'fill="none" stroke="#ffd9a0" stroke-width="5"') + elipse(312, 'fill="none" stroke="#ffd9a0" stroke-width="2" stroke-dasharray="3 13" stroke-linecap="round"');
const punto = (a, r) => `${n(360 + Math.cos(a) * r)} ${n(cy + Math.sin(a) * r * 0.4)}`;
for (let i = 0; i < 32; i++) {
  const a = (i / 32) * Math.PI * 2;
  piso += `<path d="M${punto(a, i % 4 ? 268 : 256)}L${punto(a, 296)}" stroke="#ffd9a0" stroke-width="${i % 4 ? 3 : 6}" stroke-linecap="round" opacity="${i % 4 ? 0.7 : 1}"/>`;
}
piso += elipse(232, 'fill="#8c2b2a"') + elipse(232, 'fill="none" stroke="#d9962f" stroke-width="7"');
for (const [giro, largo, ancho, c1, c2] of [[Math.PI / 8, 150, 0.2, '#c98c55', '#8a5021'], [-Math.PI / 8, 150, 0.2, '#c98c55', '#8a5021'], [Math.PI / 4, 178, 0.24, '#e0a63f', '#a8702a'], [0, 222, 0.28, '#ffe0a0', '#d9962f']]) {
  for (let k = 0; k < 4; k++) {
    const a = giro + (k * Math.PI) / 2;
    piso += `<path d="M360 ${cy}L${punto(a - ancho, 62)}L${punto(a, largo)}Z" fill="${c1}"/><path d="M360 ${cy}L${punto(a + ancho, 62)}L${punto(a, largo)}Z" fill="${c2}"/>`;
  }
}
piso += elipse(46, 'fill="#7a1f2c"') + elipse(46, 'fill="none" stroke="#ffd9a0" stroke-width="5"') + elipse(26, 'fill="#8fe0c8"') + elipse(12, 'fill="#fffef0"');
piso += `<rect width="${W}" height="${H}" fill="url(#claro)" clip-path="url(#redondo)"/>`;
// Baranda baja de latón en el borde.
piso += `<path d="${borde}" fill="none" stroke="#0a2f33" stroke-width="20"/><path d="${borde}" fill="none" stroke="#2f8580" stroke-width="13"/><path d="M0 58Q360 -22 720 58" fill="none" stroke="#8fe0c8" stroke-width="3" opacity=".6"/>`;
guardar('azotea.svg', W, H, piso);

// ---------------- Farol ----------------
// Mide 130 x 460; el pie queda en (65, 452).
guardar('farol.svg', 130, 460, `<defs><linearGradient id="hierro" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d99a4a"/><stop offset=".5" stop-color="#a8632a"/><stop offset="1" stop-color="#5a2f1a"/></linearGradient><radialGradient id="llama"><stop offset="0" stop-color="#fffef0"/><stop offset=".45" stop-color="#ffe88a"/><stop offset="1" stop-color="#ffb14a"/></radialGradient></defs>
<ellipse cx="65" cy="452" rx="34" ry="8" fill="#04191c" opacity=".5"/>
<path d="M57 150h16l5 296q-13 8-26 0z" fill="url(#hierro)"/><path d="M44 440q21-20 42 0l4 10q-25 10-50 0z" fill="url(#hierro)"/><path d="M50 176h30v12H50zM52 300h26v9H52z" fill="#ffd36a"/>
<path d="M30 74H100L88 150H42Z" fill="#5a2f1a"/><path d="M37 80H93L83 144H47Z" fill="url(#llama)"/><path d="M65 80V144M50 80L55 144M80 80L75 144" stroke="#5a2f1a" stroke-width="4"/>
<path d="M18 76Q65 6 112 76Z" fill="#c24b34"/><path d="M65 41Q92 48 112 76H84Q80 54 65 41Z" fill="#7a1f2c" opacity=".55"/><path d="M30 68Q46 44 64 39" fill="none" stroke="#ffb27a" stroke-width="4" stroke-linecap="round"/><path d="M14 72H116V82H14Z" fill="#ffd36a"/><circle cx="65" cy="32" r="8" fill="#ffd36a"/><path d="M38 146H92V156H38Z" fill="#ffd36a"/>`);
