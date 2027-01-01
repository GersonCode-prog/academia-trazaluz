// Ayudas para poner menús y textos (HTML) encima del dibujo del juego.
import { figuraSvg } from '../nucleo/trazos.js';
import { imagenAccesorio, imagenPieza, imagenSvg, imagenVarita } from '../arte/cargar.js';
import { articulo } from '../datos/catalogo.js';
import { COMPANEROS, ORDEN_COMPANEROS } from '../datos/companeros.js';
import { suena } from '../nucleo/sonido.js';

const capa = document.getElementById('capa');

// Una pantalla recién abierta no acepta toques por un momento: así el segundo
// toque de un doble toque no aprieta el botón que apareció debajo del dedo.
const REPOSO = 350;

export function montar(clase, html, { reposo = REPOSO } = {}) {
  const raiz = document.createElement('section');
  raiz.className = `pantalla ${clase}`;
  raiz.innerHTML = html;
  if (reposo) {
    const lista = performance.now() + reposo;
    raiz.addEventListener('click', (ev) => {
      if (ev.timeStamp >= lista) return;
      ev.preventDefault();
      ev.stopPropagation();
    }, true);
  }
  capa.append(raiz);
  return raiz;
}

export function quitar(raiz) {
  if (!raiz?.isConnected) return;
  raiz.classList.add('sale');
  // Una ventana que se cierra sobre el mapa ataja un momento más el segundo toque de un doble toque.
  setTimeout(() => raiz.remove(), raiz.matches('.velo:not(.pausa)') ? REPOSO : 240);
}

export function vaciarCapa() {
  capa.replaceChildren();
}

export function alTocar(elemento, accion, sonido = 'boton') {
  elemento.addEventListener('click', (ev) => {
    if (sonido) suena[sonido]();
    accion(ev);
  });
}

// Hace correr un número hasta su valor. Si ya venía corriendo, sigue solo la última cuenta.
const cuentas = new WeakMap();
export function contar(elemento, de, a, { espera = 0, dura = 900, cada = 4, antes = '' } = {}) {
  const inicio = performance.now();
  cuentas.set(elemento, inicio);
  const paso = (ahora) => {
    if (cuentas.get(elemento) !== inicio) return;
    const t = Math.min(1, (ahora - inicio - espera) / dura);
    if (t > 0) {
      const v = Math.round(de + (a - de) * (1 - (1 - t) ** 3));
      const texto = `${antes}${v}`;
      if (texto !== elemento.textContent) { elemento.textContent = texto; if (v % cada === 0) suena.cuenta(); }
    }
    if (t < 1 && elemento.isConnected) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}

export const MONEDA = () => `<img class="moneda" src="${imagenSvg('moneda')}" alt="">`;
export const monedas = (n) => `${n} ${n === 1 ? 'moneda' : 'monedas'}`;

export const figura = (cual) => `<svg class="figura" viewBox="0 0 100 100" aria-hidden="true"><path pathLength="100" d="${figuraSvg(cual)}"/></svg>`;

// El dibujo de cualquier artículo del catálogo.
export function imagenArticulo(clave) {
  const x = articulo(clave);
  if (x.tipo === 'varita') return imagenVarita(x.id);
  if (x.tipo === 'accesorio') return imagenAccesorio(x.id);
  if (x.tipo === 'animal') return imagenSvg(x.id);
  return imagenPieza(x.ranura, x.id);
}

// La meta de ahorro: dibujo, barra y cuánto falta. "antes" son las monedas desde donde
// empieza a llenarse la barra.
export const dibujoMeta = (meta) => (meta.conjunto ? imagenPieza('conjunto', meta.conjunto) : imagenArticulo(meta.claves[0]));
export const textoMeta = (meta) => (meta.falta ? `${meta.falta === 1 ? 'Te falta' : 'Te faltan'} ${meta.falta}` : '¡Ya te alcanza!');
export function metaHtml(meta, tengo = meta.precio - meta.falta) {
  const parte = Math.min(100, Math.round((tengo / meta.precio) * 100));
  return `<img src="${dibujoMeta(meta)}" alt=""><span class="meta-texto"><small>Tu meta: ${meta.nombre}</small><b>${textoMeta(meta)}</b></span><span class="meta-barra"><i style="transform:scaleX(${parte / 100})"></i></span>`;
}

export const ICONO = {
  pausa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h5v18H5zM14 3h5v18h-5z"/></svg>',
  atras: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 3 6 12l9.5 9 2.5-2.7L11.4 12 18 5.7z"/></svg>',
  ajustes: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h9v3H3zM18 5h3v3h-3zM13 3h4v7h-4zM3 16h3v3H3zM12 16h9v3h-9zM7 14h4v7H7z"/></svg>',
  ropa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2a3.4 3.4 0 0 1 1.5 6.45v1.05l8.6 6.1c1.5 1.1.8 3.4-1.1 3.4H3c-1.9 0-2.6-2.3-1.1-3.4l8.7-6.1V7.9c0-.7.5-1.1 1-1.3a1.1 1.1 0 1 0-.9-1.5l-2.6-.5A3.6 3.6 0 0 1 12 2.2zM12 12l-6.3 4.5h12.6z"/></svg>',
  duelo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.2 2.4 14.6 14l2-2 1.5 1.5-1.9 1.9 4.2 4.2-1.5 1.6-4.3-4.2-1.9 1.9-1.5-1.5 1.8-1.8L2.6 4zM19.8 2.4 21.4 4l-5.7 6.3-1.6-1.6zM9.3 13.9l1.6 1.6-1.3 1.6 1.4 1.4-1.5 1.5-1.8-1.8-4.1 4-1.6-1.6 4.2-4-1.9-1.9 1.5-1.5 1.9 1.9z"/></svg>',
  amigos: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 3.2a3.6 3.6 0 1 1 0 7.2 3.6 3.6 0 0 1 0-7.2zM16.8 5a3.1 3.1 0 1 1 0 6.2 3.1 3.1 0 0 1 0-6.2zM.8 20.5c0-4.9 2.6-8.2 6.7-8.2s6.7 3.3 6.7 8.2zM16 20.5c0-2.9-.7-5.3-2.1-7a5.6 5.6 0 0 1 2.9-.8c3.8 0 6.4 2.9 6.4 7.8z"/></svg>',
  charla: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 3h15A2.5 2.5 0 0 1 22 5.5v8a2.5 2.5 0 0 1-2.5 2.5H12l-6 5v-5H4.5A2.5 2.5 0 0 1 2 13.5v-8A2.5 2.5 0 0 1 4.5 3z"/></svg>',
  salir: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h10v5h-3V6H6v12h4v-2h3v5H3zM15 6.5 21.5 12 15 17.5v-3.8H8.5v-3.4H15z"/></svg>',
  candado: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10V8a6 6 0 0 1 12 0v2h2v12H4V10zm3 0h6V8a3 3 0 0 0-6 0z"/></svg>',
};

const RETRATOS = {
  ocre: { nombre: 'Maestra Ocre', imagen: 'maestra-ocre' },
  ...Object.fromEntries(ORDEN_COMPANEROS.map((id) => [id, { nombre: COMPANEROS[id].nombre, imagen: id }])),
};

let dialogoAbierto = null;
// Cierra la conversación que haya, como si ya se hubiera leído.
export const callarDialogo = () => dialogoAbierto?.();

// Muestra una conversación. Cada línea es [quien, texto]. Se resuelve al terminar.
export function conversar(lineas) {
  dialogoAbierto?.();
  return new Promise((resolver) => {
    const raiz = montar('dialogo', `
      <button class="caja" type="button">
        <img alt="" class="retrato">
        <span class="quien"></span>
        <span class="dice" aria-live="polite"></span>
        <span class="sigue" aria-hidden="true"></span>
      </button>`);
    const caja = raiz.querySelector('.caja');
    const img = raiz.querySelector('.retrato');
    let i = -1;
    const cerrar = () => {
      dialogoAbierto = null;
      window.removeEventListener('keydown', tecla);
      quitar(raiz);
      resolver();
    };
    const avanzar = () => {
      i++;
      if (i >= lineas.length) { cerrar(); return; }
      const [quien, texto] = lineas[i];
      const r = RETRATOS[quien];
      if (img.dataset.de !== quien) {
        img.src = imagenSvg(r.imagen);
        img.dataset.de = quien;
        img.classList.toggle('criatura', quien !== 'ocre');
        img.animate?.([{ transform: 'translateY(12%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'ease-out' });
      }
      raiz.querySelector('.quien').textContent = r.nombre;
      raiz.querySelector('.dice').textContent = texto;
    };
    const tecla = (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); caja.click(); } };
    window.addEventListener('keydown', tecla);
    caja.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') ev.stopPropagation(); });
    dialogoAbierto = cerrar;
    alTocar(caja, avanzar, 'pasa');
    avanzar();
  });
}
