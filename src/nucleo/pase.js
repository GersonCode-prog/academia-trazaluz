// El pase del mes y las misiones de la semana. Son reglas puras: reciben la partida, la cambian y devuelven lo que pasó.
// En la partida: pase = { mes, puntos, cobrados: [niveles] } y semana = { dia, lista: [{ k, va, con, cobrada }] }.
// El reloj solo cuenta hacia adelante: si el teléfono se atrasa, el pase y la semana siguen como iban.
import { ORDEN } from '../datos/magos.js';
import { SKINS } from '../datos/skins.js';
import { GRUPOS_SEMANA, SEMANALES } from '../datos/misiones.js';
import { DESDE, EXTRA, NIVELES, PREMIOS, PUNTOS, PUNTOS_SEMANA, SIN_ROPA, TEMPORADAS, YA_LA_TIENE } from '../datos/pase.js';
import { diaDe, lunesDe, mesDe, numeroDeDia } from './dias.js';
import { magoNuevo, num, uno } from './base.js';

// ---------- Puntos y niveles ----------
export const sinPase = () => ({ mes: '', puntos: 0, cobrados: [] });
export function revisarPase(g) {
  if (!g || typeof g !== 'object' || !/^(\d{4}-\d{2})?$/.test(g.mes)) return sinPase(); const p = { mes: g.mes, puntos: num(g.puntos, 0, 1e6), cobrados: [] }, n = Math.min(NIVELES, Math.floor(p.puntos / PUNTOS));
  p.cobrados = [...new Set(Array.isArray(g.cobrados) ? g.cobrados : [])].filter((x) => Number.isInteger(x) && x >= 1 && x <= n); return p;
}
export const exclusivaDe = (mes) => { const [a, m] = mes.split('-').map(Number), n = (a - DESDE[0]) * 12 + m - DESDE[1], l = TEMPORADAS.length; return TEMPORADAS[((n % l) + l) % l]; };
const vueltas = (p) => Math.floor(p.pase.puntos / PUNTOS); // niveles contando los de más
export const nivelPase = (p) => Math.min(NIVELES, vueltas(p));
export const vaPase = (p) => p.pase.puntos % PUNTOS;
export const nivelesListos = (p) => Array.from({ length: nivelPase(p) }, (_, i) => i + 1).filter((n) => !p.pase.cobrados.includes(n));
// Después del último nivel cada nivel de más da monedas en el momento.
export function sumaPuntos(p, n) { const a = vueltas(p); p.pase.puntos += n; const b = vueltas(p), extra = (Math.max(0, b - NIVELES) - Math.max(0, a - NIVELES)) * EXTRA; p.monedas += extra; return { puntos: n, subio: Math.min(b, NIVELES) > Math.min(a, NIVELES), extra }; }

// ---------- Premios ----------
export const ropaLibre = (p) => ORDEN.filter((id) => p.magos[id]).flatMap((id) => Object.keys(SKINS[id]).filter((k) => SKINS[id][k].precio && !p.magos[id].skins.includes(k)).map((k) => [id, k]));
function dar(p, premio, mes, r) {
  let c = { ...premio };
  if (c.t === 'exclusiva') {
    const { mago, skin } = exclusivaDe(mes), nuevo = !p.magos[mago]; if (nuevo) p.magos[mago] = magoNuevo(mago); // si te faltaba el mago, también te lo llevas
    if (!p.magos[mago].skins.includes(skin)) { p.magos[mago].skins.push(skin); return { t: 'ropa', mago, skin, exclusiva: true, nuevo }; } c = { t: 'sobre', n: YA_LA_TIENE };
  } else if (c.t === 'ropa') { const l = ropaLibre(p); if (l.length) { const [mago, skin] = uno(l, r); p.magos[mago].skins.push(skin); return { t: 'ropa', mago, skin }; } c = { t: 'monedas', n: SIN_ROPA }; }
  if (c.t === 'monedas') p.monedas += c.n; else if (c.t === 'comodin') p.comodin += c.n; else p.sobres.guardados += c.n; return c;
}
export function cobrarNivel(p, n, r = Math.random) { if (!nivelesListos(p).includes(n)) return null; p.pase.cobrados.push(n); return dar(p, PREMIOS[n - 1], p.pase.mes, r); }

// Al cambiar de mes se entrega lo que quedó sin cobrar y empieza otro pase. Devuelve null si no cambió nada.
export function renovarPase(p, d = new Date()) {
  const q = p.pase, mes = mesDe(d); if (q.mes >= mes) return null; if (!q.mes) { q.mes = mes; return { mes: '', nivel: 0, dados: [] }; } const fin = { mes: q.mes, nivel: nivelPase(p), dados: nivelesListos(p).map((n) => cobrarNivel(p, n)) };
  p.pase = { ...sinPase(), mes }; return fin;
}

// ---------- Misiones de la semana ----------
export const sinSemana = () => ({ dia: '', lista: [] });
const nueva = (k) => ({ k, va: 0, con: [], cobrada: false });
export const cumplidaS = (m) => m.va >= SEMANALES[m.k].meta;
export function revisarSemana(g) {
  const bien = g && typeof g === 'object' && /^\d{4}-\d{2}-\d{2}$/.test(g.dia) && Array.isArray(g.lista) && g.lista.length === GRUPOS_SEMANA.length && g.lista.every((m, i) => m && GRUPOS_SEMANA[i].includes(m.k)); if (!bien) return sinSemana();
  return { dia: g.dia, lista: g.lista.map((m) => { const n = nueva(m.k); n.con = [...new Set(Array.isArray(m.con) ? m.con : [])].filter((x) => typeof x === 'string').slice(0, SEMANALES[m.k].meta); n.va = num(m.va, 0, SEMANALES[m.k].meta); n.cobrada = m.cobrada === true && cumplidaS(n); return n; }) };
}
// Las que tocan: van rotando y nunca se repite la de la semana anterior. Jugar con tres magos solo sale si ya los tienes.
export function deLaSemana(p, d = new Date()) {
  const n = (numeroDeDia(lunesDe(d)) - 4) / 7, k = GRUPOS_SEMANA.map((g, i) => g[(n + [0, Math.floor(n / 3), Math.floor(n / 9)][i]) % g.length]); if (k[1] === 'tresmagos' && ORDEN.filter((id) => p.magos[id]).length < 3) k[1] = 'destaca'; return k.map(nueva);
}
export function renovarSemana(p, d = new Date()) {
  const q = p.semana, dia = diaDe(lunesDe(d)); if (!Object.keys(p.magos).length || (q.dia >= dia && q.lista.length)) return null; const n = q.lista.filter((m) => cumplidaS(m) && !m.cobrada).length; if (n) sumaPuntos(p, n * PUNTOS_SEMANA);
  p.semana = { dia, lista: deLaSemana(p, d) }; return { puntos: n * PUNTOS_SEMANA };
}
const sube = (m, n) => { m.va = Math.min(SEMANALES[m.k].meta, m.va + Math.max(0, Math.round(n || 0))); };
// Lo que no pasa en una batalla: abrir un sobre o cobrar una misión del día.
export function cuentaSemana(p, k, n = 1) { for (const m of p.semana.lista) if (m.k === k) sube(m, n); }
const SUMA = { ganas: (b) => (b.buena ? 1 : 0), vencen: (b) => b.derrotas, danos: (b) => b.dano, destaca: (b) => (b.destacado ? 1 : 0), poderes: (b) => b.trazos }, DISTINTOS = { tresmodos: (b) => b.buena && b.modo, tresmagos: (b) => b.mago };
// Al terminar una batalla. Devuelve las que avanzaron, igual que las del día.
export function avanzarSemana(p, b) {
  const l = []; for (const m of p.semana.lista) { const antes = m.va, meta = SEMANALES[m.k].meta, x = DISTINTOS[m.k]?.(b); if (x && !m.con.includes(x)) { m.con.push(x); sube(m, 1); } else if (SUMA[m.k]) sube(m, SUMA[m.k](b)); if (m.va > antes) l.push({ k: m.k, antes, va: m.va, meta, cumplida: m.va >= meta }); }
  return l.sort((x, y) => y.cumplida - x.cumplida || y.va / y.meta - x.va / x.meta);
}
export function cobrarSemana(p, i) { const m = p.semana.lista[i]; if (!m || m.cobrada || !cumplidaS(m)) return null; m.cobrada = true; return sumaPuntos(p, PUNTOS_SEMANA); }
// Todo lo que espera en el pase: niveles con premio y misiones de la semana ya cumplidas.
export const porCobrarPase = (p) => nivelesListos(p).length + p.semana.lista.filter((m) => cumplidaS(m) && !m.cobrada).length;
