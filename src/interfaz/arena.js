// Menús del duelo de magos: elegir rival y hechizos, presentación y resultado.
import { alTocar, contar, figura, ICONO, montar, quitar } from './capa.js';
import { gananciaHtml, moverGanancia } from './duelo.js';
import { imagenHechicero } from '../arte/cargar.js';
import { HECHIZO_FIJO, HECHIZOS, HECHIZOS_DE_MAGO } from '../datos/hechizos.js';
import { PERSONAJES } from '../datos/personajes.js';
import { VARITAS } from '../datos/varitas.js';
import { NIVELES } from '../nucleo/bot.js';
import { cambiarHechizo, extrasPuestos, hechizosFuera, misDuelos, misHechizos, partida, ropaPuesta, sabeHechizo } from '../nucleo/guardado.js';

export const foto = (m) => imagenHechicero(m.id, m.ropa, { varita: m.varita, accesorios: m.accesorios });
export const nombreDe = (m) => m.nombre ?? PERSONAJES[m.id].nombre; // los amigos traen el suyo
export const yoMago = () => ({ id: partida.personaje, ropa: ropaPuesta(), ...extrasPuestos() });

// Las figuras de unos hechizos, en fila y cada una de su color.
const figuras = (ids) => `<span class="trazos">${ids.map((id) => `<i style="--c:${HECHIZOS[id].css}">${figura(HECHIZOS[id].figura)}</i>`).join('')}</span>`;
const nombrar = (ids) => ids.map((id) => HECHIZOS[id].nombre).join(', ');

// Los tres rivales y uno sorpresa. "elegido" es la posición marcada al abrir. Con
// "verHechizos" se abre de una vez la ventana de los cuatro hechizos.
export function pantallaRivales({ rivales, elegido = 0, verHechizos = false, alElegir, alVolver, alAprender, alAmigo }) {
  let cual = elegido;
  const { ganados, racha, mejorRacha } = misDuelos();
  const cuenta = racha > 1 ? `Llevas ${racha} victorias seguidas` : ganados ? `${ganados} ${ganados === 1 ? 'duelo ganado' : 'duelos ganados'}${mejorRacha > 1 ? `, mejor racha: ${mejorRacha}` : ''}` : 'Elige a tu rival';
  const tarjetas = [
    ...rivales.map((r) => ({ html: `<img src="${foto(r)}" alt="">`, nombre: PERSONAJES[r.id].nombre, texto: `${NIVELES[r.nivel].nombre}, ${NIVELES[r.nivel].pago} monedas`, clase: r.nivel })),
    { html: '<span class="duda" aria-hidden="true">?</span>', nombre: 'Sorpresa', texto: 'Al azar, paga 20 más', clase: 'sorpresa' },
  ];
  const raiz = montar('rivales', `
    <button class="redondo" id="volver" type="button" aria-label="Volver al faro">${ICONO.atras}</button>
    <button id="retar" type="button">${ICONO.amigos}<span>Retar a un amigo</span></button>
    <header><h2>Duelo de magos</h2><p>${cuenta}</p></header>
    <div class="retadores" role="group" aria-label="Rivales">${tarjetas.map((t, i) => `
      <button type="button" class="retador ${t.clase}" data-i="${i}" aria-pressed="false">
        <span class="pose">${t.html}</span><b>${t.nombre}</b><small>${t.texto}</small>
      </button>`).join('')}
    </div>
    <div class="acciones">
      <button class="boton segundo" type="button" id="hechizos"></button>
      <button class="boton" type="button" id="listo">¡A duelo!</button>
    </div>`);
  const boton = raiz.querySelector('#hechizos');
  const pintarBoton = () => {
    boton.innerHTML = `${figuras(misHechizos())}<span>Hechizos</span>${hechizosFuera().every(sabeHechizo) ? '' : '<em>Nuevo</em>'}`;
    boton.setAttribute('aria-label', `Tus hechizos: ${nombrar(misHechizos())}. Cambiar.`);
  };
  let ventana = null;
  const abrir = () => {
    if (ventana?.isConnected) return;
    ventana = pantallaHechizos({ rival: rivales[cual], alCerrar: pintarBoton, alAprender: () => una(() => alAprender(cual))() });
  };
  const botones = [...raiz.querySelectorAll('.retador')];
  const marcar = () => botones.forEach((b, i) => b.setAttribute('aria-pressed', String(i === cual)));
  botones.forEach((b, i) => alTocar(b, () => { cual = i; marcar(); }, 'pasa'));
  let hecho = false;
  const una = (accion) => () => { if (hecho) return; hecho = true; quitar(raiz); accion(); };
  alTocar(raiz.querySelector('#listo'), una(() => alElegir(cual < rivales.length ? rivales[cual] : null, cual)));
  alTocar(raiz.querySelector('#volver'), una(alVolver));
  alTocar(raiz.querySelector('#retar'), una(alAmigo));
  alTocar(boton, abrir);
  marcar();
  pintarBoton();
  if (verHechizos) abrir();
  return raiz;
}

// Los cuatro hechizos que se llevan: Chispa va siempre, y de los demás se queda uno. Al tocar
// uno de los que van, cambia de lugar con el que se había quedado, así que siempre hay cuatro.
function pantallaHechizos({ rival, alCerrar, alAprender }) {
  const sabe = HECHIZOS_DE_MAGO.every(sabeHechizo);
  const raiz = montar('velo hechizos', `
    <div class="panel" role="dialog" aria-label="Tus hechizos">
      <h2>Tus hechizos</h2>
      <p class="dato" aria-live="polite"></p>
      <div class="cartas" role="group" aria-label="Hechizos">${HECHIZOS_DE_MAGO.map((id) => {
    const h = HECHIZOS[id];
    return `<button type="button" class="carta${id === HECHIZO_FIJO ? ' fija' : ''}" data-id="${id}" style="--c:${h.css}">${figura(h.figura)}<b>${h.nombre}</b><small>${h.contraMago}</small><em></em></button>`;
  }).join('')}</div>
      <p class="trae">${rival ? `${PERSONAJES[rival.id].nombre} trae ${figuras(rival.hechizos)}` : 'No se sabe qué trae tu rival'}</p>
      <div class="acciones">${sabe ? '' : '<button class="boton" type="button" id="aprender">Aprender Lazo</button>'}<button class="boton${sabe ? '' : ' segundo'}" type="button" id="cerrar">Listo</button></div>
    </div>`);
  const dato = raiz.querySelector('.dato');
  const cartas = [...raiz.querySelectorAll('.carta')];
  const pintar = () => {
    const van = misHechizos();
    for (const c of cartas) {
      const { id } = c.dataset;
      const va = van.includes(id);
      c.setAttribute('aria-pressed', String(va));
      c.querySelector('em').textContent = id === HECHIZO_FIJO ? 'Va siempre' : va ? '' : sabeHechizo(id) ? 'Se queda' : 'Nuevo';
    }
  };
  const invitar = () => `Llevas cuatro. Toca el que quieras cambiar por ${HECHIZOS[hechizosFuera()[0]].nombre}.`;
  dato.textContent = sabe ? invitar() : 'Hay uno nuevo: Lazo. La maestra te lo enseña en el salón.';
  cartas.forEach((c) => alTocar(c, () => {
    const { id } = c.dataset;
    const [fuera] = hechizosFuera();
    if (id === HECHIZO_FIJO) dato.textContent = 'Chispa va siempre: sin ella no hay choque de luz.';
    else if (!sabeHechizo(fuera)) dato.textContent = 'Cuando aprendas Lazo podrás cambiarlo por otro.';
    else if (id === fuera) dato.textContent = invitar();
    else if (cambiarHechizo(id, fuera)) dato.textContent = `Ahora llevas ${HECHIZOS[fuera].nombre}. ${HECHIZOS[id].nombre} se queda.`;
    pintar();
  }, 'pasa'));
  let hecho = false;
  const una = (accion) => () => { if (hecho) return; hecho = true; quitar(raiz); accion(); };
  alTocar(raiz.querySelector('#cerrar'), una(alCerrar));
  const aprender = raiz.querySelector('#aprender');
  if (aprender) alTocar(aprender, una(alAprender));
  pintar();
  return raiz;
}

// Los dos magos frente a frente. Se quita sola; tocar la salta. Se resuelve al terminar.
export function presentar(rival, yo, ms = 2300) {
  return new Promise((resolver) => {
    const raiz = montar('frente-a-frente', `
      <div class="lado de-rival" style="--v:${VARITAS[rival.varita].css}"><img src="${foto(rival)}" alt=""><p><b></b><small>Varita de ${VARITAS[rival.varita].nombre}</small>${rival.saludo ? `<em>${rival.saludo}</em>` : ''}</p></div>
      <div class="lado de-yo" style="--v:${VARITAS[yo.varita].css}"><img src="${foto(yo)}" alt=""><p><b></b><small>Varita de ${VARITAS[yo.varita].nombre}</small></p></div>
      <i class="raya" aria-hidden="true"></i><span class="versus" aria-hidden="true">VS</span>`, { reposo: 500 });
    for (const [donde, nombre] of [['.de-yo b', partida.nombre], ['.de-rival b', nombreDe(rival)]]) {
      const b = raiz.querySelector(donde);
      b.textContent = nombre;
      b.style.setProperty('--letras', String(Math.max(6, nombre.length))); // los nombres largos, más chicos
    }
    let hecho = false;
    const salir = () => { if (hecho) return; hecho = true; clearTimeout(reloj); quitar(raiz); resolver(); };
    const reloj = setTimeout(salir, ms);
    raiz.addEventListener('click', salir);
  });
}

export const rangoDe = (nota) => (nota >= 90 ? 'Sobresaliente' : nota >= 76 ? 'Notable' : nota >= 60 ? 'Bien' : 'Aprobado');
export const numerosHtml = (r) => `<dl>
        <div><dt>Precisión</dt><dd>${r.precision}%</dd></div>
        <div><dt>Choques</dt><dd>${r.choques} de ${r.deChoques}</dd></div>
        <div><dt>Vida final</dt><dd>${r.vida}%</dd></div>
        <div><dt>Mejor cadena</dt><dd>${r.cadena}</dd></div>
      </dl>`;

// Resultado: quién ganó, los números del duelo y las monedas.
export function pantallaResultado({ r, rival, yo, pago, tienes, alRevancha, alOtro, alFaro, alMeta }) {
  const nombre = PERSONAJES[rival.id].nombre;
  const quien = r.gana ? yo : rival;
  const titulo = r.gana ? '¡Ganaste!' : r.empate ? 'Empate' : `Ganó ${nombre}`;
  const raiz = montar(`resultado ${r.gana ? 'gana' : 'pierde'}`, `
    <header><h2>${titulo}</h2><p>${r.gana ? `${rangoDe(r.nota)}, <b class="nota-mago">0</b>` : 'Se apagó tu luz'}</p></header>
    <div class="campeon"><img src="${foto(quien)}" alt=""><q>${r.gana ? rival.pierde : rival.gana}<cite>${nombre}</cite></q></div>
    <div class="panel" role="dialog" aria-label="Resultado">
      ${numerosHtml(r)}
      ${gananciaHtml(pago, tienes, (n) => (rival.sorpresa ? `Con ${n} de premio sorpresa y racha` : `Con ${n} por tu racha`))}
      <p class="consejo"></p>
      <div class="acciones">
        <button class="boton segundo" type="button" id="otro">Otro rival</button>
        <button class="boton" type="button" id="revancha">Revancha</button>
      </div>
      <button class="enlace" type="button" id="al-faro">Volver al faro</button>
    </div>`);
  raiz.querySelector('.consejo').textContent = r.consejo;
  let hecho = false;
  const una = (accion) => () => { if (hecho) return; hecho = true; quitar(raiz); accion(); };
  alTocar(raiz.querySelector('#revancha'), una(alRevancha));
  alTocar(raiz.querySelector('#otro'), una(alOtro));
  alTocar(raiz.querySelector('#al-faro'), una(alFaro));
  const nota = raiz.querySelector('.nota-mago');
  if (nota) contar(nota, 0, r.nota, { espera: 350, dura: 800 });
  moverGanancia(raiz, pago, tienes, { espera: nota ? 1150 : 350, alMeta });
  return raiz;
}
