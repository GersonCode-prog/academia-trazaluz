// ¿Qué tan difícil se siente? Juega como lo haría una persona (toca para atacar, camina sin esquivar mucho)
// contra los rivales que tocarían con esas copas y ese nivel. Uso: node herramientas/reto.mjs [batallas] [semilla]
// Con «liga» al principio mide el competitivo: node herramientas/reto.mjs liga [batallas] [semilla]
import { Mundo, PASO } from '../src/nucleo/mundo.js';
import { Cerebro, piensan } from '../src/nucleo/bots.js';
import { MAPAS } from '../src/nucleo/mapas.js';
import { MAGOS, ORDEN, PODERES } from '../src/datos/magos.js';
import { GRADOS, grado, preparaBot, reto, retoLiga } from '../src/nucleo/rivales.js';
import { NIVEL_LIGA } from '../src/datos/ligas.js';
import { cobrarLiga, puesto, sinLiga } from '../src/nucleo/liga.js';
import { crearAzar } from '../src/nucleo/azar.js';

const mezcla = (a, b, t) => a + (b - a) * t;
// mano: 0 es alguien que nunca ha jugado, 1 es muy bueno.
export class Persona extends Cerebro {
  constructor(w, m, mano) { super(w, m); this.mano = mano; this.s = mano * 0.7; this.duda = 0; }
  piensa() {
    const { w, m, mano } = this, r = w.azar, { cargas, especial } = m; this.espera = mezcla(0.42, 0.15, mano) * r.entre(0.8, 1.25);
    m.cargas = m.especial = 0; super.piensa(); m.cargas = cargas; m.especial = especial; // camina como los demás, pero ataca a su manera
    this.duda -= this.espera; if (this.duda <= 0 && r() < (1 - mano) * 0.16) this.duda = r.entre(0.4, 1.2); if (this.duda > 0) { m.mx *= 0.1; m.mz *= 0.1; }
    const a = m.b.ataque, q = w.blanco(m, a.alcance + 1.5); if (!q) return; const va = (v, e) => { const d = w.adelanta(m, q, v), g = Math.atan2(d.x - m.x, d.z - m.z) + e * (r() + r() - 1); return [Math.sin(g), Math.cos(g), Math.hypot(d.x - m.x, d.z - m.z)]; };
    if (m.cargas >= 1 && r() < mezcla(0.5, 0.95, mano)) { const [x, z] = va(a.velocidad, mezcla(0.1, 0.03, mano)); m.apunta = { x, z }; w.atacar(m, x, z); }
    if (m.especial >= 1 && r() < mezcla(0.2, 0.8, mano)) { const p = PODERES[m.poder], [x, z, d] = va(p.velocidad || 12, 0.05); if (d < p.alcance + 2) w.lanzar(m, x, z, d / p.alcance, 0.75); }
  }
}
// luces: si viene, es una batalla del competitivo.
export function batalla({ mapa, mago, copas, nivel, mano, perdidas = 0, semilla, luces }) {
  const liga = luces !== undefined; if (liga) nivel = NIVEL_LIGA;
  const az = crearAzar(semilla), solo = MAPAS[mapa].modo === 'ultimo', r = liga ? retoLiga(luces) : reto({ copas, nivel, perdidas }), otros = az.revuelve(ORDEN.filter((i) => i !== mago));
  const bot = (id, equipo) => { const b = preparaBot(r, nivel, az, equipo === 0 && !solo, liga), p = MAGOS[id].poderes; return { id, equipo, poder: b.nivel >= 4 ? az.uno(p) : p[0], ...b }; }, yo = { id: mago, equipo: 0, nivel, poder: MAGOS[mago].poderes[0], jugador: true };
  const l = solo ? [yo, ...az.revuelve([...otros, ...otros.slice(0, 2)]).map((id, i) => bot(id, i + 1))] : [yo, bot(otros[0], 0), bot(otros[1], 0), ...az.revuelve(ORDEN).slice(0, 3).map((id) => bot(id, 1))];
  const w = new Mundo({ mapa, semilla, magos: l }), c = w.magos.map((m) => (m.jugador ? new Persona(w, m, mano) : new Cerebro(w, m))), m = w.magos[0];
  while (!w.fin && w.t < 260 && !(solo && !m.vivo)) { piensan(c, PASO, w.turno & 2); w.paso(); w.eventos.length = 0; }
  const lugar = solo ? (m.vivo ? 1 : m.lugar) : 0; return { gana: solo ? lugar <= 3 : w.fin?.gana === 0, empate: !solo && w.fin?.gana === -1, lugar, vence: m.cuenta.derrotas, cae: m.cuenta.caidas, t: w.t };
}
const MANOS = { 'nunca ha jugado': 0.1, 'le agarró la onda': 0.45, 'juega muy bien': 0.85 }, deModo = (modo) => Object.keys(MAPAS).filter((k) => MAPAS[k].modo === modo);
if (import.meta.url === `file://${process.argv[1]}` && process.argv[2] === 'liga') {
  const N = +process.argv[3] || 60, az = crearAzar(+process.argv[4] || 5), mapas = [...deModo('faro'), ...deModo('estrellas')], filas = {};
  for (const l of [0, 9, 18, 27, 36, 45, 65, 100]) { const r = retoLiga(l), f = (filas[l > 45 ? `Aurora, ${l - 45} luces` : puesto(l).texto] = { rivales: GRADOS[grado(r)].nombre }); for (const [n, mano] of Object.entries(MANOS)) { let si = 0; for (let i = 0; i < N; i++) si += batalla({ mapa: mapas[i % mapas.length], mago: ORDEN[i % 6], mano, luces: l, semilla: az.entero(1, 1e9) }).gana; f[n] = Math.round((si / N) * 100); } }
  console.log('Cuánto gana de cada 100 en cada liga'); console.table(filas);
  const mes = {}; for (const [n, mano] of Object.entries(MANOS)) { const p = { liga: sinLiga() }, f = (mes[n] = {}); for (let i = 1; i <= 120; i++) { const x = batalla({ mapa: mapas[i % mapas.length], mago: ORDEN[i % 6], mano, luces: p.liga.l, semilla: az.entero(1, 1e9) }); cobrarLiga(p, x); if (i % 30 === 0) f[`${i} batallas`] = puesto(p.liga.l).texto; } f.ganadas = `${Math.round((p.liga.ganadas / 120) * 100)}%`; }
  console.log('Hasta dónde llega empezando de cero'); console.table(mes);
} else if (import.meta.url === `file://${process.argv[1]}`) {
  const N = +process.argv[2] || 60, az = crearAzar(+process.argv[3] || 5), modos = ['faro', 'estrellas', 'ultimo'];
  const filas = {}; for (const [copas, nivel] of [[0, 1], [15, 1], [40, 2], [80, 3], [140, 4], [220, 5], [350, 7], [550, 9], [900, 10]]) { const r = reto({ copas, nivel }), f = (filas[`${copas} copas, nivel ${nivel}`] = { rivales: GRADOS[grado(r)].nombre }); for (const [n, mano] of Object.entries(MANOS)) { const g = {}; for (const modo of modos) { const mapas = deModo(modo); let si = 0; for (let i = 0; i < N; i++) si += batalla({ mapa: mapas[i % mapas.length], mago: ORDEN[i % ORDEN.length], copas, nivel, mano, semilla: az.entero(1, 1e9) }).gana; g[modo] = Math.round((si / N) * 100); } f[n] = `${g.faro} / ${g.estrellas} / ${g.ultimo}`; } }
  console.log('Cuánto gana de cada 100: faro / estrellas / último en pie (quedar entre los 3 primeros)'); console.table(filas);
}
