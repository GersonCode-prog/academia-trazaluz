// Dibuja los escenarios: biblioteca, salon de trazos, suelo, nubes y faro.
// Uso: node herramientas/dibujar-escenarios.mjs
import { writeFileSync } from 'node:fs';

const DESTINO = new URL('../src/arte/', import.meta.url);
const n = (v) => Math.round(v * 10) / 10;

function semilla(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const guardar = (nombre, ancho, alto, dentro, arriba = 0) => writeFileSync(
  new URL(nombre, DESTINO),
  `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto + arriba}" viewBox="0 ${-arriba} ${ancho} ${alto + arriba}">\n${dentro}\n</svg>\n`,
);
// Los muros llevan espacio extra arriba para que alcancen en teléfonos altos.
const EXTRA = 200;
const elegir = (azar, lista) => lista[Math.floor(azar() * lista.length)];

// Arco de ventana: rectangulo con medio circulo arriba.
const arco = (x, y, w, h) => `M${n(x)} ${n(y + h)}V${n(y + w / 2)}A${n(w / 2)} ${n(w / 2)} 0 0 1 ${n(x + w)} ${n(y + w / 2)}V${n(y + h)}Z`;

// ---------------- Libreros ----------------
function librero({ x, y, w, h, filas, azar, objetos = [] }) {
  const alto = h / filas;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#08262a"/>`;
  const tonos = ['#9c4436', '#b5653f', '#a87a34', '#6f8f79', '#c9a27c', '#6d2b41', '#2f6f6d', '#486a5f', '#83505f', '#c2814e'];
  for (let f = 0; f < filas; f++) {
    const base = y + alto * (f + 1) - 11;
    let cx = x + 7;
    const objeto = objetos.find((o) => o.fila === f);
    const tope = x + w - 7;
    while (cx < tope - 8) {
      if (objeto && !objeto.puesto && cx > x + objeto.en * w) {
        s += objeto.dibujo(cx + 4, base);
        cx += objeto.ancho + 8;
        objeto.puesto = true;
        continue;
      }
      const lw = 9 + azar() * 13;
      if (cx + lw > tope) break;
      const lh = (alto - 24) * (0.62 + azar() * 0.36);
      const c = elegir(azar, tonos);
      const inclinado = azar() < 0.07 && cx + lw + 14 < tope;
      const giro = inclinado ? ` transform="rotate(${n(8 + azar() * 6)} ${n(cx)} ${n(base)})"` : '';
      s += `<g${giro}><rect x="${n(cx)}" y="${n(base - lh)}" width="${n(lw)}" height="${n(lh)}" rx="2" fill="${c}"/>`;
      s += `<rect x="${n(cx)}" y="${n(base - lh)}" width="${n(lw * 0.3)}" height="${n(lh)}" fill="#fff" opacity=".1"/>`;
      if (azar() < 0.55) s += `<rect x="${n(cx)}" y="${n(base - lh * 0.82)}" width="${n(lw)}" height="4" fill="#ffe3bd" opacity=".55"/>`;
      if (azar() < 0.35) s += `<circle cx="${n(cx + lw / 2)}" cy="${n(base - lh * 0.4)}" r="${n(lw * 0.2)}" fill="#ffe3bd" opacity=".55"/>`;
      s += '</g>';
      cx += lw + (inclinado ? 13 : 1.6);
    }
    s += `<rect x="${x}" y="${n(base)}" width="${w}" height="11" fill="#2a6663"/><rect x="${x}" y="${n(base)}" width="${w}" height="3" fill="#4c918a"/><rect x="${x}" y="${n(base + 11)}" width="${w}" height="9" fill="#04191c" opacity=".6"/>`;
  }
  return s;
}
const foco = (x, y) => `<g><path d="M${x + 6} ${y}h22l-3-9h-16z" fill="#a87a34"/><path d="M${x + 17} ${y - 58}c-18 0-23 17-17 30q5 10 7 20h20q2-10 7-20c6-13 1-30-17-30z" fill="#86b8ab" opacity=".55"/><path d="M${x + 7} ${y - 42}q2-10 9-11" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7"/></g>`;
const planta = (x, y) => `<g><path d="M${x + 17} ${y - 20}C${x + 4} ${y - 52} ${x - 4} ${y - 30} ${x - 2} ${y - 16}M${x + 17} ${y - 20}C${x + 18} ${y - 62} ${x + 30} ${y - 58} ${x + 26} ${y - 34}M${x + 17} ${y - 20}C${x + 30} ${y - 48} ${x + 44} ${y - 30} ${x + 38} ${y - 12}" stroke="#5d9a68" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M${x + 4} ${y - 24}h28l-4 24h-20z" fill="#b5653f"/><path d="M${x + 2} ${y - 28}h32v7h-32z" fill="#cf7a4c"/></g>`;
const globo = (x, y) => `<g><path d="M${x + 8} ${y}h26l-6-8h-14z" fill="#a87a34"/><circle cx="${x + 21}" cy="${y - 34}" r="23" fill="#3f8f88"/><path d="M${x + 8} ${y - 46}q10-10 18-2q-2 12-14 12zM${x + 24} ${y - 30}q14-4 18 6q-6 12-16 8z" fill="#c9a27c"/><path d="M${x + 21} ${y - 62}a28 28 0 0 1 0 56" fill="none" stroke="#d9962f" stroke-width="4"/></g>`;

// ---------------- Biblioteca ----------------
{
  const az = semilla(42);
  const vx = 172, vy = 92, vw = 376, vh = 566;
  const cx = vx + vw / 2, cy = vy + vw / 2;
  let s = `<defs>
<radialGradient id="w" gradientUnits="userSpaceOnUse" cx="360" cy="520" r="640"><stop offset="0" stop-color="#2a6e6c"/><stop offset=".5" stop-color="#164a4e"/><stop offset="1" stop-color="#0a2a2f"/></radialGradient>
<linearGradient id="m" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e2a765"/><stop offset=".5" stop-color="#ffdca6"/><stop offset="1" stop-color="#c37c4c"/></linearGradient>
<linearGradient id="l" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#04191c" stop-opacity=".62"/><stop offset="1" stop-color="#04191c" stop-opacity="0"/></linearGradient>
<linearGradient id="r" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#04191c" stop-opacity=".62"/><stop offset="1" stop-color="#04191c" stop-opacity="0"/></linearGradient>
<linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#04191c" stop-opacity=".8"/><stop offset="1" stop-color="#04191c" stop-opacity="0"/></linearGradient>
</defs>`;
  // Pared con el hueco de la ventana.
  s += `<path fill-rule="evenodd" d="M0 ${-EXTRA}H720V1240H0Z${arco(vx, vy, vw, vh)}" fill="url(#w)"/>`;
  s += librero({ x: 0, y: 118, w: 142, h: 690, filas: 6, azar: az, objetos: [{ fila: 2, en: 0.45, ancho: 34, dibujo: foco }, { fila: 3, en: 0.1, ancho: 40, dibujo: planta }, { fila: 5, en: 0.35, ancho: 42, dibujo: globo }] });
  s += librero({ x: 578, y: 118, w: 142, h: 690, filas: 6, azar: az, objetos: [{ fila: 1, en: 0.3, ancho: 42, dibujo: globo }, { fila: 3, en: 0.5, ancho: 34, dibujo: foco }, { fila: 4, en: 0.15, ancho: 40, dibujo: planta }] });
  // Columnas entre librero y ventana.
  for (const x of [142, 552]) s += `<rect x="${x}" y="100" width="26" height="740" fill="#1f5e5f"/><rect x="${x}" y="100" width="7" height="740" fill="#3d8580"/><rect x="${x + 20}" y="100" width="6" height="740" fill="#0a2a2f"/><rect x="${x - 6}" y="96" width="38" height="22" rx="4" fill="#c98c55"/><rect x="${x - 6}" y="96" width="38" height="7" rx="3" fill="#ffdca6"/>`;
  // Marco y emplomado de la ventana.
  s += `<path d="${arco(vx, vy, vw, vh)}" fill="#ffb27a" opacity=".07"/>`;
  s += `<g fill="none" stroke="#123f43" stroke-width="9"><path d="M${n(vx + vw / 3)} ${cy}V${vy + vh}M${n(vx + (2 * vw) / 3)} ${cy}V${vy + vh}"/><path d="M${vx} ${cy}H${vx + vw}M${vx} ${cy + 128}H${vx + vw}M${vx} ${cy + 256}H${vx + vw}"/><circle cx="${cx}" cy="${cy}" r="96"/>${[-150, -120, -90, -60, -30].map((g) => { const a = (g * Math.PI) / 180; return `<path d="M${n(cx + Math.cos(a) * 96)} ${n(cy + Math.sin(a) * 96)}L${n(cx + Math.cos(a) * 186)} ${n(cy + Math.sin(a) * 186)}"/>`; }).join('')}</g>`;
  s += `<g fill="none" stroke="#4c918a" stroke-width="2.4"><path d="M${n(vx + vw / 3 - 4)} ${cy}V${vy + vh}M${n(vx + (2 * vw) / 3 - 4)} ${cy}V${vy + vh}"/><circle cx="${cx}" cy="${cy}" r="100"/></g>`;
  s += `<path d="${arco(vx, vy, vw, vh)}" fill="none" stroke="#7d4a35" stroke-width="30"/><path d="${arco(vx, vy, vw, vh)}" fill="none" stroke="url(#m)" stroke-width="20"/><path d="${arco(vx + 8, vy + 8, vw - 16, vh - 8)}" fill="none" stroke="#7d4a35" stroke-width="3" opacity=".7"/>`;
  s += `<path d="M334 62h52l-9 48h-34z" fill="#ffdca6"/><path d="M360 62h26l-9 48h-17z" fill="#c37c4c"/><circle cx="360" cy="84" r="8" fill="#7d4a35"/>`;
  // Repisa con cojines.
  s += '<g transform="translate(0 -226)">';
  s += `<rect x="140" y="872" width="440" height="30" rx="6" fill="#c98c55"/><rect x="140" y="872" width="440" height="9" rx="4" fill="#ffdca6"/><rect x="150" y="902" width="420" height="140" fill="#123f43"/>${[0, 1, 2, 3].map((i) => `<rect x="${166 + i * 99}" y="920" width="84" height="104" rx="6" fill="#1f5e5f"/><rect x="${174 + i * 99}" y="928" width="68" height="88" rx="4" fill="#0f383c"/>`).join('')}`;
  s += '<path d="M196 874q-8-44 34-44h36q38 0 30 44z" fill="#b8412f"/><path d="M204 850q24 10 86 0" stroke="#ff9a63" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/><path d="M452 874q-6-34 26-34h28q30 0 24 34z" fill="#d9962f"/><path d="M462 856q18 8 60 0" stroke="#ffe39a" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>';
  s += '<g transform="translate(300 846)"><rect x="0" y="12" width="74" height="15" rx="3" fill="#2f6f6d"/><rect x="8" y="-2" width="60" height="14" rx="3" fill="#c9a27c"/><rect x="4" y="-15" width="66" height="13" rx="3" fill="#6d2b41"/></g>';
  s += '</g>';
  // Escalera.
  s += `<g stroke-linecap="round"><path d="M520 824L574 214M586 824L628 214" stroke="#6b3f2b" stroke-width="15"/><path d="M517 824L571 214M583 824L625 214" stroke="#d08c50" stroke-width="7"/>${Array.from({ length: 8 }, (_, i) => { const t = (i + 0.6) / 8.3; const y = 824 - 610 * t; return `<path d="M${n(520 + 54 * t)} ${n(y)}L${n(586 + 42 * t)} ${n(y)}" stroke="#6b3f2b" stroke-width="12"/><path d="M${n(520 + 54 * t)} ${n(y - 3)}L${n(586 + 42 * t)} ${n(y - 3)}" stroke="#d08c50" stroke-width="5"/>`; }).join('')}</g>`;
  // Sombras laterales y techo con vigas.
  s += '<rect x="0" y="0" width="190" height="1240" fill="url(#l)"/><rect x="530" y="0" width="190" height="1240" fill="url(#r)"/>';
  s += '<path d="M0 -200H720V56Q360 128 0 56Z" fill="#0a2a2f"/><path d="M0 56Q360 128 720 56V74Q360 146 0 74Z" fill="#8a5538"/><path d="M0 56Q360 128 720 56" fill="none" stroke="#e2a765" stroke-width="5"/>';
  s += '<rect width="720" height="240" fill="url(#t)"/>';
  // Lamparas apagadas.
  for (const [x, l, r] of [[92, 250, 34], [628, 196, 30], [208, 150, 20]]) s += `<path d="M${x} ${-EXTRA}V${l - r - 14}" stroke="#04191c" stroke-width="6"/><path d="M${x - 14} ${l - r - 4}h28l-6-16h-16z" fill="#8a5538"/><circle cx="${x}" cy="${l}" r="${r}" fill="#2a6663"/><circle cx="${x}" cy="${l}" r="${r}" fill="none" stroke="#c98c55" stroke-width="4"/><path d="M${x - r * 0.55} ${l - r * 0.2}a${n(r * 0.6)} ${n(r * 0.6)} 0 0 1 ${n(r * 0.5)} ${n(-r * 0.42)}" fill="none" stroke="#e9fff8" stroke-width="5" stroke-linecap="round" opacity=".6"/><path d="M${x - 5} ${l + r * 0.4}q5-14 0-20M${x + 5} ${l + r * 0.4}q-5-14 0-20" stroke="#0a2a2f" stroke-width="3" fill="none"/>`;
  guardar('biblioteca-pared.svg', 720, 1240, s, EXTRA);
}

// ---------------- Suelo redondo (sirve para todos los pisos) ----------------
{
  let s = `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f6a66"/><stop offset=".35" stop-color="#1c4f50"/><stop offset="1" stop-color="#0a2a2f"/></linearGradient><linearGradient id="z" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb27a" stop-opacity=".5"/><stop offset="1" stop-color="#ffb27a" stop-opacity="0"/></linearGradient><clipPath id="c"><path d="M0 58Q360 0 720 58V600H0Z"/></clipPath></defs><path d="M0 58Q360 0 720 58V600H0Z" fill="url(#g)"/><g clip-path="url(#c)">`;
  for (let i = -9; i <= 9; i++) s += `<path d="M${n(360 + i * 34)} 0L${n(360 + i * 128)} 600" stroke="#0a2a2f" stroke-width="${n(3 + Math.abs(i) * 0.1)}" opacity=".55"/><path d="M${n(360 + i * 34 + 3)} 0L${n(360 + i * 128 + 7)} 600" stroke="#5aa198" stroke-width="1.6" opacity=".28"/>`;
  for (const [y, k] of [[96, 1], [170, 0.9], [280, 0.8], [420, 0.7]]) for (let i = -8; i < 8; i += 2) { const o = (y / 7 + i) % 3; const a = 360 + (i + o) * (34 + (94 * y) / 600); s += `<path d="M${n(a)} ${y}h${n(34 + (94 * y) / 600)}" stroke="#0a2a2f" stroke-width="3" opacity="${n(0.6 * k)}"/>`; }
  // Tapete con la lente del faro.
  s += '<ellipse cx="360" cy="236" rx="322" ry="122" fill="#04191c" opacity=".4"/><ellipse cx="360" cy="226" rx="318" ry="118" fill="#7d2628"/><ellipse cx="360" cy="226" rx="300" ry="110" fill="#b8412f"/><ellipse cx="360" cy="226" rx="300" ry="110" fill="none" stroke="#ffe3bd" stroke-width="5"/><ellipse cx="360" cy="226" rx="232" ry="84" fill="#8c2b2a"/><ellipse cx="360" cy="226" rx="232" ry="84" fill="none" stroke="#e2a765" stroke-width="4"/>';
  s += Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return `<path d="M${n(360 + Math.cos(a) * 150)} ${n(226 + Math.sin(a) * 54)}L${n(360 + Math.cos(a) * 218)} ${n(226 + Math.sin(a) * 78)}" stroke="#ffe3bd" stroke-width="${i % 2 ? 3 : 6}" stroke-linecap="round" opacity=".8"/>`; }).join('');
  s += '<ellipse cx="360" cy="226" rx="132" ry="47" fill="#d9962f"/><ellipse cx="360" cy="226" rx="104" ry="37" fill="#7d2628"/><ellipse cx="360" cy="226" rx="66" ry="23" fill="#ffe3bd"/><ellipse cx="360" cy="226" rx="30" ry="10" fill="#b8412f"/>';
  s += '<path d="M214 0H506L640 470H80Z" fill="url(#z)"/></g><path d="M0 58Q360 0 720 58" fill="none" stroke="#5aa198" stroke-width="6"/><path d="M0 66Q360 8 720 66" fill="none" stroke="#0a2a2f" stroke-width="5" opacity=".6"/>';
  guardar('suelo.svg', 720, 600, s);
}

// ---------------- Salon de trazos ----------------
{
  const az = semilla(9);
  let s = `<defs>
<radialGradient id="w" gradientUnits="userSpaceOnUse" cx="360" cy="470" r="700"><stop offset="0" stop-color="#3f8f86"/><stop offset=".5" stop-color="#1f6162"/><stop offset="1" stop-color="#0d3a3f"/></radialGradient>
<radialGradient id="v" cx=".4" cy=".32" r=".8"><stop offset="0" stop-color="#1b5358"/><stop offset=".6" stop-color="#0c3138"/><stop offset="1" stop-color="#072127"/></radialGradient>
<linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe39a"/><stop offset=".45" stop-color="#d9962f"/><stop offset="1" stop-color="#8a5021"/></linearGradient>
<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ee6a43"/><stop offset="1" stop-color="#ffdca6"/></linearGradient>
<radialGradient id="h"><stop offset="0" stop-color="#fff3a3" stop-opacity=".85"/><stop offset="1" stop-color="#ffe45c" stop-opacity="0"/></radialGradient>
</defs><rect y="${-EXTRA}" width="720" height="${1240 + EXTRA}" fill="url(#w)"/>`;
  for (let x = 0; x <= 720; x += 72) s += `<path d="M${x} ${-EXTRA}V1240" stroke="#0d3a3f" stroke-width="4" opacity=".5"/><path d="M${x + 4} ${-EXTRA}V1240" stroke="#6fb5a8" stroke-width="1.6" opacity=".25"/>`;
  // Zocalo con banco de trabajo.
  s += '<rect y="800" width="720" height="440" fill="#0f4347"/><rect y="800" width="720" height="16" fill="#d08c50"/><rect y="800" width="720" height="5" fill="#ffdca6"/>';
  for (let i = 0; i < 5; i++) s += `<rect x="${18 + i * 140}" y="838" width="124" height="180" rx="8" fill="#17575a"/><rect x="${28 + i * 140}" y="848" width="104" height="160" rx="6" fill="#0d3a3f"/>`;
  // Ventanas redondas.
  for (const x of [84, 636]) s += `<circle cx="${x}" cy="176" r="56" fill="#7d4a35"/><circle cx="${x}" cy="176" r="50" fill="url(#b)"/><circle cx="${x}" cy="176" r="40" fill="url(#s)"/><path d="M${x - 38} 190q14-16 26-4q12-20 28-4q12-8 22 6q-10 26-38 26t-38-24z" fill="#fff3e1" opacity=".9"/><path d="M${x} 136v80M${x - 40} 176h80" stroke="#8a5021" stroke-width="6"/>`;
  // Guirnalda de focos encendidos.
  const cuerda = (x) => 60 + 62 * Math.sin((x / 720) * Math.PI);
  s += `<path d="${Array.from({ length: 25 }, (_, i) => `${i ? 'L' : 'M'}${i * 30} ${n(cuerda(i * 30))}`).join('')}" fill="none" stroke="#0a2a2f" stroke-width="5"/>`;
  for (let i = 1; i < 9; i++) { const x = i * 80; const y = cuerda(x); s += `<circle cx="${x}" cy="${n(y + 26)}" r="40" fill="url(#h)"/><rect x="${x - 6}" y="${n(y)}" width="12" height="12" rx="3" fill="#8a5021"/><path d="M${x} ${n(y + 10)}c-12 2-14 14-9 21q9 9 18 0c5-7 3-19-9-21z" fill="#fff3a3"/>`; }
  // Pizarra de vidrio.
  s += '<circle cx="360" cy="484" r="306" fill="#06191c" opacity=".35"/><circle cx="360" cy="474" r="304" fill="#7a451d"/><circle cx="360" cy="474" r="298" fill="url(#b)"/><circle cx="360" cy="474" r="272" fill="#6b3a18"/><circle cx="360" cy="474" r="266" fill="url(#v)"/>';
  s += Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * Math.PI * 2; const g = i % 3 === 0; return `<path d="M${n(360 + Math.cos(a) * (g ? 277 : 281))} ${n(474 + Math.sin(a) * (g ? 277 : 281))}L${n(360 + Math.cos(a) * 291)} ${n(474 + Math.sin(a) * 291)}" stroke="#6b3a18" stroke-width="${g ? 6 : 3}" stroke-linecap="round"/>`; }).join('');
  s += '<g fill="none" stroke="#8fd6c6" opacity=".13" stroke-width="3"><circle cx="360" cy="474" r="196"/><circle cx="360" cy="474" r="120" stroke-dasharray="6 12"/><path d="M360 220V728M106 474H614"/></g>';
  s += '<path d="M152 392A226 226 0 0 1 300 262" fill="none" stroke="#e9fff8" stroke-width="12" stroke-linecap="round" opacity=".28"/><path d="M142 446l-2 20" stroke="#e9fff8" stroke-width="12" stroke-linecap="round" opacity=".28"/><path d="M548 640A248 248 0 0 1 470 696" fill="none" stroke="#e9fff8" stroke-width="7" stroke-linecap="round" opacity=".16"/>';
  // Frascos de luz sobre el banco.
  const frasco = (x, h, c, luz) => `<g><circle cx="${x}" cy="${798 - h / 2}" r="${h * 0.9}" fill="url(#h)" opacity="${luz}"/><rect x="${x - h * 0.34}" y="${798 - h}" width="${n(h * 0.68)}" height="${h}" rx="${n(h * 0.2)}" fill="#cfeee2" opacity=".42"/><rect x="${x - h * 0.26}" y="${n(798 - h * 0.62)}" width="${n(h * 0.52)}" height="${n(h * 0.56)}" rx="${n(h * 0.14)}" fill="${c}"/><rect x="${n(x - h * 0.22)}" y="${n(798 - h * 1.18)}" width="${n(h * 0.44)}" height="${n(h * 0.2)}" rx="4" fill="#8a5021"/><path d="M${n(x - h * 0.22)} ${n(798 - h * 0.8)}v${n(h * 0.4)}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/></g>`;
  s += frasco(46, 62, '#ffe45c', 0.7) + frasco(100, 44, '#ff9a63', 0.5) + frasco(676, 66, '#8fe0c8', 0.35) + frasco(620, 42, '#ffe45c', 0.7);
  s += '<g transform="translate(150 798)"><path d="M0 0q40-14 84-2l-6 6H6z" fill="#fff3e1"/><path d="M14-4q26-8 54-2" stroke="#c98c55" stroke-width="2" fill="none"/></g><g transform="translate(500 798)"><rect y="-14" width="78" height="14" rx="3" fill="#6d2b41"/><rect x="6" y="-27" width="64" height="13" rx="3" fill="#c9a27c"/></g>';
  void az;
  guardar('salon-pared.svg', 720, 1240, s, EXTRA);
}

// ---------------- Nubes ----------------
function cumulo({ ancho, alto, bolas, base, luz, sombra, brillo }) {
  const c = bolas.map(([x, y, r]) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}"/>`).join('');
  const id = `n${ancho}${alto}`;
  return `<defs><clipPath id="${id}">${c}</clipPath><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${alto}"><stop offset="0" stop-color="${luz}"/><stop offset=".62" stop-color="${base}"/><stop offset="1" stop-color="${sombra}"/></linearGradient></defs><g clip-path="url(#${id})"><rect width="${ancho}" height="${alto}" fill="url(#${id}g)"/>${bolas.map(([x, y, r]) => `<circle cx="${n(x + r * 0.34)}" cy="${n(y + r * 0.42)}" r="${n(r * 0.95)}" fill="${sombra}" opacity=".16"/>`).join('')}${bolas.map(([x, y, r]) => `<circle cx="${n(x - r * 0.2)}" cy="${n(y - r * 0.26)}" r="${n(r * 0.74)}" fill="${brillo}" opacity=".5"/>`).join('')}</g>`;
}
{
  const tonos = { base: '#ffe3c4', luz: '#fffaf0', sombra: '#f0a27c', brillo: '#fffdf6' };
  guardar('nube-larga.svg', 420, 170, cumulo({ ancho: 420, alto: 170, ...tonos, bolas: [[56, 122, 40], [112, 94, 56], [186, 76, 70], [262, 92, 60], [326, 114, 46], [372, 130, 32], [210, 132, 60], [120, 134, 46], [290, 138, 42]] }));
  guardar('nube-chica.svg', 240, 120, cumulo({ ancho: 240, alto: 120, ...tonos, bolas: [[40, 84, 28], [84, 62, 42], [136, 56, 48], [184, 78, 34], [212, 92, 20], [110, 90, 34]] }));
  // Mar de nubes: se repite de lado a lado.
  const banco = (nombre, sem, alto, t, ry) => {
    const az = semilla(sem);
    const W = 1080;
    const bolas = [];
    for (let i = 0; i < 12; i++) {
      const r = 74 + az() * 58;
      const x = (i / 12) * W + az() * 30;
      const y = ry + az() * 44;
      bolas.push([x, y, r]);
      if (x - r < 0) bolas.push([x + W, y, r]);
      if (x + r > W) bolas.push([x - W, y, r]);
    }
    const circ = bolas.map(([x, y, r]) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}"/>`).join('');
    const s = `<defs><clipPath id="c">${circ}<rect y="${ry + 30}" width="${W}" height="${alto}"/></clipPath><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.luz}"/><stop offset=".5" stop-color="${t.base}"/><stop offset="1" stop-color="${t.sombra}"/></linearGradient></defs><g clip-path="url(#c)"><rect width="${W}" height="${alto}" fill="url(#g)"/>${bolas.map(([x, y, r]) => `<circle cx="${n(x + r * 0.3)}" cy="${n(y + r * 0.46)}" r="${n(r * 0.96)}" fill="${t.sombra}" opacity=".2"/>`).join('')}${bolas.map(([x, y, r]) => `<circle cx="${n(x - r * 0.18)}" cy="${n(y - r * 0.2)}" r="${n(r * 0.76)}" fill="${t.brillo}" opacity=".42"/>`).join('')}</g>`;
    guardar(nombre, W, alto, s);
  };
  banco('mar-lejos.svg', 4, 360, { luz: '#ffd9b0', base: '#f7a67c', sombra: '#dd6f57', brillo: '#ffe9cc' }, 132);
  banco('mar-cerca.svg', 17, 460, { luz: '#fffaf0', base: '#ffe3c4', sombra: '#f2a883', brillo: '#fffdf6' }, 136);
}

// ---------------- Faro ----------------
{
  const cx = 260;
  let s = `<defs>
<linearGradient id="t" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6fc0ae"/><stop offset=".22" stop-color="#2f8580"/><stop offset=".65" stop-color="#17575a"/><stop offset="1" stop-color="#0c3338"/></linearGradient>
<linearGradient id="c" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fffaf0"/><stop offset=".3" stop-color="#ffe3bd"/><stop offset=".7" stop-color="#e0a077"/><stop offset="1" stop-color="#a45a4c"/></linearGradient>
<linearGradient id="k" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff9a63"/><stop offset=".4" stop-color="#e05a3a"/><stop offset="1" stop-color="#7d2628"/></linearGradient>
<linearGradient id="v" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d8fff5"/><stop offset=".5" stop-color="#63a89f"/><stop offset="1" stop-color="#1f5e5f"/></linearGradient>
<linearGradient id="o" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe39a"/><stop offset=".5" stop-color="#d9962f"/><stop offset="1" stop-color="#7a451d"/></linearGradient>
</defs>`;
  // Tambor: cuerpo de un piso.
  const tambor = (y0, y1, w0, w1, relleno) => `<path d="M${cx - w0} ${y0}Q${cx} ${y0 + 22} ${cx + w0} ${y0}L${cx + w1} ${y1}Q${cx} ${y1 + 26} ${cx - w1} ${y1}Z" fill="url(#${relleno})"/>`;
  const balcon = (y, w) => {
    let b = `<path d="M${cx - w} ${y}Q${cx} ${y + 26} ${cx + w} ${y}v16Q${cx} ${y + 44} ${cx - w} ${y + 16}Z" fill="url(#o)"/><path d="M${cx - w} ${y + 16}Q${cx} ${y + 44} ${cx + w} ${y + 16}l-16 16Q${cx} ${y + 54} ${cx - w + 16} ${y + 32}Z" fill="#06191c" opacity=".42"/>`;
    for (let i = 0; i <= 14; i++) { const t = i / 14; const x = cx - w + 5 + (2 * w - 10) * t; const c = 13 * 4 * t * (1 - t) * 1; b += `<path d="M${n(x)} ${n(y - 28 + c)}V${n(y + c)}" stroke="#7a451d" stroke-width="4"/>`; }
    b += `<path d="M${cx - w} ${y - 28}Q${cx} ${y - 2} ${cx + w} ${y - 28}" fill="none" stroke="#7a451d" stroke-width="9" stroke-linecap="round"/><path d="M${cx - w} ${y - 30}Q${cx} ${y - 4} ${cx + w} ${y - 30}" fill="none" stroke="#ffe39a" stroke-width="4" stroke-linecap="round"/>`;
    return b;
  };
  // Torrecita lateral (detras).
  s += '<path d="M392 560h92v150q-46 16-92 0z" fill="url(#c)"/><path d="M392 706q46 16 92 0l-34 78q-24 10-40-8z" fill="#7a451d"/><path d="M378 566L438 456L498 566Q438 586 378 566Z" fill="url(#k)"/><path d="M378 566Q438 586 498 566" fill="none" stroke="#ffd9a0" stroke-width="4"/><path d="M438 456v-26" stroke="#7a451d" stroke-width="5"/><path d="M440 430l34 9-34 11z" fill="#ffe45c"/>';
  s += `<path d="${arco(420, 596, 38, 66)}" fill="#7a451d"/><path d="${arco(425, 601, 28, 56)}" fill="#12383d"/>`;
  // Muelle de nubes a la izquierda (detras).
  s += '<path d="M10 800h170v18H10z" fill="#d08c50"/><path d="M10 800h170v6H10z" fill="#ffdca6"/><path d="M34 818v70M92 818v70M150 818v70" stroke="#7a451d" stroke-width="11"/><path d="M34 850l58-26M92 850l58-26" stroke="#7a451d" stroke-width="6"/><path d="M24 800v-42M24 766q30 22 60 0t60 0" fill="none" stroke="#7a451d" stroke-width="5"/><circle cx="24" cy="752" r="9" fill="#fff3a3"/>';
  // Cuerpos de abajo hacia arriba.
  s += tambor(708, 1010, 156, 186, 't');
  s += `<path d="M${cx - 170} 850Q${cx} 876 ${cx + 170} 850l3 30Q${cx} 906 ${cx - 173} 880Z" fill="url(#c)"/>`;
  s += tambor(500, 706, 134, 150, 'c') + balcon(700, 176);
  s += tambor(322, 498, 112, 128, 't') + balcon(492, 152);
  s += `<path d="M${cx - 119} 380Q${cx} 402 ${cx + 119} 380l2 20Q${cx} 422 ${cx - 121} 400Z" fill="url(#c)" opacity=".9"/>`;
  // Linterna.
  s += tambor(290, 324, 104, 110, 'o') + balcon(316, 128);
  s += `<path d="M${cx - 82} 164h164l6 136Q${cx} 318 ${cx - 88} 300Z" fill="url(#v)" opacity=".92"/>`;
  s += `<ellipse cx="${cx}" cy="236" rx="42" ry="54" fill="#0c3338" opacity=".55"/><g fill="none" stroke="#e9fff8" stroke-width="4" opacity=".6"><ellipse cx="${cx}" cy="236" rx="42" ry="54"/><ellipse cx="${cx}" cy="236" rx="26" ry="54"/><path d="M${cx - 38} 212h76M${cx - 42} 236h84M${cx - 38} 260h76"/></g>`;
  for (const d of [-82, -44, 0, 44, 82]) s += `<path d="M${cx + d} 160L${n(cx + d * 1.07)} 304" stroke="#7a451d" stroke-width="7"/>`;
  s += `<path d="M${cx - 118} 168Q${cx - 60} 128 ${cx - 30} 66Q${cx} 30 ${cx + 30} 66Q${cx + 60} 128 ${cx + 118} 168Q${cx} 200 ${cx - 118} 168Z" fill="url(#k)"/><path d="M${cx - 118} 168Q${cx} 200 ${cx + 118} 168" fill="none" stroke="#ffd9a0" stroke-width="6" stroke-linecap="round"/><path d="M${cx - 88} 158Q${cx - 44} 122 ${cx - 22} 72" fill="none" stroke="#ffd2a0" stroke-width="7" stroke-linecap="round" opacity=".7"/>`;
  s += `<path d="M${cx} 44V4" stroke="#7a451d" stroke-width="6"/><circle cx="${cx}" cy="44" r="10" fill="url(#o)"/><path d="M${cx - 30} 16h52l-10-9M${cx + 22} 16l-10 9" stroke="#d9962f" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  // Arcada de las campanas.
  for (const x of [cx - 78, cx - 26, cx + 26]) s += `<path d="${arco(x, 414, 52, 66)}" fill="#0a2a2f"/><path d="${arco(x, 414, 52, 66)}" fill="none" stroke="url(#o)" stroke-width="6"/><path d="M${x + 26} 428v8M${x + 13} 466q2-30 13-30t13 30z" fill="#d9962f" stroke="#d9962f" stroke-width="3"/><circle cx="${x + 26}" cy="470" r="4" fill="#7a451d"/>`;
  // Ventanas de la biblioteca y del salon.
  for (const [x, w] of [[cx - 98, 46], [cx - 32, 64], [cx + 54, 44]]) s += `<path d="${arco(x, 548, w, 112)}" fill="#7a451d" stroke="#7a451d" stroke-width="10"/><path d="${arco(x, 548, w, 112)}" fill="#12383d"/><path d="M${x + w / 2} 548v112M${x} 606h${w}" stroke="#7a451d" stroke-width="5"/>`;
  s += `<path d="${arco(cx - 40, 752, 80, 148)}" fill="#7a451d" stroke="url(#o)" stroke-width="12"/><path d="${arco(cx - 32, 762, 64, 138)}" fill="#12383d"/><path d="M${cx} 762v138" stroke="#7a451d" stroke-width="5"/><circle cx="${cx - 9}" cy="840" r="4" fill="#ffe39a"/><circle cx="${cx + 9}" cy="840" r="4" fill="#ffe39a"/>`;
  for (const x of [cx - 118, cx + 92]) s += `<circle cx="${x}" cy="800" r="25" fill="url(#o)"/><circle cx="${x}" cy="800" r="18" fill="#12383d"/><path d="M${x} 782v36M${x - 18} 800h36" stroke="#7a451d" stroke-width="4"/>`;
  // Hiedra y macetas.
  const hojas = (px, py, k) => Array.from({ length: k }, (_, i) => `<circle cx="${n(px + Math.sin(i * 1.7) * 9)}" cy="${py + i * 13}" r="${n(9 - i * 0.6)}" fill="${i % 2 ? '#5d9a68' : '#8fbf73'}"/>`).join('');
  s += hojas(118, 730, 8) + hojas(142, 738, 5) + hojas(364, 526, 7) + hojas(150, 520, 5) + hojas(344, 736, 6);
  // Banderines del faro a la torrecita.
  s += '<path d="M348 470Q396 500 438 462" fill="none" stroke="#7a451d" stroke-width="3"/><path d="M362 478l9 18 9-13zM384 485l9 17 8-15zM406 482l9 16 7-18z" fill="#ffe45c"/>';
  guardar('faro.svg', 520, 1040, s);

  // Las mismas ventanas, encendidas: se ponen encima cuando el piso recupera su luz.
  const vidrio = '<defs><linearGradient id="y" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe0"/><stop offset="1" stop-color="#ffd35c"/></linearGradient></defs>';
  let salon = `${vidrio}<path d="${arco(cx - 32, 762, 64, 138)}" fill="url(#y)"/><path d="M${cx} 762v138" stroke="#7a451d" stroke-width="5"/><circle cx="${cx - 9}" cy="840" r="4" fill="#7a451d"/><circle cx="${cx + 9}" cy="840" r="4" fill="#7a451d"/>`;
  for (const x of [cx - 118, cx + 92]) salon += `<circle cx="${x}" cy="800" r="18" fill="url(#y)"/><path d="M${x} 782v36M${x - 18} 800h36" stroke="#7a451d" stroke-width="4"/>`;
  guardar('faro-luz-salon.svg', 520, 1040, salon);
  let biblioteca = vidrio;
  for (const [x, w] of [[cx - 98, 46], [cx - 32, 64], [cx + 54, 44]]) biblioteca += `<path d="${arco(x, 548, w, 112)}" fill="url(#y)"/><path d="M${x + w / 2} 548v112M${x} 606h${w}" stroke="#7a451d" stroke-width="5"/>`;
  biblioteca += `<path d="${arco(425, 601, 28, 56)}" fill="url(#y)"/>`;
  guardar('faro-luz-biblioteca.svg', 520, 1040, biblioteca);
}
console.log('Escenarios dibujados.');
