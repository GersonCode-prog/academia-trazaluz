// Los cuatro hechiceros, armados por piezas: el cuerpo de cada quien y la ropa que
// lleve puesta. Con su propia ropa salen igual que los dibujos aprobados de
// src/arte/personajes (una prueba lo revisa).
import { bola, envolver, g, grad, HOJA, linea, n1 } from './piezas.js';
import { BOTAS, CAPAS, TUNICAS } from './ropa.js';
import { accesoriosPuestos } from './accesorios.js';

// ---------- Quién es quién ----------
const GENTE = {
  nima: {
    mujer: true, ancho: 1,
    piel: ['#f0b98a', '#e0a077', '#b9754c'], iris: ['#7a3a12', '#d9822b', '#ffd36a'], ceja: '#5a9488', boca: 'sonrisa', pecas: true,
    pelo: ['#f4fff2', '#b9e2cf', '#6fae9e'], raya: '#6ea898',
    luzEspalda: '<linearGradient id="pelo" x1="0" y1=".2" x2="1" y2=".1"><stop offset="0" stop-color="#7fb7a6"/><stop offset=".55" stop-color="#c4e6d5"/><stop offset="1" stop-color="#f4fff2"/></linearGradient>',
    nuca: '<path d="M104 104h42v30q-20 12-42 0z" fill="#b9754c"/>',
    oreja: '<path d="M160 72q18-4 17 13q-2 14-17 12z" fill="#e0a077"/><path d="M165 79q8-1 7 6q-1 6-7 6" fill="none" stroke="#a8603f" stroke-width="2.4" stroke-linecap="round"/>',
  },
  coralia: {
    mujer: true, ancho: 1,
    piel: ['#96603f', '#7f4d33', '#5a3324'], iris: ['#0d4a4a', '#2fa39a', '#a5f0dc'], ceja: '#5a2436', boca: 'risa', pecas: false,
    pelo: ['#ff9d94', '#e2606e', '#a63a58'], raya: '#8a2f4e',
  },
  tadeo: {
    mujer: false, ancho: 1.02,
    piel: ['#e0a878', '#cc8f62', '#99623f'], iris: ['#3a3f10', '#9aa52e', '#f0ef8a'], ceja: '#33445c', boca: 'media', pecas: false,
    pelo: ['#8fb2cc', '#4d7494', '#2c4660'], raya: '#24394f',
  },
  bruno: {
    mujer: false, ancho: 1.14,
    piel: ['#ffd9b5', '#f0bf97', '#c98d68'], iris: ['#4a2a18', '#96603a', '#e0a86a'], ceja: '#4a2540', boca: 'sonrisa', pecas: true, barba: true,
    pelo: ['#8f5878', '#643653', '#3d1e3b'], raya: '#2f1530',
  },
};

const rizos = (lista, p) => lista.map(([x, y, r]) => bola(x, y, r, 'url(#pelo)')).join('') + lista.map(([x, y, r]) => linea(`M${x - r * 0.45} ${y + r * 0.2}a${r * 0.5} ${r * 0.5} 0 1 1 ${r * 0.7} ${r * 0.25}`, p.raya, 3, 'opacity=".55"')).join('');

const PEINADO_FRENTE = {
  nima: { atras: () => `<path d="M94 116C86 160 92 196 106 208C112 200 116 190 118 180H182C184 190 188 200 194 208C208 196 214 160 206 116Z" fill="url(#pelo)"/><path d="M94 116C86 160 92 196 106 208C112 200 116 190 118 180V116Z" fill="#5a9488" opacity=".4"/>`,
    frente: (p) => `<path d="M94 128C86 82 112 52 150 52C188 52 214 82 206 128C202 116 196 106 188 98C176 110 158 114 146 110C150 104 152 98 152 92C136 108 112 112 104 110C98 114 95 120 94 128Z" fill="url(#pelo)"/>${linea('M150 58C140 74 128 88 114 98M158 58C166 72 176 84 188 92', p.raya, 3)}${linea('M108 84Q120 66 140 60', '#fffdf0', 5)}<path d="M126 34C126 10 174 10 174 34C174 50 162 58 150 58C138 58 126 50 126 34Z" fill="url(#pelo)"/>${linea('M136 40Q146 20 164 26', p.raya)}<path d="M128 52Q150 64 172 51L170 62Q150 73 131 63Z" fill="#ffe45c"/><path d="M170 55l24 4-7 8 9 8-28-9z" fill="#ffe45c"/>` },
  coralia: { atras: (p) => rizos([[86, 104, 32], [76, 142, 30], [86, 178, 27], [214, 104, 32], [224, 142, 30], [214, 178, 27], [106, 68, 32], [194, 68, 32], [150, 54, 36]], p),
    frente: (p) => `${rizos([[108, 88, 19], [134, 74, 20], [164, 73, 20], [191, 87, 19], [98, 112, 13], [203, 112, 13]], p)}${linea('M92 66Q108 44 132 38', '#ffd2c8', 6, 'opacity=".8"')}<g transform="translate(204 74) rotate(24)"><path d="M0 14C-18 8 -20 -14 0 -18C20 -14 18 8 0 14Z" fill="#ffd36a"/><path d="M0 12V-15M0 12L-10 -11M0 12L10 -11" stroke="#a8702a" stroke-width="2.6" stroke-linecap="round"/></g>` },
  tadeo: { atras: (p) => `<path d="M96 104C94 128 98 146 104 156H196C202 146 206 128 204 104Z" fill="${p.pelo[2]}"/>`,
    frente: (p) => `<path d="M97 132C92 104 98 82 112 72L118 100C108 108 102 118 97 132ZM203 132C208 104 202 82 188 72L184 98C194 106 200 118 203 132Z" fill="${p.pelo[2]}"/><path d="M104 98C94 60 122 30 166 28C194 24 214 34 226 20C228 48 216 66 202 74C206 84 204 94 200 102C190 88 176 82 160 84C138 88 118 90 104 98Z" fill="url(#pelo)"/>${linea('M118 82C132 60 156 48 186 46M136 82C152 70 172 64 196 64', p.raya, 3.4)}${linea('M118 64Q134 44 160 38', '#d3e6f2', 5, 'opacity=".85"')}${bola(97, 158, 6, '#ffe45c')}` },
  bruno: { atras: (p) => rizos([[98, 110, 18], [202, 110, 18]], p),
    frente: (p) => `${rizos([[106, 78, 22], [132, 60, 25], [166, 58, 26], [194, 76, 22], [150, 44, 22], [120, 52, 18], [184, 50, 18]], p)}<path d="M94 104C116 84 184 84 206 104L205 90C184 70 116 70 95 90Z" fill="#5d9a68"/>${linea('M97 96C118 77 182 77 203 96', '#cfe8a8', 3, 'stroke-dasharray="8 9"')}${HOJA(200, 78, 40, '#a5cf86')}${HOJA(212, 90, 80, '#cfe8a8')}` },
};

const PEINADO_ESPALDA = {
  nima: () => `<path d="M80 82C74 44 98 24 126 24C156 24 174 46 170 80C171 96 166 108 160 121C156 112 152 110 148 109C146 119 140 126 133 130C131 121 127 118 122 117C119 126 112 131 104 133C105 124 102 119 98 116C93 121 88 122 83 121C87 110 82 98 80 82Z" fill="url(#pelo)"/><path d="M80 82C74 44 98 24 126 24C104 36 94 70 98 116C93 121 88 122 83 121C87 110 82 98 80 82Z" fill="#5a9488" opacity=".5"/><g fill="none" stroke="#6ea898" stroke-width="3.2" stroke-linecap="round"><path d="M122 34C108 58 106 84 110 108"/><path d="M130 34C128 60 130 84 134 112"/><path d="M138 36C148 58 152 78 152 100"/></g><path d="M160 44Q170 60 168 84" fill="none" stroke="#fffdf0" stroke-width="5" stroke-linecap="round"/><path d="M104 14C104-4 146-6 148 14C150 28 138 34 126 34C112 34 104 28 104 14Z" transform="translate(0 6)" fill="url(#pelo)"/><path d="M112 22Q122 6 138 14M116 32Q128 20 142 26" fill="none" stroke="#6ea898" stroke-width="3" stroke-linecap="round"/><path d="M108 34Q126 44 146 33L144 42Q126 51 110 42Z" fill="#ffe45c"/><path d="M146 36l20 4-6 7 8 7-24-8z" fill="#ffe45c"/><path d="M146 38l12 7" stroke="#d9962f" stroke-width="2.4" stroke-linecap="round"/>`,
  coralia: (p) => `${rizos([[90, 62, 27], [80, 92, 27], [96, 118, 25], [158, 62, 27], [170, 92, 27], [156, 118, 25], [124, 42, 30], [124, 128, 24], [124, 84, 36]], p)}${linea('M150 38Q172 50 180 76', '#ffd2c8', 6, 'opacity=".8"')}<g transform="translate(172 60) rotate(40)"><path d="M0 11C-14 6 -16 -11 0 -14C16 -11 14 6 0 11Z" fill="#ffd36a"/></g>`,
  tadeo: (p) => `<path d="M80 74C80 100 90 118 102 124H146C158 116 168 98 168 74Z" fill="${p.pelo[2]}"/>${linea('M94 104l10 6M112 112l10 4M134 110l9 -4', p.pelo[1], 2.6, 'opacity=".6"')}<path d="M78 82C70 44 94 20 134 18C160 16 178 24 192 10C194 36 182 54 170 62C172 74 170 82 166 90C152 78 134 84 122 80C106 88 90 84 78 82Z" fill="url(#pelo)"/>${linea('M92 70C108 48 136 38 164 36M114 74C130 60 150 54 170 52', p.raya, 3.4)}${linea('M150 26Q168 26 180 24', '#d3e6f2', 5, 'opacity=".8"')}`,
  bruno: (p) => `${rizos([[92, 58, 23], [120, 42, 26], [154, 52, 24], [84, 86, 20], [166, 84, 20], [104, 106, 20], [146, 106, 20], [124, 80, 30]], p)}<path d="M76 84C98 72 152 72 172 82L171 96C150 85 100 85 78 98Z" fill="#5d9a68"/>${linea('M79 91C100 79 150 79 169 89', '#cfe8a8', 3, 'stroke-dasharray="8 9"')}${HOJA(172, 78, 40, '#a5cf86')}`,
};

function cara(p) {
  const f = p.mujer ? 'M96 122C94 164 112 184 150 200C188 184 206 164 204 122C204 86 180 68 150 68C120 68 96 86 96 122Z' : 'M96 122C94 162 106 184 134 198Q150 203 166 198C194 184 206 162 204 122C204 86 180 68 150 68C120 68 96 86 96 122Z';
  const ojo = (s) => { const x = 150 + s * 26; return `<path d="M${x - 17} 142C${x - 16} ${p.mujer ? 122 : 126} ${x + 16} ${p.mujer ? 122 : 126} ${x + 17} 142C${x + 15} 160 ${x + 8} 165 ${x} 165C${x - 8} 165 ${x - 15} 160 ${x - 17} 142Z" fill="#fffaf0"/><ellipse cx="${x}" cy="145" rx="11.5" ry="${p.mujer ? 16 : 14}" fill="url(#iris)"/><ellipse cx="${x}" cy="144" rx="5" ry="7.6" fill="#1a1016"/>${bola(x - 5, 138, 4.4, '#fff')}${bola(x + 5, 152, 2.2, '#fff')}<path d="M${x - 20} 142C${x - 16} ${p.mujer ? 118 : 123} ${x + 16} ${p.mujer ? 118 : 123} ${x + 20} 142C${x + 10} ${p.mujer ? 131 : 133} ${x - 10} ${p.mujer ? 131 : 133} ${x - 20} 142Z" fill="#2c1619"/>${p.mujer ? linea(`M${x + s * 19} 139l${s * 7} -6M${x + s * 17} 133l${s * 5} -7`, '#2c1619', 3) : ''}${linea(`M${x - 18 * s} ${p.mujer ? 113 : 114}Q${x} ${p.mujer ? 105 : 107} ${x + 17 * s} ${p.mujer ? 114 : 112}`, p.ceja, p.mujer ? 4.6 : 7)}`; };
  const bocas = { sonrisa: linea('M138 179Q150 188 162 178', '#7a2f2a', 3.4), risa: '<path d="M136 175Q150 180 164 175Q162 192 150 192Q138 192 136 175Z" fill="#6e2032"/><path d="M139 177Q150 181 161 177L160 181Q150 184 140 181Z" fill="#fff"/>', media: linea('M140 181Q152 184 163 176', '#6e2c22', 3.4) };
  const barba = p.barba ? `<path d="M96 134C98 172 116 204 150 206C184 204 202 172 204 134C196 154 186 166 172 168Q150 160 128 168C114 166 104 154 96 134Z" fill="url(#pelo)"/><path d="M134 176Q150 170 166 176Q164 190 150 190Q136 190 134 176Z" fill="${p.piel[1]}"/>` : '';
  return `<path d="M96 134q-15-5-14 11q2 18 17 15zM204 134q15-5 14 11q-2 18-17 15z" fill="${p.piel[1]}"/><path d="${f}" fill="url(#piel)"/><path d="M204 122C206 162 192 184 166 198C186 172 192 138 184 78C196 88 204 102 204 122Z" fill="${p.piel[2]}" opacity=".42"/>${barba}<ellipse cx="114" cy="168" rx="11" ry="6" fill="#ee6a43" opacity=".34"/><ellipse cx="186" cy="168" rx="11" ry="6" fill="#ee6a43" opacity=".34"/>${p.pecas ? [[108, 164], [115, 168], [121, 164], [179, 164], [185, 168], [192, 164]].map(([x, y]) => bola(x, y, 1.6, p.piel[2])).join('') : ''}${ojo(-1)}${ojo(1)}${linea('M149 163q-3 6 3 7', p.piel[2], 2.6)}${p.boca === 'sonrisa' && p.barba ? linea('M140 180Q150 187 160 180', '#7a2f2a', 3.4) : bocas[p.boca]}`;
}

// ---------- Armado ----------
const IRIS = (p) => `<linearGradient id="iris" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.iris[0]}"/><stop offset=".55" stop-color="${p.iris[1]}"/><stop offset="1" stop-color="${p.iris[2]}"/></linearGradient>`;

// La ropa puesta: una pieza por ranura. Las mangas y su filo salen de la capa o de la túnica.
function vestir({ prenda, tunica, botas }) {
  const capa = CAPAS[prenda];
  const tun = TUNICAS[tunica];
  const bota = BOTAS[botas];
  return { capa, tun, bota, manga: capa.mangas ? 'url(#tela)' : 'url(#tun)', puno: capa.mangas ? capa.filo : tun.filo };
}
const luces = (p, { capa, tun, bota }) => `<defs>${grad('piel', ...p.piel)}${grad('pelo', ...p.pelo)}${grad('tun', ...tun.colores)}${grad('tela', ...capa.tela)}${grad('gua', ...bota.guante)}${IRIS(p)}</defs>`;

const PIEZAS_FRENTE = {
  piernas: ({ bota }) => `<path d="M112 346h32l2 58h-36zM156 346h32l2 58h-36z" fill="${bota.bota[1]}"/><path d="M108 384q18 8 38 0l1 28q1 12-11 12H110q-11 0-9-12zM154 384q20 8 38 0l7 28q2 12-9 12H164q-12 0-11-12z" fill="${bota.bota[0]}"/>${linea('M108 386q18 8 37 0M155 386q19 8 36 0', bota.filo, 4)}`,
  brazoAbajo: ({ manga, puno }) => `${bola(92, 306, 13, 'url(#gua)')}<path d="M112 212C92 234 80 266 78 296Q92 306 108 300C110 276 118 252 130 236Z" fill="${manga}"/>${linea('M79 291Q92 300 107 295', puno, 5)}`,
  tunica: ({ tun }) => `<path d="M112 204C108 250 98 310 88 354C120 371 180 371 212 354C202 310 192 250 188 204Z" fill="url(#tun)"/>${tun.adornoFrente ?? ''}<path d="M188 204C192 250 202 310 212 354C200 361 186 364 174 366C178 310 176 250 168 204Z" fill="${tun.colores[2]}" opacity=".5"/>${linea('M128 304Q124 334 120 358M160 306Q164 336 166 360', tun.colores[2], 3, 'opacity=".7"')}${linea('M101 300C130 311 170 311 199 300', tun.cinta, 11)}<rect x="138" y="297" width="24" height="19" rx="5" fill="#d9962f"/><rect x="144" y="302" width="12" height="9" rx="2" fill="#fff3a3"/>`,
  guante: ({ bota }) => `<path d="M228 218C224 202 232 194 244 194C256 194 262 204 258 222Q243 229 228 218Z" fill="url(#gua)"/>${linea('M234 203h18M233 210h20', bota.guante[2], 2.8, 'opacity=".7"')}`,
};

// La varita mide 100 x 330: su punta está en (50, 40) y se toma en (50, 262). "svg" es el
// dibujo completo; se le cambian los nombres internos para que no choquen con los de la ropa.
export const PUNTA_DE_FRENTE = { x: 263, y: 85 }; // dónde queda la punta en el dibujo de frente
function varitaEnMano(svg, x, y, escala, giro) {
  const dentro = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')
    .replace(/id="([^"]+)"/g, 'id="vara-$1"').replace(/url\(#([^)]+)\)/g, 'url(#vara-$1)');
  return `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${escala}) translate(-50 -262)">${dentro}</g>`;
}

// De frente (300 x 440). La varita se toma en (243, 212). "extras" es opcional:
// { varita: el dibujo de la varita, accesorios: { cabeza, hombros, espalda } }.
export function dibujoFrente(id, ropa, extras = {}) {
  const p = GENTE[id];
  const r = vestir(ropa);
  const cuerpo = (s) => `<g transform="translate(${150 - 150 * p.ancho} 0) scale(${p.ancho} 1)">${s}</g>`;
  const cabello = PEINADO_FRENTE[id];
  const ac = accesoriosPuestos(extras.accesorios, 'frente');
  const puesto = (nombre, s) => (s ? [g(nombre, s)] : []);
  const vara = extras.varita ? varitaEnMano(extras.varita, 243, 212, 0.58, 9) : '';
  return envolver(300, 440, [luces(p, r), ...(ac ? [ac.defs] : []),
    g('sombra', '<ellipse cx="150" cy="424" rx="86" ry="11" fill="#06191c" opacity=".32"/>'),
    ...puesto('accesorio-detras', ac?.detras),
    g('peinado-atras', cabello.atras(p)),
    cuerpo(g('piernas', PIEZAS_FRENTE.piernas(r)) + g('brazo-abajo', PIEZAS_FRENTE.brazoAbajo(r)) + g('tunica', PIEZAS_FRENTE.tunica(r))),
    g('cuello', `<path d="M134 184h32v26q-16 14-32 0z" fill="${p.piel[1]}"/><path d="M134 194q16 14 32 2v8q-16 12-32 0z" fill="${p.piel[2]}" opacity=".7"/>`),
    cuerpo(g('prenda', r.capa.frente(r.capa))),
    ...puesto('accesorio-espalda', ac?.espalda && cuerpo(ac.espalda)),
    ...puesto('accesorio-hombros', ac?.hombros && cuerpo(ac.hombros)),
    g('brazo-varita', `<path d="M196 232C206 262 224 284 240 280C258 274 260 248 256 226L230 222C231 238 230 248 226 248C220 248 214 234 210 218Z" fill="${r.manga}"/><path d="M256 226C260 248 258 274 240 280C246 264 247 244 246 224Z" fill="#06191c" opacity=".16"/>${linea('M229 226Q243 233 257 228', r.puno, 7)}${vara}${PIEZAS_FRENTE.guante(r)}`),
    g('cara', cara(p)),
    g('peinado', cabello.frente(p)),
    ...puesto('accesorio-cabeza', ac?.cabeza),
  ].join('\n'));
}

// De espalda (250 x 350): así se ve en el duelo y en el salón. La varita va aparte, en el brazo.
export function dibujoEspalda(id, ropa, extras = {}) {
  const ac = accesoriosPuestos(extras.accesorios, 'espalda');
  const puesto = (nombre, s) => (s ? [g(nombre, s)] : []);
  const p = GENTE[id];
  const r = vestir(ropa);
  const { capa, tun, bota } = r;
  // Con Bruno, las piezas más anchas se estiran menos: si no, se saldrían del lienzo.
  const ancho = Math.min(p.ancho, capa.topeAncho ?? Infinity, ac?.topeAncho ?? Infinity);
  const suyas = [p, tun, capa].map((x) => x.luzEspalda ?? '').join('');
  // Si una pieza trae su propia luz de espalda, esa reemplaza a la general.
  const defs = luces(p, r).replace(/<linearGradient id="(\w+)".*?<\/linearGradient>/g, (todo, cual) => (suyas.includes(`id="${cual}"`) ? '' : todo)).replace('</defs>', `${suyas}</defs>`);
  return envolver(250, 350, [defs, ...(ac ? [ac.defs] : []),
    g('sombra', '<ellipse cx="124" cy="336" rx="84" ry="11" fill="#06191c" opacity=".5"/>'),
    ...puesto('accesorio-detras', ac?.detras),
    `<g transform="translate(${n1(124 - 124 * ancho)} 0) scale(${ancho} 1)">`
    + g('piernas', bota.espalda?.() ?? `<path d="M88 276l-4 44q-1 14 12 14h18q8 0 6-12l-2-46z" fill="${bota.bota[1]}"/><path d="M134 276l2 46q0 12 10 12h20q12-1 9-13l-9-45z" fill="${bota.bota[0]}"/>${linea('M86 304h32M137 304h32', bota.filo, 4)}`)
    + g('tunica', tun.espalda?.() ?? `<path d="M78 186C68 226 60 258 55 284C84 302 166 303 194 282C188 254 180 222 168 186Z" fill="url(#tun)"/>${tun.adornoEspalda ?? ''}${linea('M56 280C84 298 166 299 193 278', tun.cinta, 7)}`)
    + g('brazo-abajo', `<path d="M66 150C44 168 32 204 34 230C36 242 50 244 56 234C62 214 70 196 82 182Z" fill="${capa.mangas ? r.manga : tun.mangaEspalda ?? r.manga}"/>${bola(45, 237, 12, bota.guanteEspalda ?? 'url(#gua)')}`)
    + g('prenda', capa.espalda(capa))
    + (ac?.espalda ? g('accesorio-espalda', ac.espalda) : '')
    + g('cuello', `${capa.cuello?.(capa) ?? `<path d="M84 130C90 112 158 110 164 128C166 144 146 152 124 152C100 152 82 146 84 130Z" fill="${capa.tela[2]}"/>${linea('M86 134C92 150 156 150 163 132', capa.filo, 4)}`}${p.nuca ?? `<path d="M104 104h42v28q-20 12-42 0z" fill="${p.piel[2]}"/>`}`)
    + (ac?.hombros ? g('accesorio-hombros', ac.hombros) : '') + '</g>',
    g('cabeza', p.oreja ?? `<path d="M160 72q18-4 17 13q-2 14-17 12z" fill="${p.piel[1]}"/>`),
    g('peinado', PEINADO_ESPALDA[id](p)),
    ...puesto('accesorio-cabeza', ac?.cabeza),
  ].join('\n'));
}

// Brazo del duelo (140 x 190), con la mano cerrada. Hombro en (26, 160), agarre en (84, 72).
export function dibujoBrazo(id, ropa) {
  const p = GENTE[id];
  const r = vestir(ropa);
  return envolver(140, 190, `${luces(p, r)}<path d="M8 160C4 134 26 106 42 86C50 78 62 78 72 86L90 100C96 106 94 112 88 118C70 134 60 152 48 174Q24 186 8 160Z" fill="${r.manga}"/>${linea('M18 166C22 144 44 122 66 104', '#06191c', 3.5, 'opacity=".2"')}${linea('M46 84Q68 90 90 114', r.puno, 11)}<path d="M60 88C50 74 54 56 68 49C82 42 100 46 108 58C114 70 108 86 96 98C92 102 88 104 84 106Z" fill="url(#gua)"/>${linea('M74 56Q86 60 88 70M84 53Q97 58 99 68M94 54Q106 60 106 70', r.bota.guante[2], 3, 'opacity=".6"')}`);
}

// Una pieza sola, o el conjunto completo sin nadie adentro, para los botones de la tienda.
export function dibujoPieza(ranura, conjunto) {
  const r = vestir({ prenda: conjunto, tunica: conjunto, botas: conjunto });
  const f = PIEZAS_FRENTE;
  const espejo = (s) => `<g transform="translate(300 0) scale(-1 1)">${s}</g>`;
  const manga = `<path d="M112 212C92 234 80 266 78 296Q92 306 108 300C110 276 118 252 130 236Z" fill="${r.manga}"/>${linea('M79 291Q92 300 107 295', r.puno, 5)}`;
  const guante = (x, y) => `<g transform="translate(${x - 243} ${y - 210})">${f.guante(r)}</g>`;
  const [caja, dentro] = {
    conjunto: ['25 174 250 254', () => f.piernas(r) + f.brazoAbajo(r) + espejo(f.brazoAbajo(r)) + f.tunica(r) + r.capa.frente(r.capa)],
    prenda: ['20 176 260 200', () => (r.capa.mangas ? manga + espejo(manga) : '') + r.capa.frente(r.capa)],
    tunica: ['62 196 176 176', () => { const m = `<path d="M112 212C92 234 80 266 78 296Q92 306 108 300C110 276 118 252 130 236Z" fill="url(#tun)"/>${linea('M79 291Q92 300 107 295', r.tun.filo, 5)}`; return m + espejo(m) + f.tunica(r); }],
    botas: ['82 296 136 132', () => f.piernas(r) + guante(174, 318) + espejo(guante(174, 318))],
  }[ranura];
  const [, , w, h] = caja.split(' ').map(Number);
  return envolver(w, h, `<defs>${grad('tun', ...r.tun.colores)}${grad('tela', ...r.capa.tela)}${grad('gua', ...r.bota.guante)}</defs>${dentro()}`, caja);
}
