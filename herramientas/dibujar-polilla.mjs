// Dibuja la Polilla tragaluz: sus alas son vitrales y en la panza guarda la luz que se come.
// Uso: node herramientas/dibujar-polilla.mjs
import { writeFileSync } from 'node:fs';

const DESTINO = new URL('../src/arte/', import.meta.url);

// Azar con semilla: el dibujo sale igual cada vez.
function semilla(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const n = (v) => Math.round(v * 10) / 10;
const rad = (g) => (g * Math.PI) / 180;

// Radio del borde del ala segun el angulo (puntos de control con curva suave).
function borde(control) {
  return (g) => {
    let i = 0;
    while (i < control.length - 2 && g > control[i + 1][0]) i++;
    const p = [control[Math.max(0, i - 1)], control[i], control[i + 1], control[Math.min(control.length - 1, i + 2)]];
    const t = Math.min(1, Math.max(0, (g - p[1][0]) / (p[2][0] - p[1][0])));
    const [a, b, c, d] = p.map((q) => q[1]);
    return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  };
}

function ala({ archivo, ancho, alto, ox, oy, control, sectores, bandas, colores, claros, semillaN, ondas, rosetas = [] }) {
  const azar = semilla(semillaN);
  const R = borde(control);
  const g0 = control[0][0];
  const g1 = control[control.length - 1][0];
  const pt = (g, r) => [ox + Math.cos(rad(g)) * r, oy + Math.sin(rad(g)) * r];
  const lista = (ps) => ps.map((p) => `${n(p[0])} ${n(p[1])}`).join(' L');

  // Silueta con el borde festoneado.
  const orilla = [];
  for (let g = g0; g <= g1 + 0.01; g += 1.5) {
    const k = (g - g0) / (g1 - g0);
    const festones = 1 + 0.028 * Math.abs(Math.sin(k * Math.PI * ondas)) - 0.012;
    orilla.push(pt(g, R(g) * festones));
  }
  const silueta = `M${n(ox)} ${n(oy)} L${lista(orilla)} Z`;

  // Vidrios: sectores desde la bisagra, cortados en bandas.
  const vidrios = [];
  const plomo = 3.4;
  sectores.forEach((s, i) => {
    if (i === sectores.length - 1) return;
    const [a, b] = [s, sectores[i + 1]];
    bandas.forEach(([r0, r1], j) => {
      const ps = [];
      const pasos = 7;
      const margen = (r) => (plomo / Math.max(26, r)) * 57.3;
      for (let k = 0; k <= pasos; k++) {
        const g = a + ((b - a) * k) / pasos;
        const r = R(g) * r1 - plomo;
        const gg = Math.min(b - margen(r), Math.max(a + margen(r), g));
        ps.push(pt(gg, r));
      }
      for (let k = pasos; k >= 0; k--) {
        const g = a + ((b - a) * k) / pasos;
        const r = R(g) * r0 + plomo;
        const m = margen(r);
        const gg = b - a > 2 * m ? Math.min(b - m, Math.max(a + m, g)) : (a + b) / 2;
        ps.push(pt(gg, r));
      }
      const paleta = colores[j % colores.length];
      const luz = azar() < claros[j % claros.length];
      const color = luz ? ['#f6b98a', '#f3cf9c', '#ef9a78'][Math.floor(azar() * 3)] : paleta[Math.floor(azar() * paleta.length)];
      vidrios.push(`<path d="M${lista(ps)} Z" fill="${color}"/>`);
      // Reflejo diagonal en cada vidrio grande.
      if (r1 - r0 > 0.2) {
        const gm = a + (b - a) * 0.3;
        const p1 = pt(gm, R(gm) * (r0 + (r1 - r0) * 0.3));
        const p2 = pt(gm, R(gm) * (r0 + (r1 - r0) * 0.82));
        vidrios.push(`<path d="M${lista([p1, p2])}" stroke="#ffe9cc" stroke-opacity=".22" stroke-width="5" stroke-linecap="round" fill="none"/>`);
      }
    });
  });

  const rosas = rosetas.map(({ g, r, radio }) => {
    const [x, y] = pt(g, R(g) * r);
    const petalos = Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      const x1 = x + Math.cos(a) * radio * 0.56;
      const y1 = y + Math.sin(a) * radio * 0.56;
      return `<circle cx="${n(x1)}" cy="${n(y1)}" r="${n(radio * 0.2)}" fill="${i % 2 ? '#f3cf9c' : '#e98b6a'}"/>`;
    }).join('');
    return `<circle cx="${n(x)}" cy="${n(y)}" r="${radio}" fill="#2c1630"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(radio * 0.86)}" fill="#6b3a55"/>${petalos}<circle cx="${n(x)}" cy="${n(y)}" r="${n(radio * 0.27)}" fill="#ffe9a8"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(radio * 0.13)}" fill="#2c1630"/>`;
  }).join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}">
<defs><linearGradient id="s" x1="0" y1="0" x2="1" y2=".6"><stop offset="0" stop-color="#2c1630" stop-opacity=".62"/><stop offset=".55" stop-color="#2c1630" stop-opacity=".08"/><stop offset="1" stop-color="#ffd9a8" stop-opacity=".2"/></linearGradient><clipPath id="c"><path d="${silueta}"/></clipPath></defs>
<path d="${silueta}" fill="#2c1630" stroke="#2c1630" stroke-width="7" stroke-linejoin="round"/>
${vidrios.join('\n')}
${rosas}
<path d="${silueta}" fill="url(#s)"/>
<path d="M${lista(orilla)}" fill="none" stroke="#e9b48c" stroke-opacity=".55" stroke-width="2.4" stroke-linejoin="round"/>
</svg>
`;
  writeFileSync(new URL(archivo, DESTINO), svg);
}

ala({
  archivo: 'polilla-ala-arriba.svg', ancho: 330, alto: 320, ox: 14, oy: 268, semillaN: 11, ondas: 9,
  control: [[-82, 150], [-70, 218], [-58, 268], [-46, 304], [-34, 312], [-22, 288], [-10, 236], [2, 176], [10, 132]],
  sectores: [-82, -67, -54, -42, -31, -20, -8, 10],
  bandas: [[0.1, 0.4], [0.4, 0.72], [0.72, 0.88], [0.88, 1]],
  colores: [['#5a2f4c', '#643653', '#532a47'], ['#7c4560', '#8d5068', '#6f3d5a'], ['#a8626c', '#945567', '#b86f70'], ['#5a2f4c', '#6b3a55']],
  claros: [0, 0.06, 0.4, 0.12],
  rosetas: [{ g: -40, r: 0.57, radio: 37 }],
});

ala({
  archivo: 'polilla-ala-abajo.svg', ancho: 250, alto: 290, ox: 14, oy: 24, semillaN: 5, ondas: 7,
  control: [[-8, 118], [8, 172], [22, 210], [36, 226], [48, 238], [58, 262], [66, 236], [76, 176], [90, 112]],
  sectores: [-8, 14, 31, 46, 61, 90],
  bandas: [[0.12, 0.48], [0.48, 0.8], [0.8, 1]],
  colores: [['#532a47', '#5a2f4c'], ['#7c4560', '#6f3d5a', '#84496a'], ['#a8626c', '#945567']],
  claros: [0, 0.1, 0.3],
  rosetas: [{ g: 38, r: 0.62, radio: 25 }],
});

// ---------- Cuerpo ----------
// Cuello de pelusa: mechones alrededor de un arco.
function pelusa({ cx, cy, rx, ry, desde, hasta, mechones, largo, color, semillaN }) {
  const azar = semilla(semillaN);
  let d = '';
  for (let i = 0; i <= mechones; i++) {
    const a = rad(desde + ((hasta - desde) * i) / mechones);
    const l = largo * (0.8 + azar() * 0.45);
    const x = cx + Math.cos(a) * rx;
    const y = cy + Math.sin(a) * ry;
    const px = cx + Math.cos(a) * (rx + l);
    const py = cy + Math.sin(a) * (ry + l);
    const w = ((hasta - desde) / mechones) * 0.95;
    const a1 = a - rad(w * 0.62);
    const a2 = a + rad(w * 0.62);
    const b1 = [cx + Math.cos(a1) * rx * 0.8, cy + Math.sin(a1) * ry * 0.8];
    const b2 = [cx + Math.cos(a2) * rx * 0.8, cy + Math.sin(a2) * ry * 0.8];
    const c1 = [cx + Math.cos(a1) * (rx + l * 0.42), cy + Math.sin(a1) * (ry + l * 0.42)];
    const c2 = [cx + Math.cos(a2) * (rx + l * 0.42), cy + Math.sin(a2) * (ry + l * 0.42)];
    d += `M${n(b1[0])} ${n(b1[1])}Q${n(c1[0])} ${n(c1[1])} ${n(px)} ${n(py)}Q${n(c2[0])} ${n(c2[1])} ${n(b2[0])} ${n(b2[1])}Z`;
    void x; void y;
  }
  return `<path d="${d}" fill="${color}"/>`;
}

function antena(espejo) {
  const p = [];
  const curva = (t) => {
    const x = 118 + (1 - t) ** 2 * 0 + 2 * (1 - t) * t * 26 + t * t * 86;
    const y = 74 - (2 * (1 - t) * t * 66 + t * t * 58);
    return [x, y];
  };
  for (let i = 3; i <= 14; i++) {
    const t = i / 14;
    const [x, y] = curva(t);
    const l = 19 * Math.sin(Math.PI * (0.12 + t * 0.82));
    p.push(`M${n(x)} ${n(y)}l${n(-l * 0.55)} ${n(-l)}M${n(x)} ${n(y)}l${n(l * 0.9)} ${n(l * 0.5)}`);
  }
  const t = `<g${espejo ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><path d="M118 74Q144 8 204 16" fill="none" stroke="#2c1630" stroke-width="6" stroke-linecap="round"/><path d="${p.join('')}" stroke="#2c1630" stroke-width="3.6" stroke-linecap="round" fill="none"/><path d="M118 74Q144 8 204 16" fill="none" stroke="#a8626c" stroke-width="2" stroke-linecap="round"/></g>`;
  return t;
}

const anillos = [0, 1, 2, 3, 4].map((i) => {
  const y = 214 + i * 25;
  const w = 47 - i * 6.4;
  return `<path d="M${n(100 - w)} ${y}Q100 ${y + 17} ${n(100 + w)} ${y}" fill="none" stroke="#3a1c38" stroke-width="7" stroke-linecap="round"/>`;
}).join('');

const cuerpo = `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="380" viewBox="-30 -20 260 380">
<defs>
<radialGradient id="p" cx=".5" cy=".4" r=".62"><stop offset="0" stop-color="#fffbe0"/><stop offset=".34" stop-color="#ffe98a"/><stop offset=".66" stop-color="#f58f55"/><stop offset="1" stop-color="#7a2f4a"/></radialGradient>
<radialGradient id="k" cx=".42" cy=".3" r=".8"><stop offset="0" stop-color="#8f5872"/><stop offset=".55" stop-color="#64374f"/><stop offset="1" stop-color="#3d1e3b"/></radialGradient>
<linearGradient id="q" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe7c6"/><stop offset="1" stop-color="#d99a84"/></linearGradient>
</defs>
${antena(false)}${antena(true)}
<g fill="none" stroke="#2c1630" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M64 214C40 232 34 250 42 270"/><path d="M136 214C160 232 166 250 158 270"/><path d="M70 238C52 258 50 278 60 296"/><path d="M130 238C148 258 150 278 140 296"/></g>
<path d="M100 176C150 176 160 226 146 268C134 306 116 340 100 352C84 340 66 306 54 268C40 226 50 176 100 176Z" fill="#2c1630"/>
<path d="M100 184C142 184 151 228 138 266C127 300 112 328 100 340C88 328 73 300 62 266C49 228 58 184 100 184Z" fill="url(#p)"/>
${anillos}
<path d="M70 196C62 222 64 250 74 276" fill="none" stroke="#fffdf0" stroke-opacity=".75" stroke-width="6" stroke-linecap="round"/>
${pelusa({ cx: 100, cy: 156, rx: 52, ry: 36, desde: -12, hasta: 192, mechones: 15, largo: 30, color: '#b9736f', semillaN: 3 })}
${pelusa({ cx: 100, cy: 148, rx: 50, ry: 34, desde: -16, hasta: 196, mechones: 14, largo: 24, color: 'url(#q)', semillaN: 8 })}
<ellipse cx="100" cy="112" rx="67" ry="59" fill="#2c1630"/>
<ellipse cx="100" cy="111" rx="62" ry="54" fill="url(#k)"/>
${pelusa({ cx: 100, cy: 78, rx: 20, ry: 14, desde: 205, hasta: 335, mechones: 4, largo: 17, color: '#8f5872', semillaN: 21 })}
<path d="M88 146Q100 156 112 146" fill="none" stroke="#2c1630" stroke-width="5" stroke-linecap="round"/>
<path d="M93 150l3 8 4-6zM107 150l-3 8-4-6z" fill="#ffe7c6"/>
</svg>
`;
writeFileSync(new URL('polilla-cuerpo.svg', DESTINO), cuerpo);

// ---------- Ojos (tres estados, mismo tamano y posicion) ----------
const marcoOjos = (dentro) => `<svg xmlns="http://www.w3.org/2000/svg" width="150" height="80" viewBox="25 72 150 80">${dentro}</svg>\n`;
const parOjos = (f) => f(-1) + f(1);

writeFileSync(new URL('polilla-ojos-calma.svg', DESTINO), marcoOjos(parOjos((s) => {
  const x = 100 + s * 30;
  return `<ellipse cx="${x}" cy="113" rx="23" ry="27" fill="#1b0c20"/><path d="M${x - 17} 121a18 20 0 0 0 34 0q-17 12-34 0z" fill="#7a3f5c"/><circle cx="${x - 7}" cy="103" r="8" fill="#fff6d8"/><circle cx="${x + 8}" cy="122" r="3.6" fill="#fff6d8" opacity=".8"/><path d="M${x - s * 26} 92Q${x} ${s ? 84 : 84} ${x + s * 27} 101" fill="none" stroke="#2c1630" stroke-width="9" stroke-linecap="round" transform="matrix(1 0 0 1 0 -4)"/>`;
})));
writeFileSync(new URL('polilla-ojos-luz.svg', DESTINO), marcoOjos(`<defs><radialGradient id="o"><stop offset="0" stop-color="#fffef0"/><stop offset=".5" stop-color="#ffec7d"/><stop offset="1" stop-color="#f58f55"/></radialGradient></defs>${parOjos((s) => {
  const x = 100 + s * 30;
  return `<ellipse cx="${x}" cy="113" rx="24" ry="27" fill="#1b0c20"/><ellipse cx="${x}" cy="114" rx="20" ry="22" fill="url(#o)"/><ellipse cx="${x}" cy="115" rx="4.6" ry="15" fill="#1b0c20"/><path d="M${x + s * 27} 84L${x - s * 24} 104" fill="none" stroke="#2c1630" stroke-width="11" stroke-linecap="round"/>`;
})}`));
writeFileSync(new URL('polilla-ojos-mareo.svg', DESTINO), marcoOjos(parOjos((s) => {
  const x = 100 + s * 30;
  return `<ellipse cx="${x}" cy="113" rx="24" ry="27" fill="#ffe7c6"/><path d="M${x} 113c0-5 7-5 7 0c0 8-13 8-13 0c0-13 20-13 20 1c0 17-28 17-28-1c0-10 6-17 14-19" fill="none" stroke="#1b0c20" stroke-width="4.6" stroke-linecap="round"/>`;
})));
console.log('Polilla dibujada.');
