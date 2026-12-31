// Dibuja a los cuatro hechiceros (de frente, de espalda y su brazo) y las cinco varitas.
// Uso: node herramientas/dibujar-personajes.mjs
// Cada dibujo va por grupos con nombre (piernas, tunica, prenda, cabeza, peinado...)
// para poder separarlos en capas y combinar la ropa.
import { mkdirSync, writeFileSync } from 'node:fs';

const ARTE = new URL('../src/arte/', import.meta.url);
for (const c of ['personajes/', 'varitas/']) mkdirSync(new URL(c, ARTE), { recursive: true });
const guardar = (ruta, w, h, dentro) => writeFileSync(new URL(ruta, ARTE), `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">\n${dentro}\n</svg>\n`);
const grad = (id, a, b, c, x2 = 1, y2 = 0.35) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
const g = (id, s) => `<g id="${id}">${s}</g>`;
const linea = (d, color, w = 3, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const bola = (x, y, r, f, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${extra}/>`;

const HOJA = (x, y, a, c) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 -13C9 -5 9 6 0 13C-9 6 -9 -5 0 -13Z" fill="${c}"/><path d="M0 -8V9" stroke="#2f5b45" stroke-width="2"/></g>`;
const LENTE = (x, y, r) => `${bola(x, y, r, '#d9962f')}${bola(x, y, r * 0.66, '#7cc7b8')}<path d="M${x - r * 0.3} ${y - r * 0.05}q${r * 0.15} -${r * 0.35} ${r * 0.5} -${r * 0.35}" fill="none" stroke="#fff" stroke-width="${Math.max(1.6, r * 0.18)}" stroke-linecap="round"/>`;

// ---------- Quién es quién ----------
const GENTE = {
  nima: {
    mujer: true, ancho: 1,
    piel: ['#f0b98a', '#e0a077', '#b9754c'], iris: ['#7a3a12', '#d9822b', '#ffd36a'], ceja: '#5a9488', boca: 'sonrisa', pecas: true,
    pelo: ['#f4fff2', '#b9e2cf', '#6fae9e'], raya: '#6ea898',
    tunica: ['#fff3d6', '#f6dcb4', '#cf9f7c'], cinta: '#17575a', guante: ['#5dc0b0', '#2f8580', '#1c6a6a'],
    prenda: 'capelina', tela: ['#ff9a63', '#e8633f', '#b8412f'], filo: '#ffe3bd', bota: ['#5f3834', '#2c1619'],
  },
  coralia: {
    mujer: true, ancho: 1,
    piel: ['#96603f', '#7f4d33', '#5a3324'], iris: ['#0d4a4a', '#2fa39a', '#a5f0dc'], ceja: '#5a2436', boca: 'risa', pecas: false,
    pelo: ['#ff9d94', '#e2606e', '#a63a58'], raya: '#8a2f4e',
    tunica: ['#fff6e2', '#f3dcc0', '#c99c86'], cinta: '#e2606e', guante: ['#ffd36a', '#d9962f', '#9a6220'],
    prenda: 'abrigo', tela: ['#46a39a', '#1f6d6e', '#0e4247'], filo: '#ffb0a0', bota: ['#7a4a2a', '#3c2116'],
  },
  tadeo: {
    mujer: false, ancho: 1.02,
    piel: ['#e0a878', '#cc8f62', '#99623f'], iris: ['#3a3f10', '#9aa52e', '#f0ef8a'], ceja: '#33445c', boca: 'media', pecas: false,
    pelo: ['#8fb2cc', '#4d7494', '#2c4660'], raya: '#24394f',
    tunica: ['#8c4a5e', '#6d2f48', '#451c31'], cinta: '#ffe45c', guante: ['#7c8a99', '#4f5d6c', '#323d4a'],
    prenda: 'mediacapa', tela: ['#a9b4bd', '#76838f', '#48525e'], filo: '#ffe45c', bota: ['#3b3440', '#1d1822'],
  },
  bruno: {
    mujer: false, ancho: 1.14,
    piel: ['#ffd9b5', '#f0bf97', '#c98d68'], iris: ['#4a2a18', '#96603a', '#e0a86a'], ceja: '#4a2540', boca: 'sonrisa', pecas: true, barba: true,
    pelo: ['#8f5878', '#643653', '#3d1e3b'], raya: '#2f1530',
    tunica: ['#ffe9b0', '#ecc06a', '#b9853a'], cinta: '#7a451d', guante: ['#c98c55', '#94592f', '#5f351a'],
    prenda: 'poncho', tela: ['#a5cf86', '#5d9a68', '#33644c'], filo: '#fff6e2', bota: ['#6b4a2c', '#38230f'],
  },
};

const defs = (p) => `<defs>${grad('piel', ...p.piel)}${grad('pelo', ...p.pelo)}${grad('tun', ...p.tunica)}${grad('tela', ...p.tela)}${grad('gua', ...p.guante)}<linearGradient id="iris" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.iris[0]}"/><stop offset=".55" stop-color="${p.iris[1]}"/><stop offset="1" stop-color="${p.iris[2]}"/></linearGradient></defs>`;
const rizos = (lista, p) => lista.map(([x, y, r]) => bola(x, y, r, 'url(#pelo)')).join('') + lista.map(([x, y, r]) => linea(`M${x - r * 0.45} ${y + r * 0.2}a${r * 0.5} ${r * 0.5} 0 1 1 ${r * 0.7} ${r * 0.25}`, p.raya, 3, 'opacity=".55"')).join('');

// ---------- De frente (300 x 440). La varita se toma en (243, 212) ----------
const PRENDA_FRENTE = {
  capelina: (p) => `<path d="M108 202C82 228 66 264 60 294Q73 307 86 296Q98 310 111 299Q124 312 137 301Q150 313 163 301Q176 312 189 299Q202 310 214 296Q227 307 240 294C234 264 218 228 192 202C170 192 130 192 108 202Z" fill="url(#tela)"/><path d="M192 202C218 228 234 264 240 294Q227 307 214 296Q206 305 197 304C200 262 194 226 178 198Z" fill="${p.tela[2]}" opacity=".45"/>${linea('M64 279Q76 293 88 283Q100 296 113 286Q125 299 138 288Q150 300 162 288Q175 299 187 286Q200 296 212 283Q224 293 236 279', p.filo, 5)}<path d="M104 204C120 226 180 226 196 204C200 190 186 184 150 184C114 184 100 190 104 204Z" fill="${p.tela[2]}"/>${LENTE(150, 222, 13)}`,
  abrigo: (p) => `<path d="M110 202C96 252 80 320 70 372C90 386 114 386 126 378C128 318 132 262 146 216Z" fill="url(#tela)"/><path d="M190 202C204 252 220 320 230 372C210 386 186 386 174 378C172 318 168 262 154 216Z" fill="url(#tela)"/><path d="M190 202C204 252 220 320 230 372C222 378 212 381 203 381C200 320 192 256 178 208Z" fill="${p.tela[2]}" opacity=".5"/>${linea('M146 216C132 262 128 318 126 378M154 216C168 262 172 318 174 378M71 368C90 381 112 382 126 375M229 368C210 381 188 382 174 375', p.filo, 5)}<path d="M108 204L128 184L150 214L134 236Z" fill="${p.tela[1]}"/><path d="M192 204L172 184L150 214L166 236Z" fill="${p.tela[2]}"/>${linea('M128 184L150 214L172 184', p.filo, 4)}${[262, 300, 338].map((y) => bola(118 - (y - 262) * 0.08, y, 5, '#ffd36a') + bola(182 + (y - 262) * 0.08, y, 5, '#d9962f')).join('')}`,
  mediacapa: (p) => `<path d="M100 204C82 226 60 276 52 326C84 346 118 344 136 334C140 284 162 244 200 218C196 200 172 190 150 190C130 190 112 194 100 204Z" fill="url(#tela)"/><path d="M136 334C140 284 162 244 200 218L197 208C150 226 122 278 116 341Q128 339 136 334Z" fill="${p.tela[2]}" opacity=".6"/>${linea('M136 332C141 284 163 245 199 219', p.filo, 6)}${linea('M54 318C84 336 114 337 134 328', p.filo, 5)}${linea('M68 282C84 292 104 288 106 272C107 258 88 256 88 269M78 300C96 308 116 302 122 288', p.tela[0], 4.4, 'opacity=".95"')}<path d="M112 196C126 212 176 212 190 200L186 184H116Z" fill="${p.tela[2]}"/>${LENTE(192, 214, 12)}`,
  poncho: (p) => `<path d="M108 202C78 230 58 272 54 304L150 360L246 304C242 272 222 230 192 202C170 192 130 192 108 202Z" fill="url(#tela)"/><path d="M192 202C222 230 242 272 246 304L150 360C176 320 188 256 180 198Z" fill="${p.tela[2]}" opacity=".42"/>${linea('M62 288L150 339L238 288', p.filo, 5)}${linea('M70 264L150 311L230 264', p.tela[2], 7, 'opacity=".55"')}${HOJA(102, 252, -34, '#cfe8a8')}${HOJA(150, 276, 0, '#cfe8a8')}${HOJA(198, 252, 34, '#cfe8a8')}${[[54, 306], [86, 325], [118, 343], [150, 361], [182, 343], [214, 325], [246, 306]].map(([x, y]) => bola(x, y + 4, 9, p.filo) + bola(x - 3, y + 1, 3.4, '#fff')).join('')}<path d="M106 204C122 224 178 224 194 204C196 190 180 186 150 186C120 186 104 190 106 204Z" fill="${p.tela[2]}"/>`,
};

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

function cara(p) {
  const f = p.mujer ? 'M96 122C94 164 112 184 150 200C188 184 206 164 204 122C204 86 180 68 150 68C120 68 96 86 96 122Z' : 'M96 122C94 162 106 184 134 198Q150 203 166 198C194 184 206 162 204 122C204 86 180 68 150 68C120 68 96 86 96 122Z';
  const ojo = (s) => { const x = 150 + s * 26; return `<path d="M${x - 17} 142C${x - 16} ${p.mujer ? 122 : 126} ${x + 16} ${p.mujer ? 122 : 126} ${x + 17} 142C${x + 15} 160 ${x + 8} 165 ${x} 165C${x - 8} 165 ${x - 15} 160 ${x - 17} 142Z" fill="#fffaf0"/><ellipse cx="${x}" cy="145" rx="11.5" ry="${p.mujer ? 16 : 14}" fill="url(#iris)"/><ellipse cx="${x}" cy="144" rx="5" ry="7.6" fill="#1a1016"/>${bola(x - 5, 138, 4.4, '#fff')}${bola(x + 5, 152, 2.2, '#fff')}<path d="M${x - 20} 142C${x - 16} ${p.mujer ? 118 : 123} ${x + 16} ${p.mujer ? 118 : 123} ${x + 20} 142C${x + 10} ${p.mujer ? 131 : 133} ${x - 10} ${p.mujer ? 131 : 133} ${x - 20} 142Z" fill="#2c1619"/>${p.mujer ? linea(`M${x + s * 19} 139l${s * 7} -6M${x + s * 17} 133l${s * 5} -7`, '#2c1619', 3) : ''}${linea(`M${x - 18 * s} ${p.mujer ? 113 : 114}Q${x} ${p.mujer ? 105 : 107} ${x + 17 * s} ${p.mujer ? 114 : 112}`, p.ceja, p.mujer ? 4.6 : 7)}`; };
  const bocas = { sonrisa: linea('M138 179Q150 188 162 178', '#7a2f2a', 3.4), risa: '<path d="M136 175Q150 180 164 175Q162 192 150 192Q138 192 136 175Z" fill="#6e2032"/><path d="M139 177Q150 181 161 177L160 181Q150 184 140 181Z" fill="#fff"/>', media: linea('M140 181Q152 184 163 176', '#6e2c22', 3.4) };
  const barba = p.barba ? `<path d="M96 134C98 172 116 204 150 206C184 204 202 172 204 134C196 154 186 166 172 168Q150 160 128 168C114 166 104 154 96 134Z" fill="url(#pelo)"/><path d="M134 176Q150 170 166 176Q164 190 150 190Q136 190 134 176Z" fill="${p.piel[1]}"/>` : '';
  return `<path d="M96 134q-15-5-14 11q2 18 17 15zM204 134q15-5 14 11q-2 18-17 15z" fill="${p.piel[1]}"/><path d="${f}" fill="url(#piel)"/><path d="M204 122C206 162 192 184 166 198C186 172 192 138 184 78C196 88 204 102 204 122Z" fill="${p.piel[2]}" opacity=".42"/>${barba}<ellipse cx="114" cy="168" rx="11" ry="6" fill="#ee6a43" opacity=".34"/><ellipse cx="186" cy="168" rx="11" ry="6" fill="#ee6a43" opacity=".34"/>${p.pecas ? [[108, 164], [115, 168], [121, 164], [179, 164], [185, 168], [192, 164]].map(([x, y]) => bola(x, y, 1.6, p.piel[2])).join('') : ''}${ojo(-1)}${ojo(1)}${linea('M149 163q-3 6 3 7', p.piel[2], 2.6)}${p.boca === 'sonrisa' && p.barba ? linea('M140 180Q150 187 160 180', '#7a2f2a', 3.4) : bocas[p.boca]}`;
}

function frente(id, p) {
  const manga = p.prenda === 'abrigo' ? 'url(#tela)' : 'url(#tun)';
  const cuerpo = (s) => `<g transform="translate(${150 - 150 * p.ancho} 0) scale(${p.ancho} 1)">${s}</g>`;
  const cabello = PEINADO_FRENTE[id];
  guardar(`personajes/${id}-frente.svg`, 300, 440, [defs(p),
    g('sombra', '<ellipse cx="150" cy="424" rx="86" ry="11" fill="#06191c" opacity=".32"/>'),
    g('peinado-atras', cabello.atras(p)),
    cuerpo(g('piernas', `<path d="M112 346h32l2 58h-36zM156 346h32l2 58h-36z" fill="${p.bota[1]}"/><path d="M108 384q18 8 38 0l1 28q1 12-11 12H110q-11 0-9-12zM154 384q20 8 38 0l7 28q2 12-9 12H164q-12 0-11-12z" fill="${p.bota[0]}"/>${linea('M108 386q18 8 37 0M155 386q19 8 36 0', p.filo, 4)}`)
      + g('brazo-abajo', `${bola(92, 306, 13, 'url(#gua)')}<path d="M112 212C92 234 80 266 78 296Q92 306 108 300C110 276 118 252 130 236Z" fill="${manga}"/>${linea('M79 291Q92 300 107 295', p.filo, 5)}`)
      + g('tunica', `<path d="M112 204C108 250 98 310 88 354C120 371 180 371 212 354C202 310 192 250 188 204Z" fill="url(#tun)"/><path d="M188 204C192 250 202 310 212 354C200 361 186 364 174 366C178 310 176 250 168 204Z" fill="${p.tunica[2]}" opacity=".5"/>${linea('M128 304Q124 334 120 358M160 306Q164 336 166 360', p.tunica[2], 3, 'opacity=".7"')}${linea('M101 300C130 311 170 311 199 300', p.cinta, 11)}<rect x="138" y="297" width="24" height="19" rx="5" fill="#d9962f"/><rect x="144" y="302" width="12" height="9" rx="2" fill="#fff3a3"/>`)),
    g('cuello', `<path d="M134 184h32v26q-16 14-32 0z" fill="${p.piel[1]}"/><path d="M134 194q16 14 32 2v8q-16 12-32 0z" fill="${p.piel[2]}" opacity=".7"/>`),
    cuerpo(g('prenda', PRENDA_FRENTE[p.prenda](p))),
    g('brazo-varita', `<path d="M196 232C206 262 224 284 240 280C258 274 260 248 256 226L230 222C231 238 230 248 226 248C220 248 214 234 210 218Z" fill="${manga}"/><path d="M256 226C260 248 258 274 240 280C246 264 247 244 246 224Z" fill="#06191c" opacity=".16"/>${linea('M229 226Q243 233 257 228', p.filo, 7)}<path d="M228 218C224 202 232 194 244 194C256 194 262 204 258 222Q243 229 228 218Z" fill="url(#gua)"/>${linea('M234 203h18M233 210h20', p.guante[2], 2.8, 'opacity=".7"')}`),
    g('cara', cara(p)),
    g('peinado', cabello.frente(p)),
  ].join('\n'));
}

// ---------- De espalda (250 x 350), misma medida que usa el duelo ----------
const PRENDA_ESPALDA = {
  abrigo: (p) => `<path d="M74 126C58 178 42 244 34 294C70 316 180 316 214 292C206 240 192 176 172 126C146 114 98 114 74 126Z" fill="url(#tela)"/><path d="M74 126C58 178 42 244 34 294C48 302 64 307 80 309C82 240 88 176 100 118Q84 120 74 126Z" fill="${p.tela[2]}" opacity=".55"/>${linea('M124 222V310', p.tela[2], 4)}${linea('M37 288C70 308 180 308 211 287', p.filo, 6)}${linea('M56 212C92 224 156 224 194 210', p.filo, 8)}${bola(110, 218, 5, '#ffd36a')}${bola(140, 218, 5, '#ffd36a')}<g transform="translate(125 172)"><path d="M0 22C-30 12 -32 -20 0 -26C32 -20 30 12 0 22Z" fill="none" stroke="${p.filo}" stroke-width="4"/>${linea('M0 20V-24M0 20L-16 -17M0 20L16 -17', p.filo, 3)}</g>`,
  mediacapa: (p) => `<path d="M72 126C48 164 32 226 28 272C66 292 112 280 142 246C164 220 178 172 176 130C148 114 98 114 72 126Z" fill="url(#tela)"/><path d="M72 126C48 164 32 226 28 272C42 280 58 282 72 282C70 226 78 168 98 118Q82 120 72 126Z" fill="${p.tela[2]}" opacity=".5"/>${linea('M30 266C66 284 110 273 139 241C160 216 173 172 172 134', p.filo, 6)}${linea('M66 214C88 228 120 218 120 196C120 176 92 176 95 194M76 238C104 248 134 234 142 208', p.tela[0], 5)}`,
  poncho: (p) => `<path d="M72 126C46 156 28 198 24 228L124 290L222 224C214 192 196 154 172 126C146 112 98 112 72 126Z" fill="url(#tela)"/><path d="M72 126C46 156 28 198 24 228L88 268C82 220 84 164 98 116Q82 119 72 126Z" fill="${p.tela[2]}" opacity=".45"/>${linea('M32 212L124 268L216 208', p.filo, 5)}${linea('M42 188L124 238L206 185', p.tela[2], 7, 'opacity=".5"')}${HOJA(88, 182, -30, '#cfe8a8')}${HOJA(124, 200, 0, '#cfe8a8')}${HOJA(162, 180, 30, '#cfe8a8')}${[[24, 230], [57, 251], [90, 272], [124, 292], [157, 270], [190, 248], [222, 226]].map(([x, y]) => bola(x, y + 3, 8.5, p.filo) + bola(x - 3, y, 3, '#fff')).join('')}`,
};
const PEINADO_ESPALDA = {
  coralia: (p) => `${rizos([[90, 62, 27], [80, 92, 27], [96, 118, 25], [158, 62, 27], [170, 92, 27], [156, 118, 25], [124, 42, 30], [124, 128, 24], [124, 84, 36]], p)}${linea('M150 38Q172 50 180 76', '#ffd2c8', 6, 'opacity=".8"')}<g transform="translate(172 60) rotate(40)"><path d="M0 11C-14 6 -16 -11 0 -14C16 -11 14 6 0 11Z" fill="#ffd36a"/></g>`,
  tadeo: (p) => `<path d="M80 74C80 100 90 118 102 124H146C158 116 168 98 168 74Z" fill="${p.pelo[2]}"/>${linea('M94 104l10 6M112 112l10 4M134 110l9 -4', p.pelo[1], 2.6, 'opacity=".6"')}<path d="M78 82C70 44 94 20 134 18C160 16 178 24 192 10C194 36 182 54 170 62C172 74 170 82 166 90C152 78 134 84 122 80C106 88 90 84 78 82Z" fill="url(#pelo)"/>${linea('M92 70C108 48 136 38 164 36M114 74C130 60 150 54 170 52', p.raya, 3.4)}${linea('M150 26Q168 26 180 24', '#d3e6f2', 5, 'opacity=".8"')}`,
  bruno: (p) => `${rizos([[92, 58, 23], [120, 42, 26], [154, 52, 24], [84, 86, 20], [166, 84, 20], [104, 106, 20], [146, 106, 20], [124, 80, 30]], p)}<path d="M76 84C98 72 152 72 172 82L171 96C150 85 100 85 78 98Z" fill="#5d9a68"/>${linea('M79 91C100 79 150 79 169 89', '#cfe8a8', 3, 'stroke-dasharray="8 9"')}${HOJA(172, 78, 40, '#a5cf86')}`,
};
function espalda(id, p) {
  const manga = p.prenda === 'abrigo' ? 'url(#tela)' : 'url(#tun)';
  guardar(`personajes/${id}-espalda.svg`, 250, 350, [defs(p),
    g('sombra', '<ellipse cx="124" cy="336" rx="84" ry="11" fill="#06191c" opacity=".5"/>'),
    `<g transform="translate(${n1(124 - 124 * p.ancho)} 0) scale(${p.ancho} 1)">`
    + g('piernas', `<path d="M88 276l-4 44q-1 14 12 14h18q8 0 6-12l-2-46z" fill="${p.bota[1]}"/><path d="M134 276l2 46q0 12 10 12h20q12-1 9-13l-9-45z" fill="${p.bota[0]}"/>${linea('M86 304h32M137 304h32', p.filo, 4)}`)
    + g('tunica', `<path d="M78 186C68 226 60 258 55 284C84 302 166 303 194 282C188 254 180 222 168 186Z" fill="url(#tun)"/>${linea('M56 280C84 298 166 299 193 278', p.cinta, 7)}`)
    + g('brazo-abajo', `<path d="M66 150C44 168 32 204 34 230C36 242 50 244 56 234C62 214 70 196 82 182Z" fill="${manga}"/>${bola(45, 237, 12, 'url(#gua)')}`)
    + g('prenda', PRENDA_ESPALDA[p.prenda](p))
    + g('cuello', `<path d="M84 130C90 112 158 110 164 128C166 144 146 152 124 152C100 152 82 146 84 130Z" fill="${p.tela[2]}"/>${linea('M86 134C92 150 156 150 163 132', p.filo, 4)}<path d="M104 104h42v28q-20 12-42 0z" fill="${p.piel[2]}"/>`) + '</g>',
    g('cabeza', `<path d="M160 72q18-4 17 13q-2 14-17 12z" fill="${p.piel[1]}"/>`),
    g('peinado', PEINADO_ESPALDA[id](p)),
  ].join('\n'));
}
const n1 = (v) => Math.round(v * 10) / 10;

// Brazo del duelo, con la mano cerrada para tomar la varita. Hombro en (26, 160), agarre en (84, 72).
function brazo(id, p) {
  const manga = p.prenda === 'abrigo' ? 'url(#tela)' : 'url(#tun)';
  guardar(`personajes/${id}-brazo.svg`, 140, 190, `${defs(p)}<path d="M8 160C4 134 26 106 42 86C50 78 62 78 72 86L90 100C96 106 94 112 88 118C70 134 60 152 48 174Q24 186 8 160Z" fill="${manga}"/>${linea('M18 166C22 144 44 122 66 104', '#06191c', 3.5, 'opacity=".2"')}${linea('M46 84Q68 90 90 114', p.filo, 11)}<path d="M60 88C50 74 54 56 68 49C82 42 100 46 108 58C114 70 108 86 96 98C92 102 88 104 84 106Z" fill="url(#gua)"/>${linea('M74 56Q86 60 88 70M84 53Q97 58 99 68M94 54Q106 60 106 70', p.guante[2], 3, 'opacity=".6"')}`);
}

for (const [id, p] of Object.entries(GENTE)) {
  frente(id, p);
  brazo(id, p);
  if (id !== 'nima') espalda(id, p);
}

// ---------- Varitas (100 x 330). Punta arriba en (50, 40), agarre en (50, 262) ----------
const halo = (c) => `<radialGradient id="h"><stop offset="0" stop-color="#fffef0"/><stop offset=".3" stop-color="${c}" stop-opacity=".8"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const VARITAS = {
  // Un catalejo de latón con un farol diminuto en la punta.
  laton: () => `<defs>${halo('#ffe45c')}${grad('a', '#fff0b0', '#e0a23a', '#8a5021', 1, 0)}${grad('b', '#46a39a', '#1f6d6e', '#0e3b40', 1, 0)}</defs>${bola(50, 42, 40, 'url(#h)')}<path d="M45 92h10l3 74H42z" fill="url(#a)"/><path d="M41 160h18l3 64H38z" fill="url(#a)"/><path d="M39 156h22v10H39zM43 88h14v9H43z" fill="#b87a2a"/>${linea('M41 157h18M44 89h12', '#fff0b0', 2.4)}<path d="M36 218h28l-4 82q-10 9-20 0z" fill="url(#b)"/>${linea('M36 236L63 224M37 254L62 241M38 272L61 259M39 290L60 277', '#ffd9a0', 4.4)}<path d="M33 210h34v13H33z" fill="url(#a)"/><circle cx="50" cy="306" r="11" fill="url(#a)"/><path d="M36 84Q50 92 64 84L60 60H40z" fill="#d8fff5" opacity=".6"/>${bola(50, 68, 11, '#ffe45c')}${bola(50, 68, 5.6, '#fffef0')}<path d="M36 62Q50 32 64 62Q50 70 36 62Z" fill="#e05a3a"/>${bola(50, 38, 5, 'url(#a)')}${linea('M37 84L41 62M63 84L59 62M50 88V60', '#8a5021', 3)}${linea('M35 85Q50 94 65 85', '#d9962f', 6)}`,
  // Una rama de coral que creció alrededor de una perla de luz.
  coral: () => `<defs>${halo('#ff9a8a')}${grad('a', '#ffc2ae', '#f0705f', '#a83a4a', 1, 0)}</defs>${bola(50, 48, 40, 'url(#h)')}${linea('M50 300C46 262 56 226 48 188C44 158 56 132 50 94', 'url(#a)', 17)}${linea('M49 170C36 156 32 140 34 122M34 142C26 138 22 130 22 122M52 146C66 134 72 120 70 100M70 122C78 118 82 110 82 102M50 108C38 94 30 78 34 54M50 104C62 90 70 74 66 52', 'url(#a)', 10)}${linea('M45 286C42 256 51 226 44 190', '#ffe0d4', 4, 'opacity=".75"')}${[[34, 120], [22, 120], [70, 98], [82, 100], [34, 52], [66, 50]].map(([x, y]) => bola(x, y, 6.4, '#ffd8c8')).join('')}${bola(50, 56, 15, '#ffe9dc')}${bola(50, 56, 15, '#ff9a8a', 'opacity=".25"')}${bola(45, 50, 5, '#fff')}${linea('M42 244Q52 250 60 242M41 258Q52 264 60 256M42 272Q52 278 60 270', '#1f6d6e', 6)}<path d="M50 316C36 310 36 294 50 290C64 294 64 310 50 316Z" fill="#ffd36a"/>${linea('M50 314V293M50 314L43 296M50 314L57 296', '#a8702a', 2.4)}`,
  // Vidrios de vitral unidos con plomo; termina en un prisma.
  vidrio: () => `<defs>${halo('#a5e6dc')}</defs>${bola(50, 46, 42, 'url(#h)')}<path d="M50 8L68 48L50 88L32 48Z" fill="#2c2a3a"/><path d="M48 18L48 46L37 48Z" fill="#d8fff5"/><path d="M52 18L63 48L52 46Z" fill="#8fe0c8"/><path d="M37 52L48 51V78Z" fill="#ffd36a"/><path d="M63 52L52 78V51Z" fill="#ff9a7a"/><path d="M42 84H58L64 130L56 178L62 222H38L44 176L36 130Z" fill="#2c2a3a"/><path d="M45 89H55L58 112L41 122Z" fill="#7fd4cb"/><path d="M59 117L60 130L54 150L42 141L40 128Z" fill="#ee6a43"/><path d="M43 146L53 155L52 174H48Z" fill="#ffe45c"/><path d="M48 180H52L56 200L44 208Z" fill="#b9506a"/><path d="M57 205L58 218H43L43 213Z" fill="#8fe0c8"/>${linea('M46 93L44 112M44 128L46 138', '#fff', 3, 'opacity=".7"')}<path d="M35 220H65V232H35z" fill="#d9962f"/><path d="M37 232H63L59 296H41z" fill="#5a2f4c"/>${linea('M39 246H61M40 262H60M41 278H59', '#c98cae', 4)}<path d="M50 322L38 304L44 294H56L62 304Z" fill="#7fd4cb"/><path d="M50 322L44 304V294H50Z" fill="#d8fff5"/>`,
  // Madera pálida en espiral que sostiene una nube.
  nube: () => `<defs>${halo('#cfeaff')}${grad('a', '#fffaf0', '#ecd9b8', '#b99772', 1, 0)}<linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#bfe0ea"/></linearGradient></defs>${bola(50, 48, 44, 'url(#h)')}${linea('M50 296C40 262 62 242 50 212C38 184 62 164 50 136C42 114 56 102 50 84', '#a07c58', 17)}${linea('M50 296C40 262 62 242 50 212C38 184 62 164 50 136C42 114 56 102 50 84', 'url(#a)', 12)}${linea('M50 292C62 262 38 240 50 212C62 186 38 162 50 136C58 116 44 102 50 88', '#d9bd94', 5)}${[[28, 62, 15], [44, 44, 20], [66, 50, 18], [76, 66, 12], [50, 68, 17]].map(([x, y, r]) => bola(x, y, r, 'url(#n)')).join('')}${linea('M34 46Q40 34 52 32', '#fff', 4)}${bola(50, 56, 7, '#fff3a3')}${[[30, 92], [70, 96], [42, 108]].map(([x, y]) => `<path d="M${x} ${y - 8}c-4 6-6 8-6 11a6 6 0 0 0 12 0c0-3-2-5-6-11z" fill="#8fd0e0"/>`).join('')}${linea('M40 240Q50 248 60 240M39 256Q50 264 61 256M40 272Q50 280 60 272', '#6fae9e', 6)}${bola(50, 304, 12, 'url(#n)')}${bola(41, 308, 8, 'url(#n)')}${bola(59, 308, 8, 'url(#n)')}`,
  // Hierro oscuro con una tormenta guardada en una esfera.
  tormenta: () => `<defs>${halo('#c9b6ff')}${grad('a', '#8a95a3', '#4a5563', '#262d38', 1, 0)}<radialGradient id="e" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#dfe9ff"/><stop offset=".45" stop-color="#7f86c4"/><stop offset="1" stop-color="#34285a"/></radialGradient></defs>${bola(50, 48, 44, 'url(#h)')}<path d="M45 84h10l5 140H40z" fill="url(#a)"/>${linea('M41 210C62 196 40 180 58 166C42 152 58 138 47 124C58 114 46 104 53 94', '#a9b4bd', 4)}${bola(50, 50, 27, 'url(#e)')}${linea('M36 58C48 70 68 62 66 46C64 33 44 35 47 47C49 54 58 52 57 46', '#ffe45c', 4.6)}${bola(40, 38, 4.6, '#fff', 'opacity=".85"')}${linea('M28 66C24 40 32 24 46 18M72 66C76 40 68 24 54 18', 'url(#a)', 6)}<path d="M34 74Q50 88 66 74L60 92H40Z" fill="url(#a)"/><path d="M50 6l5 12h-10z" fill="#a9b4bd"/><path d="M35 220h30v11H35z" fill="#ffe45c"/><path d="M38 231h24l-3 66H41z" fill="#451c31"/>${linea('M39 244L61 250M40 260L60 266M41 276L59 282', '#b9506a', 4.4)}<path d="M50 320l-11-14 6-12h10l6 12z" fill="url(#a)"/>`,
};
for (const [id, f] of Object.entries(VARITAS)) guardar(`varitas/${id}.svg`, 100, 330, f());
console.log('Personajes y varitas dibujados.');
