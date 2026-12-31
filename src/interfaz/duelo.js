import { alTocar, contar, figura, ICONO, MONEDA, monedas, montar, quitar } from './capa.js';
import { imagenSvg } from '../arte/cargar.js';
import { HECHIZOS, ORDEN_HECHIZOS } from '../datos/hechizos.js';

// Fichas de hechizo: muestran el trazo y también sirven de atajo.
export const fichas = (pie) => ORDEN_HECHIZOS.map((id) => {
  const h = HECHIZOS[id];
  return `<button type="button" class="ficha-hechizo" data-id="${id}" style="--c:${h.css}" aria-label="${h.nombre}: ${h.efecto}">${figura(h.figura)}<b>${h.nombre}</b><small>${pie(h)}</small></button>`;
}).join('');

// Barras y botones del duelo.
export function tableroDuelo({ rival, companero, nombre, alPausar, alCompanero, alAtajo }) {
  const raiz = montar('tablero', `
    <div class="rival"><b>${rival.nombre}</b><div class="barra vida-rival"><i class="rastro"></i><i class="llena"></i></div></div>
    <button class="redondo esquina" id="pausa" type="button" aria-label="Pausa">${ICONO.pausa}</button>
    <div class="aviso" aria-live="polite" hidden><span class="aviso-figura"></span><span class="aviso-texto"><b></b><small></small></span></div>
    <div class="mando">
      <div class="estado">
        <div class="tu"><b class="tu-nombre"></b>
          <div class="barra vida"><i class="rastro"></i><i class="llena"></i></div>
          <div class="barra luz"><i class="llena"></i></div>
        </div>
        <button class="medallon" id="companero" type="button" aria-label="${companero.poder}, el poder de ${companero.nombre}" disabled>
          <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45"/><circle class="carga" cx="50" cy="50" r="45" pathLength="100"/></svg>
          <img src="${imagenSvg(companero.id)}" alt="">
        </button>
      </div>
      <div class="fichas">${fichas((h) => h.efecto)}</div>
    </div>`, { reposo: 0 }); // en el duelo se puede tocar desde el primer instante
  raiz.querySelector('.tu-nombre').textContent = nombre;
  const $ = (s) => raiz.querySelector(s);
  alTocar($('#pausa'), alPausar);
  alTocar($('#companero'), alCompanero, null);
  raiz.querySelectorAll('.ficha-hechizo').forEach((f) => alTocar(f, () => alAtajo(f.dataset.id), null));

  const previo = {};
  const poner = (clave, elemento, v) => {
    const k = Math.round(v * 500) / 500;
    if (previo[clave] === k) return;
    previo[clave] = k;
    elemento.style.transform = `scaleX(${k})`;
  };
  const barras = {
    rival: $('.vida-rival .llena'), rivalRastro: $('.vida-rival .rastro'),
    vida: $('.vida .llena'), vidaRastro: $('.vida .rastro'), luz: $('.luz .llena'),
  };
  const carga = $('.carga');
  const medallon = $('#companero');
  const listaFichas = [...raiz.querySelectorAll('.ficha-hechizo')].map((f) => ({ f, luz: HECHIZOS[f.dataset.id].luz, falta: false }));
  const aviso = $('.aviso');
  let relojAviso = null;

  return {
    raiz,
    mando: $('.mando'),
    pintar({ rival: r, vida, luz, carga: c }) {
      poner('rival', barras.rival, r); poner('rivalRastro', barras.rivalRastro, r);
      poner('vida', barras.vida, vida); poner('vidaRastro', barras.vidaRastro, vida);
      poner('luz', barras.luz, luz);
      const bajo = vida <= 0.3;
      if (previo.bajo !== bajo) { previo.bajo = bajo; $('.vida').classList.toggle('poca', bajo); }
      const q = Math.round(c * 100);
      if (previo.carga !== q) {
        previo.carga = q;
        carga.style.strokeDasharray = `${q} 100`;
        medallon.disabled = q < 100;
        medallon.classList.toggle('listo', q >= 100);
      }
      for (const x of listaFichas) {
        const falta = luz * 100 < x.luz;
        if (x.falta !== falta) { x.falta = falta; x.f.classList.toggle('falta', falta); }
      }
    },
    // Sin "ms", el cartel se queda hasta callar().
    avisar(titulo, texto, hechizo = null, ms = 0) {
      clearTimeout(relojAviso);
      aviso.hidden = false;
      aviso.style.setProperty('--c', hechizo ? hechizo.css : 'var(--limon)');
      $('.aviso-figura').innerHTML = hechizo ? figura(hechizo.figura) : '';
      $('.aviso-figura').hidden = !hechizo;
      $('.aviso-texto b').textContent = titulo;
      $('.aviso-texto small').textContent = texto;
      aviso.getAnimations?.().forEach((a) => a.cancel());
      aviso.animate?.([{ transform: 'translateY(-40%) scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 180, easing: 'ease-out' });
      if (ms) relojAviso = setTimeout(() => { aviso.hidden = true; }, ms);
    },
    callar() { clearTimeout(relojAviso); aviso.hidden = true; },
    resaltar(id) { listaFichas.forEach(({ f }) => f.classList.toggle('usar', f.dataset.id === id)); },
    temblarLuz() { $('.luz').animate?.([{ transform: 'translateX(-2%)' }, { transform: 'translateX(2%)' }, { transform: 'none' }], { duration: 150, iterations: 2 }); },
    guardar() { raiz.classList.add('fuera'); },
  };
}

// Boletín con la calificación y las monedas al terminar. "pago" es lo que dio el duelo y
// "tienes", el total después de cobrarlo.
export function pantallaBoletin({ r, piso, mejora, anterior, pago, tienes, alRepetir, alFaro }) {
  const minutos = `${Math.floor(r.tiempo / 60)}:${String(r.tiempo % 60).padStart(2, '0')}`;
  const raiz = montar(`velo boletin ${r.gana ? 'gana' : 'pierde'}`, `
    <div class="panel" role="dialog" aria-label="Calificación">
      <p class="de">${piso.nombre}</p>
      <h2>${r.gana ? r.rango : 'Se apagó tu luz'}</h2>
      ${r.gana ? `<p class="nota"><b>0</b><span>de 100</span></p>` : ''}
      <dl>
        <div><dt>Precisión</dt><dd>${r.precision}%</dd></div>
        <div><dt>Daño recibido</dt><dd>${r.dano}</dd></div>
        <div><dt>Tiempo</dt><dd>${minutos}</dd></div>
        <div><dt>Mejor cadena</dt><dd>${r.cadena}</dd></div>
      </dl>
      <p class="ganancia" aria-label="Ganaste ${monedas(pago.total)}. Tienes ${tienes}.">${MONEDA()}<b>+0</b><span>${pago.premio ? `Con ${pago.premio} de premio por ganar este piso` : `Tienes ${tienes}`}</span></p>
      ${r.gana && mejora && anterior ? `<p class="record">Superaste tu ${anterior.nota}</p>` : ''}
      <p class="consejo"></p>
      <div class="acciones">
        <button class="boton segundo" type="button" id="repetir">${r.gana ? 'Repetir' : 'Al faro'}</button>
        <button class="boton" type="button" id="al-faro">${r.gana ? 'Al faro' : 'Reintentar'}</button>
      </div>
    </div>`);
  raiz.querySelector('.consejo').textContent = r.consejo;
  alTocar(raiz.querySelector('#repetir'), () => { quitar(raiz); (r.gana ? alRepetir : alFaro)(); });
  alTocar(raiz.querySelector('#al-faro'), () => { quitar(raiz); (r.gana ? alFaro : alRepetir)(); });
  // Primero corre la nota y después las monedas.
  const nota = raiz.querySelector('.nota b');
  if (nota) contar(nota, 0, r.nota, { espera: 300 });
  contar(raiz.querySelector('.ganancia b'), 0, pago.total, { espera: nota ? 1250 : 300, dura: 800, cada: 5, antes: '+' });
  return raiz;
}
