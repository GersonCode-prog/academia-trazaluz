// Dibuja a los cuatro hechiceros con su propia ropa (de frente, de espalda y su brazo)
// y las cinco varitas. Uso: node herramientas/dibujar-personajes.mjs
// Los hechiceros salen de src/arte/vestuario.js, el mismo que usa el juego para
// combinar la ropa; estos archivos son los diseños aprobados y sirven de referencia.
import { mkdirSync, writeFileSync } from 'node:fs';
import { bola, envolver, grad, linea } from '../src/arte/piezas.js';
import { dibujoBrazo, dibujoEspalda, dibujoFrente } from '../src/arte/vestuario.js';
import { ORDEN_PERSONAJES } from '../src/datos/personajes.js';

const ARTE = new URL('../src/arte/', import.meta.url);
for (const c of ['personajes/', 'varitas/']) mkdirSync(new URL(c, ARTE), { recursive: true });
const guardar = (ruta, svg) => writeFileSync(new URL(ruta, ARTE), svg);

for (const id of ORDEN_PERSONAJES) {
  const suya = { prenda: id, tunica: id, botas: id };
  guardar(`personajes/${id}-frente.svg`, dibujoFrente(id, suya));
  guardar(`personajes/${id}-brazo.svg`, dibujoBrazo(id, suya));
  // La espalda de Nima es src/arte/estudiante-cuerpo.svg, dibujada a mano.
  if (id !== 'nima') guardar(`personajes/${id}-espalda.svg`, dibujoEspalda(id, suya));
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
for (const [id, f] of Object.entries(VARITAS)) guardar(`varitas/${id}.svg`, envolver(100, 330, f()));
console.log('Personajes y varitas dibujados.');
