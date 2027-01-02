// El pase del mes: la fila de premios, las misiones de hoy y las de la semana.
import { MAGOS } from '../datos/magos.js';
import { MISIONES, PAGO_LUCES, PAGO_MISION, SEMANALES } from '../datos/misiones.js';
import { EXTRA, NIVELES, PREMIOS, PUNTOS, PUNTOS_DIA, PUNTOS_SEMANA } from '../datos/pase.js';
import { cambiar, cobrar, cumplida, puedeCambiar, textoMision } from '../nucleo/misiones.js';
import { cobrarNivel, cobrarSemana, cumplidaS, exclusivaDe, nivelesListos, nivelPase, vaPase } from '../nucleo/pase.js';
import { faltaParaManana, nombreMes, quedanDias } from '../nucleo/dias.js';
import { partida, guardar } from '../nucleo/guardado.js';
import { suena, vibrar } from '../sonido/sonido.js';
import { $, $$, limpio } from './marco.js';
import { bolsa, calma, cuenta, dibujoMision, enLista, ico, img, nombreSkin, premio, svg, tope } from './piezas.js';
import { avisa, ficha, inicio } from './menus.js';
import { alDia, barraMision } from './misiones.js';

const falta = () => { const m = Math.max(1, Math.ceil(faltaParaManana() / 6e4)), h = Math.floor(m / 60); return h ? `${h} h${m % 60 && h < 10 ? ` ${m % 60} min` : ''}` : `${m} min`; };
export const plazo = (mes) => { const d = quedanDias(mes); return d === 1 ? '<b>Último día</b>' : `Quedan <b>${d} días</b>`; };
const puntos = (n) => `<span>+${n}${ico('pase')}</span>`;

// Un renglón de misión. Cumplida se cobra con un toque; si no, el toque cuenta de qué va.
function renglon(m, i, dia) {
  const lista = dia ? cumplida(m) : cumplidaS(m); return `<button class="tarea ${m.cobrada ? 'hecha' : lista ? 'lista' : ''}" data-${dia ? 'dia' : 'semana'}="${i}" data-mudo="1"${m.cobrada ? ' disabled' : ''}>${dibujoMision(m)}<span class="que"><b>${textoMision(m, true)}</b>${barraMision(m)}</span><span class="da">${m.cobrada ? '<em>¡Hecha!</em>' : lista ? '<em>Cobrar</em>' : `${puntos(dia ? PUNTOS_DIA : PUNTOS_SEMANA)}${dia ? `<span>+${PAGO_MISION}${ico('moneda')}</span>` : ''}`}</span></button>`;
}
function paso(n) {
  const c = PREMIOS[n - 1], ex = c.t === 'exclusiva' ? { t: 'ropa', ...exclusivaDe(partida.pase.mes) } : c, [d, t] = premio(ex), ya = partida.pase.cobrados.includes(n), listo = !ya && n <= nivelPase(partida);
  return `<button class="paso ${ya ? 'ya' : listo ? 'listo' : ''}${['ropa', 'exclusiva'].includes(c.t) || n % 10 === 0 ? ' gordo' : ''}" data-nivel="${n}" data-mudo="1"${listo ? '' : ' tabindex="-1"'} aria-label="Nivel ${n}: ${t}"><span class="caja-p">${d}<b>${t}</b>${listo ? '<em>¡Tuyo!</em>' : ''}${ya ? svg.listo : ''}</span><i>${n}</i></button>`;
}
let reloj;
export function pantallaPase(app, { hasta, salta } = {}) {
  alDia(); const p = partida, q = p.misiones, n = nivelPase(p), lleno = n === NIVELES, va = vaPase(p), listos = nivelesListos(p), { mago, skin } = exclusivaDe(p.pase.mes), mia = p.magos[mago]?.skins.includes(skin); if (!p.vistos.pase) { p.vistos.pase = 1; guardar(); }
  $('#capa').innerHTML = `<section class="pantalla fondo pase${calma() ? ' quieta' : ''}">${tope(`Pase de ${nombreMes(p.pase.mes)}`, `<span class="plazo">${plazo(p.pase.mes)}</span>`)}${bolsa()}
    <button class="final-p" aria-label="Ver la ropa ${nombreSkin(mago, skin)}"><small>${mia ? '¡Ya es tuya!' : `Premio del nivel ${NIVELES}`}</small>${img(`${mago}-${skin}`, '')}<b>${nombreSkin(mago, skin)}</b><span>Ropa exclusiva de ${MAGOS[mago].nombre}</span></button>
    <div class="cuerpo-p"><div class="avance-p"><strong>${n}</strong><span class="barra"><i style="width:${(va / PUNTOS) * 100}%"></i><b>${va}/${PUNTOS}</b></span><strong class="sig">${lleno ? ico('moneda') : n + 1}</strong>${listos.length > 1 ? `<button class="banderin chico" data-todo data-mudo="1"><span>Cobrar ${listos.length}</span></button>` : ''}</div>
    <div class="fila-p">${PREMIOS.map((_, i) => paso(i + 1)).join('')}<div class="paso mas"><span class="caja-p">${ico('moneda', '')}<b>${EXTRA} monedas</b><small>cada nivel más</small></span><i>+</i></div></div>
    <div class="tareas"><div><h2>Misiones de hoy<span class="tres-l${q.luces ? ' si' : ''}" title="Cobra las tres">${q.lista.map((m) => `<i class="${m.cobrada ? 'si' : ''}"></i>`).join('')}${PAGO_LUCES}${ico('comodin')}</span><small><span class="si-cabe">Nuevas en </span><span class="nuevas">${falta()}</span></small></h2>${q.lista.map((m, i) => renglon(m, i, true)).join('')}</div><div><h2>De la semana<small>Nuevas el lunes</small></h2>${p.semana.lista.map((m, i) => renglon(m, i)).join('')}</div></div></div></section>`; app.ocultarInicio();
  const f = $('.fila-p'), meta = $(`[data-nivel="${listos[0] || Math.min(NIVELES, n + 1)}"]`); f.scrollLeft = hasta ?? Math.max(0, meta.offsetLeft - f.clientWidth * 0.36); if (salta) $$(salta).forEach((e) => e.classList.add('brinca-p'));
  clearInterval(reloj); reloj = setInterval(() => { const x = $('.pase .nuevas'); if (!x) clearInterval(reloj); else if (!$('.velo') && alDia()) pantallaPase(app, { hasta: $('.fila-p')?.scrollLeft }); else if (x.textContent !== falta()) x.textContent = falta(); }, 5000);
  $('.pase').addEventListener('click', (e) => { // una sola escucha: todo se vuelve a pintar al cobrar
    const b = e.target.closest('button'); if (!b) return; if (alDia()) return pantallaPase(app, { hasta: $('.fila-p')?.scrollLeft });
    if (b.matches('.final-p')) ficha({ id: mago, mira: skin }); else if (b.matches('[data-todo]')) cobraNiveles(app, nivelesListos(partida)); else if (b.dataset.nivel) tocaNivel(app, +b.dataset.nivel); else if (b.dataset.dia) tocaMision(app, +b.dataset.dia, true); else if (b.dataset.semana) tocaMision(app, +b.dataset.semana);
  });
}
// Vuelve a pintar sin mover la fila y deja que las monedas y los comodines suban contando.
function repinta(app, antes, salta) { const s = $('.fila-p')?.scrollLeft; pantallaPase(app, { hasta: s, salta }); cuenta($('#s-monedas'), antes.mo, partida.monedas); cuenta($('#s-comodin'), antes.co, partida.comodin); }
const saldo = () => ({ mo: partida.monedas, co: partida.comodin });

function tocaNivel(app, n) {
  if (nivelesListos(partida).includes(n)) return cobraNiveles(app, [n]); if (partida.pase.cobrados.includes(n)) return; const c = PREMIOS[n - 1]; suena('boton');
  if (c.t === 'exclusiva') { const { mago, skin } = exclusivaDe(partida.pase.mes); return ficha({ id: mago, mira: skin }); } avisa(c.t === 'ropa' ? `Nivel ${n}: una ropa del mercado que no tengas.` : `Se gana en el nivel ${n}. Las misiones dan los puntos.`);
}
function cobraNiveles(app, l) {
  const antes = saldo(), r = l.map((n) => cobrarNivel(partida, n)).filter(Boolean); if (!r.length) return; guardar(); const ropa = r.filter((c) => c.t === 'ropa'); suena(ropa.length ? 'mago' : 'compra'); vibrar(ropa.length ? [20, 40, 80] : 20); repinta(app, antes, l.map((n) => `[data-nivel="${n}"]`).join());
  const suma = {}; for (const c of r) if (c.t !== 'ropa') suma[c.t] = (suma[c.t] || 0) + c.n; const t = enLista(Object.entries(suma).map(([k, n]) => `+${premio({ t: k, n })[1]}`)); if (t) avisa(t); ropa.reverse().forEach((c) => muestraRopa(app, c));
}
// La ropa ganada, en grande, con la opción de ponérsela.
export function muestraRopa(app, c) {
  const v = document.createElement('div'); v.className = 'velo lleno ropa-n'; v.innerHTML = `<div class="rayos"></div><div class="cuadro-r entra" role="dialog" aria-modal="true">${img(`${c.mago}-${c.skin}`, '')}<div><small>${c.exclusiva ? 'Ropa exclusiva del pase' : 'Ropa nueva'}</small><h2 class="contorno">${nombreSkin(c.mago, c.skin)}</h2><p>${c.nuevo ? `¡Y ${MAGOS[c.mago].nombre} se une a la academia!` : `Para ${MAGOS[c.mago].nombre}`}</p><div class="acciones"><button class="banderin claro chico" data-no><span>Después</span></button><button class="banderin" data-si><span>Ponérsela</span></button></div></div></div>`; $('#capa').append(v);
  $('[data-no]', v).addEventListener('click', () => v.remove()); $('[data-si]', v).addEventListener('click', () => { partida.magos[c.mago].skin = c.skin; partida.mago = c.mago; guardar(); inicio(); app.inicio3d.festeja(); }); $('[data-si]', v).focus();
}
function tocaMision(app, i, dia) {
  const m = (dia ? partida.misiones : partida.semana).lista[i], lista = dia ? cumplida(m) : cumplidaS(m); if (m.cobrada) return; if (!lista) { suena('boton'); return cuentaDe(app, i, dia); }
  const antes = saldo(), r = dia ? cobrar(partida, i) : cobrarSemana(partida, i); if (!r) return; guardar(); suena(r.luces ? 'mago' : r.subio ? 'sube' : 'compra'); vibrar(r.luces || r.subio ? [30, 40, 80] : 25); repinta(app, antes, `[data-${dia ? 'dia' : 'semana'}="${i}"]${r.subio ? ', .avance-p' : ''}`);
  if (r.luces) avisa(`¡Las tres luces! +${PAGO_LUCES} comodines y tu faro brilla dorado hoy`, 3600); else if (r.extra) avisa(`¡Nivel de más! +${r.extra} monedas`); else if (r.subio) avisa(`¡Nivel ${nivelPase(partida)} del pase!`);
}
// De qué va una misión sin terminar, con «Ir» y, una vez al día, «Cambiar».
function cuentaDe(app, i, dia) {
  const m = (dia ? partida.misiones : partida.semana).lista[i], d = dia ? MISIONES[m.k] : SEMANALES[m.k], v = document.createElement('div'), puede = dia && puedeCambiar(partida, i); v.className = 'velo';
  v.innerHTML = `<div class="cuadro de-mision entra" role="dialog" aria-modal="true">${dibujoMision(m)}<h2>${limpio(textoMision(m))}</h2><div>${barraMision(m)}<p>${dia ? `Da ${PAGO_MISION} monedas y ${PUNTOS_DIA} puntos del pase.` : `Da ${PUNTOS_SEMANA} puntos del pase. Tienes hasta el domingo.`}${puede ? ` Puedes cambiar una al día${m.va ? ', y la nueva empieza de cero' : ''}.` : ''}</p></div><div class="acciones"><button class="banderin claro chico" data-cierra><span>Volver</span></button>${puede ? '<button class="banderin mar chico" data-cambia data-mudo="1"><span>Cambiar</span></button>' : ''}<button class="banderin chico" data-va><span>Ir a jugar</span></button></div></div>`; $('#capa').append(v);
  $('[data-cierra]', v).addEventListener('click', () => v.remove()); $('[data-cambia]', v)?.addEventListener('click', () => { v.remove(); if (!alDia() && cambiar(partida, i)) { guardar(); suena('carta'); } repinta(app, saldo(), `[data-dia="${i}"]`); });
  // Deja puesto el modo o el mago que pide y vuelve al inicio, listo para tocar Jugar.
  $('[data-va]', v).addEventListener('click', () => { if (d.modo) partida.modo = d.modo; if (m.mago) partida.mago = m.mago; guardar(); inicio(); }); $('[data-va]', v).focus();
}
