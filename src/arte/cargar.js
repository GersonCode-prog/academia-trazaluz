// Convierte los SVG de esta carpeta en texturas del juego y en imágenes para los menús.
import { dibujoBrazo, dibujoEspalda, dibujoFrente, dibujoPieza } from './vestuario.js';

// La espalda de Nima (estudiante-cuerpo) es de referencia: a los hechiceros los arma vestuario.js.
const crudos = import.meta.glob(['./*.svg', '!./estudiante-cuerpo.svg'], { query: '?raw', import: 'default', eager: true });
const SVG = Object.fromEntries(
  Object.entries(crudos).map(([ruta, texto]) => [ruta.slice(2, -4), texto]),
);

const comoImagen = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
export const imagenSvg = (clave) => comoImagen(SVG[clave]);
export const imagenHechicero = (id, ropa) => comoImagen(dibujoFrente(id, ropa));
export const imagenPieza = (ranura, conjunto) => comoImagen(dibujoPieza(ranura, conjunto));

const medida = (texto, cual) => Number(texto.match(new RegExp(`${cual}="([\\d.]+)"`))[1]);

function lienzo(ancho, alto, pintar) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(ancho);
  c.height = Math.ceil(alto);
  pintar(c.getContext('2d'), c.width, c.height);
  return c;
}

// Las imágenes se pintan más grandes que su medida para verse nítidas en pantallas
// de celular; "resolution" le dice a Phaser su tamaño real.
function agregar(texturas, clave, canvas, nitidez) {
  if (texturas.exists(clave)) texturas.remove(clave);
  texturas.addCanvas(clave, canvas).source[0].resolution = nitidez;
}

async function pintarSvg(svg, nitidez) {
  const img = new Image();
  img.src = comoImagen(svg);
  await img.decode();
  const w = medida(svg, 'width');
  const h = medida(svg, 'height');
  return lienzo(w * nitidez, h * nitidez, (g, cw, ch) => g.drawImage(img, 0, 0, cw, ch));
}

export async function cargarArte(texturas, nitidez, avance = () => {}) {
  const claves = Object.keys(SVG);
  let listas = 0;
  await Promise.all(claves.map(async (clave) => {
    agregar(texturas, clave, await pintarSvg(SVG[clave], nitidez), nitidez);
    avance(++listas / claves.length);
  }));
  efectos(texturas);
}

// Prepara las texturas del hechicero elegido, con la ropa que lleva puesta. Siempre usan
// las mismas claves: al cambiar de hechicero o de ropa, las nuevas toman el lugar de las anteriores.
export async function cargarPersonaje(texturas, nitidez, id, ropa) {
  const [e, b] = await Promise.all([pintarSvg(dibujoEspalda(id, ropa), nitidez), pintarSvg(dibujoBrazo(id, ropa), nitidez)]);
  agregar(texturas, 'heroe-espalda', e, nitidez);
  agregar(texturas, 'heroe-brazo', b, nitidez);
}

// Texturas pequeñas hechas por código: brillos, polvo, estrellas y cielos.
function efectos(texturas) {
  const radial = (g, r, paradas) => {
    const d = g.createRadialGradient(r, r, 0, r, r, r);
    paradas.forEach(([o, c]) => d.addColorStop(o, c));
    g.fillStyle = d;
    g.fillRect(0, 0, r * 2, r * 2);
  };
  agregar(texturas, 'brillo', lienzo(256, 256, (g) => radial(g, 128, [[0, 'rgba(255,255,255,1)'], [0.18, 'rgba(255,255,255,.62)'], [0.45, 'rgba(255,255,255,.2)'], [1, 'rgba(255,255,255,0)']])), 1);
  agregar(texturas, 'punto', lienzo(32, 32, (g) => radial(g, 16, [[0, '#fff'], [0.45, '#fff'], [0.62, 'rgba(255,255,255,.5)'], [1, 'rgba(255,255,255,0)']])), 1);
  agregar(texturas, 'mota', lienzo(28, 28, (g) => {
    g.fillStyle = '#fff';
    g.beginPath(); g.moveTo(14, 1); g.quadraticCurveTo(17, 11, 27, 14); g.quadraticCurveTo(17, 17, 14, 27); g.quadraticCurveTo(11, 17, 1, 14); g.quadraticCurveTo(11, 11, 14, 1); g.fill();
  }), 1);
  // Oscuridad con un hueco al centro: la luz que rodea a quien dibuja.
  agregar(texturas, 'oscuridad', lienzo(512, 512, (g) => {
    const d = g.createRadialGradient(256, 256, 0, 256, 256, 256);
    d.addColorStop(0, 'rgba(6,22,28,0)'); d.addColorStop(0.06, 'rgba(6,22,28,.08)'); d.addColorStop(0.13, 'rgba(6,22,28,.6)'); d.addColorStop(0.2, 'rgba(6,22,28,.93)'); d.addColorStop(0.27, 'rgba(6,22,28,1)'); d.addColorStop(1, 'rgba(6,22,28,1)');
    g.fillStyle = d;
    g.fillRect(0, 0, 512, 512);
  }), 1);
  const cielo = (clave, colores) => agregar(texturas, clave, lienzo(8, 512, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h);
    colores.forEach(([o, c]) => d.addColorStop(o, c));
    g.fillStyle = d;
    g.fillRect(0, 0, w, h);
  }), 1);
  cielo('cielo-tarde', [[0, '#c93f3a'], [0.3, '#ee6a43'], [0.62, '#f9a76c'], [1, '#ffe0b0']]);
  cielo('cielo-ventana', [[0, '#d64a3c'], [0.42, '#f58a55'], [0.78, '#ffc588'], [1, '#ffe9c2']]);
  // Rayo de luz del faro.
  agregar(texturas, 'rayo', lienzo(512, 160, (g) => {
    const d = g.createLinearGradient(0, 0, 512, 0);
    d.addColorStop(0, 'rgba(255,247,190,.85)'); d.addColorStop(1, 'rgba(255,247,190,0)');
    g.fillStyle = d;
    g.beginPath(); g.moveTo(0, 74); g.lineTo(512, 0); g.lineTo(512, 160); g.lineTo(0, 86); g.fill();
  }), 1);
}
