// El competitivo: ganar suma luces, perder quita una. Son reglas puras: reciben la partida, la cambian y devuelven lo que pasó.
// En la partida: liga = { mes, l, mejor, racha, jugadas, ganadas, record }. 'l' son todas las luces juntas y 'mejor' lo más alto del mes.
import { ABRE, LIGAS, LUCES, PASOS, RACHA } from '../datos/ligas.js';
import { maxCopas, num } from './base.js';
import { mesDe, numeroDeDia } from './dias.js';

const POR_LIGA = LUCES * PASOS, AURORA = (LIGAS.length - 1) * POR_LIGA, TOPE = 9999;
export const sinLiga = () => ({ mes: '', l: 0, mejor: 0, racha: 0, jugadas: 0, ganadas: 0, record: 0 });
export function revisarLiga(g) {
  if (!g || typeof g !== 'object' || !/^\d{4}-\d{2}$/.test(g.mes)) return sinLiga(); const q = { mes: g.mes }; for (const k of ['l', 'mejor', 'racha', 'jugadas', 'ganadas', 'record']) q[k] = num(g[k], 0, TOPE); q.mejor = Math.max(q.l, q.mejor); return q;
}
export const abierta = (p) => maxCopas(p) >= ABRE || p.liga.jugadas > 0 || p.liga.record > 0;
// En qué liga y paso se está con esas luces.
export function puesto(l) { const i = Math.min(LIGAS.length - 1, Math.floor(l / POR_LIGA)), g = LIGAS[i]; if (l >= AURORA) return { i, ...g, paso: 0, luces: l - AURORA, texto: g.nombre }; const r = l - i * POR_LIGA, paso = Math.floor(r / LUCES); return { i, ...g, paso: paso + 1, luces: r % LUCES, texto: `${g.nombre} ${'I'.repeat(paso + 1)}` }; }
// El paso que sigue y cuántas luces le faltan. En Aurora no hay otro.
export const sigue = (l) => (l >= AURORA ? null : { ...puesto((Math.floor(l / LUCES) + 1) * LUCES), faltan: LUCES - (l % LUCES) });
// Cada día toca un modo de equipos.
export const modoLiga = (d = new Date()) => ['estrellas', 'faro'][numeroDeDia(d) % 2];

// Perder nunca te saca de la liga a la que ya llegaste este mes.
export function cobrarLiga(p, { gana, empate }) {
  const q = p.liga, antes = puesto(q.l), l0 = q.l; q.jugadas++;
  if (gana) { q.ganadas++; q.racha++; q.l = Math.min(TOPE, q.l + (q.racha >= RACHA ? 2 : 1)); } else if (!empate) { q.racha = 0; q.l = Math.max(antes.i * POR_LIGA, q.l - 1); }
  q.mejor = Math.max(q.mejor, q.l); q.record = Math.max(q.record, q.l); const ahora = puesto(q.l); return { luces: q.l - l0, antes, ahora, liga: ahora.i > antes.i, paso: ahora.i === antes.i && ahora.paso > antes.paso, racha: q.racha };
}

// Al cambiar de mes se paga por la liga más alta y se empieza una liga más abajo. Devuelve null si no cambió nada.
export function renovarLiga(p, d = new Date()) {
  const q = p.liga, mes = mesDe(d); if (q.mes >= mes) return null; const jugo = q.jugadas > 0, g = LIGAS[puesto(q.mejor).i], fin = { mes: q.mes, jugo, mejor: q.mejor, sobres: jugo ? g.sobres : 0, monedas: jugo ? g.monedas : 0 };
  p.sobres.guardados += fin.sobres; p.monedas += fin.monedas; const l = jugo ? Math.max(0, puesto(q.l).i - 1) * POR_LIGA : q.l; p.liga = { ...sinLiga(), mes, l, mejor: l, record: Math.max(q.record, q.mejor) }; return { ...fin, empieza: l };
}
