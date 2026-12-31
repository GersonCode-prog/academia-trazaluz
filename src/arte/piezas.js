// Ayudas para armar dibujos SVG por código. Las usan vestuario.js, ropa.js y las
// herramientas que generan archivos.
export const n1 = (v) => Math.round(v * 10) / 10;
export const envolver = (w, h, dentro, caja = `0 0 ${w} ${h}`) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${caja}">\n${dentro}\n</svg>\n`;
export const grad = (id, a, b, c, x2 = 1, y2 = 0.35) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
export const g = (id, s) => `<g id="${id}">${s}</g>`;
export const linea = (d, color, w = 3, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
export const bola = (x, y, r, f, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${extra}/>`;

export const HOJA = (x, y, a, c) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 -13C9 -5 9 6 0 13C-9 6 -9 -5 0 -13Z" fill="${c}"/><path d="M0 -8V9" stroke="#2f5b45" stroke-width="2"/></g>`;
export const LENTE = (x, y, r) => `${bola(x, y, r, '#d9962f')}${bola(x, y, r * 0.66, '#7cc7b8')}<path d="M${x - r * 0.3} ${y - r * 0.05}q${r * 0.15} -${r * 0.35} ${r * 0.5} -${r * 0.35}" fill="none" stroke="#fff" stroke-width="${Math.max(1.6, r * 0.18)}" stroke-linecap="round"/>`;
export const FLOR = (x, y, r, c) => [0, 1, 2, 3, 4].map((i) => { const a = (i * 2 * Math.PI) / 5 - Math.PI / 2; return bola(n1(x + Math.cos(a) * r * 0.62), n1(y + Math.sin(a) * r * 0.62), n1(r * 0.52), c); }).join('') + bola(x, y, n1(r * 0.4), '#ffe45c');

// Estrella de cuatro puntas y ojo de ala de polilla.
export const ESTRELLA = (x, y, r, c) => `<path d="M${x} ${n1(y - r)}Q${n1(x + r * 0.16)} ${n1(y - r * 0.16)} ${n1(x + r)} ${y}Q${n1(x + r * 0.16)} ${n1(y + r * 0.16)} ${x} ${n1(y + r)}Q${n1(x - r * 0.16)} ${n1(y + r * 0.16)} ${n1(x - r)} ${y}Q${n1(x - r * 0.16)} ${n1(y - r * 0.16)} ${x} ${n1(y - r)}Z" fill="${c}"/>`;
export const OCELO = (x, y, r) => `${bola(x, y, r, '#ffe45c')}${bola(x, y, n1(r * 0.74), '#3a2252')}${bola(x, y, n1(r * 0.42), '#ff8f8a')}${bola(n1(x - r * 0.26), n1(y - r * 0.3), n1(r * 0.2), '#fff')}`;

// ---------- Vitral: vidrios de colores unidos con plomo ----------
const PLOMO = '#2c2a3a';
const VIDRIOS = ['#7fd4cb', '#ff9a7a', '#ffe45c', '#b9506a', '#8fe0c8', '#ee6a43', '#46a39a', '#ffd36a'];
const curva = ([a, b, c], t) => a * (1 - t) ** 2 + 2 * b * t * (1 - t) + c * t * t;

// Cubre una capa con vidrios. "izq", "der" e "y" son curvas de arriba hacia abajo;
// "hunde" es cuánto baja el centro; cada fila dice dónde empieza, dónde termina y
// cuántos vidrios lleva. La última termina en picos.
export function vitral({ izq, der, y, hunde, filas, pico }) {
  const punto = (u, v) => [curva(izq, v) + (curva(der, v) - curva(izq, v)) * u, curva(y, v) + Math.sin(Math.PI * u) * (hunde[0] + (hunde[1] - hunde[0]) * v)];
  const trazo = (ps) => `M${ps.map(([a, b]) => `${n1(a)} ${n1(b)}`).join('L')}Z`;
  const pasos = [0, 0.2, 0.4, 0.6, 0.8, 1];
  const abajo = filas.at(-1)[2];
  const picos = Array.from({ length: abajo * 2 + 1 }, (_, i) => { const [a, b] = punto(1 - i / (abajo * 2), 1); return [a, b + (i % 2 ? pico : 0)]; });
  const borde = trazo([...pasos.map((t) => punto(t, 0)), ...pasos.slice(1, -1).map((t) => punto(1, t)), ...picos, ...pasos.slice(1, -1).map((t) => punto(0, 1 - t))]);
  let k = 0;
  const vidrios = filas.map(([v0, v1, n], f) => Array.from({ length: n }, (_, i) => {
    const [u0, u1] = [i / n, (i + 1) / n];
    const p = [punto(u0, v0), punto((u0 + u1) / 2, v0), punto(u1, v0), punto(u1, v1)];
    const medio = punto((u0 + u1) / 2, v1);
    p.push(f === filas.length - 1 ? [medio[0], medio[1] + pico] : medio, punto(u0, v1));
    const cx = p.reduce((s, q) => s + q[0], 0) / 6;
    const cy = p.reduce((s, q) => s + q[1], 0) / 6;
    const dentro = p.map(([a, b]) => { const d = Math.hypot(a - cx, b - cy); const q = Math.max(0, 1 - 2.9 / d); return [cx + (a - cx) * q, cy + (b - cy) * q]; });
    const color = VIDRIOS[(k++ * 3 + f * 2) % VIDRIOS.length];
    const [a, b] = [dentro[0], dentro[5]];
    const brillo = i % 2 === f % 2 ? linea(`M${n1(a[0] + 4)} ${n1(a[1] + 5)}L${n1(b[0] + 4 + (a[0] - b[0]) * 0.45)} ${n1(a[1] + (b[1] - a[1]) * 0.55)}`, '#fff', 2.6, 'opacity=".75"') : '';
    return `<path d="${trazo(dentro)}" fill="${color}"/>${brillo}`;
  }).join('')).join('');
  return `<path d="${borde}" fill="${PLOMO}" stroke="${PLOMO}" stroke-width="4" stroke-linejoin="round"/>${vidrios}`;
}

export const ROSETON = (x, y, r) => `${bola(x, y, r, '#d9962f')}${bola(x, y, n1(r * 0.82), PLOMO)}${[0, 1, 2, 3, 4, 5].map((i) => { const a = (i * Math.PI) / 3; return bola(n1(x + Math.cos(a) * r * 0.5), n1(y + Math.sin(a) * r * 0.5), n1(r * 0.23), ['#ff9a7a', '#8fe0c8', '#ffe45c'][i % 3]); }).join('')}${bola(x, y, n1(r * 0.22), '#fffef0')}`;
