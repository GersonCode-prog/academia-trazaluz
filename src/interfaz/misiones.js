// Las misiones fuera de su pantalla: ponerlas al día y la tira que sale en el resultado.
import { avanceMision, defMision } from '../nucleo/misiones.js';
import { ponAlDia } from '../nucleo/calendario.js';
import { partida, guardar } from '../nucleo/guardado.js';
import { suena } from '../sonido/sonido.js';
import { $, $$, miles } from './marco.js';
import { calma, dibujoMision } from './piezas.js';
import { avisa } from './menus.js';

// Si cambió la fecha salen misiones nuevas y se paga lo que quedó cumplido sin cobrar. Devuelve si algo cambió.
export function alDia() {
  const r = ponAlDia(partida); if (!r) return false; guardar(); const a = r.ayer;
  if (a && (a.monedas || a.comodines)) avisa(`Misiones ${a.ayer ? 'de ayer' : 'anteriores'}: +${miles(a.monedas)} monedas${a.comodines ? ` y +${a.comodines} comodines` : ''}`, 4200);
  return true;
}
export const barraMision = (x, va = x.va) => `<span class="barra"><i style="width:${(va / defMision(x.k).meta) * 100}%"></i><b>${avanceMision({ ...x, va })}</b></span>`;

// Las dos que más avanzaron. La barra crece de lo que llevaba a lo nuevo y la cumplida se enciende.
export const tiraMisiones = (l) => (l.length ? `<button class="tira entra${calma() ? ' quieta' : ''}" aria-label="Ver las misiones en el pase">${l.slice(0, 2).map((x) => `<span class="caja">${dibujoMision(x)}${barraMision(x, calma() ? x.va : x.antes)}<strong>¡Lista!</strong></span>`).join('')}</button>` : '');
export function animaTira(l, suenaAl) {
  const t = $('.tira'); if (!t) return; const q = l.slice(0, 2), cajas = $$('.caja', t), pon = (x, c) => { $('.barra i', c).style.width = `${(x.va / x.meta) * 100}%`; $('.barra b', c).textContent = avanceMision(x); }, enciende = () => { if (!t.isConnected) return; q.forEach((x, i) => cajas[i].classList.toggle('lista', x.cumplida)); if (suenaAl) suena('mision', { vol: 0.8 }); };
  if (calma()) return enciende(); setTimeout(() => q.forEach((x, i) => pon(x, cajas[i])), 450); setTimeout(enciende, 1300);
}
