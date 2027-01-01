import { alTocar, contar, figura, ICONO, metaHtml, MONEDA, monedas, montar, quitar } from './capa.js';
import { imagenSvg } from '../arte/cargar.js';
import { HECHIZOS, ORDEN_HECHIZOS } from '../datos/hechizos.js';
import { REGLAS } from '../nucleo/combate.js';
import { verMeta } from '../nucleo/guardado.js';

// Fichas de hechizo: muestran el trazo y también sirven de atajo.
export const fichas = (pie, lista = ORDEN_HECHIZOS) => lista.map((id) => {
  const h = HECHIZOS[id];
  return `<button type="button" class="ficha-hechizo" data-id="${id}" style="--c:${h.css}" aria-label="${h.nombre}: ${h.efecto}">${figura(h.figura)}<b>${h.nombre}</b><small>${pie(h)}</small></button>`;
}).join('');

// Barras y botones del duelo. "retratos" ({ rival, yo }) son las caras de los dos magos:
// solo hacen falta en la azotea. Con "salida", el botón de la esquina es para salir: entre
// dos personas no hay pausa.
export function tableroDuelo({ rival, companero, nombre, hechizos = ORDEN_HECHIZOS, retratos = null, salida = false, alPausar, alCompanero, alAtajo }) {
  const cara = (src) => (src ? `<span class="busto"><img src="${src}" alt=""></span>` : '');
  const raiz = montar(`tablero${retratos ? ' de-magos' : ''}`, `
    <div class="rival">${cara(retratos?.rival)}<b></b><div class="barra vida-rival"><i class="rastro"></i><i class="llena"></i></div></div>
    <button class="redondo esquina" id="pausa" type="button" aria-label="${salida ? 'Salir del duelo' : 'Pausa'}">${salida ? ICONO.salir : ICONO.pausa}</button>
    <div class="aviso" aria-live="polite" hidden><span class="aviso-figura"></span><span class="aviso-texto"><b></b><small></small></span></div>
    <div class="mando">
      <div class="estado">
        ${cara(retratos?.yo)}<div class="tu"><b class="tu-nombre"></b>
          <div class="barra vida"><i class="rastro"></i><i class="llena"></i></div>
          <div class="barra luz"><i class="llena"></i></div>
        </div>
        <button class="medallon" id="companero" type="button" aria-label="${companero.poder}, el poder de ${companero.nombre}" disabled>
          <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45"/><circle class="carga" cx="50" cy="50" r="45" pathLength="100"/></svg>
          <img src="${imagenSvg(companero.id)}" alt="">
        </button>
      </div>
      <div class="fichas">${fichas((h) => h.efecto, hechizos)}</div>
    </div>`, { reposo: 0 }); // en el duelo se puede tocar desde el primer instante
  raiz.querySelector('.tu-nombre').textContent = nombre;
  raiz.querySelector('.rival b').textContent = rival.nombre;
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
  const listaFichas = [...raiz.querySelectorAll('.ficha-hechizo')].map((f) => ({ f, id: f.dataset.id, trazo: f.querySelector('path'), falta: false, queda: 0 }));
  const aviso = $('.aviso');
  let relojAviso = null;

  return {
    raiz,
    mando: $('.mando'),
    // "costo(id)" es lo que gasta cada hechizo ahora mismo y "descanso", los segundos que
    // le faltan a cada ficha tocada: mientras tanto, su figura se vuelve a trazar sola.
    pintar({ rival: r, vida, luz, carga: c, costo = (id) => HECHIZOS[id].luz, descanso = {} }) {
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
        const falta = luz * 100 < costo(x.id);
        if (x.falta !== falta) { x.falta = falta; x.f.classList.toggle('falta', falta); }
        const queda = Math.round(((descanso[x.id] ?? 0) / REGLAS.descanso) * 100);
        if (x.queda !== queda) {
          x.queda = queda;
          x.f.classList.toggle('descansa', queda > 0);
          x.trazo.style.strokeDasharray = queda ? `${100 - queda} 100` : '';
        }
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

// Renglón de monedas y, si hay una meta de ahorro, su barra que avanza con ellas.
export function gananciaHtml(pago, tienes, conPremio) {
  const de = pago.extra ? `Con ${pago.extra} de tus accesorios` : pago.premio ? conPremio(pago.premio) : `Tienes ${tienes}`;
  const meta = verMeta();
  return `<p class="ganancia" aria-label="Ganaste ${monedas(pago.total)}. Tienes ${tienes}.">${MONEDA()}<b>+0</b><span>${de}</span></p>
      ${meta ? `<button type="button" class="meta">${metaHtml(meta, Math.max(0, tienes - pago.total))}</button>` : ''}`;
}
export function moverGanancia(raiz, pago, tienes, { espera, alMeta }) {
  contar(raiz.querySelector('.ganancia b'), 0, pago.total, { espera, dura: 800, cada: 5, antes: '+' });
  const boton = raiz.querySelector('.meta');
  if (!boton) return;
  const meta = verMeta();
  setTimeout(() => { boton.querySelector('.meta-barra i').style.transform = `scaleX(${Math.min(1, tienes / meta.precio)})`; }, espera);
  alTocar(boton, () => { quitar(raiz); alMeta(meta); });
}

// Boletín con la calificación y las monedas al terminar. "pago" es lo que dio el duelo y
// "tienes", el total después de cobrarlo.
export function pantallaBoletin({ r, piso, mejora, anterior, pago, tienes, alRepetir, alFaro, alMeta }) {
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
      ${gananciaHtml(pago, tienes, (n) => `Con ${n} de premio por ganar este piso`)}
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
  moverGanancia(raiz, pago, tienes, { espera: nota ? 1250 : 300, alMeta });
  return raiz;
}
