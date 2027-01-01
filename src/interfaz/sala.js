// Menús para retar a un amigo: abrir sala o entrar con un código, los gestos y el resultado.
// Lo que escribe el otro (su nombre) entra siempre como texto, nunca como HTML.
import { alTocar, contar, ICONO, montar, quitar } from './capa.js';
import { foto, nombreDe, numerosHtml, rangoDe, yoMago } from './arena.js';
import { CONEXION } from '../datos/conexion.js';
import { GESTOS } from '../datos/gestos.js';
import { partida } from '../nucleo/guardado.js';
import { LARGO_CODIGO, limpiarCodigo, salaDelEnlace } from '../nucleo/red.js';
import { suena } from '../nucleo/sonido.js';

// ---------- El enlace con el que se llega ----------
let invitacion = salaDelEnlace(location.href);
export const verInvitacion = () => invitacion;
// Entrega el código una sola vez y lo quita de la dirección: recargar no vuelve a entrar.
export function usarInvitacion() {
  const codigo = invitacion;
  invitacion = null;
  const url = new URL(location.href);
  url.searchParams.delete('sala');
  try { history.replaceState(null, '', url); } catch { /* dentro de otra página: se queda */ }
  return codigo;
}

// Por qué se cerró una sala, para contárselo a quien juega.
export function porQueSeCerro(motivo, { codigo = '', nombre = 'Tu amigo' } = {}) {
  return {
    noHay: `Nadie contestó en ${codigo}. ${CONEXION ? 'La sala tiene que estar abierta en la pantalla de tu amigo.' : 'Ábrela en otra ventana de este navegador y déjala a la vista.'}`,
    llena: 'En esa sala ya hay dos magos.',
    version: 'Uno de los dos tiene otra versión del juego. Cierren la página y vuelvan a abrirla.',
    seFue: `${nombre} se fue de la sala.`,
    tardaste: 'Estuviste fuera mucho tiempo y la sala se cerró.',
  }[motivo] ?? 'La sala se cerró.';
}

async function copiar(texto) {
  try { await navigator.clipboard.writeText(texto); return true; } catch { /* sin permiso: a la antigua */ }
  const t = document.createElement('textarea');
  t.value = texto;
  t.style.cssText = 'position:fixed;opacity:0;font-size:16px';
  document.body.append(t);
  t.select();
  let listo = false;
  try { listo = document.execCommand('copy'); } catch { /* no se puede */ }
  t.remove();
  return listo;
}

const REPOSO = 350; // como en "montar": el segundo toque de un doble toque no aprieta lo que acaba de salir

// Una sola pantalla con cuatro vistas: 'inicio', 'espera' (abrió la sala), 'busca' (entró con
// un código) y 'juntos'. Qué pasa con la sala lo decide la escena.
export function pantallaAmigo({ alAbrir, alEntrar, alCancelar, alVolver }) {
  const raiz = montar('amigos', `
    <button class="redondo" id="volver" type="button" aria-label="Volver a los rivales">${ICONO.atras}</button>
    <header><h2>Retar a un amigo</h2><p>Por puro orgullo: sin monedas</p></header>
    <div class="pareja">
      <div class="nicho"><img src="${foto(yoMago())}" alt=""><b></b></div>
      <div class="nicho el-otro"><span class="duda" aria-hidden="true">?</span><img alt="" hidden><b>Tu amigo</b></div>
    </div>
    <div class="tablon">
      <div class="lentes" role="img">${'<i></i>'.repeat(LARGO_CODIGO)}</div>
      <p class="dato" role="status"></p>
      <div class="acciones en-espera"><button class="boton" type="button" id="copiar">Copiar enlace</button>${navigator.share ? '<button class="boton segundo" type="button" id="compartir">Compartir</button>' : ''}</div>
      <div class="acciones en-busca"><button class="boton segundo" type="button" id="cancelar">Cancelar</button></div>
      <button class="boton en-inicio" type="button" id="abrir">Abrir una sala</button>
      <form class="en-inicio" autocomplete="off">
        <label for="codigo">¿Te dieron un código?</label>
        <input id="codigo" type="text" placeholder="5 letras" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go">
        <button class="boton segundo" type="submit" id="entrar">Entrar</button>
      </form>
      ${CONEXION ? '' : '<p class="nota-red">Por ahora solo conecta dos ventanas de este mismo navegador.</p>'}
    </div>`);
  const $ = (s) => raiz.querySelector(s);
  const campo = $('#codigo');
  const lentes = $('.lentes');
  const dato = $('.dato');
  let cambio = 0;
  let enlace = '';
  let codigo = '';
  raiz.addEventListener('click', (ev) => { if (ev.timeStamp < cambio + REPOSO) { ev.preventDefault(); ev.stopPropagation(); } }, true);
  const ver = (vista, texto) => {
    if (raiz.dataset.vista) cambio = performance.now();
    raiz.dataset.vista = vista;
    dato.textContent = texto;
  };
  const ponerCodigo = (c) => {
    codigo = c;
    lentes.querySelectorAll('i').forEach((l, i) => { l.textContent = c[i]; });
    lentes.setAttribute('aria-label', `Código de la sala: ${[...c].join(' ')}`);
  };
  const INICIO = 'Uno abre la sala y el otro entra con el código.';
  $('.nicho b').textContent = partida.nombre;
  ver('inicio', INICIO);

  // Acepta el código en minúsculas, con espacios o dentro del enlace completo.
  campo.addEventListener('input', () => {
    campo.value = salaDelEnlace(campo.value.trim()) ?? campo.value.toUpperCase().replace(/[^A-ZÑ]/g, '').slice(0, LARGO_CODIGO);
  });
  $('form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    if (raiz.dataset.vista !== 'inicio') return;
    suena.boton();
    const c = limpiarCodigo(campo.value);
    if (!c) { dato.textContent = campo.value ? 'Ese código no es: son cinco letras, sin vocales.' : 'Escribe las cinco letras del código.'; campo.focus(); return; }
    campo.blur();
    alEntrar(c);
  });
  alTocar($('#abrir'), alAbrir);
  alTocar($('#cancelar'), () => { alCancelar(); ver('inicio', INICIO); });
  let hecho = false;
  alTocar($('#volver'), () => { if (hecho) return; hecho = true; quitar(raiz); alVolver(); });
  let relojCopia = null;
  alTocar($('#copiar'), async () => {
    const listo = await copiar(enlace);
    if (!raiz.isConnected || raiz.dataset.vista !== 'espera') return;
    if (!listo) { dato.textContent = 'No se pudo copiar. Díctale las cinco letras.'; return; }
    $('#copiar').textContent = '¡Copiado!';
    clearTimeout(relojCopia);
    relojCopia = setTimeout(() => { $('#copiar').textContent = 'Copiar enlace'; }, 1800);
  });
  if (navigator.share) alTocar($('#compartir'), () => { navigator.share({ title: 'Academia Trazaluz', text: `Te reto a un duelo de magos. El código es ${codigo}.`, url: enlace }).catch(() => {}); });

  return {
    raiz,
    esperar(c, url) { enlace = url; ponerCodigo(c); ver('espera', 'Pásale el código o el enlace. Esperando a que llegue…'); },
    buscar(c) { ponerCodigo(c); campo.value = c; ver('busca', 'Buscando la sala…'); },
    avisar(texto) { ver('inicio', texto); },
    llego(otro) {
      const nicho = $('.el-otro');
      nicho.querySelector('img').src = foto(otro);
      nicho.querySelector('img').hidden = false;
      nicho.querySelector('.duda').hidden = true;
      nicho.querySelector('b').textContent = otro.nombre;
      ver('juntos', `¡Llegó ${otro.nombre}!`);
    },
    cerrar() { quitar(raiz); },
  };
}

// ---------- Gestos ----------
const gestosHtml = () => `<div class="gestos" role="group" aria-label="Gestos">${Object.entries(GESTOS).map(([id, t]) => `<button type="button" data-gesto="${id}">${t}</button>`).join('')}</div>`;
// "alGesto(id)" dice si se pudo mandar: no se puede uno tras otro.
const oirGestos = (raiz, alGesto) => raiz.querySelectorAll('[data-gesto]').forEach((b) => b.addEventListener('click', () => {
  if (!alGesto(b.dataset.gesto)) { suena.sinLuz(); return; }
  suena.pasa();
  b.animate?.([{ transform: 'scale(.9)' }, { transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 220 });
}));

// En el duelo se abren tocando tu propia cara, en el tablero.
export function ponerGestos(tablero, alGesto) {
  const cara = tablero.mando.querySelector('.busto');
  const boton = Object.assign(document.createElement('button'), { type: 'button', className: 'charla' });
  boton.setAttribute('aria-label', 'Mandar un gesto');
  cara.replaceWith(boton);
  boton.append(cara);
  boton.insertAdjacentHTML('beforeend', `<span>${ICONO.charla}</span>`);
  tablero.mando.insertAdjacentHTML('beforeend', gestosHtml());
  const lista = tablero.mando.querySelector('.gestos');
  const abrir = (si) => { lista.hidden = !si; boton.setAttribute('aria-expanded', String(si)); };
  abrir(false);
  alTocar(boton, () => abrir(lista.hidden), 'pasa');
  oirGestos(lista, (id) => { const va = alGesto(id); if (va) abrir(false); return va; });
  return { cerrar: () => abrir(false) };
}

// ---------- Resultado ----------
// "motivo" es por qué se cerró la sala, si el duelo acabó por eso; "sigue" dice si todavía está
// abierta: sin ella no hay revancha.
export function pantallaResultadoAmigo({ r, rival, yo, motivo = null, sigue, alRevancha, alGesto, alOtro, alFaro }) {
  const nombre = nombreDe(rival);
  const conNota = r.gana && !motivo;
  const raiz = montar(`resultado con-amigo ${r.gana ? 'gana' : 'pierde'}`, `
    <header><h2></h2><p></p></header>
    <div class="campeon"><img src="${foto(r.gana ? yo : rival)}" alt=""><q hidden><span></span><cite></cite></q></div>
    <div class="panel" role="dialog" aria-label="Resultado">
      ${numerosHtml(r)}
      <p class="consejo"></p>
      ${gestosHtml()}
      <p class="dato" role="status"></p>
      <div class="acciones">
        <button class="boton segundo" type="button" id="otro">Otro rival</button>
        <button class="boton" type="button" id="revancha">Revancha</button>
      </div>
      <button class="enlace" type="button" id="al-faro">Volver al faro</button>
    </div>`);
  const $ = (s) => raiz.querySelector(s);
  const boton = $('#revancha');
  const dato = $('.dato');
  const dicho = $('.campeon q');
  $('h2').textContent = r.gana ? '¡Ganaste!' : r.empate ? 'Empate' : `Ganó ${nombre}`;
  if (conNota) $('header p').innerHTML = `${rangoDe(r.nota)}, <b class="nota-mago">0</b>`;
  else $('header p').textContent = motivo === 'seFue' ? `${nombre} se fue del duelo` : motivo ? 'Estuviste fuera mucho tiempo' : r.empate ? 'Ninguno cedió' : 'Se apagó tu luz';
  $('.consejo').textContent = motivo ? '' : r.consejo;
  dicho.querySelector('cite').textContent = nombre;
  dato.textContent = 'Entre amigos no hay monedas ni racha.';
  let hecho = false;
  const una = (accion) => () => { if (hecho) return; hecho = true; quitar(raiz); accion(); };
  const final = {
    dice(texto) {
      dicho.hidden = false;
      dicho.querySelector('span').textContent = texto;
      dicho.animate?.([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.05)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
      suena.pasa();
    },
    quiereOtra() {
      if (boton.disabled) return;
      dato.textContent = `${nombre} quiere la revancha.`;
      boton.classList.add('llama');
      suena.listo();
    },
    cerroSala(porque) {
      boton.disabled = true;
      boton.textContent = 'Revancha';
      boton.classList.remove('llama');
      raiz.querySelectorAll('[data-gesto]').forEach((b) => { b.disabled = true; });
      dato.textContent = `${porque} Para otro duelo, abran una sala nueva.`.trim();
    },
    cerrar: una(() => {}),
  };
  alTocar(boton, () => {
    if (hecho || boton.disabled) return;
    boton.disabled = true;
    boton.textContent = 'Esperando…';
    boton.classList.remove('llama');
    dato.textContent = `Falta que ${nombre} también quiera.`;
    alRevancha();
  });
  alTocar($('#otro'), una(alOtro));
  alTocar($('#al-faro'), una(alFaro));
  oirGestos(raiz, (id) => !hecho && alGesto(id));
  if (conNota) contar($('.nota-mago'), 0, r.nota, { espera: 350, dura: 800 });
  if (!sigue) final.cerroSala(motivo ? '' : porQueSeCerro('seFue', { nombre })); // con motivo, ya lo dice arriba
  return final;
}
