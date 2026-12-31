// Ayudas para poner menús y textos (HTML) encima del dibujo del juego.
import { figuraSvg } from '../nucleo/trazos.js';
import { imagenSvg } from '../arte/cargar.js';
import { suena } from '../nucleo/sonido.js';

const capa = document.getElementById('capa');

export function montar(clase, html) {
  const raiz = document.createElement('section');
  raiz.className = `pantalla ${clase}`;
  raiz.innerHTML = html;
  capa.append(raiz);
  return raiz;
}

export function quitar(raiz) {
  if (!raiz?.isConnected) return;
  raiz.classList.add('sale');
  setTimeout(() => raiz.remove(), 240);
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

export const figura = (cual) => `<svg class="figura" viewBox="0 0 100 100" aria-hidden="true"><path d="${figuraSvg(cual)}"/></svg>`;

export const ICONO = {
  pausa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h5v18H5zM14 3h5v18h-5z"/></svg>',
  atras: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 3 6 12l9.5 9 2.5-2.7L11.4 12 18 5.7z"/></svg>',
  ajustes: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h9v3H3zM18 5h3v3h-3zM13 3h4v7h-4zM3 16h3v3H3zM12 16h9v3h-9zM7 14h4v7H7z"/></svg>',
  candado: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10V8a6 6 0 0 1 12 0v2h2v12H4V10zm3 0h6V8a3 3 0 0 0-6 0z"/></svg>',
};

const RETRATOS = {
  ocre: { nombre: 'Maestra Ocre', imagen: 'maestra-ocre' },
  tizne: { nombre: 'Tizne', imagen: 'tizne' },
  gota: { nombre: 'Gota', imagen: 'gota' },
  roco: { nombre: 'Roco', imagen: 'roco' },
};

let dialogoAbierto = null;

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
