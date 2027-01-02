// Pedacitos de pantalla que se usan en varios lados.
import { CATEGORIAS, MAGOS, PODERES } from '../datos/magos.js';
import { SKINS } from '../datos/skins.js';
import { figuraSvg } from '../datos/figuras.js';
import { partida } from '../nucleo/guardado.js';
import { puedeSubir } from '../nucleo/progreso.js';
import { defMision } from '../nucleo/misiones.js';
import { limpio, miles } from './marco.js';
export const img = (n, c = 'ico', alt = '') => `<img class="${c}" src="./imagenes/${n}.webp" alt="${alt}" draggable="false">`;
export const ico = (n, c = 'ico') => img(`i-${n}`, c);
export const svg = { listo: '<svg class="listo-v" viewBox="0 0 24 24" aria-hidden="true"><path d="m4 12.5 5.5 5.5L20 6.5" fill="none" stroke="currentColor" stroke-width="4.5"/></svg>', volver: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8" fill="none" stroke="currentColor" stroke-width="4.5"/></svg>', ajustes: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h10M19 7h2M3 17h2M11 17h10" stroke="currentColor" stroke-width="3.2"/><rect x="13" y="3.5" width="5" height="7" fill="currentColor"/><rect x="5.5" y="13.5" width="5" height="7" fill="currentColor"/></svg>', izq: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8" fill="none" stroke="currentColor" stroke-width="5"/></svg>', der: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 8 8-8 8" fill="none" stroke="currentColor" stroke-width="5"/></svg>', pausa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4v16M16 4v16" stroke="currentColor" stroke-width="5"/></svg>', cambia: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.6 10.4a7.6 7.6 0 0 1 13.2-3.6M19.4 13.6a7.6 7.6 0 0 1-13.2 3.6" fill="none" stroke="currentColor" stroke-width="3"/><path d="M20.6 2.6v7.2h-7.2zM3.4 21.4v-7.2h7.2z" fill="currentColor"/></svg>', mira: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6.5" fill="none" stroke="#fff" stroke-width="2.6"/><path d="M12 1.5v6M12 16.5v6M1.5 12h6M16.5 12h6" stroke="#fff" stroke-width="2.6"/></svg>' };
export const figura = (f, c = 'fig') => `<svg class="${c}" viewBox="0 0 100 80" aria-hidden="true"><path d="${figuraSvg(f, 100, 80, 12)}"/></svg>`;
export const fotoDe = (id, skin = 'base') => (skin === 'base' ? id : `${id}-${skin}`);
export const tope = (t, extra = '') => `<div class="tope"><button class="volver" data-ir="inicio" aria-label="Volver">${svg.volver}</button><h1>${t}</h1>${extra}</div>`;
export const bolsa = (mas = '') => `<div class="bolsa"><span class="saldo" title="Monedas">${ico('moneda')}<span id="s-monedas">${miles(partida.monedas)}</span></span><span class="saldo" title="Fichas comodín">${ico('comodin')}<span id="s-comodin">${miles(partida.comodin)}</span></span>${mas}</div>`;
// Altura de la foto para que se vea la cara de cada mago en un cuadrito.
const CARA = { bruno: '-14%', tadeo: '-34%', nima: '-44%', coralia: '-26%', fanal: '-26%', lua: '-24%' };
export const cara = (id, skin) => `<span class="cara" style="--cm:${MAGOS[id].color};--ct:${CARA[id]}">${img(fotoDe(id, skin), '')}</span>`;
export const dibujoMision = (m) => (m.mago ? cara(m.mago, partida.magos[m.mago]?.skin || 'base') : ico(defMision(m.k).dibujo, ''));
export const nombreSkin = (id, k) => (k === 'maestra' ? MAGOS[id].maestra : SKINS[id][k].nombre);
// La categoría se ve en el marco, en el fondo y en la cinta con su nombre.
const cat = (id) => `cat c-${MAGOS[id].cat}`, cinta = (id) => `<span class="cinta">${CATEGORIAS[MAGOS[id].cat].nombre}</span>`;
export const etiquetaCat = (id) => `<em class="etiqueta c-${MAGOS[id].cat}">${CATEGORIAS[MAGOS[id].cat].nombre}</em>`;
export function cartaMago(id) {
  const m = partida.magos[id], b = MAGOS[id]; if (!m) return `<button class="carta-mago falta ${cat(id)} entra" data-mago="${id}" style="--cm:${b.color}">${img(id, 'foto')}${ico('candado', 'candado')}<span class="pie">${cinta(id)}<h3>${b.nombre}</h3><span class="rol">${b.papel}</span></span></button>`;
  const c = puedeSubir(partida, id); return `<button class="carta-mago ${cat(id)} entra${partida.mago === id ? ' puesto' : ''}" data-mago="${id}" style="--cm:${b.color}"><i class="brillo"></i>${img(fotoDe(id, m.skin), 'foto')}<span class="niv">${m.n}</span><span class="cop">${ico('copa')}${m.c}</span>${c.puede ? '<span class="sube">¡Puede subir!</span>' : ''}<span class="pie">${cinta(id)}<h3>${b.nombre}</h3><span class="rol">${b.papel}</span><span class="barra"><i style="width:${c.maximo ? 100 : Math.min(100, (m.f / c.f) * 100)}%"></i><b>${c.maximo ? 'Máximo' : `${m.f}/${c.f}`}</b></span></span></button>`;
}
// La carta para escoger un mago: al empezar y en el camino de premios.
export const cartaElige = (id, dato) => `<button class="carta-mago elige ${cat(id)} entra" ${dato}="${id}" style="--cm:${MAGOS[id].color}"><i class="brillo"></i>${img(id, 'foto')}<span class="pie">${cinta(id)}<h3>${MAGOS[id].nombre}</h3><span class="rol">${MAGOS[id].lema}</span></span></button>`;

// Las luces del competitivo y el dibujo de cada liga.
export const luz = '<svg class="luz" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0 12.6 7.4 20 10 12.6 12.6 10 20 7.4 12.6 0 10 7.4 7.4Z"/></svg>';
export const lucesDe = (g) => (g.paso ? `<i class="lleva" role="img" aria-label="${g.luces} de 3 luces">${[0, 1, 2].map((i) => `<b class="${i < g.luces ? 'si' : ''}">${luz}</b>`).join('')}</i>` : `<i class="lleva suma">${luz}${miles(g.luces)}</i>`);
export const emblema = (id, c = '') => img(`l-${id}`, c);

// Varias cosas en una frase: «3 sobres, 20 comodines y 250 monedas».
export const enLista = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l.at(-1)}`);
// Un premio del camino, del pase o del mes: [dibujo, texto].
const cuantos = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
export const premio = (c) => ({ monedas: () => [ico('moneda', ''), `${miles(c.n)} monedas`], comodin: () => [ico('comodin', ''), cuantos(c.n, 'comodín', 'comodines')], sobre: () => [ico('sobre', ''), cuantos(c.n, 'sobre', 'sobres')], mago: () => [ico('ficha', ''), 'Mago nuevo'], ropa: () => (c.skin ? [img(`${c.mago}-${c.skin}`, ''), nombreSkin(c.mago, c.skin)] : [ico('ropa', ''), 'Ropa sorpresa']) }[c.t]());
export const textoPoder = (k) => limpio(PODERES[k].texto);
// «Menos movimiento», del juego o del teléfono: los números y las barras aparecen ya puestos.
export const calma = () => partida.ajustes.reducido || matchMedia('(prefers-reduced-motion: reduce)').matches;
// Un saldo que sube contando durante medio segundo.
export function cuenta(el, de, a) { if (!el) return; const t0 = performance.now(), va = () => { const k = calma() ? 1 : Math.min(1, (performance.now() - t0) / 500); el.textContent = miles(de + (a - de) * (1 - (1 - k) ** 2)); if (k < 1 && el.isConnected) requestAnimationFrame(va); }; va(); }
