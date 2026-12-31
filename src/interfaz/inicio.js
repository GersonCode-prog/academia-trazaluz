import { alTocar, ICONO, MONEDA, monedas, montar, quitar } from './capa.js';
import { imagenHechicero, imagenSvg } from '../arte/cargar.js';
import { COMPANEROS, ORDEN_COMPANEROS } from '../datos/companeros.js';
import { ORDEN_PERSONAJES, PERSONAJE_INICIAL, PERSONAJES } from '../datos/personajes.js';
import { PISOS } from '../datos/pisos.js';
import { borrarPartida, elegirPersonaje, empezarPartida, guardarPartida, partida, RITMOS, ropaPuesta } from '../nucleo/guardado.js';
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

// Hechicero, visto de frente. Se usa al empezar y también para cambiarlo desde el mapa.
export function pantallaPersonaje({ alListo, alCancelar }) {
  let elegido = partida.personaje || PERSONAJE_INICIAL;
  let hecho = false;
  // Cada quien sale con la ropa que tiene puesta.
  const retratos = Object.fromEntries(ORDEN_PERSONAJES.map((id) => [id, imagenHechicero(id, ropaPuesta(id))]));
  const raiz = montar('eleccion hechicero', `
    <form>
      <header><h2>¿Quién vas a ser?</h2><p>Solo cambia cómo te ves</p></header>
      <div class="vitrina"><div class="arco"></div><div class="figurin"><i></i><img alt=""></div></div>
      <div class="ficha" aria-live="polite"><h3></h3><p class="especie"></p><p class="poder"></p></div>
      <div class="ventanas" role="group" aria-label="Hechiceros">${ORDEN_PERSONAJES.map((id) => `
        <button type="button" class="ventana" data-id="${id}" aria-pressed="false">
          <span class="busto"><img src="${retratos[id]}" alt=""></span><b>${PERSONAJES[id].nombre}</b>
        </button>`).join('')}
      </div>
      <div class="acciones">
        ${alCancelar ? '<button class="boton segundo" type="button" id="cancelar">Volver</button>' : ''}
        <button class="boton" type="submit" id="listo">${alCancelar ? 'Listo' : 'Seguir'}</button>
      </div>
    </form>`);
  const figurin = raiz.querySelector('.figurin');
  const pintar = () => {
    const p = PERSONAJES[elegido];
    raiz.querySelectorAll('.ventana').forEach((v) => v.setAttribute('aria-pressed', String(v.dataset.id === elegido)));
    figurin.querySelector('img').src = retratos[elegido];
    raiz.querySelector('.ficha h3').textContent = p.nombre;
    raiz.querySelector('.especie').textContent = p.oficio;
    raiz.querySelector('.poder').textContent = p.detalle;
  };
  raiz.querySelectorAll('.ventana').forEach((v) => alTocar(v, () => {
    if (elegido === v.dataset.id) return;
    elegido = v.dataset.id;
    pintar();
    figurin.animate?.([{ transform: 'translateY(5%) scale(.94)', opacity: 0 }, { transform: 'translateY(-1.5%) scale(1.01)', opacity: 1, offset: 0.6 }, { transform: 'none' }], { duration: 280, easing: 'ease-out' });
  }, 'pasa'));
  if (alCancelar) alTocar(raiz.querySelector('#cancelar'), () => { if (hecho) return; hecho = true; quitar(raiz); alCancelar(); });
  raiz.querySelector('form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    if (hecho) return;
    hecho = true;
    suena.boton();
    elegirPersonaje(elegido);
    quitar(raiz);
    alListo();
  });
  pintar();
  return raiz;
}

// Nombre y compañero. Se usa al empezar y también para cambiar de compañero.
// Al volver, entrega lo que se había escrito y elegido.
export function pantallaCompanero({ nombre = partida.nombre, companero = partida.companero, alListo, alCancelar }) {
  let elegido = companero || 'tizne';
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
        <button class="boton segundo" type="button" id="cancelar">Volver</button>
        <button class="boton" type="submit" id="listo">Listo</button>
      </div>
    </form>`);
  const campo = raiz.querySelector('#nombre');
  campo.value = nombre;
  const pintar = () => {
    const c = COMPANEROS[elegido];
    raiz.querySelectorAll('.ventana').forEach((v) => v.setAttribute('aria-pressed', String(v.dataset.id === elegido)));
    raiz.querySelector('.ficha h3').textContent = c.nombre;
    raiz.querySelector('.especie').textContent = c.especie;
    raiz.querySelector('.poder').textContent = `${c.poder}: ${c.detalle.charAt(0).toLowerCase()}${c.detalle.slice(1)}`;
  };
  raiz.querySelectorAll('.ventana').forEach((v) => alTocar(v, () => { elegido = v.dataset.id; pintar(); }, 'pasa'));
  alTocar(raiz.querySelector('#cancelar'), () => { quitar(raiz); alCancelar(campo.value, elegido); });
  raiz.querySelector('form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    suena.boton();
    campo.blur();
    if (cambio) guardarPartida({ companero: elegido });
    else empezarPartida({ nombre: campo.value, companero: elegido });
    quitar(raiz);
    alListo();
  });
  pintar();
  return raiz;
}

// Lista de pisos junto al faro. "alturas" dice a qué altura va cada uno.
export function pantallaFaro({ alPiso, alPersonaje, alRopa, alCompanero, alAjustar }) {
  const c = COMPANEROS[partida.companero];
  const h = PERSONAJES[partida.personaje];
  const raiz = montar('mapa', `
    <header><h2></h2><p>Elige un piso</p></header>
    <button class="redondo esquina" id="ajustes-mapa" type="button" aria-label="Ajustes">${ICONO.ajustes}</button>
    <button class="amigo monedero" id="monedero" type="button" aria-label="${monedas(partida.monedas)}. Ir a la tienda">${MONEDA()}<span><b>${partida.monedas}</b><small>Tienda</small></span></button>
    <ol class="pisos">${PISOS.map((p) => {
    const nota = partida.pisos[p.id];
    const abierto = p.listo && (p.tipo === 'practica' || partida.practica);
    const detalle = nota ? `${nota.rango}, ${nota.nota}` : p.detalle;
    return `<li data-id="${p.id}"><button type="button" class="piso${abierto ? '' : ' cerrado'}${abierto && !nota && !(p.tipo === 'practica' && partida.practica) ? ' nuevo' : ''}">
      <b>${p.nombre}</b><span>${detalle}</span>${abierto ? '' : `<i>${ICONO.candado}</i>`}</button></li>`;
  }).join('')}</ol>
    <div class="equipo">
      <button class="amigo" id="hechicero" type="button"><span class="busto"><img src="${imagenHechicero(h.id, ropaPuesta())}" alt=""></span><span><b>${h.nombre}</b><small>Cambiar</small></span></button>
      <button class="amigo percha" id="ropa" type="button" aria-label="Ropa y tienda">${ICONO.ropa}<small>Ropa</small></button>
      <button class="amigo" id="amigo" type="button"><img src="${imagenSvg(c.id)}" alt=""><span><b>${c.nombre}</b><small>Cambiar</small></span></button>
    </div>`);
  raiz.querySelector('h2').textContent = partida.nombre;
  raiz.querySelectorAll('.piso').forEach((b, i) => {
    const p = PISOS[i];
    alTocar(b, () => {
      if (b.classList.contains('cerrado')) {
        const s = b.querySelector('span');
        s.textContent = p.listo ? 'Primero el salón' : 'Todavía no abre';
        b.animate?.([{ transform: 'translateX(-2%)' }, { transform: 'translateX(2%)' }, { transform: 'none' }], { duration: 160 });
        return;
      }
      alPiso(p);
    });
  });
  alTocar(raiz.querySelector('#hechicero'), alPersonaje);
  alTocar(raiz.querySelector('#ropa'), alRopa);
  alTocar(raiz.querySelector('#monedero'), alRopa);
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
  const raiz = montar(enDuelo ? 'velo pausa' : 'velo', `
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
