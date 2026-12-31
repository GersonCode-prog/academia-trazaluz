// Los accesorios, dibujados con las mismas medidas que la ropa: de frente en un lienzo de
// 300 x 440 y de espalda en uno de 250 x 350. "frente" y "espalda" van encima del
// hechicero; los que terminan en "Detras", detrás de todo. "caja" es el recorte para el
// botón de la tienda. Los nombres y precios están en src/datos/accesorios.js.
import { bola, LENTE, linea, n1 } from './piezas.js';

const tono = (id, a, b, c, x2 = 0.6, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
const luz = (id, a, b) => `<radialGradient id="${id}"><stop offset="0" stop-color="#fffef0"/><stop offset=".32" stop-color="${a}"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient>`;
const espejo = (eje, s) => `<g transform="translate(${eje * 2} 0) scale(-1 1)">${s}</g>`;
const algodon = (lista, id) => lista.map(([x, y, r]) => bola(x, y + 2.5, r, '#8fc0d2') + bola(x, y, r, `url(#${id})`)).join('');

// Un foco colgado de su cable.
const FOCO = (x, y, c, r = 7) => `${bola(x, y + r * 0.9, r * 2.1, c, 'opacity=".3"')}<path d="M${n1(x - r * 0.45)} ${n1(y - r * 0.5)}h${n1(r * 0.9)}v${n1(r * 0.7)}h-${n1(r * 0.9)}z" fill="#7a451d"/><path d="M${x} ${n1(y + r * 0.1)}c-${r} 0 -${n1(r * 1.15)} ${n1(r * 0.9)} -${n1(r * 0.6)} ${n1(r * 1.6)}q${n1(r * 0.6)} ${n1(r * 0.55)} ${n1(r * 1.2)} 0c${n1(r * 0.55)} -${n1(r * 0.7)} ${n1(r * 0.4)} -${n1(r * 1.6)} -${n1(r * 0.6)} -${n1(r * 1.6)}z" fill="${c}"/>${bola(n1(x - r * 0.25), n1(y + r * 0.7), r * 0.24, '#fff')}`;
const LUCES = ['#ffe45c', '#ff9a7a', '#8fe0c8', '#c9a5ff', '#ffb8c4'];
// Puntos repartidos en una curva que cuelga entre dos extremos.
const colgar = (x0, y0, xm, ym, x1, y1, n) => Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n; return [n1(x0 * (1 - t) ** 2 + 2 * xm * t * (1 - t) + x1 * t * t), n1(y0 * (1 - t) ** 2 + 2 * ym * t * (1 - t) + y1 * t * t)]; });

// Nautilo: una espiral que crece, con franjas.
function nautilo(x, y, r) {
  const p = [];
  for (let i = 0; i <= 60; i++) { const a = (i / 60) * Math.PI * 4.4; const q = r * Math.exp(-0.17 * a); p.push(`${n1(x + Math.cos(a - 0.5) * q)} ${n1(y + Math.sin(a - 0.5) * q)}`); }
  const franjas = Array.from({ length: 9 }, (_, i) => { const a = -0.1 + i * 0.52; const q = r * Math.exp(-0.17 * (a + 0.5)); const d = q * 0.5; return `<path d="M${n1(x + Math.cos(a) * q)} ${n1(y + Math.sin(a) * q)}Q${n1(x + Math.cos(a + 0.34) * q * 0.78)} ${n1(y + Math.sin(a + 0.34) * q * 0.78)} ${n1(x + Math.cos(a + 0.2) * d)} ${n1(y + Math.sin(a + 0.2) * d)}" fill="none" stroke="#e2606e" stroke-width="${n1(r * 0.13)}" stroke-linecap="round"/>`; }).join('');
  return `${bola(x, y + 3, r, '#7a1f2c', 'opacity=".35"')}<path d="M${n1(x + r * 0.7)} ${n1(y - r * 0.62)}C${n1(x + r * 1.5)} ${n1(y - r * 0.5)} ${n1(x + r * 1.42)} ${n1(y + r * 0.62)} ${n1(x + r * 0.62)} ${n1(y + r * 0.78)}Z" fill="#fff2dc"/>${linea(`M${n1(x + r * 0.78)} ${n1(y - r * 0.55)}C${n1(x + r * 1.34)} ${n1(y - r * 0.4)} ${n1(x + r * 1.3)} ${n1(y + r * 0.5)} ${n1(x + r * 0.7)} ${n1(y + r * 0.7)}`, '#ffb0a0', 3)}${bola(x, y, r, 'url(#acNau)')}${franjas}${linea(`M${p.join('L')}`, '#a83a4a', 2.6)}${linea(`M${n1(x - r * 0.62)} ${n1(y - r * 0.5)}Q${n1(x - r * 0.2)} ${n1(y - r * 0.86)} ${n1(x + r * 0.24)} ${n1(y - r * 0.8)}`, '#fff', 4, 'opacity=".9"')}`;
}
const TONO_NAUTILO = tono('acNau', '#fffaf0', '#ffd9b8', '#f0a58a');

// Globo de viaje. (x, y) es el centro de la tela.
const globo = (x, y, r) => `<path d="M${x} ${n1(y - r)}C${n1(x + r * 1.05)} ${n1(y - r)} ${n1(x + r * 1.2)} ${n1(y + r * 0.35)} ${n1(x + r * 0.3)} ${n1(y + r * 1.2)}H${n1(x - r * 0.3)}C${n1(x - r * 1.2)} ${n1(y + r * 0.35)} ${n1(x - r * 1.05)} ${n1(y - r)} ${x} ${n1(y - r)}Z" fill="url(#acGlo)"/><path d="M${x} ${n1(y - r)}C${n1(x + r * 0.62)} ${n1(y - r * 0.7)} ${n1(x + r * 0.66)} ${n1(y + r * 0.4)} ${n1(x + r * 0.12)} ${n1(y + r * 1.2)}H${n1(x - r * 0.12)}C${n1(x - r * 0.66)} ${n1(y + r * 0.4)} ${n1(x - r * 0.62)} ${n1(y - r * 0.7)} ${x} ${n1(y - r)}Z" fill="#fff3d6"/><path d="M${x} ${n1(y - r)}C${n1(x + r * 0.24)} ${n1(y - r * 0.6)} ${n1(x + r * 0.24)} ${n1(y + r * 0.5)} ${x} ${n1(y + r * 1.2)}C${n1(x - r * 0.24)} ${n1(y + r * 0.5)} ${n1(x - r * 0.24)} ${n1(y - r * 0.6)} ${x} ${n1(y - r)}Z" fill="#46a39a"/><path d="M${n1(x + r * 0.45)} ${n1(y - r * 0.86)}C${n1(x + r * 1.1)} ${n1(y - r * 0.4)} ${n1(x + r * 0.95)} ${n1(y + r * 0.6)} ${n1(x + r * 0.3)} ${n1(y + r * 1.2)}H${n1(x + r * 0.14)}C${n1(x + r * 0.7)} ${n1(y + r * 0.4)} ${n1(x + r * 0.74)} ${n1(y - r * 0.4)} ${n1(x + r * 0.45)} ${n1(y - r * 0.86)}Z" fill="#7a1f2c" opacity=".22"/>${linea(`M${n1(x - r * 0.56)} ${n1(y - r * 0.44)}Q${n1(x - r * 0.42)} ${n1(y - r * 0.72)} ${n1(x - r * 0.2)} ${n1(y - r * 0.82)}`, '#fff', 4, 'opacity=".9"')}${linea(`M${n1(x - r * 0.3)} ${n1(y + r * 1.24)}H${n1(x + r * 0.3)}`, '#d9962f', 5)}${linea(`M${n1(x - r * 0.26)} ${n1(y + r * 1.26)}L${n1(x - r * 0.22)} ${n1(y + r * 1.62)}M${n1(x + r * 0.26)} ${n1(y + r * 1.26)}L${n1(x + r * 0.22)} ${n1(y + r * 1.62)}`, '#7a451d', 2.4)}<path d="M${n1(x - r * 0.3)} ${n1(y + r * 1.6)}h${n1(r * 0.6)}l-${n1(r * 0.07)} ${n1(r * 0.42)}q-${n1(r * 0.23)} ${n1(r * 0.12)} -${n1(r * 0.46)} 0z" fill="#b9793a"/>${linea(`M${n1(x - r * 0.3)} ${n1(y + r * 1.62)}h${n1(r * 0.6)}`, '#ffd36a', 4)}`;
const TONO_GLOBO = tono('acGlo', '#ff9a7a', '#ee6a43', '#b8412f');

// Mochila con forma de faro. (x, y) es el centro de la base y "s", su tamaño.
const faro = (x, y, s, giro = 0) => `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${s})"><circle cx="0" cy="-116" r="52" fill="url(#acFarL)"/><path d="M-25 0L-17 -92H17L25 0Q0 10 -25 0Z" fill="#fffaf0"/><path d="M-23 -22L-20.6 -48Q0 -40 20.6 -48L23 -22Q0 -13 -23 -22ZM-18.6 -72L-17 -92H17L18.6 -72Q0 -64 -18.6 -72Z" fill="#d9573c"/><path d="M8 -92H17L25 0Q18 5 10 6Q14 -40 8 -92Z" fill="#5a1424" opacity=".2"/><path d="M-6 -2v-16a6 6 0 0 1 12 0v16q-6 2-12 0z" fill="#7a451d"/><path d="M-23 -92H23V-100H-23Z" fill="#17575a"/><path d="M-13 -128H13V-100H-13Z" fill="#ffe45c"/><path d="M-13 -128V-100M0 -128V-100M13 -128V-100" stroke="#17575a" stroke-width="3"/><path d="M-19 -128Q0 -156 19 -128Z" fill="#d9573c"/><circle cx="0" cy="-146" r="4.6" fill="#ffd36a"/></g>`;
const LUZ_FARO = luz('acFarL', '#fff3a3', '#ffcf5c');

const ala = (s) => `<path d="${s}" fill="url(#acAla)" stroke="#b9754c" stroke-width="3" stroke-linejoin="round"/>`;
const TONO_ALA = tono('acAla', '#fffef4', '#ffe9c8', '#eab586');

export const DIBUJOS = {
  sombrero: {
    defs: tono('acSom', '#fff3a3', '#ffcf3f', '#c98a1f'),
    caja: [60, 2, 180, 112],
    frente: `<path d="M66 106C70 88 96 86 103 74C104 32 124 10 150 10C176 10 196 32 197 74C204 86 230 88 234 106C202 92 98 92 66 106Z" fill="url(#acSom)"/><path d="M197 74C204 86 230 88 234 106C222 100 206 97 190 95C196 66 190 32 168 14C186 22 196 44 197 74Z" fill="#a8702a" opacity=".45"/><path d="M103 70Q150 92 197 70L198 84Q150 104 102 84Z" fill="#17575a"/>${linea('M118 58Q122 34 140 24', '#fffbe0', 6)}${linea('M74 101Q110 90 150 90', '#fff6c4', 3, 'opacity=".8"')}${LENTE(150, 88, 11)}`,
    espalda: `<path d="M40 100C44 82 70 78 77 64C78 24 98 4 124 4C150 4 170 24 171 64C178 78 204 82 208 100C190 122 58 122 40 100Z" fill="url(#acSom)"/><path d="M77 64Q124 86 171 64L172 78Q124 98 76 78Z" fill="#17575a"/>${linea('M158 46Q154 26 138 16', '#fffbe0', 6)}${linea('M46 101C70 118 178 118 202 101', '#a8702a', 3.4, 'opacity=".6"')}`,
  },
  corona: {
    defs: tono('acCor', '#ffd2c4', '#f0705f', '#a83a4a'),
    caja: [86, 6, 128, 98],
    frente: `${linea('M98 92Q150 72 202 92M112 82C106 62 100 52 106 36M106 58L94 50M134 76C134 54 126 40 134 20M131 48L122 38M166 76C166 54 174 40 166 20M169 48L178 38M188 82C194 62 200 52 194 36M194 58L206 50M150 74V40', '#7a1f2c', 14)}${linea('M98 92Q150 72 202 92M112 82C106 62 100 52 106 36M106 58L94 50M134 76C134 54 126 40 134 20M131 48L122 38M166 76C166 54 174 40 166 20M169 48L178 38M188 82C194 62 200 52 194 36M194 58L206 50M150 74V40', 'url(#acCor)', 9.5)}${[[106, 34], [94, 49], [134, 18], [122, 37], [166, 18], [178, 37], [194, 34], [206, 49]].map(([x, y]) => bola(x, y, 6, '#ffe9df')).join('')}${bola(150, 38, 11, '#fff')}${bola(152, 40, 8, '#ffd9ee')}${bola(146, 34, 3.4, '#fff')}`,
    espalda: `${linea('M74 84Q124 106 174 84M86 88C80 64 74 52 80 34M80 58L68 50M108 94C108 62 100 44 108 18M140 94C140 62 148 44 140 18M162 88C168 64 174 52 168 34M168 58L180 50M124 96V40', '#7a1f2c', 14)}${linea('M74 84Q124 106 174 84M86 88C80 64 74 52 80 34M80 58L68 50M108 94C108 62 100 44 108 18M140 94C140 62 148 44 140 18M162 88C168 64 174 52 168 34M168 58L180 50M124 96V40', 'url(#acCor)', 9.5)}${[[80, 32], [68, 49], [108, 16], [140, 16], [168, 32], [180, 49], [124, 38]].map(([x, y]) => bola(x, y, 6, '#ffe9df')).join('')}`,
  },
  visor: {
    defs: tono('acVis', '#ffe9a0', '#d9962f', '#7a451d') + tono('acVid', '#e8fff4', '#63b8ac', '#1f6d6e'),
    caja: [84, 58, 132, 66],
    frente: `${linea('M92 96Q150 74 208 96', '#5a3426', 13)}${[124, 176].map((x) => `${bola(x, 88, 25, '#5a3010')}${bola(x, 87, 22.5, 'url(#acVis)')}${bola(x, 87, 15.5, 'url(#acVid)')}${linea(`M${x - 8} 90l9 -13M${x + 1} 92l6 -9`, '#fff', 3.6, 'opacity=".9"')}`).join('')}<path d="M143 82h14v10h-14z" fill="#d9962f"/>`,
    espalda: `${linea('M74 88Q124 108 174 88', '#5a3426', 13)}<rect x="110" y="90" width="28" height="18" rx="4" fill="#d9962f"/><rect x="117" y="95" width="14" height="8" rx="2" fill="#5a3426"/>`,
  },
  antena: {
    defs: luz('acAnt', '#a8fff0', '#5fe0d8') + tono('acTal', '#7fe0d0', '#2f8580', '#12474b'),
    caja: [16, 0, 150, 104],
    frente: `${linea('M97 88Q150 64 203 88', '#0a2f33', 13)}${linea('M97 88Q150 64 203 88', '#2f8580', 8)}${linea('M138 70C132 30 104 6 74 8C50 10 38 24 38 44', '#0a2f33', 11)}${linea('M138 70C132 30 104 6 74 8C50 10 38 24 38 44', 'url(#acTal)', 7)}${[[118, 32], [98, 16], [74, 11]].map(([x, y]) => bola(x, y, 3.2, '#d8fff4')).join('')}${bola(38, 62, 42, 'url(#acAnt)')}<path d="M38 42c-15 0-18 16-12 26q12 11 24 0c6-10 3-26-12-26z" fill="#8ff5e4"/><path d="M38 46c-9 0-11 11-7 18q7 6 14 0c4-7 2-18-7-18z" fill="#fffef0"/>${bola(138, 71, 7, '#ffd36a')}`,
    espalda: `${linea('M74 84Q124 104 174 84', '#0a2f33', 13)}${linea('M74 84Q124 104 174 84', '#2f8580', 8)}${linea('M112 92C106 44 84 14 56 14C34 14 24 28 24 48', '#0a2f33', 11)}${linea('M112 92C106 44 84 14 56 14C34 14 24 28 24 48', 'url(#acTal)', 7)}${[[96, 46], [78, 24], [56, 17]].map(([x, y]) => bola(x, y, 3.2, '#d8fff4')).join('')}${bola(24, 66, 24, 'url(#acAnt)')}${bola(24, 66, 40, 'url(#acAnt)', 'opacity=".6"')}<path d="M24 46c-15 0-18 16-12 26q12 11 24 0c6-10 3-26-12-26z" fill="#8ff5e4"/><path d="M24 50c-9 0-11 11-7 18q7 6 14 0c4-7 2-18-7-18z" fill="#fffef0"/>`,
  },
  bufanda: {
    defs: tono('acBuf', '#ffffff', '#e4f4f9', '#a9d3e2'),
    caja: [84, 182, 140, 130],
    frente: `<path d="M172 206C186 230 184 262 178 290C190 302 206 298 212 288C214 256 206 226 190 202Z" fill="#b5d6dc"/>${algodon([[182, 226, 13], [194, 240, 13], [186, 256, 14], [200, 268, 13], [188, 282, 14], [204, 292, 12], [180, 294, 11], [102, 206, 15], [122, 214, 17], [147, 218, 18], [172, 213, 17], [195, 205, 15]], 'acBuf')}${linea('M114 210q8 6 16 0M150 214q9 5 18 -2M184 254q7 6 14 0', '#9cc9d9', 3.4)}`,
    espalda: `<path d="M150 146C168 168 176 200 172 232C184 242 200 238 206 226C204 194 190 164 172 142Z" fill="#b5d6dc"/>${algodon([[164, 164, 13], [178, 178, 13], [174, 196, 14], [190, 208, 13], [180, 224, 14], [196, 232, 12], [78, 134, 15], [98, 146, 17], [124, 151, 18], [150, 146, 17], [170, 133, 15]], 'acBuf')}${linea('M92 142q8 6 16 0M128 147q9 5 18 -2M172 194q7 6 14 0', '#9cc9d9', 3.4)}`,
  },
  focos: {
    defs: '',
    caja: [82, 196, 136, 104],
    frente: `${linea('M102 208Q150 258 198 208', '#3a1a14', 3.4)}${linea('M92 226Q150 302 208 226', '#3a1a14', 3.4)}${colgar(102, 210, 150, 260, 198, 210, 5).map(([x, y], i) => FOCO(x, y, LUCES[i % 5], 6.4)).join('')}${colgar(92, 228, 150, 304, 208, 228, 7).map(([x, y], i) => FOCO(x, y, LUCES[(i + 2) % 5], 7.4)).join('')}`,
    espalda: `${linea('M74 138Q124 182 174 138', '#3a1a14', 3.4)}${linea('M62 154Q124 226 186 154', '#3a1a14', 3.4)}${colgar(74, 140, 124, 184, 174, 140, 5).map(([x, y], i) => FOCO(x, y, LUCES[(i + 1) % 5], 6.4)).join('')}${colgar(62, 156, 124, 228, 186, 156, 7).map(([x, y], i) => FOCO(x, y, LUCES[(i + 3) % 5], 7.4)).join('')}`,
  },
  nautilo: {
    defs: TONO_NAUTILO,
    caja: [54, 184, 150, 82],
    frente: `${linea('M112 236Q150 262 194 212', '#5a3426', 9)}${linea('M112 234Q150 259 193 211', '#b9793a', 4)}${nautilo(98, 218, 30)}`,
    espalda: `${linea('M82 158Q124 190 172 138', '#5a3426', 9)}${linea('M82 156Q124 187 171 137', '#b9793a', 4)}${nautilo(66, 148, 31)}`,
  },
  alas: {
    topeAncho: 1.02,
    defs: TONO_ALA,
    caja: [6, 150, 288, 190],
    frenteDetras: [1, -1].map((k) => { const s = `${ala('M20 236L74 168L136 160L112 214L128 246L88 262L92 300L54 292L20 322Z')}${linea('M20 236L136 160M20 250L112 214M20 262L128 246M20 276L92 300', '#cf8f64', 2.6)}${linea('M40 240Q62 214 84 222T118 184', '#46a39a', 3, 'stroke-dasharray="2 8"')}<path d="M112 178l10 10M122 178l-10 10" stroke="#d9573c" stroke-width="4" stroke-linecap="round"/>`; return `<g transform="translate(150 0) scale(${k} 1)">${s}</g>`; }).join(''),
    espalda: [1, -1].map((k) => { const s = `${ala('M4 192L52 130L118 112L98 168L116 196L78 218L84 258L44 250L6 284Z')}${linea('M4 192L118 112M4 206L98 168M6 220L116 196M6 236L84 258', '#cf8f64', 2.6)}${linea('M24 196Q48 168 68 176T100 138', '#46a39a', 3, 'stroke-dasharray="2 8"')}<path d="M95 130l10 10M105 130l-10 10" stroke="#d9573c" stroke-width="4" stroke-linecap="round"/>`; return `<g transform="translate(124 0) scale(${k} 1)">${s}</g>`; }).join('') + `<path d="M116 184h16v104q-8 6-16 0z" fill="#b9754c"/>${linea('M124 192V280', '#ffe3bd', 3)}`,
  },
  globo: {
    defs: TONO_GLOBO,
    caja: [2, 0, 88, 128],
    frenteDetras: `${linea('M46 122C48 160 72 196 112 214', '#7a451d', 3.4)}${globo(46, 44, 38)}`,
    frente: `${linea('M116 208C112 232 114 250 124 262M184 208C188 232 186 250 176 262', '#7a451d', 7)}${linea('M116 208C112 232 114 250 124 262M184 208C188 232 186 250 176 262', '#d9962f', 3)}`,
    espaldaDetras: `${linea('M36 118C40 146 60 168 100 178', '#7a451d', 3.4)}${globo(36, 44, 36)}`,
    espalda: `${linea('M92 140C96 170 104 186 124 190C144 186 152 170 156 140', '#7a451d', 7)}${linea('M92 140C96 170 104 186 124 190C144 186 152 170 156 140', '#d9962f', 3)}${linea('M62 164C80 176 100 184 124 190', '#7a451d', 3.4)}${bola(124, 190, 10, '#d9962f')}${bola(124, 190, 5, '#7a451d')}`,
  },
  farito: {
    defs: LUZ_FARO,
    caja: [0, 0, 130, 190],
    icono: faro(65, 180, 1.12),
    frenteDetras: faro(66, 298, 1.22, -12),
    frente: `${linea('M116 206C110 234 112 258 120 280M184 206C190 234 188 258 180 280', '#5a3426', 9)}${linea('M116 206C110 234 112 258 120 280M184 206C190 234 188 258 180 280', '#b9793a', 4)}${[[113, 240], [187, 240]].map(([x, y]) => `<rect x="${x - 7}" y="${y - 6}" width="14" height="12" rx="3" fill="#ffd36a"/>`).join('')}`,
    espalda: `${linea('M88 138C80 170 82 210 96 240M160 138C168 170 166 210 152 240', '#5a3426', 8)}${faro(124, 292, 0.98)}`,
  },
};

// Lo que hay que dibujar en cada lugar para los accesorios que alguien lleva puestos.
const LUGARES = ['cabeza', 'hombros', 'espalda'];
export function accesoriosPuestos(puestos = {}, vista) {
  const lista = LUGARES.map((l) => DIBUJOS[puestos?.[l]]).filter(Boolean);
  if (!lista.length) return null;
  const de = (lugar, cual) => DIBUJOS[puestos[lugar]]?.[cual] ?? '';
  return {
    topeAncho: Math.min(...lista.map((d) => d.topeAncho ?? Infinity)),
    defs: `<defs>${lista.map((d) => d.defs).join('')}</defs>`,
    detras: LUGARES.map((l) => de(l, `${vista}Detras`)).join(''),
    cabeza: de('cabeza', vista),
    hombros: de('hombros', vista),
    espalda: de('espalda', vista),
  };
}

// Un accesorio solo, para los botones de la tienda.
export function dibujoAccesorio(id) {
  const d = DIBUJOS[id];
  const [x, y, w, h] = d.caja;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}">\n<defs>${d.defs}</defs>${d.icono ?? d.frenteDetras ?? d.frente}\n</svg>\n`;
}
