// Todo lo que el jugador va ganando: magos, niveles, copas, sobres y monedas.
// Son reglas puras: reciben la partida, la cambian y devuelven lo que pasó.
import { CATEGORIAS, CATS, MAGOS, ORDEN, MAXIMO } from '../datos/magos.js';
import { SKINS } from '../datos/skins.js';
import { maxCopas, magoNuevo, num, totalCopas, uno } from './base.js';
import { diaDe } from './dias.js';
import { abierta, cobrarLiga, revisarLiga, sinLiga } from './liga.js';
import { revisarMisiones, sinMisiones } from './misiones.js';
import { cuentaSemana, revisarPase, revisarSemana, sinPase, sinSemana } from './pase.js';
export { diaDe, magoNuevo, maxCopas, totalCopas };

// Lo que cuesta pasar del nivel n al siguiente: [fichas, monedas].
export const COSTO = [[10, 20], [20, 35], [30, 60], [50, 100], [80, 160], [120, 240], [170, 340], [230, 460], [300, 600]];
export const NIVEL_PODER = 4, NIVEL_AMULETO = 7;
export const SOBRES_DIA = [{ id: 'entrar', texto: 'Entrar hoy' }, { id: 'jugar', texto: 'Jugar una batalla' }, { id: 'ganar', texto: 'Ganar una batalla' }];
// Probabilidad de cada sorpresa. Se muestran tal cual dentro del juego.
export const SORPRESAS = [{ id: 'fichas', nombre: 'Más fichas', p: 60 }, { id: 'poder', nombre: 'Poder alterno', p: 22 }, { id: 'ropa', nombre: 'Ropa nueva', p: 12 }, { id: 'mago', nombre: 'Mago nuevo', p: 6 }];
export const SEGURO = 30; // en el sobre número 30 sin mago nuevo, sale uno seguro

// Premios al juntar copas entre todos los magos. 'hasta' es la categoría más alta que se puede elegir.
export const CAMINO = [
  { en: 10, t: 'monedas', n: 60 }, { en: 20, t: 'monedas', n: 80 }, { en: 30, t: 'mago', hasta: 'raro' }, { en: 45, t: 'sobre', n: 1 }, { en: 60, t: 'comodin', n: 20 }, { en: 80, t: 'monedas', n: 120 }, { en: 100, t: 'comodin', n: 30 }, { en: 120, t: 'mago', hasta: 'raro' }, { en: 150, t: 'sobre', n: 1 }, { en: 180, t: 'sobre', n: 2 },
  { en: 220, t: 'monedas', n: 200 }, { en: 260, t: 'comodin', n: 50 }, { en: 300, t: 'mago', hasta: 'epico' }, { en: 350, t: 'sobre', n: 2 }, { en: 400, t: 'monedas', n: 300 }, { en: 450, t: 'comodin', n: 60 }, { en: 500, t: 'mago', hasta: 'epico' }, { en: 600, t: 'sobre', n: 3 }, { en: 700, t: 'mago', hasta: 'legendario' }, { en: 850, t: 'monedas', n: 500 }, { en: 1000, t: 'sobre', n: 5 },
  ...Array.from({ length: 20 }, (_, i) => ({ en: 1150 + i * 150, t: i % 3 === 2 ? 'comodin' : i % 3 ? 'monedas' : 'sobre', n: i % 3 === 2 ? 80 : i % 3 ? 250 : 2 })),
];

export const partidaNueva = () => ({ version: 2, nombre: '', mago: null, monedas: 100, comodin: 0, magos: {}, modo: 'faro', sobres: { dia: '', hechos: [], guardados: 0, sinMago: 0, abiertos: 0 }, misiones: sinMisiones(), semana: sinSemana(), pase: sinPase(), liga: sinLiga(), cierre: null, camino: 0, cuenta: { batallas: 0, ganadas: 0, destacado: 0, perdidas: 0 }, vistos: {}, ajustes: { musica: true, efectos: true, vibracion: true, calidad: 'auto', temblor: 1, reducido: false } });

// Revisa una partida guardada: lo que falte o esté roto vuelve a un valor sano.
export function revisar(g) {
  const b = partidaNueva(); if (!g || typeof g !== 'object' || g.version !== 2) return b;
  const p = { ...b, ...g, sobres: { ...b.sobres, ...g.sobres }, cuenta: { ...b.cuenta, ...g.cuenta }, ajustes: { ...b.ajustes, ...g.ajustes }, vistos: { ...g.vistos }, magos: {} }; p.nombre = String(g.nombre || '').slice(0, 12); p.monedas = num(g.monedas, 0, 1e7); p.comodin = num(g.comodin, 0, 1e6); p.camino = num(g.camino, 0, CAMINO.length);
  for (const id of ORDEN) {
    const m = g.magos?.[id]; if (!m) continue; const n = magoNuevo(id); n.n = num(m.n, 1, MAXIMO, 1); n.f = num(m.f, 0, 1e6); n.c = num(m.c, 0, 1e5); n.max = Math.max(n.c, num(m.max, 0, 1e5)); n.p = MAGOS[id].poderes.filter((x, i) => i === 0 || m.p?.includes(x)); n.usa = n.p.includes(m.usa) ? m.usa : n.p[0]; n.am = n.n >= NIVEL_AMULETO && ['prisa', 'roble', 'foco', 'aliento'].includes(m.am) ? m.am : 'ninguno';
    n.skins = Object.keys(SKINS[id]).filter((s) => s === 'base' || (s === 'maestra' ? n.n >= MAXIMO : m.skins?.includes(s))); n.skin = n.skins.includes(m.skin) ? m.skin : 'base'; p.magos[id] = n;
  }
  // Antes algunos mapas se ganaban; ahora rotan todos. A quien ya los tenía se le dan, una sola vez, los premios que quedaron en su lugar.
  const ganados = Array.isArray(g.mapas) ? g.mapas : []; if (ganados.includes('invernadero')) p.monedas += 80; if (ganados.includes('biblioteca')) p.comodin += 20; if (ganados.includes('faroles')) p.sobres.guardados = num(p.sobres.guardados, 0, 999) + 1;
  delete p.mapas; delete p.ajustes.trazo; p.cuenta.perdidas = num(p.cuenta.perdidas, 0, 99); if (!p.magos[p.mago]) p.mago = ORDEN.find((i) => p.magos[i]) || null; p.pase = revisarPase(g.pase); p.semana = revisarSemana(g.semana); p.liga = revisarLiga(g.liga); if (!p.cierre?.mes) p.cierre = null;
  if (!['faro', 'estrellas', 'ultimo'].includes(p.modo) && !(p.modo === 'liga' && abierta(p))) p.modo = 'faro';
  p.sobres.guardados = num(p.sobres.guardados, 0, 999); p.sobres.sinMago = num(p.sobres.sinMago, 0, SEGURO - 1); p.sobres.hechos = Array.isArray(p.sobres.hechos) ? p.sobres.hechos.filter((x) => SOBRES_DIA.some((s) => s.id === x)) : []; p.misiones = revisarMisiones(g.misiones, p.magos); return p;
}
// Quien ya jugaba la versión anterior conserva su nombre, su mago y sus monedas.
export function desdeLaAnterior(v) { const p = partidaNueva(); if (!v || typeof v !== 'object' || !v.nombre) return p; p.nombre = String(v.nombre).slice(0, 12); p.monedas += num(v.monedas, 0, 5000); if (MAGOS[v.personaje]) { p.magos[v.personaje] = magoNuevo(v.personaje); p.mago = v.personaje; } if (v.ajustes) for (const k of ['musica', 'efectos', 'vibracion']) if (typeof v.ajustes[k] === 'boolean') p.ajustes[k] = v.ajustes[k]; return p; }

export const faltan = (p) => ORDEN.filter((id) => !p.magos[id]);
// Cuando un sobre trae un mago, qué tan seguido es de cada categoría, de 100. Solo entran las de los magos que te faltan.
export function probMagos(p) { const l = CATS.filter((c) => faltan(p).some((id) => MAGOS[id].cat === c)), t = l.reduce((s, c) => s + CATEGORIAS[c].peso, 0); return l.map((cat) => ({ cat, p: (CATEGORIAS[cat].peso / t) * 100 })); }
const saleMago = (p, r) => { let d = r() * 100; const l = probMagos(p), { cat } = l.find((q) => (d -= q.p) < 0) || l.at(-1); return uno(faltan(p).filter((id) => MAGOS[id].cat === cat), r); };
// En el camino se elige entre los que te faltan hasta esa categoría. Si ya los tienes todos, se abre la que sigue.
export function paraElegir(p, hasta = CATS.at(-1)) { const f = faltan(p), nivel = (id) => CATS.indexOf(MAGOS[id].cat), t = Math.max(CATS.indexOf(hasta), Math.min(...f.map(nivel))); return f.filter((id) => nivel(id) <= t); }

// ---------- Sobres del día ----------
export function ganarSobre(p, cual, hoy = diaDe()) { const s = p.sobres; if (s.dia !== hoy) { s.dia = hoy; s.hechos = []; } if (s.hechos.includes(cual)) return false; s.hechos.push(cual); s.guardados++; return true; }
const entre = (a, b, r) => Math.round(a + (b - a) * r());
export function abrirSobre(p, r = Math.random) {
  const s = p.sobres; if (s.guardados < 1) return null; s.guardados--; s.abiertos++; cuentaSemana(p, 'abre'); const mios = Object.keys(p.magos), cartas = []; const fichas = (id, n) => { p.magos[id].f += n; return { t: 'fichas', mago: id, n }; };
  cartas.push(fichas(r() < 0.5 && p.mago ? p.mago : uno(mios, r), entre(12, 24, r))); const mo = entre(20, 55, r); p.monedas += mo; cartas.push({ t: 'monedas', n: mo });
  let d = r() * 100, que = SORPRESAS.find((q) => (d -= q.p) < 0)?.id || 'fichas'; s.sinMago++; if (s.sinMago >= SEGURO) que = 'mago'; if (que === 'mago') s.sinMago = 0;
  if (que === 'mago') { if (faltan(p).length) { const id = saleMago(p, r); p.magos[id] = magoNuevo(id); cartas.push({ t: 'mago', mago: id, nuevo: true }); } else { p.comodin += 60; cartas.push({ t: 'comodin', n: 60, repetido: 'mago' }); } }
  else if (que === 'poder') { const l = mios.flatMap((id) => MAGOS[id].poderes.slice(1).map((x) => [id, x])), [id, x] = uno(l, r); if (p.magos[id].p.includes(x)) cartas.push({ ...fichas(id, 40), repetido: x }); else { p.magos[id].p.push(x); cartas.push({ t: 'poder', mago: id, poder: x, nuevo: true }); } }
  else if (que === 'ropa') { const l = mios.flatMap((id) => Object.keys(SKINS[id]).filter((k) => SKINS[id][k].precio).map((k) => [id, k])), [id, k] = uno(l, r); if (p.magos[id].skins.includes(k)) cartas.push({ ...fichas(id, 60), repetido: SKINS[id][k].nombre }); else { p.magos[id].skins.push(k); cartas.push({ t: 'ropa', mago: id, skin: k, nuevo: true }); } }
  else cartas.push(fichas(uno(mios, r), entre(25, 45, r))); return cartas;
}

// ---------- Niveles ----------
export function puedeSubir(p, id) { const m = p.magos[id]; if (!m || m.n >= MAXIMO) return { puede: false, maximo: !!m }; const [f, mo] = COSTO[m.n - 1]; const usaComodin = Math.max(0, f - m.f); return { f, mo, usaComodin, faltaF: Math.max(0, usaComodin - p.comodin), faltaM: Math.max(0, mo - p.monedas), puede: usaComodin <= p.comodin && p.monedas >= mo }; }
export function subirNivel(p, id) { const c = puedeSubir(p, id), m = p.magos[id]; if (!c.puede) return null; m.f -= c.f - c.usaComodin; p.comodin -= c.usaComodin; p.monedas -= c.mo; m.n++; if (m.n === MAXIMO && !m.skins.includes('maestra')) { m.skins.push('maestra'); m.skin = 'maestra'; } return { nivel: m.n, poder: m.n === NIVEL_PODER, amuleto: m.n === NIVEL_AMULETO, maestra: m.n === MAXIMO }; }
export function comprarSkin(p, id, k) { const s = SKINS[id][k], m = p.magos[id]; if (!m || !s?.precio || m.skins.includes(k) || p.monedas < s.precio) return false; p.monedas -= s.precio; m.skins.push(k); m.skin = k; return true; }

// ---------- Después de la batalla ----------
// Entre más copas tiene el mago, menos gana y más arriesga. En el competitivo las copas no se mueven: cambian las luces.
export function copasPor(modo, c, { gana, empate, lugar }) {
  if (modo === 'ultimo') { const t = c < 60 ? [10, 8, 7, 5, 3, 1, 0, 0] : c < 200 ? [10, 8, 6, 4, 1, -1, -2, -4] : c < 450 ? [10, 7, 5, 2, -1, -4, -6, -8] : [9, 6, 3, 0, -4, -7, -9, -11]; return Math.max(-c, t[lugar - 1]); }
  if (empate) return 0; return gana ? (c < 60 ? 9 : c < 450 ? 8 : 6) : Math.max(-c, c < 60 ? 0 : c < 120 ? -2 : c < 200 ? -4 : c < 450 ? -6 : -8);
}
export function cobrarBatalla(p, id, modo, r, hoy = diaDe()) {
  const m = p.magos[id], liga = r.liga ? cobrarLiga(p, r) : null, copas = liga ? 0 : copasPor(modo, m.c, r), buena = modo === 'ultimo' ? r.lugar <= 3 : r.gana; const monedas = (buena ? 22 : 9) + (r.destacado ? 6 : 0), fichas = (buena ? 5 : 2) + (r.destacado ? 1 : 0); m.c += copas; m.max = Math.max(m.max, m.c); m.f += fichas; p.monedas += monedas; p.cuenta.batallas++; if (buena) p.cuenta.ganadas++; if (!liga && !r.empate) p.cuenta.perdidas = buena ? 0 : p.cuenta.perdidas + 1; if (r.destacado) p.cuenta.destacado++;
  const sobres = []; if (ganarSobre(p, 'jugar', hoy)) sobres.push('jugar'); if (buena && ganarSobre(p, 'ganar', hoy)) sobres.push('ganar'); return { copas, monedas, fichas, buena, sobres, liga };
}
export const caminoListo = (p) => p.camino < CAMINO.length && maxCopas(p) >= CAMINO[p.camino].en;
export function cobrarCamino(p, elige) { if (!caminoListo(p)) return null; const c = { ...CAMINO[p.camino] }; if (c.t === 'mago') { const f = paraElegir(p, c.hasta); if (f.length && !f.includes(elige)) return { ...c, elige: f }; if (f.length) { p.magos[elige] = magoNuevo(elige); c.mago = elige; } else { p.comodin += 60; c.t = 'comodin'; c.n = 60; } } else if (c.t === 'monedas') p.monedas += c.n; else if (c.t === 'sobre') p.sobres.guardados += c.n; else if (c.t === 'comodin') p.comodin += c.n; p.camino++; return c; }
// Dos ofertas de fichas que cambian cada día.
export function ofertas(p, hoy = diaDe()) { let s = [...hoy].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); const mios = ORDEN.filter((i) => p.magos[i]); return [0, 1].map((i) => { s = (s * 1103515245 + 12345) >>> 0; const id = mios[(s >>> 8) % mios.length]; return { k: `${hoy}-${i}`, mago: id, n: i ? 50 : 20, precio: i ? 130 : 55 }; }); }
export function comprarOferta(p, k, hoy = diaDe()) { const o = ofertas(p, hoy).find((x) => x.k === k); if (!o || p.vistos[k] || p.monedas < o.precio) return null; p.monedas -= o.precio; p.magos[o.mago].f += o.n; for (const v of Object.keys(p.vistos)) if (/^\d{4}-/.test(v) && !v.startsWith(hoy)) delete p.vistos[v]; p.vistos[k] = 1; return o; }
