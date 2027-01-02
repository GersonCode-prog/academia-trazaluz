// El competitivo: la pantalla con las seis ligas, el aviso de que subiste y el cierre del mes.
import { LIGAS, RACHA } from '../datos/ligas.js';
import { NIVELES } from '../datos/pase.js';
import { MODOS } from '../nucleo/modos.js';
import { modoLiga, puesto, sigue } from '../nucleo/liga.js';
import { nombreMes } from '../nucleo/dias.js';
import { partida, guardar } from '../nucleo/guardado.js';
import { suena, vibrar } from '../sonido/sonido.js';
import { $ } from './marco.js';
import { emblema, enLista, ico, luz, lucesDe, premio, tope } from './piezas.js';
import { alDia } from './misiones.js';
import { muestraRopa, plazo } from './pase.js';

const paga = (g) => enLista([{ t: 'sobre', n: g.sobres }, { t: 'monedas', n: g.monedas }].map((c) => premio(c)[1]));
export function pantallaLiga(app) {
  alDia(); const q = partida.liga, g = puesto(q.l), s = sigue(q.l), alta = puesto(q.mejor), modo = modoLiga();
  $('#capa').innerHTML = `<section class="pantalla competir"><i class="haces"></i>${tope('Competitivo', `<span class="plazo">${plazo(q.mes)}</span>`)}
    <div class="mi-puesto p-${g.id}">${emblema(g.id)}<h2 class="contorno">${g.texto}</h2>${lucesDe(g)}<p>${s ? `${s.faltan === 1 ? 'Te falta 1 luz' : `Te faltan ${s.faltan} luces`} para ${s.texto}` : 'Ya estás en lo más alto. Sigue sumando luces.'}</p></div>
    <div class="gradas">${LIGAS.map((x, i) => `<div class="grada ${i < g.i ? 'ya' : i === g.i ? 'aqui' : 'no'}" style="--alto:${i}">${emblema(x.id)}<span><b>${x.nombre}</b></span></div>`).join('')}</div>
    <ul class="reglas"><li>Ganas <b>+1</b>${luz}</li><li>Pierdes <b>−1</b>${luz}</li><li>${RACHA} seguidas <b>+2</b>${luz}</li><li>Todos al mismo nivel</li></ul>
    <div class="bajo"><div class="bote">${ico('sobre', '')}<span><small>Al terminar ${nombreMes(q.mes)}, por ${alta.nombre}</small><b>${paga(alta)}</b></span></div><button class="banderin" id="b-liga"><span>Jugar<small>Hoy: ${MODOS[modo].nombre}</small></span></button></div></section>`; app.ocultarInicio();
  $('#b-liga').addEventListener('click', () => { if (alDia()) return pantallaLiga(app); partida.modo = 'liga'; guardar(); app.jugar(); });
}

const abre = (clase, html) => { const v = document.createElement('div'); v.className = `velo lleno ${clase}`; v.innerHTML = `<div class="rayos"></div><div class="centro entra" role="dialog" aria-modal="true">${html}</div>`; $('#capa').append(v); return v; };
// Subiste de paso o de liga: el emblema en grande. Se quita con un toque.
export function subeLiga(r) {
  const g = r.ahora, v = abre(`sube-l${r.liga ? ' nueva' : ''}`, `${emblema(g.id)}<h2 class="contorno">${r.liga ? `¡Llegaste a ${g.nombre}!` : `¡${g.texto}!`}</h2><p>${r.liga ? `Este mes ya no bajas de aquí. Premio: ${paga(g)}.` : 'Subiste un paso'}</p>`); suena(r.liga ? 'mago' : 'sube'); vibrar(r.liga ? [30, 40, 60, 40, 120] : [20, 30, 50]);
  v.addEventListener('click', () => v.remove()); setTimeout(() => v.remove(), r.liga ? 5200 : 2400);
}
// La primera vez que se abre.
export function seAbrio(app) { const v = abre('abre-l', `${emblema('chispa')}<h2 class="contorno">¡Se abrió el Competitivo!</h2><p>Gana batallas, junta luces y sube de Chispa a Aurora. Todos pelean al mismo nivel y cada mes hay premio.</p><div class="acciones"><button class="banderin claro chico" data-no><span>Después</span></button><button class="banderin" data-si><span>Ver</span></button></div>`); suena('mago'); $('[data-no]', v).addEventListener('click', () => v.remove()); $('[data-si]', v).addEventListener('click', () => pantallaLiga(app)); }
// Lo que dejó el mes que terminó. Se guarda en la partida hasta que se ve.
export function cierraMes(app) {
  const c = partida.cierre, l = c.liga, g = l && puesto(l.mejor), dados = Array.isArray(c.dados) ? c.dados : [], ropa = dados.filter((x) => x?.t === 'ropa' && partida.magos[x.mago]), suma = {}; for (const x of dados) if (x?.n && x.t !== 'ropa') suma[x.t] = (suma[x.t] || 0) + x.n;
  const v = abre('cierre', `<h2 class="contorno">Terminó ${nombreMes(c.mes)}</h2><div class="dos">${g ? `<div>${emblema(g.id)}<b>${g.texto}</b><small>Tu liga más alta</small><span>${paga(l)}</span></div>` : ''}<div>${ico('pase', '')}<b>Nivel ${c.nivel} de ${NIVELES}</b><small>Tu pase</small><span>${Object.keys(suma).length ? `Te guardamos ${enLista(Object.entries(suma).map(([t, n]) => premio({ t, n })[1]))}` : 'Cobraste todos tus premios'}</span></div></div><button class="banderin" data-si><span>Empezar ${nombreMes(partida.pase.mes)}</span></button>`); suena('gana');
  $('[data-si]', v).addEventListener('click', () => { partida.cierre = null; guardar(); v.remove(); ropa.forEach((x) => muestraRopa(app, x)); }); $('[data-si]', v).focus();
}
