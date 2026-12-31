// La ropa, dibujada por piezas: capas, túnicas, y guantes con botas. Cada pieza sabe
// verse de frente (lienzo de 300 x 440) y de espalda (250 x 350), con las medidas de
// Nima; vestuario.js la ajusta a cada hechicero. Los nombres están en src/datos/ropa.js.
//
// "tela", "colores", "guante" y "bota" van de la luz a la sombra. "filo" es el color
// de los bordes. Una capa con "mangas" también cubre los brazos.
import { bola, FLOR, HOJA, LENTE, linea, ROSETON, vitral } from './piezas.js';

export const CAPAS = {
  nima: {
    tela: ['#ff9a63', '#e8633f', '#b8412f'], filo: '#ffe3bd',
    frente: (p) => `<path d="M108 202C82 228 66 264 60 294Q73 307 86 296Q98 310 111 299Q124 312 137 301Q150 313 163 301Q176 312 189 299Q202 310 214 296Q227 307 240 294C234 264 218 228 192 202C170 192 130 192 108 202Z" fill="url(#tela)"/><path d="M192 202C218 228 234 264 240 294Q227 307 214 296Q206 305 197 304C200 262 194 226 178 198Z" fill="${p.tela[2]}" opacity=".45"/>${linea('M64 279Q76 293 88 283Q100 296 113 286Q125 299 138 288Q150 300 162 288Q175 299 187 286Q200 296 212 283Q224 293 236 279', p.filo, 5)}<path d="M104 204C120 226 180 226 196 204C200 190 186 184 150 184C114 184 100 190 104 204Z" fill="${p.tela[2]}"/>${LENTE(150, 222, 13)}`,
    luzEspalda: '<linearGradient id="tela" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="#b8412f"/><stop offset=".55" stop-color="#e8633f"/><stop offset="1" stop-color="#ff9a63"/></linearGradient>',
    espalda: () => `<path d="M72 126C52 158 38 200 33 233Q46 246 59 236Q71 251 85 240Q98 255 112 243Q126 257 140 243Q154 254 167 239Q179 249 191 234Q202 240 210 227C203 194 190 156 172 126C146 110 98 110 72 126Z" fill="url(#tela)"/><path d="M72 126C52 158 38 200 33 233Q46 246 59 236Q71 251 85 240C88 200 88 160 96 118Q82 119 72 126Z" fill="#8c2b2a" opacity=".45"/><path d="M37 218Q48 230 61 221Q73 236 87 225Q100 240 113 228Q127 242 140 228Q153 239 165 224Q177 234 188 219Q198 225 206 213" fill="none" stroke="#ffe3bd" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M172 126C190 156 203 194 210 227" fill="none" stroke="#ffd9a0" stroke-width="4" stroke-linecap="round" opacity=".85"/><g transform="translate(131 184)" fill="none" stroke="#ffe3bd" stroke-width="3.6" stroke-linecap="round"><circle r="6.5" fill="#fff3a3" stroke="none"/><circle r="13"/><path d="M0-19v-7M0 19v7M19 0h7M-19 0h-7M13.5-13.5l5-5M-13.5 13.5l-5 5M13.5 13.5l5 5M-13.5-13.5l-5-5"/></g>`,
    cuello: () => `<path d="M74 132C76 104 168 102 172 130C178 152 152 168 124 168C94 168 70 152 74 132Z" fill="#c24b34"/><path d="M82 132C88 114 158 112 164 130C166 146 146 156 124 156C100 156 80 146 82 132Z" fill="#7d2628"/><path d="M172 130C178 152 152 168 124 168" fill="none" stroke="#ffb27a" stroke-width="4" stroke-linecap="round"/>`,
  },
  coralia: {
    tela: ['#46a39a', '#1f6d6e', '#0e4247'], filo: '#ffb0a0', mangas: true,
    frente: (p) => `<path d="M110 202C96 252 80 320 70 372C90 386 114 386 126 378C128 318 132 262 146 216Z" fill="url(#tela)"/><path d="M190 202C204 252 220 320 230 372C210 386 186 386 174 378C172 318 168 262 154 216Z" fill="url(#tela)"/><path d="M190 202C204 252 220 320 230 372C222 378 212 381 203 381C200 320 192 256 178 208Z" fill="${p.tela[2]}" opacity=".5"/>${linea('M146 216C132 262 128 318 126 378M154 216C168 262 172 318 174 378M71 368C90 381 112 382 126 375M229 368C210 381 188 382 174 375', p.filo, 5)}<path d="M108 204L128 184L150 214L134 236Z" fill="${p.tela[1]}"/><path d="M192 204L172 184L150 214L166 236Z" fill="${p.tela[2]}"/>${linea('M128 184L150 214L172 184', p.filo, 4)}${[262, 300, 338].map((y) => bola(118 - (y - 262) * 0.08, y, 5, '#ffd36a') + bola(182 + (y - 262) * 0.08, y, 5, '#d9962f')).join('')}`,
    espalda: (p) => `<path d="M74 126C58 178 42 244 34 294C70 316 180 316 214 292C206 240 192 176 172 126C146 114 98 114 74 126Z" fill="url(#tela)"/><path d="M74 126C58 178 42 244 34 294C48 302 64 307 80 309C82 240 88 176 100 118Q84 120 74 126Z" fill="${p.tela[2]}" opacity=".55"/>${linea('M124 222V310', p.tela[2], 4)}${linea('M37 288C70 308 180 308 211 287', p.filo, 6)}${linea('M56 212C92 224 156 224 194 210', p.filo, 8)}${bola(110, 218, 5, '#ffd36a')}${bola(140, 218, 5, '#ffd36a')}<g transform="translate(125 172)"><path d="M0 22C-30 12 -32 -20 0 -26C32 -20 30 12 0 22Z" fill="none" stroke="${p.filo}" stroke-width="4"/>${linea('M0 20V-24M0 20L-16 -17M0 20L16 -17', p.filo, 3)}</g>`,
  },
  tadeo: {
    tela: ['#a9b4bd', '#76838f', '#48525e'], filo: '#ffe45c',
    frente: (p) => `<path d="M100 204C82 226 60 276 52 326C84 346 118 344 136 334C140 284 162 244 200 218C196 200 172 190 150 190C130 190 112 194 100 204Z" fill="url(#tela)"/><path d="M136 334C140 284 162 244 200 218L197 208C150 226 122 278 116 341Q128 339 136 334Z" fill="${p.tela[2]}" opacity=".6"/>${linea('M136 332C141 284 163 245 199 219', p.filo, 6)}${linea('M54 318C84 336 114 337 134 328', p.filo, 5)}${linea('M68 282C84 292 104 288 106 272C107 258 88 256 88 269M78 300C96 308 116 302 122 288', p.tela[0], 4.4, 'opacity=".95"')}<path d="M112 196C126 212 176 212 190 200L186 184H116Z" fill="${p.tela[2]}"/>${LENTE(192, 214, 12)}`,
    espalda: (p) => `<path d="M72 126C48 164 32 226 28 272C66 292 112 280 142 246C164 220 178 172 176 130C148 114 98 114 72 126Z" fill="url(#tela)"/><path d="M72 126C48 164 32 226 28 272C42 280 58 282 72 282C70 226 78 168 98 118Q82 120 72 126Z" fill="${p.tela[2]}" opacity=".5"/>${linea('M30 266C66 284 110 273 139 241C160 216 173 172 172 134', p.filo, 6)}${linea('M66 214C88 228 120 218 120 196C120 176 92 176 95 194M76 238C104 248 134 234 142 208', p.tela[0], 5)}`,
  },
  bruno: {
    tela: ['#a5cf86', '#5d9a68', '#33644c'], filo: '#fff6e2',
    frente: (p) => `<path d="M108 202C78 230 58 272 54 304L150 360L246 304C242 272 222 230 192 202C170 192 130 192 108 202Z" fill="url(#tela)"/><path d="M192 202C222 230 242 272 246 304L150 360C176 320 188 256 180 198Z" fill="${p.tela[2]}" opacity=".42"/>${linea('M62 288L150 339L238 288', p.filo, 5)}${linea('M70 264L150 311L230 264', p.tela[2], 7, 'opacity=".55"')}${HOJA(102, 252, -34, '#cfe8a8')}${HOJA(150, 276, 0, '#cfe8a8')}${HOJA(198, 252, 34, '#cfe8a8')}${[[54, 306], [86, 325], [118, 343], [150, 361], [182, 343], [214, 325], [246, 306]].map(([x, y]) => bola(x, y + 4, 9, p.filo) + bola(x - 3, y + 1, 3.4, '#fff')).join('')}<path d="M106 204C122 224 178 224 194 204C196 190 180 186 150 186C120 186 104 190 106 204Z" fill="${p.tela[2]}"/>`,
    espalda: (p) => `<path d="M72 126C46 156 28 198 24 228L124 290L222 224C214 192 196 154 172 126C146 112 98 112 72 126Z" fill="url(#tela)"/><path d="M72 126C46 156 28 198 24 228L88 268C82 220 84 164 98 116Q82 119 72 126Z" fill="${p.tela[2]}" opacity=".45"/>${linea('M32 212L124 268L216 208', p.filo, 5)}${linea('M42 188L124 238L206 185', p.tela[2], 7, 'opacity=".5"')}${HOJA(88, 182, -30, '#cfe8a8')}${HOJA(124, 200, 0, '#cfe8a8')}${HOJA(162, 180, 30, '#cfe8a8')}${[[24, 230], [57, 251], [90, 272], [124, 292], [157, 270], [190, 248], [222, 226]].map(([x, y]) => bola(x, y + 3, 8.5, p.filo) + bola(x - 3, y, 3, '#fff')).join('')}`,
  },
  // Chaquetón de lona con botones de latón, para limpiar la lámpara con cualquier clima.
  farero: {
    tela: ['#ffd98a', '#e0a63f', '#a06a22'], filo: '#17575a', mangas: true,
    frente: (p) => `<path d="M108 202C97 236 88 284 82 330C104 344 130 348 148 345L150 214Z" fill="url(#tela)"/><path d="M192 202C203 236 212 284 218 330C196 344 170 348 146 345L150 214Z" fill="url(#tela)"/><path d="M192 202C203 236 212 284 218 330C208 337 197 341 186 343C190 292 187 240 176 206Z" fill="${p.tela[2]}" opacity=".5"/>${linea('M163 226V343', p.tela[2], 3.4)}${linea('M83 324C105 337 130 341 162 339C182 339 202 334 217 324', p.filo, 7)}<path d="M94 288l31 6-2 13-32-6zM176 294l31-6 3 13-32 6z" fill="${p.tela[2]}"/>${linea('M95 291l29 6M177 297l29-6', '#fff0b0', 2.6)}${[246, 272, 312].map((y) => [140, 175].map((x) => bola(x, y, 5.6, '#a8632a') + bola(x - 0.8, y - 1, 4.2, '#fff0b0')).join('')).join('')}<path d="M104 208C108 190 128 183 150 184C172 183 192 190 196 208L178 238L150 214L122 238Z" fill="${p.filo}"/>${linea('M106 210L122 236L150 213L178 236L194 210', '#46a39a', 3.4)}${LENTE(150, 222, 11)}`,
    espalda: (p) => `<path d="M74 126C62 168 52 218 46 262C80 281 170 282 202 260C196 214 184 166 172 126C146 114 98 114 74 126Z" fill="url(#tela)"/><path d="M74 126C62 168 52 218 46 262C60 270 76 274 92 276C91 224 92 168 100 118Q84 120 74 126Z" fill="${p.tela[2]}" opacity=".5"/>${linea('M48 256C82 274 168 275 200 254', p.filo, 7)}<path d="M72 126C64 146 58 164 55 178Q124 208 192 176C188 160 180 142 174 126C146 112 98 112 72 126Z" fill="${p.tela[0]}" opacity=".45"/>${linea('M57 178Q124 206 190 176', p.tela[2], 3.4, 'stroke-dasharray="9 8"')}${linea('M62 226C94 238 154 238 189 224', p.tela[2], 11)}${bola(92, 234, 5.4, '#fff0b0')}${bola(158, 233, 5.4, '#fff0b0')}${linea('M124 240V277', p.tela[2], 3.4)}${LENTE(124, 176, 14)}`,
    cuello: (p) => `<path d="M76 132C78 106 168 104 172 130C176 154 150 168 124 168C96 168 72 154 76 132Z" fill="${p.filo}"/>${linea('M78 138C82 156 102 164 124 164C148 164 168 154 170 136', '#46a39a', 3.4)}`,
  },
  // Vidrios de colores unidos con plomo: brilla como las ventanas del faro.
  vitral: {
    tela: ['#5a6f8a', '#3a3f5c', '#2c2a3a'], filo: '#ffd36a',
    frente: (p) => `${vitral({ izq: [109, 82, 57], der: [191, 218, 243], y: [200, 238, 312], hunde: [4, 16], pico: 15, filas: [[0, 0.34, 4], [0.34, 0.68, 5], [0.68, 1, 5]] })}<path d="M191 200C218 236 234 276 243 312L218 330C220 280 206 232 178 200Z" fill="#06191c" opacity=".2"/><path d="M104 206C112 224 188 224 196 206C198 191 178 185 150 185C122 185 102 191 104 206Z" fill="#7a4a1c"/>${linea('M105 207C114 224 186 224 195 207', p.filo, 5)}${ROSETON(150, 224, 19)}`,
    espalda: (p) => `${vitral({ izq: [73, 48, 28], der: [173, 200, 216], y: [122, 178, 240], hunde: [2, 22], pico: 16, filas: [[0, 0.36, 4], [0.36, 0.7, 5], [0.7, 1, 5]] })}<path d="M73 122C50 160 36 200 28 240L58 262C58 210 70 160 96 118Z" fill="#06191c" opacity=".26"/>${ROSETON(124, 194, 27)}${linea('M172 126C196 160 208 200 215 238', p.filo, 3.4, 'opacity=".8"')}`,
    cuello: (p) => `<path d="M80 130C86 108 162 108 168 128C171 148 148 158 124 158C98 158 77 148 80 130Z" fill="#7a4a1c"/>${linea('M82 136C88 154 160 154 166 134', p.filo, 5)}`,
  },
  // El viento de la tormenta se quedó a vivir en esta capa: nunca se está quieta.
  tormenta: {
    tela: ['#b4bccb', '#69728a', '#39405a'], filo: '#e6eef6',
    frente: (p) => `<path d="M108 202C86 228 68 262 50 288C42 299 33 304 24 303C31 314 44 318 55 314C50 328 42 336 32 339C48 349 66 344 78 333C78 346 74 356 66 363C94 367 114 350 126 329C141 349 166 353 187 340C181 336 178 330 178 323C196 331 217 326 231 309C222 308 217 302 215 294C225 264 214 228 192 202C170 192 130 192 108 202Z" fill="url(#tela)"/><path d="M192 202C214 228 225 264 215 294C217 302 222 308 231 309C222 320 210 326 198 327C206 284 200 238 176 200Z" fill="${p.tela[2]}" opacity=".5"/>${linea('M55 314C74 306 88 294 98 278M78 333C96 322 108 308 114 292M178 323C176 306 178 292 184 280', p.tela[2], 4, 'opacity=".8"')}${linea('M62 292C88 300 112 284 108 264C104 248 82 250 86 266C88 272 95 272 97 267', p.filo, 5)}${linea('M126 322C150 326 172 306 164 286C156 270 136 278 142 292C145 298 152 297 153 291', p.filo, 5)}${linea('M196 304C208 298 212 282 204 272', p.filo, 4.4, 'opacity=".8"')}<path d="M104 206C112 230 188 230 196 206C200 190 180 184 150 184C120 184 100 190 104 206Z" fill="${p.tela[2]}"/>${linea('M106 209C116 228 184 228 194 209', '#8fd0e0', 4)}${bola(150, 226, 17, '#262b42')}<path d="M155 211L139 229H148L143 243L161 223H152L158 211Z" fill="#ffe45c"/>`,
    espalda: (p) => `<path d="M72 126C54 160 42 194 30 218C26 227 22 231 18 233C24 242 34 245 43 241C40 254 33 262 25 266C40 275 56 271 67 260C68 274 64 284 57 292C82 296 101 282 113 262C130 281 158 286 182 270C175 266 172 260 172 254C190 260 208 254 220 240C212 238 208 232 206 224C204 190 190 154 172 126C146 114 98 114 72 126Z" fill="url(#tela)"/><path d="M72 126C54 160 42 194 30 218C26 227 22 231 18 233C24 242 34 245 43 241C40 254 33 262 25 266C40 275 56 271 67 260C64 210 74 160 98 118Q82 120 72 126Z" fill="${p.tela[2]}" opacity=".5"/>${linea('M43 241C60 232 72 220 80 206M67 260C84 248 94 236 100 220M172 254C170 240 172 228 178 218', p.tela[2], 4, 'opacity=".8"')}${linea('M46 216C78 232 116 218 114 192C112 172 84 174 86 194C88 204 99 203 101 196', p.filo, 5.4)}${linea('M112 258C142 262 172 240 164 212C156 192 130 200 136 218C139 226 149 225 151 217', p.filo, 5.4)}${linea('M190 230C202 218 202 196 190 182', p.filo, 4.4, 'opacity=".8"')}`,
    cuello: () => `<path d="M78 130C84 108 164 108 170 128C173 150 148 160 124 160C98 160 75 150 78 130Z" fill="#39405a"/>${linea('M80 136C86 156 162 156 168 134', '#8fd0e0', 4)}`,
  },
  // Algodón de nube con una enredadera que sí florece allá arriba.
  jardin: {
    tela: ['#ffffff', '#e4f1f0', '#a6ccd4'], filo: '#ffffff',
    frente: (p) => `<path d="M108 202C82 230 66 268 60 302Q104 330 150 332Q196 330 240 302C234 268 218 230 192 202C170 192 130 192 108 202Z" fill="url(#tela)"/><path d="M192 202C218 230 234 268 240 302Q220 316 196 324C204 280 200 236 178 198Z" fill="${p.tela[2]}" opacity=".5"/>${[[64, 304, 15], [88, 318, 17], [116, 327, 18], [147, 331, 19], [178, 328, 18], [207, 319, 17], [234, 305, 14]].map(([x, y, r]) => bola(x, y + 3, r, '#9cc6d0') + bola(x, y, r, '#fff')).join('')}${linea('M84 252C104 288 140 270 150 284C162 298 200 292 220 254', '#4f8f6e', 5)}${HOJA(94, 274, -58, '#8cc79a')}${HOJA(112, 284, 24, '#5d9a68')}${HOJA(133, 266, -20, '#a5cf86')}${HOJA(168, 302, 20, '#8cc79a')}${HOJA(182, 278, -30, '#5d9a68')}${HOJA(206, 284, 50, '#a5cf86')}${FLOR(104, 262, 11, '#ff9a7a')}${FLOR(150, 286, 13, '#ff9a7a')}${FLOR(200, 268, 10, '#ffb8c4')}${[[108, 208, 14], [128, 214, 14], [172, 214, 14], [192, 208, 14], [150, 217, 16], [118, 196, 11], [182, 196, 11]].map(([x, y, r]) => bola(x, y + 2, r, '#b5d6dc') + bola(x, y - 1, r, '#fff')).join('')}${HOJA(140, 214, -50, '#5d9a68')}${HOJA(160, 214, 50, '#8cc79a')}`,
    espalda: (p) => `<path d="M72 126C48 160 36 202 32 234Q78 264 124 266Q172 264 214 232C208 196 194 156 172 126C146 112 98 112 72 126Z" fill="url(#tela)"/><path d="M72 126C48 160 36 202 32 234Q50 248 74 256C70 210 78 160 98 116Q82 119 72 126Z" fill="${p.tela[2]}" opacity=".55"/>${[[36, 236, 14], [58, 250, 16], [84, 260, 18], [116, 265, 19], [148, 263, 18], [178, 254, 17], [206, 238, 15]].map(([x, y, r]) => bola(x, y + 3, r, '#9cc6d0') + bola(x, y, r, '#fff')).join('')}${linea('M50 196C74 228 108 204 124 220C140 236 178 226 200 190', '#4f8f6e', 5)}${HOJA(62, 216, -58, '#8cc79a')}${HOJA(84, 222, 20, '#5d9a68')}${HOJA(106, 202, -24, '#a5cf86')}${HOJA(146, 236, 24, '#8cc79a')}${HOJA(162, 212, -30, '#5d9a68')}${HOJA(186, 218, 50, '#a5cf86')}${FLOR(74, 204, 11, '#ff9a7a')}${FLOR(124, 221, 14, '#ff9a7a')}${FLOR(178, 200, 11, '#ffb8c4')}`,
    cuello: () => `${[[84, 134, 14], [104, 146, 15], [126, 151, 15], [148, 146, 15], [166, 133, 14]].map(([x, y, r]) => bola(x, y + 3, r, '#a6ccd4') + bola(x, y, r, '#fff')).join('')}<path d="M88 128C92 112 156 110 162 126C164 140 146 146 124 146C102 146 84 140 88 128Z" fill="#9cc6d0"/>`,
  },
};

export const TUNICAS = {
  nima: {
    colores: ['#fff3d6', '#f6dcb4', '#cf9f7c'], cinta: '#17575a', filo: '#ffe3bd', mangaEspalda: '#cf9f7c',
    luzEspalda: '<linearGradient id="tun" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cf9f7c"/><stop offset=".6" stop-color="#f6dcb4"/><stop offset="1" stop-color="#fff3d6"/></linearGradient>',
    espalda: () => `<path d="M78 186C68 226 60 258 55 284C84 302 166 303 194 282C188 254 180 222 168 186Z" fill="url(#tun)"/><path d="M78 186C68 226 60 258 55 284C66 291 78 295 90 297C92 262 96 226 104 190Z" fill="#a8705a" opacity=".42"/><path d="M124 228Q121 264 125 298M152 232Q160 262 166 292" fill="none" stroke="#a8705a" stroke-width="3.4" stroke-linecap="round" opacity=".7"/><path d="M56 280C84 298 166 299 193 278" fill="none" stroke="#17575a" stroke-width="7" stroke-linecap="round"/>`,
  },
  coralia: { colores: ['#fff6e2', '#f3dcc0', '#c99c86'], cinta: '#e2606e', filo: '#ffb0a0' },
  tadeo: { colores: ['#8c4a5e', '#6d2f48', '#451c31'], cinta: '#ffe45c', filo: '#ffe45c' },
  bruno: { colores: ['#ffe9b0', '#ecc06a', '#b9853a'], cinta: '#7a451d', filo: '#fff6e2' },
  farero: {
    colores: ['#fffaf0', '#f3e3c8', '#c0a07c'], cinta: '#7a451d', filo: '#17575a',
    adornoFrente: linea('M107 252C132 262 168 262 193 252M104 274C130 285 170 285 196 274M96 326C128 341 172 341 204 326M91 346C124 361 176 361 209 346', '#17575a', 8),
    adornoEspalda: linea('M66 240C94 255 158 256 184 238M60 262C90 279 162 280 190 260', '#17575a', 7),
  },
  vitral: {
    colores: ['#8f4a78', '#66305a', '#3f1c3e'], cinta: '#d9962f', filo: '#ffd36a',
    adornoFrente: linea('M93 338L108 326L124 344L140 330L156 346L172 330L188 343L206 327', '#ffd36a', 4.4),
    adornoEspalda: linea('M60 266L76 254L92 272L108 258L124 275L140 258L156 272L172 254L189 264', '#ffd36a', 4),
  },
  tormenta: {
    colores: ['#6b6796', '#454270', '#282548'], cinta: '#8fd0e0', filo: '#8fd0e0',
    adornoFrente: linea('M94 336C108 344 118 334 112 326M134 350C152 354 160 340 150 334M180 346C194 346 200 334 192 328', '#8fd0e0', 4),
    adornoEspalda: linea('M64 264C80 272 90 260 82 252M116 276C136 280 146 264 134 256M164 270C182 268 186 254 176 248', '#8fd0e0', 4),
  },
  jardin: {
    colores: ['#e2f6d4', '#a5d9a8', '#5f9f7c'], cinta: '#ff9a7a', filo: '#ffffff',
    adornoFrente: [[104, 336], [128, 345], [174, 345], [198, 334]].map(([x, y]) => FLOR(x, y, 7, '#fffaf0')).join(''),
    adornoEspalda: [[72, 264], [98, 272], [126, 275], [154, 271], [180, 262]].map(([x, y]) => FLOR(x, y, 7, '#fffaf0')).join(''),
  },
};

export const BOTAS = {
  nima: {
    guante: ['#5dc0b0', '#2f8580', '#1c6a6a'], bota: ['#5f3834', '#2c1619'], filo: '#ffe3bd', guanteEspalda: '#17575a',
    espalda: () => `<path d="M88 276l-4 44q-1 14 12 14h18q8 0 6-12l-2-46z" fill="#4a2a2c"/><path d="M134 276l2 46q0 12 10 12h20q12-1 9-13l-9-45z" fill="#5f3834"/><path d="M84 316h35l1 9H83zM136 316h37l2 9h-39z" fill="#2c1619"/>`,
  },
  coralia: { guante: ['#ffd36a', '#d9962f', '#9a6220'], bota: ['#7a4a2a', '#3c2116'], filo: '#ffb0a0' },
  tadeo: { guante: ['#7c8a99', '#4f5d6c', '#323d4a'], bota: ['#3b3440', '#1d1822'], filo: '#ffe45c' },
  bruno: { guante: ['#c98c55', '#94592f', '#5f351a'], bota: ['#6b4a2c', '#38230f'], filo: '#fff6e2' },
  farero: { guante: ['#c98c55', '#94592f', '#5f351a'], bota: ['#d9573c', '#8a2f28'], filo: '#ffe3bd' },
  vitral: { guante: ['#ff9a7a', '#d9566a', '#8a2f52'], bota: ['#5a2f4c', '#2c1a30'], filo: '#8fe0c8' },
  tormenta: { guante: ['#aebbd0', '#69728a', '#39405a'], bota: ['#454270', '#22203e'], filo: '#ffe45c' },
  jardin: { guante: ['#c4e6a8', '#6fae7c', '#3d7a5a'], bota: ['#5f9f6c', '#2f5b45'], filo: '#ffffff' },
};
