// Las tres misiones del día. Son reglas puras: reciben la partida, la cambian y devuelven lo que pasó.
// En la partida: misiones = { dia, lista: [{ k, mago, va, cobrada }], cambio, luces }.
import { MAGOS, ORDEN } from '../datos/magos.js';
import { GRUPOS, MISIONES, PAGO_LUCES, PAGO_MISION, SEMANALES } from '../datos/misiones.js';
import { PUNTOS_DIA } from '../datos/pase.js';
import { diaDe, numeroDeDia } from './dias.js';
import { cuentaSemana, sumaPuntos } from './pase.js';

export const sinMisiones = () => ({ dia: '', lista: [], cambio: false, luces: false });
const mios = (p) => ORDEN.filter((id) => p.magos[id]);
const nueva = (k, mago = null) => ({ k, mago: MISIONES[k].grupo === 2 ? mago : null, va: 0, cobrada: false });
export const cumplida = (m) => m.va >= MISIONES[m.k].meta;
export const porCobrar = (p) => p.misiones.lista.filter((m) => cumplida(m) && !m.cobrada).length;

// Lo que se guardó en el teléfono: si algo no cuadra, queda vacía y el inicio crea las del día.
export function revisarMisiones(g, magos) {
  const bien = g && typeof g === 'object' && /^\d{4}-\d{2}-\d{2}$/.test(g.dia) && Array.isArray(g.lista) && g.lista.length === GRUPOS.length && g.lista.every((m, i) => m && GRUPOS[i].includes(m.k) && (i < 2 || (Object.hasOwn(magos, m.mago) && MAGOS[m.mago]))); if (!bien) return sinMisiones();
  const l = g.lista.map((m) => { const n = nueva(m.k, m.mago); n.va = Number.isFinite(m.va) ? Math.min(MISIONES[m.k].meta, Math.max(0, Math.floor(m.va))) : 0; n.cobrada = m.cobrada === true && cumplida(n); return n; });
  return { dia: g.dia, lista: l, cambio: g.cambio === true, luces: l.every((m) => m.cobrada) };
}

// Las que tocan en una fecha. El orden hace que nunca se repita la de ayer.
export function delDia(p, d = new Date()) { const n = numeroDeDia(d), l = mios(p); return [nueva(GRUPOS[0][n % 4]), nueva(GRUPOS[1][n % 3]), nueva(GRUPOS[2][n % 2], l[Math.floor(n / 2) % l.length])]; }

// Si cambió el día pone tres nuevas y paga lo que quedó cumplido sin cobrar. Devuelve null si no había nada que cambiar.
export function renovar(p, d = new Date()) {
  const m = p.misiones, hoy = diaDe(d); if (!mios(p).length || (m.dia === hoy && m.lista.length)) return null;
  const pago = { monedas: porCobrar(p) * PAGO_MISION, comodines: m.lista.length && !m.luces && m.lista.every(cumplida) ? PAGO_LUCES : 0, ayer: m.dia === diaDe(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1)) }; p.monedas += pago.monedas; p.comodin += pago.comodines; const n = porCobrar(p); if (n) { sumaPuntos(p, n * PUNTOS_DIA); cuentaSemana(p, 'cumple', n); }
  p.misiones = { dia: hoy, lista: delDia(p, d), cambio: false, luces: false }; return pago;
}

// Cuánto suma una batalla a cada misión.
// b: { modo, mago, derrotas, dano, trazos, entregas, meta } y al terminar { acabo: true, buena }.
const SUMA = {
  vence: (b) => b.derrotas, trazos: (b) => b.trazos, dano: (b) => b.dano, juega: (b) => (b.acabo ? 1 : 0),
  faro: (b) => (b.modo === 'faro' ? b.meta : 0), estrellas: (b) => (b.modo === 'estrellas' ? b.entregas : 0), llamas: (b) => (b.modo === 'ultimo' ? b.meta : 0),
  conmago: (b, m) => (b.acabo && b.mago === m.mago ? 1 : 0), ganacon: (b, m) => (b.acabo && b.buena && b.mago === m.mago ? 1 : 0),
};
const conBatalla = (m, b) => Math.min(MISIONES[m.k].meta, m.va + Math.max(0, Math.round(SUMA[m.k](b, m) || 0)));
// Las que se cumplen con lo que va de la batalla, sin guardar nada: sirve para avisar mientras se juega.
export const cumplidasCon = (p, b) => p.misiones.lista.filter((m) => !cumplida(m) && conBatalla(m, b) >= MISIONES[m.k].meta);
// Al terminar la batalla. Devuelve las que avanzaron: primero las cumplidas y luego la que va más adelante.
export function avanzar(p, b) {
  const l = []; for (const m of p.misiones.lista) { const antes = m.va, meta = MISIONES[m.k].meta; m.va = conBatalla(m, b); if (m.va > antes) l.push({ k: m.k, mago: m.mago, antes, va: m.va, meta, cumplida: m.va >= meta }); }
  return l.sort((x, y) => y.cumplida - x.cumplida || y.va / y.meta - x.va / x.meta);
}

export function cobrar(p, i) {
  const q = p.misiones, m = q.lista[i]; if (!m || m.cobrada || !cumplida(m)) return null; m.cobrada = true; p.monedas += PAGO_MISION; cuentaSemana(p, 'cumple'); const pase = sumaPuntos(p, PUNTOS_DIA), luces = !q.luces && q.lista.every((x) => x.cobrada);
  if (luces) { q.luces = true; p.comodin += PAGO_LUCES; } return { ...pase, monedas: PAGO_MISION, comodines: luces ? PAGO_LUCES : 0, luces };
}

// Una vez al día se cambia una sin terminar por la siguiente de su grupo, desde cero.
export const puedeCambiar = (p, i) => !p.misiones.cambio && !!p.misiones.lista[i] && !cumplida(p.misiones.lista[i]);
export function cambiar(p, i) {
  if (!puedeCambiar(p, i)) return null; const q = p.misiones, m = q.lista[i], g = GRUPOS[MISIONES[m.k].grupo], l = mios(p), otra = g[(g.indexOf(m.k) + 1) % g.length];
  q.lista[i] = m.mago && l.length > 1 ? nueva(m.k, l[(l.indexOf(m.mago) + 1) % l.length]) : nueva(otra, m.mago); q.cambio = true; return q.lista[i];
}

// ---------- Textos, también para las de la semana ----------
export const defMision = (k) => MISIONES[k] || SEMANALES[k];
export const textoMision = (m, corto) => { const d = defMision(m.k); return ((corto && d.corto) || d.texto).replace('(nombre)', MAGOS[m.mago]?.nombre || ''); };
export const avanceMision = (m) => { const d = defMision(m.k); return d.miles ? `${Math.floor(m.va / 1000)}/${d.meta / 1000} mil` : `${m.va}/${d.meta}`; };
