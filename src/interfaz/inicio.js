import { alTocar, ICONO, montar, quitar } from './capa.js';
import { imagenSvg } from '../arte/cargar.js';
import { COMPANEROS, ORDEN_COMPANEROS } from '../datos/companeros.js';
import { PISOS } from '../datos/pisos.js';
import { borrarPartida, guardarPartida, partida, RITMOS } from '../nucleo/guardado.js';
import { aplicarAjustes, suena, vibrar } from '../nucleo/sonido.js';

// Las dos Z del nombre son trazos de luz, como los hechizos del juego.
const Z = '<svg class="zeta" viewBox="0 0 100 100" aria-hidden="true"><path class="z-borde" d="M14 15H86L15 85H88"/><path class="z-luz" d="M14 15H86L15 85H88"/><path class="z-centro" d="M14 15H86L15 85H88"/></svg>';

export function pantallaTitulo({ conPartida, alJugar, alAjustar }) {
  const raiz = montar('titulo', `
    <h1 class="logo" aria-label="Academia Trazaluz">
      <span class="academia" aria-hidden="true">Academia</span>
      <span class="trazaluz" aria-hidden="true">Tra${Z}alu${Z}</span>
    </h1>
    <div class="pie">
      <button class="boton" id="jugar" type="button">${conPartida ? 'Continuar' : 'Empezar'}</button>
      <p>Dibuja hechizos con el dedo</p>
    </div>
    <button class="redondo esquina" id="ajustes-titulo" type="button" aria-label="Ajustes">${ICONO.ajustes}</button>`);
  alTocar(raiz.querySelector('#jugar'), alJugar);
  alTocar(raiz.querySelector('#ajustes-titulo'), alAjustar);
  return raiz;
}

// Nombre y compañero. Se usa al empezar y también para cambiar de compañero.
export function pantallaCompanero({ alListo, alCancelar }) {
  let elegido = partida.companero || 'tizne';
  const cambio = Boolean(partida.nombre);
  const raiz = montar('eleccion', `
    <form autocomplete="off">
      <h2>${cambio ? 'Cambia de compañero' : 'Tu primer día'}</h2>
      <label ${cambio ? 'hidden' : ''}><span>¿Cómo te llamas?</span>
        <input id="nombre" name="nombre" type="text" maxlength="12" placeholder="Escribe tu nombre" enterkeyhint="done" spellcheck="false">
      </label>
      <fieldset>
        <legend>${cambio ? 'Todos viven en la lámpara del faro' : 'Elige quién te acompaña'}</legend>
        <div class="ventanas">${ORDEN_COMPANEROS.map((id) => `
          <button type="button" class="ventana" data-id="${id}" aria-pressed="false">
            <img src="${imagenSvg(id)}" alt=""><b>${COMPANEROS[id].nombre}</b>
          </button>`).join('')}
        </div>
      </fieldset>
      <div class="ficha" aria-live="polite"><h3></h3><p class="especie"></p><p class="poder"></p></div>
      <div class="acciones">
        ${cambio ? '<button class="boton segundo" type="button" id="cancelar">Volver</button>' : ''}
        <button class="boton" type="submit" id="listo">Listo</button>
      </div>
    </form>`);
  const campo = raiz.querySelector('#nombre');
  campo.value = partida.nombre;
  const pintar = () => {
    const c = COMPANEROS[elegido];
    raiz.querySelectorAll('.ventana').forEach((v) => v.setAttribute('aria-pressed', String(v.dataset.id === elegido)));
    raiz.querySelector('.ficha h3').textContent = c.nombre;
    raiz.querySelector('.especie').textContent = c.especie;
    raiz.querySelector('.poder').textContent = `${c.poder}: ${c.detalle.charAt(0).toLowerCase()}${c.detalle.slice(1)}`;
  };
  raiz.querySelectorAll('.ventana').forEach((v) => alTocar(v, () => { elegido = v.dataset.id; pintar(); }, 'pasa'));
  if (cambio) alTocar(raiz.querySelector('#cancelar'), () => { quitar(raiz); alCancelar(); });
  raiz.querySelector('form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    suena.boton();
    campo.blur();
    guardarPartida({ nombre: campo.value.trim() || 'Nova', companero: elegido });
    quitar(raiz);
    alListo();
  });
  pintar();
  return raiz;
}

// Lista de pisos junto al faro. "alturas" dice a qué altura va cada uno.
export function pantallaFaro({ alPiso, alCompanero, alAjustar }) {
  const c = COMPANEROS[partida.companero];
  const raiz = montar('mapa', `
    <header><h2></h2><p>Elige un piso</p></header>
    <button class="redondo esquina" id="ajustes-mapa" type="button" aria-label="Ajustes">${ICONO.ajustes}</button>
    <ol class="pisos">${PISOS.map((p) => {
    const nota = partida.pisos[p.id];
    const abierto = p.listo && (p.tipo === 'practica' || partida.practica);
    const detalle = nota ? `${nota.rango}, ${nota.nota}` : p.detalle;
    return `<li data-id="${p.id}"><button type="button" class="piso${abierto ? '' : ' cerrado'}${abierto && !nota && !(p.tipo === 'practica' && partida.practica) ? ' nuevo' : ''}">
      <b>${p.nombre}</b><span>${detalle}</span>${abierto ? '' : `<i>${ICONO.candado}</i>`}</button></li>`;
  }).join('')}</ol>
    <button class="amigo" id="amigo" type="button"><img src="${imagenSvg(c.id)}" alt=""><span><b>${c.nombre}</b><small>Cambiar</small></span></button>`);
  raiz.querySelector('h2').textContent = partida.nombre;
  raiz.querySelectorAll('.piso').forEach((b, i) => {
    const p = PISOS[i];
    alTocar(b, () => {
      if (b.classList.contains('cerrado')) {
        const s = b.querySelector('span');
        s.textContent = p.listo ? 'Primero pasa por el salón' : 'Todavía no se construye';
        b.animate?.([{ transform: 'translateX(-2%)' }, { transform: 'translateX(2%)' }, { transform: 'none' }], { duration: 160 });
        return;
      }
      alPiso(p);
    });
  });
  alTocar(raiz.querySelector('#amigo'), alCompanero);
  alTocar(raiz.querySelector('#ajustes-mapa'), alAjustar);
  return {
    raiz,
    acomodar(alturas) {
      raiz.querySelectorAll('.pisos li').forEach((li) => { li.style.setProperty('--y', alturas[li.dataset.id]); });
    },
  };
}

// Ajustes. Con "enDuelo" también sirve de pausa.
export function pantallaAjustes({ enDuelo = false, alCerrar, alSalir, alBorrar }) {
  const a = partida.ajustes;
  const marca = (id, texto) => `<li><button type="button" role="switch" id="aj-${id}" aria-checked="${a[id]}"><span>${texto}</span><i></i></button></li>`;
  const raiz = montar('velo', `
    <div class="panel" role="dialog" aria-label="${enDuelo ? 'Pausa' : 'Ajustes'}">
      <h2>${enDuelo ? 'Pausa' : 'Ajustes'}</h2>
      <ul class="marcas">${marca('musica', 'Música')}${marca('efectos', 'Efectos')}${marca('vibracion', 'Vibración')}</ul>
      <p class="rotulo">Ritmo del enemigo</p>
      <div class="ritmos" role="group" aria-label="Ritmo del enemigo">${Object.entries(RITMOS).map(([k, r]) => `<button type="button" data-ritmo="${k}" aria-pressed="${a.ritmo === k}">${r.nombre}</button>`).join('')}</div>
      <button class="boton" type="button" id="seguir">${enDuelo ? 'Seguir' : 'Listo'}</button>
      ${enDuelo ? '<button class="enlace" type="button" id="salir">Salir al faro</button>' : ''}
      ${!enDuelo && partida.nombre ? '<button class="enlace" type="button" id="borrar">Empezar de cero</button>' : ''}
    </div>`);
  for (const id of ['musica', 'efectos', 'vibracion']) {
    const b = raiz.querySelector(`#aj-${id}`);
    b.addEventListener('click', () => {
      a[id] = !a[id];
      b.setAttribute('aria-checked', String(a[id]));
      aplicarAjustes();
      guardarPartida();
      suena.pasa();
      if (id === 'vibracion') vibrar(30);
    });
  }
  raiz.querySelectorAll('[data-ritmo]').forEach((b) => alTocar(b, () => {
    a.ritmo = b.dataset.ritmo;
    raiz.querySelectorAll('[data-ritmo]').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    guardarPartida();
  }, 'pasa'));
  alTocar(raiz.querySelector('#seguir'), () => { quitar(raiz); alCerrar?.(); });
  const salir = raiz.querySelector('#salir');
  if (salir) alTocar(salir, () => { quitar(raiz); alSalir(); });
  const borrar = raiz.querySelector('#borrar');
  if (borrar) {
    let seguro = false;
    alTocar(borrar, () => {
      if (!seguro) { seguro = true; borrar.textContent = 'Toca otra vez para borrar tu progreso'; return; }
      borrarPartida();
      quitar(raiz);
      alBorrar();
    });
  }
  return raiz;
}
