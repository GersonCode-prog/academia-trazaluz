// Las misiones de hoy: verlas, cobrarlas, cambiar una e ir a jugarla.
import { MISIONES, PAGO_LUCES, PAGO_MISION } from '../datos/misiones.js';
import { avanceMision, cambiar, cobrar, cumplida, puedeCambiar, renovar, textoMision } from '../nucleo/misiones.js';
import { faltaParaManana } from '../nucleo/dias.js';
import { partida, guardar } from '../nucleo/guardado.js';
import { suena, vibrar } from '../sonido/sonido.js';
import { $, $$, miles } from './marco.js';
import { bolsa, calma, cuenta, dibujoMision, ico, svg, tope } from './piezas.js';
import { avisa, confirmar, inicio } from './menus.js';

// Si cambió la fecha salen tres nuevas y se paga lo que quedó cumplido sin cobrar.
export function alDia() {
  const r = renovar(partida); if (!r) return false; guardar();
  if (r.monedas || r.comodines) avisa(`Misiones ${r.ayer ? 'de ayer' : 'anteriores'}: +${miles(r.monedas)} monedas${r.comodines ? ` y +${r.comodines} comodines` : ''}`, 4200);
  return true;
}
const falta = () => { const m = Math.max(1, Math.ceil(faltaParaManana() / 6e4)), h = Math.floor(m / 60); return `Nuevas en ${h ? `${h} h ` : ''}${m % 60 || !h ? `${m % 60} min` : ''}`.trim(); };
export const barraMision = (x, va = x.va) => `<span class="barra"><i style="width:${(va / MISIONES[x.k].meta) * 100}%"></i><b>${avanceMision({ ...x, va })}</b></span>`;

function tarjeta(m, i, clase = '') {
  const lista = cumplida(m); return `<div class="mision ${m.cobrada ? 'hecha' : lista ? 'lista' : ''} ${clase}" data-i="${i}">${dibujoMision(m)}<h2>${textoMision(m, partida.ajustes.trazo)}</h2>${barraMision(m)}<span class="paga">${ico('moneda')}${PAGO_MISION}</span>${m.cobrada ? '<strong>¡Hecha!</strong>' : lista ? '<button class="banderin chico" data-cobra data-mudo="1"><span>Cobrar</span></button>' : '<button class="banderin chico mar" data-va><span>Ir</span></button>'}${puedeCambiar(partida, i) ? `<button class="cambia" aria-label="Cambiar esta misión">${svg.cambia}</button>` : ''}</div>`;
}
let reloj;
export function pantallaMisiones(app, nueva = -1) {
  alDia(); const q = partida.misiones; $('#capa').innerHTML = `<section class="pantalla fondo misiones${calma() ? ' quieta' : ''}">${tope('Misiones de hoy')}${bolsa()}<div class="tres-mis">${q.lista.map((m, i) => tarjeta(m, i, nueva < 0 ? 'entra' : nueva === i ? 'llega' : '')).join('')}</div>
    <aside class="luces${q.luces ? ' si' : ''}"><h2>Las tres luces</h2>${ico('faro', '')}<div class="focos">${q.lista.map((m) => `<i class="${m.cobrada ? 'si' : ''}"></i>`).join('')}</div><p class="dan">${ico('comodin')}${PAGO_LUCES} comodines</p><p class="nuevas">${falta()}</p></aside></section>`; app.ocultarInicio();
  clearInterval(reloj); reloj = setInterval(() => { const n = $('.misiones .nuevas'); if (!n) clearInterval(reloj); else if (!$('.velo') && alDia()) pantallaMisiones(app); else n.textContent = falta(); }, 5000);
  $('.tres-mis').addEventListener('click', (e) => { // una sola escucha: las tarjetas se vuelven a pintar al cobrar
    const b = e.target.closest('button'), c = b?.closest('.mision'); if (!c) return; const i = +c.dataset.i; if (alDia()) return pantallaMisiones(app); if (b.matches('[data-cobra]')) cobra(app, c, i); else if (b.matches('[data-va]')) ir(i); else if (b.matches('.cambia')) confirmar('¿Cambiar esta misión?', `${partida.misiones.lista[i].va ? `Llevas ${avanceMision(partida.misiones.lista[i])} y la nueva empieza de cero. ` : ''}Puedes cambiar una al día.`, 'Cambiar', () => { if (alDia() || !cambiar(partida, i)) return pantallaMisiones(app); guardar(); suena('carta'); pantallaMisiones(app, i); });
  });
}
// Deja puesto el modo o el mago que pide y vuelve al inicio, listo para tocar Jugar.
function ir(i) { const m = partida.misiones.lista[i], { modo } = MISIONES[m.k]; if (modo) partida.modo = modo; if (m.mago) partida.mago = m.mago; guardar(); inicio(); }
function cobra(app, c, i) {
  const mo = partida.monedas, co = partida.comodin, r = cobrar(partida, i); if (!r) return; guardar(); suena(r.luces ? 'mago' : 'compra'); vibrar(r.luces ? [30, 40, 80] : 25);
  c.outerHTML = tarjeta(partida.misiones.lista[i], i, 'salta'); $$('.focos i')[i].classList.add('si'); cuenta($('#s-monedas'), mo, partida.monedas); if (!r.luces) return;
  cuenta($('#s-comodin'), co, partida.comodin); $('.luces').classList.add('si'); setTimeout(() => { if ($('.misiones')) inicio(); if ($('.inicio')) { app.inicio3d.festeja(); avisa(`¡Las tres luces! +${r.comodines} comodines`, 3200); } }, 900);
}

// ---------- En el resultado de la batalla ----------
// Las dos que más avanzaron. La barra crece de lo que llevaba a lo nuevo y la cumplida se enciende.
export const tiraMisiones = (l) => (l.length ? `<button class="tira entra${calma() ? ' quieta' : ''}" aria-label="Ver las misiones de hoy">${l.slice(0, 2).map((x) => `<span class="caja">${dibujoMision(x)}${barraMision(x, calma() ? x.va : x.antes)}<strong>¡Lista!</strong></span>`).join('')}</button>` : '');
export function animaTira(l, suenaAl) {
  const t = $('.tira'); if (!t) return; const q = l.slice(0, 2), cajas = $$('.caja', t), pon = (x, c) => { $('.barra i', c).style.width = `${(x.va / x.meta) * 100}%`; $('.barra b', c).textContent = avanceMision(x); }, enciende = () => { if (!t.isConnected) return; q.forEach((x, i) => cajas[i].classList.toggle('lista', x.cumplida)); if (suenaAl) suena('mision', { vol: 0.8 }); };
  if (calma()) return enciende(); setTimeout(() => q.forEach((x, i) => pon(x, cajas[i])), 450); setTimeout(enciende, 1300);
}
