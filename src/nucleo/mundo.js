// La batalla por dentro: mueve, pega, cura y cuenta. No dibuja nada ni usa el navegador,
// así que se puede jugar completa en las pruebas. Lo que pasa se avisa en 'eventos'.
import { MAGOS, PODERES, porNivel } from '../datos/magos.js';
import { leerMapa, PISO, MURO, CAJA, ARBUSTO, NUBE, TORRE } from './mapas.js';
import { crearAzar } from './azar.js';
import { crearModo } from './modos.js';

export const PASO = 1 / 60;
const TAU = Math.PI * 2;
export const hip = Math.hypot;
export const entre = (v, a, b) => (v < a ? a : v > b ? b : v);
export const difAngulo = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
// Distancia de un punto a un segmento.
export function aSegmento(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz;
  const t = l ? entre(((px - ax) * dx + (pz - az) * dz) / l, 0, 1) : 0;
  return { d: hip(px - ax - dx * t, pz - az - dz * t), t, x: ax + dx * t, z: az + dz * t };
}

export class Mundo {
  constructor({ mapa, magos, semilla = 1, modo }) {
    this.mapa = leerMapa(mapa);
    this.azar = crearAzar(semilla);
    this.t = 0;
    this.eventos = [];
    this.tiros = [];
    this.zonas = [];
    this.muros = [];
    this.torretas = [];
    this.luego = [];
    this.fin = null;
    this.quieto = 0; // segundos de cuenta regresiva en los que nadie se mueve
    this.sigue = 1;
    this.magos = magos.map((m, i) => this.nuevoMago(m, i));
    this.modo = crearModo(modo || this.mapa.modo, this);
    this.magos.forEach((m) => this.nace(m, true)); this.alReves = [...this.magos].reverse(); this.turno = 0;
  }

  nuevoMago(o, i) {
    const b = MAGOS[o.id];
    const nivel = o.nivel || 1, f = porNivel(nivel) * (o.fuerza ?? 1); // fuerza y vigor: cuánto pega y cuánto aguanta un rival fácil
    const vida = Math.round(b.vida * porNivel(nivel) * (o.vigor ?? 1) * (o.amuleto === 'roble' ? 1.08 : 1) * (this.mapa.modo === 'ultimo' ? 1.35 : 1));
    return {
      i, id: o.id, b, nombre: o.nombre || b.nombre, eq: o.equipo, nivel, f, poder: o.poder || b.poderes[0], amuleto: o.amuleto || 'ninguno', skin: o.skin || 'base',
      jugador: !!o.jugador, destreza: o.destreza ?? 0.5,
      x: 0, z: 0, mx: 0, mz: 0, kx: 0, kz: 0, mira: 0, r: b.radio, vida, max: vida, vivo: true, cargas: 3, especial: 0,
      espera: 0, bloqueo: 0, atrapado: 0, aturdido: 0, lento: 0, lentoK: 0, rapido: 0, rapidoK: 0, sigilo: 0, filo: 0, delatado: 0, escudo: 0, escudoT: 0, invul: 0,
      sinPelear: 0, latido: 0, haz: null, salto: null, aire: 0, renace: 0, enArbusto: false, llamas: 0, estrellas: 0, andando: 0,
      cuenta: { dano: 0, cura: 0, derrotas: 0, caidas: 0, meta: 0 },
    };
  }

  // Un paso empieza un equipo y el siguiente el otro: así moverse primero no le ayuda a nadie.
  enTurno(l = this.magos, r = this.alReves) { return this.turno++ & 1 ? r : l; }
  avisa(t, datos) { this.eventos.push({ t, ...datos }); }
  rival(a, b) { return a.eq !== b.eq; }

  // ---------- El terreno ----------
  celda(x, z) { const { W, H, celdas } = this.mapa; const cx = Math.floor(x), cz = Math.floor(z); return cx < 0 || cz < 0 || cx >= W || cz >= H ? NUBE : celdas[cz * W + cx]; }
  tapa(x, z) { const c = this.celda(x, z); return c === MURO || c === CAJA || c === TORRE; }
  pisable(x, z) { const c = this.celda(x, z); return c === PISO || c === ARBUSTO; }
  // ¿Hay paredes entre dos puntos?
  libre(ax, az, bx, bz, caminando = false) {
    const d = hip(bx - ax, bz - az), n = Math.ceil(d / 0.22);
    for (let i = 1; i < n; i++) {
      const x = ax + ((bx - ax) * i) / n, z = az + ((bz - az) * i) / n;
      if (caminando ? !this.pisable(x, z) : this.tapa(x, z)) return false;
    }
    return true;
  }
  rompe(x, z) {
    const { W, celdas } = this.mapa; const i = Math.floor(z) * W + Math.floor(x);
    if (celdas[i] === CAJA) { celdas[i] = PISO; this.avisa('caja', { x: Math.floor(x) + 0.5, z: Math.floor(z) + 0.5 }); return true; }
    return false;
  }
  // Saca el círculo de las paredes, las nubes y los muros de zarzas rivales.
  acomoda(m) {
    for (let v = 0; v < 2; v++) {
      const x0 = Math.floor(m.x - m.r), x1 = Math.floor(m.x + m.r), z0 = Math.floor(m.z - m.r), z1 = Math.floor(m.z + m.r);
      for (let cz = z0; cz <= z1; cz++) for (let cx = x0; cx <= x1; cx++) {
        if (this.pisable(cx + 0.5, cz + 0.5)) continue;
        const px = entre(m.x, cx, cx + 1), pz = entre(m.z, cz, cz + 1); let dx = m.x - px, dz = m.z - pz; let d = hip(dx, dz);
        if (d >= m.r) continue;
        if (d < 1e-6) { // quedó adentro: sale por el lado más cercano que esté libre
          const lados = [[cx - m.r, m.z], [cx + 1 + m.r, m.z], [m.x, cz - m.r], [m.x, cz + 1 + m.r]].filter(([a, b]) => this.pisable(a, b)).sort((a, b) => hip(a[0] - m.x, a[1] - m.z) - hip(b[0] - m.x, b[1] - m.z));
          if (lados[0]) [m.x, m.z] = lados[0];
          continue;
        }
        m.x = px + (dx / d) * m.r; m.z = pz + (dz / d) * m.r;
      }
      for (const w of this.muros) {
        if (w.eq === m.eq) continue;
        const s = aSegmento(m.x, m.z, w.ax, w.az, w.bx, w.bz), lim = m.r + 0.34;
        if (s.d < lim) { const dx = m.x - s.x || w.nx * 0.01, dz = m.z - s.z || w.nz * 0.01, d = hip(dx, dz) || 1; m.x = s.x + (dx / d) * lim; m.z = s.z + (dz / d) * lim; if (this.t > (m.pincha || 0)) { m.pincha = this.t + 0.5; this.danar(m, w.dano * 0.5, w.d, { suave: true, carga: 0.35 }); } }
      }
    }
  }
  // Busca un lugar donde se pueda estar parado, cerca del punto pedido.
  cerca(x, z) {
    if (this.pisable(x, z)) return { x, z };
    for (let r = 0.4; r < 5; r += 0.4) for (let a = 0; a < TAU; a += TAU / 16) if (this.pisable(x + Math.cos(a) * r, z + Math.sin(a) * r)) return { x: x + Math.cos(a) * r, z: z + Math.sin(a) * r };
    return { x, z };
  }

  // ---------- Quién ve a quién ----------
  ve(quien, m) {
    if (quien.eq === m.eq) return true;
    if (!m.vivo) return false;
    const d = hip(quien.x - m.x, quien.z - m.z);
    if (m.sigilo > 0) return d < 1.5;
    return !m.enArbusto || m.delatado > 0 || d < 2.3;
  }
  // Un equipo ve lo que ve cualquiera de los suyos.
  visible(m, eq) { return m.eq === eq || this.magos.some((q) => q.eq === eq && q.vivo && this.ve(q, m)); }

  // ---------- Nacer y caer ----------
  nace(m, inicio) {
    const p = this.modo.salida(m);
    Object.assign(m, { x: p.x, z: p.z, kx: 0, kz: 0, vivo: true, vida: m.max, cargas: 3, atrapado: 0, aturdido: 0, lento: 0, rapido: 0, sigilo: 0, filo: 0, escudo: 0, escudoT: 0, invul: inicio ? 0 : 1.8, haz: null, salto: null, bloqueo: 0, sinPelear: 9 });
    m.mira = Math.atan2(this.mapa.centro.x - m.x, this.mapa.centro.z - m.z);
    if (!inicio) this.avisa('nace', { m });
  }
  cae(m, origen) {
    m.vivo = false; m.vida = 0; m.haz = null; m.salto = null; m.cuenta.caidas++; m.escudo = 0;
    if (origen && origen !== m) { origen.cuenta.derrotas++; origen.especial = Math.min(1, origen.especial + 0.12); }
    this.avisa('cae', { m, origen });
    this.modo.alCaer(m, origen);
  }

  // ---------- Daño y cura ----------
  danar(m, cantidad, origen, { empuja = 0, dx = 0, dz = 0, atrapa = 0, aturde = 0, frena = 0, suave = false, carga = 1 } = {}) {
    if (!m.vivo || this.fin) return 0;
    if (m.invul > 0) { this.avisa('inmune', { m }); return 0; }
    let d = Math.round(cantidad);
    if (m.escudo > 0) { const t = Math.min(m.escudo, d); m.escudo -= t; d -= t; this.avisa('escudo', { m, n: t, roto: m.escudo <= 0 }); }
    m.sinPelear = 0; m.delatado = Math.max(m.delatado, 0.9);
    if (empuja) { m.kx += dx * empuja * 7; m.kz += dz * empuja * 7; }
    if (atrapa) m.atrapado = Math.max(m.atrapado, atrapa);
    if (aturde) { m.aturdido = Math.max(m.aturdido, aturde); m.haz = null; this.avisa('mareo', { m, dura: aturde }); }
    if (frena) { m.lento = Math.max(m.lento, 0.6); m.lentoK = Math.max(m.lentoK, frena); }
    if (origen && origen.b && origen !== m) {
      const real = Math.min(d, m.vida);
      origen.cuenta.dano += real;
      if (carga) this.carga(origen, (cantidad / origen.f / origen.b.necesita) * carga);
      origen.pego = this.t;
    }
    m.vida -= d;
    if (d > 0) this.avisa('dano', { m, n: d, origen, suave });
    if (m.vida <= 0) this.cae(m, origen);
    return d;
  }
  curar(m, cantidad, origen) {
    if (!m.vivo) return 0;
    const n = Math.min(Math.round(cantidad), m.max - m.vida);
    if (n <= 0) return 0;
    m.vida += n;
    if (origen && origen.b) { origen.cuenta.cura += n; if (origen !== m) this.carga(origen, (n / origen.f / origen.b.necesita) * 0.7); }
    this.avisa('cura', { m, n });
    return n;
  }
  carga(m, k) { if (m.especial >= 1) return; m.especial = Math.min(1, m.especial + k * (m.amuleto === 'foco' ? 1.14 : 1)); if (m.especial >= 1) this.avisa('lleno', { m }); }
  // Golpea todo lo que esté en un círculo.
  area(d, x, z, r, dano, op = {}) {
    let n = 0;
    for (const m of this.magos) {
      if (!m.vivo || !this.rival(m, d)) continue;
      const l = hip(m.x - x, m.z - z);
      if (l > r + m.r * 0.7) continue;
      this.danar(m, dano * d.f, d, { dx: (m.x - x) / (l || 1), dz: (m.z - z) / (l || 1), ...op }); n++;
    }
    for (const q of this.torretas) if (q.eq !== d.eq && hip(q.x - x, q.z - z) < r + 0.4) this.pegaTorreta(q, dano * d.f, d);
    return n;
  }
  pegaTorreta(q, n, d) { q.vida -= n; this.avisa('golpeTorreta', { q, n: Math.round(n) }); this.carga(d, (n / d.f / d.b.necesita) * 0.5); }

  // ---------- Atacar ----------
  puedeAtacar(m) { return m.vivo && !this.fin && this.quieto <= 0 && m.cargas >= 1 && m.espera <= 0 && m.aturdido <= 0 && !m.salto && !m.haz; }
  atacar(m, dx, dz) {
    if (!this.puedeAtacar(m)) return false;
    const l = hip(dx, dz); if (!l) return false; dx /= l; dz /= l;
    const a = m.b.ataque, fuerza = m.filo > 0 ? 2 : 1;
    m.cargas -= 1; m.espera = 0.34; m.bloqueo = 0.3; m.mira = Math.atan2(dx, dz); m.sinPelear = 0; m.delatado = 1; m.sigilo = 0; m.filo = 0; m.invul = 0;
    this.avisa('ataca', { m, dx, dz });
    const dano = a.dano * m.f * fuerza;
    const lanza = (ang, extra = {}) => this.tiros.push({ i: this.sigue++, tipo: a.tipo, d: m, eq: m.eq, skin: m.skin, x: m.x + Math.sin(ang) * 0.45, z: m.z + Math.cos(ang) * 0.45, vx: Math.sin(ang) * a.velocidad, vz: Math.cos(ang) * a.velocidad, r: a.ancho, queda: a.alcance, dano, toco: new Set(), edad: 0, fuerza, ...extra });
    if (a.tipo === 'abanico') {
      this.luego.push({ en: this.t + 0.13, f: () => {
        if (!m.vivo) return;
        this.avisa('abanico', { m, dx, dz });
        for (const q of this.magos) {
          if (!q.vivo || !this.rival(q, m)) continue;
          const ex = q.x - m.x, ez = q.z - m.z, e = hip(ex, ez);
          if (e < a.alcance + q.r && Math.abs(difAngulo(m.mira, Math.atan2(ex, ez))) < a.arco + Math.atan2(q.r, e || 0.01) && this.libre(m.x, m.z, q.x, q.z)) this.danar(q, dano, m, { empuja: a.empuja, dx: ex / (e || 1), dz: ez / (e || 1) });
        }
        for (const q of this.torretas) if (q.eq !== m.eq && hip(q.x - m.x, q.z - m.z) < a.alcance + 0.4 && Math.abs(difAngulo(m.mira, Math.atan2(q.x - m.x, q.z - m.z))) < a.arco + 0.2) this.pegaTorreta(q, dano, m);
      } });
    } else if (a.tipo === 'rafaga') {
      for (let i = 0; i < a.tiros; i++) this.luego.push({ en: this.t + 0.05 + i * a.cada, f: () => { if (m.vivo && m.aturdido <= 0) { lanza(m.mira, { lado: i - 1 }); this.avisa('dispara', { m, n: i }); } } });
      m.espera = 0.42; m.bloqueo = 0.42;
    } else if (a.tipo === 'chispas') {
      for (let i = 0; i < a.tiros; i++) lanza(m.mira + (i - (a.tiros - 1) / 2) * a.abre, { rebota: a.rebotes });
      this.avisa('dispara', { m, n: 0 });
    } else if (a.tipo === 'ola') {
      lanza(m.mira, { atraviesa: true, crece: a.crece, cura: a.cura * m.f, empuja: a.empuja }); this.avisa('dispara', { m, n: 0 });
    } else if (a.tipo === 'medialuna') {
      lanza(m.mira, { atraviesa: true, vuelve: 1 }); this.avisa('dispara', { m, n: 0 });
    } else if (a.tipo === 'haz') {
      m.haz = { t: 0, pulso: 0, dano, largo: a.alcance }; m.espera = a.dura + 0.05; m.bloqueo = a.dura;
    }
    return true;
  }

  // Ayuda de puntería: hacia dónde tirar para pegarle al rival más cómodo.
  blanco(m, alcance = m.b.ataque.alcance) {
    let mejor = null, nota = Infinity;
    for (const q of this.magos) {
      if (!q.vivo || !this.rival(q, m) || !this.visible(q, m.eq)) continue;
      const d = hip(q.x - m.x, q.z - m.z);
      if (d > alcance + 1) continue;
      const n = d * (0.6 + 0.4 * (q.vida / q.max)) + (this.libre(m.x, m.z, q.x, q.z) ? 0 : 4);
      if (n < nota) { nota = n; mejor = q; }
    }
    return mejor;
  }
  adelanta(m, q, velocidad) {
    const d = hip(q.x - m.x, q.z - m.z), t = velocidad ? Math.min(0.8, d / velocidad) : 0.12, v = this.velocidadDe(q) * 0.85;
    return { x: q.x + q.mx * v * t, z: q.z + q.mz * v * t };
  }
  velocidadDe(m) {
    let v = m.b.velocidad * (m.amuleto === 'prisa' ? 1.06 : 1);
    if (m.rapido > 0) v *= 1 + m.rapidoK;
    if (m.lento > 0) v *= 1 - m.lentoK;
    if (m.haz) v *= 0.55;
    if (m.estrellas) v *= 1 - 0.035 * m.estrellas;
    return v;
  }

  // ---------- Poderes especiales ----------
  // precision: 0 a 1. La tuya es siempre la misma; los bots torpes lanzan poderes más flojos.
  lanzar(m, dx, dz, lejos = 1, precision = 0.8) {
    if (!m.vivo || this.fin || m.especial < 1 || m.aturdido > 0 || m.salto) return false;
    const p = PODERES[m.poder], l = hip(dx, dz) || 1; dx /= l; dz /= l;
    const k = 0.82 + 0.4 * entre(precision, 0, 1), ang = Math.atan2(dx, dz);
    const alc = p.alcance * entre(lejos, 0, 1); let px = m.x + dx * alc, pz = m.z + dz * alc;
    m.especial = 0; m.mira = ang; m.bloqueo = 0.45; m.espera = 0.3; m.sinPelear = 0; m.delatado = 1; m.invul = 0; if (m.poder !== 'manto') m.sigilo = 0;
    this.avisa('poder', { m, poder: m.poder, dx, dz, x: px, z: pz, k });
    const zona = (o) => this.zonas.push({ i: this.sigue++, tipo: m.poder, d: m, eq: m.eq, skin: m.skin, x: px, z: pz, t: 0, k, pulso: 0, ...o });
    const tarde = (s, f) => this.luego.push({ en: this.t + s, f });
    const aliados = (r, f) => this.magos.forEach((q) => { if (q.vivo && q.eq === m.eq && hip(q.x - m.x, q.z - m.z) < r) f(q); });
    switch (m.poder) {
      case 'zarzas': {
        const cx = m.x + dx * 1.7, cz = m.z + dz * 1.7, h = (p.ancho * (0.9 + 0.1 * k)) / 2;
        this.muros.push({ i: this.sigue++, d: m, eq: m.eq, skin: m.skin, ax: cx - dz * h, az: cz + dx * h, bx: cx + dz * h, bz: cz - dx * h, nx: dx, nz: dz, t: 0, dura: p.dura * k, dano: p.dano * m.f });
        this.magos.forEach((q) => { if (q.vivo && this.rival(q, m) && aSegmento(q.x, q.z, cx - dz * h, cz + dx * h, cx + dz * h, cz - dx * h).d < 1) this.danar(q, p.dano * m.f * k, m, { empuja: 1.1, dx, dz, carga: 0.35 }); });
        break;
      }
      case 'raices': tarde(0.42, () => { this.avisa('brote', { x: px, z: pz, r: p.radio, m }); this.area(m, px, pz, p.radio, p.dano * k, { atrapa: p.atrapa * k, carga: 0.35 }); }); zona({ tipo: 'aviso', r: p.radio, dura: 0.42 }); break;
      case 'jardin': zona({ r: p.radio, dura: p.dura, x: m.x, z: m.z, cura: p.cura * m.f * k }); break;
      case 'remolino': zona({ r: p.radio, dura: p.alcance / p.velocidad, x: m.x + dx * 0.8, z: m.z + dz * 0.8, vx: dx * p.velocidad, vz: dz * p.velocidad, dano: p.dano * k }); break;
      case 'brisa': {
        m.salto = { t: 0, dura: 0.26, vx: (dx * p.alcance) / 0.26, vz: (dz * p.alcance) / 0.26, dano: p.dano * m.f * k, toco: new Set() }; m.cargas = 3; m.rapido = 2.2; m.rapidoK = 0.28; m.invul = 0.3; break;
      }
      case 'corriente': zona({ dura: p.dura * k, ax: m.x, az: m.z, bx: m.x + dx * p.alcance, bz: m.z + dz * p.alcance, dx, dz, r: p.ancho / 2 }); break;
      case 'lluvia': zona({ r: p.radio, dura: p.dura, dano: p.dano * k, faltan: p.golpes }); break;
      case 'prisma': { const q = this.cerca(px, pz); this.torretas.push({ i: this.sigue++, d: m, eq: m.eq, skin: m.skin, x: q.x, z: q.z, vida: p.vida * m.f * k, max: p.vida * m.f * k, t: 0, dura: p.dura, espera: 0.4, dano: p.dano * m.f }); break; }
      case 'cometa': this.tiros.push({ i: this.sigue++, tipo: 'cometa', d: m, eq: m.eq, skin: m.skin, x: m.x + dx * 0.6, z: m.z + dz * 0.6, vx: dx * p.velocidad, vz: dz * p.velocidad, r: p.ancho, queda: p.alcance, dano: p.dano * m.f * k, toco: new Set(), edad: 0, atraviesa: true, pasaMuros: true, empuja: 1, especial: true }); break;
      case 'marea':
        this.avisa('marea', { m, r: p.radio });
        aliados(p.radio, (q) => tarde(0.1 + hip(q.x - m.x, q.z - m.z) * 0.06, () => this.curar(q, p.cura * m.f * k, m)));
        this.magos.forEach((q) => { const d = hip(q.x - m.x, q.z - m.z); if (q.vivo && this.rival(q, m) && d < p.radio) tarde(d * 0.07, () => this.danar(q, p.dano * m.f * k, m, { carga: 0.35, empuja: 1.5, dx: (q.x - m.x) / (d || 1), dz: (q.z - m.z) / (d || 1) })); });
        break;
      case 'burbujas': aliados(p.radio, (q) => { q.escudo = Math.max(q.escudo, p.escudo * m.f * k); q.escudoT = p.dura; this.avisa('burbuja', { m: q }); }); break;
      case 'geiser': zona({ tipo: 'aviso', r: p.radio, dura: p.espera }); tarde(p.espera, () => { this.avisa('geiser', { x: px, z: pz, r: p.radio, m }); this.area(m, px, pz, p.radio, p.dano * k, { aturde: p.atrapa * k, carga: 0.35 }); this.magos.forEach((q) => { if (q.vivo && this.rival(q, m) && hip(q.x - px, q.z - pz) < p.radio + q.r) q.aire = 0.8; }); }); break;
      case 'fogonazo':
        this.avisa('fogonazo', { m, dx, dz, r: p.alcance });
        this.magos.forEach((q) => { const ex = q.x - m.x, ez = q.z - m.z, e = hip(ex, ez); if (q.vivo && this.rival(q, m) && e < p.alcance + q.r && Math.abs(difAngulo(ang, Math.atan2(ex, ez))) < p.arco && this.libre(m.x, m.z, q.x, q.z)) this.danar(q, p.dano * m.f * k, m, { carga: 0.35, aturde: p.atrapa * k, empuja: 0.6, dx: ex / (e || 1), dz: ez / (e || 1) }); });
        break;
      case 'coraza': m.escudo = p.escudo * m.f * k; m.escudoT = p.dura; zona({ x: m.x, z: m.z, r: p.radio, dura: p.dura, sigue: m }); break;
      case 'iman':
        this.avisa('iman', { m, r: p.radio });
        this.magos.forEach((q) => { const ex = m.x - q.x, ez = m.z - q.z, e = hip(ex, ez); if (q.vivo && this.rival(q, m) && e < p.radio) { this.danar(q, p.dano * m.f * k, m, { aturde: p.atrapa, carga: 0.35 }); const f = Math.max(0, e - 1.1) * 6.3; q.kx = (ex / (e || 1)) * f; q.kz = (ez / (e || 1)) * f; } });
        break;
      case 'sombra': { this.avisa('sale', { m, x: m.x, z: m.z }); const q = this.cerca(px, pz); m.x = q.x; m.z = q.z; m.invul = 0.35; this.acomoda(m); tarde(0.12, () => { if (m.vivo) { this.avisa('sombra', { m, r: p.radio }); this.area(m, m.x, m.z, p.radio, p.dano * k, { empuja: 0.8, carga: 0.35 }); } }); break; }
      case 'manto': m.sigilo = p.dura * k; m.rapido = m.sigilo; m.rapidoK = 0.2; m.filo = 99; m.delatado = 0; break;
      case 'lunallena': zona({ r: p.radio, dura: p.alcance / p.velocidad, x: m.x + dx, z: m.z + dz, vx: dx * p.velocidad, vz: dz * p.velocidad, dano: p.dano * k, final: p.final * k }); break;
    }
    return true;
  }

  // ---------- Un pasito de tiempo ----------
  paso(dt = PASO) {
    if (this.fin && this.fin.t + 3 < this.t) return;
    this.t += dt;
    if (this.quieto > 0) { this.quieto -= dt; if (this.quieto <= 0) this.avisa('empieza', {}); return; }
    for (let i = 0; i < this.luego.length; i++) if (this.luego[i].en <= this.t) { const f = this.luego[i].f; this.luego.splice(i--, 1); if (!this.fin) f(); }
    for (const m of this.enTurno()) this.pasoMago(m, dt);
    this.separa();
    for (const m of this.magos) if (m.vivo) { this.acomoda(m); m.enArbusto = this.celda(m.x, m.z) === ARBUSTO; }
    for (let i = this.tiros.length - 1; i >= 0; i--) if (this.pasoTiro(this.tiros[i], dt)) this.tiros.splice(i, 1);
    for (let i = this.zonas.length - 1; i >= 0; i--) if (this.pasoZona(this.zonas[i], dt)) this.zonas.splice(i, 1);
    for (let i = this.torretas.length - 1; i >= 0; i--) if (this.pasoTorreta(this.torretas[i], dt)) this.torretas.splice(i, 1);
    for (let i = this.muros.length - 1; i >= 0; i--) { const w = this.muros[i]; w.t += dt; if (w.t >= w.dura) { this.avisa('finMuro', { w }); this.muros.splice(i, 1); } }
    if (!this.fin) this.modo.paso(dt);
  }

  pasoMago(m, dt) {
    if (!m.vivo) { if (m.renace > 0) { m.renace -= dt; if (m.renace <= 0 && !this.fin) this.nace(m); } return; }
    for (const k of ['espera', 'bloqueo', 'atrapado', 'aturdido', 'lento', 'rapido', 'sigilo', 'delatado', 'invul', 'aire']) if (m[k] > 0) m[k] -= dt;
    if (m.lento <= 0) m.lentoK = 0;
    if (m.escudoT > 0) { m.escudoT -= dt; if (m.escudoT <= 0) { m.escudo = 0; this.avisa('finEscudo', { m }); } }
    m.cargas = Math.min(3, m.cargas + dt / m.b.recarga);
    this.carga(m, dt * 0.006);
    // recuperarse cuando pasa un rato sin pelear
    m.sinPelear += dt;
    if (m.sinPelear > (m.amuleto === 'aliento' ? 2 : 3) && m.vida < m.max) { m.latido -= dt; if (m.latido <= 0) { m.latido = 0.9; this.curar(m, m.max * 0.13, null); } } else m.latido = 0;
    // moverse
    let vx = 0, vz = 0;
    if (m.salto) {
      const s = m.salto; s.t += dt; vx = s.vx; vz = s.vz;
      for (const q of this.magos) if (q.vivo && this.rival(q, m) && !s.toco.has(q) && hip(q.x - m.x, q.z - m.z) < q.r + m.r + 0.35) { s.toco.add(q); this.danar(q, s.dano, m, { carga: 0.35, empuja: 0.7, dx: vx / hip(vx, vz), dz: vz / hip(vx, vz) }); }
      if (s.t >= s.dura) { m.salto = null; this.avisa('finSalto', { m }); }
    } else if (m.aturdido <= 0 && m.atrapado <= 0) {
      const l = hip(m.mx, m.mz), v = this.velocidadDe(m); const k = l > 1 ? 1 / l : 1;
      vx = m.mx * k * v; vz = m.mz * k * v;
    }
    m.andando = hip(vx, vz);
    const n = hip(m.kx, m.kz) * dt > 0.2 || m.salto ? 3 : 1;
    for (let i = 0; i < n; i++) { m.x += ((vx + m.kx) * dt) / n; m.z += ((vz + m.kz) * dt) / n; if (n > 1) this.acomoda(m); }
    const f = Math.exp(-9 * dt); m.kx *= f; m.kz *= f;
    // girar hacia donde camina, si no está atacando
    if (m.bloqueo <= 0 && m.andando > 0.3) m.mira += difAngulo(m.mira, Math.atan2(vx, vz)) * Math.min(1, dt * 14);
    if (m.haz) this.pasoHaz(m, dt);
  }
  pasoHaz(m, dt) {
    const a = m.b.ataque, h = m.haz; h.t += dt;
    if (m.apunta) m.mira += entre(difAngulo(m.mira, Math.atan2(m.apunta.x, m.apunta.z)), -2.6 * dt, 2.6 * dt);
    const dx = Math.sin(m.mira), dz = Math.cos(m.mira);
    let largo = a.alcance; for (let s = 0.3; s < a.alcance; s += 0.2) if (this.tapa(m.x + dx * s, m.z + dz * s)) { largo = s; break; }
    for (const w of this.muros) if (w.eq !== m.eq) { const c = cruce(m.x, m.z, m.x + dx * largo, m.z + dz * largo, w); if (c < 1) largo *= c; }
    h.largo = largo;
    if (h.t >= ((h.pulso + 0.5) * a.dura) / a.pulsos) {
      h.pulso++;
      for (const q of this.magos) if (q.vivo && this.rival(q, m) && aSegmento(q.x, q.z, m.x, m.z, m.x + dx * largo, m.z + dz * largo).d < q.r + a.ancho) this.danar(q, h.dano, m, { suave: true, frena: 0.12 });
      for (const q of this.torretas) if (q.eq !== m.eq && aSegmento(q.x, q.z, m.x, m.z, m.x + dx * largo, m.z + dz * largo).d < 0.4 + a.ancho) this.pegaTorreta(q, h.dano, m);
    }
    if (h.t >= a.dura) m.haz = null;
  }
  // Que no se encimen los magos.
  separa() {
    const v = this.magos;
    for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) {
      const a = v[i], b = v[j]; if (!a.vivo || !b.vivo || a.salto || b.salto) continue;
      const dx = b.x - a.x, dz = b.z - a.z, d = hip(dx, dz), m = (a.r + b.r) * 0.92;
      if (d < m) { const k = ((m - d) / 2) * 0.5, ux = d ? dx / d : 1, uz = d ? dz / d : 0; a.x -= ux * k; a.z -= uz * k; b.x += ux * k; b.z += uz * k; }
    }
  }

  pasoTiro(p, dt) {
    p.edad += dt;
    const v = hip(p.vx, p.vz);
    if (p.vuelve === 2) { // la medialuna regresa a su dueño
      const dx = p.d.x - p.x, dz = p.d.z - p.z, d = hip(dx, dz); if (!p.d.vivo || d < 0.5) { this.avisa('finTiro', { p, suave: true }); return true; }
      const s = 14; p.vx = (dx / d) * s; p.vz = (dz / d) * s;
    }
    const pasos = Math.max(1, Math.ceil((v * dt) / 0.16));
    for (let i = 0; i < pasos; i++) {
      const ax = p.x, az = p.z; p.x += (p.vx * dt) / pasos; p.z += (p.vz * dt) / pasos; p.queda -= (v * dt) / pasos;
      if (p.crece) p.r += p.crece * (dt / pasos) * 3;
      if (!p.pasaMuros && p.vuelve !== 2 && this.tapa(p.x, p.z)) {
        if (p.rebota > 0) { p.rebota--; p.queda += 1.2; const hx = this.tapa(p.x, az), hz = this.tapa(ax, p.z); if (hx || !hz) p.vx *= -1; if (hz || !hx) p.vz *= -1; p.x = ax; p.z = az; p.toco.clear(); this.avisa('rebote', { p }); continue; }
        if (p.vuelve === 1) { p.vuelve = 2; p.toco.clear(); return false; }
        p.x = ax; p.z = az; this.avisa('finTiro', { p, pared: true }); return true;
      }
      if (p.pasaMuros) this.rompe(p.x, p.z);
      for (const w of this.muros) if (w.eq !== p.eq && aSegmento(p.x, p.z, w.ax, w.az, w.bx, w.bz).d < 0.34 + p.r * 0.3) { if (p.especial) { w.t = w.dura; } else { this.avisa('finTiro', { p, pared: true }); return true; } }
      for (const m of this.magos) {
        if (!m.vivo || p.toco.has(m) || m === p.d) continue;
        const ancho = p.tipo === 'ola' ? distanciaOla(p, m) : hip(m.x - p.x, m.z - p.z) - p.r;
        if (ancho > m.r) continue;
        if (m.eq === p.eq) { if (p.cura && m.vida < m.max) { p.toco.add(m); this.curar(m, p.cura, p.d); } continue; }
        p.toco.add(m);
        this.danar(m, p.dano, p.d, { empuja: p.empuja || 0.12, dx: p.vx / v, dz: p.vz / v, carga: p.especial ? 0.35 : 1 });
        this.avisa('golpe', { p, m });
        if (!p.atraviesa) { this.avisa('finTiro', { p }); return true; }
      }
      for (const q of this.torretas) if (q.eq !== p.eq && !p.toco.has(q) && hip(q.x - p.x, q.z - p.z) < 0.42 + p.r) { p.toco.add(q); this.pegaTorreta(q, p.dano, p.d); if (!p.atraviesa) { this.avisa('finTiro', { p }); return true; } }
      if (p.queda <= 0) { if (p.vuelve === 1) { p.vuelve = 2; p.toco.clear(); return false; } this.avisa('finTiro', { p, lejos: true }); return true; }
    }
    return false;
  }

  pasoZona(z, dt) {
    z.t += dt;
    if (z.sigue) { z.x = z.sigue.x; z.z = z.sigue.z; if (!z.sigue.vivo || z.sigue.escudo <= 0) z.t = z.dura; }
    if (z.vx !== undefined) { z.x += z.vx * dt; z.z += z.vz * dt; }
    const dentro = (f, r = z.r) => { for (const m of this.magos) if (m.vivo && hip(m.x - z.x, m.z - z.z) < r + m.r * 0.5) f(m); };
    const pulso = (cada, f) => { z.pulso -= dt; if (z.pulso <= 0) { z.pulso += cada; f(); } };
    if (z.tipo === 'jardin') pulso(0.5, () => dentro((m) => { if (m.eq === z.eq) this.curar(m, z.cura / 2, z.d); else this.danar(m, 60 * z.d.f, z.d, { suave: true, frena: 0.2 }); }));
    else if (z.tipo === 'remolino') {
      dentro((m) => { if (m.eq !== z.eq && m.invul <= 0) { const dx = z.x - m.x, dz = z.z - m.z; m.x += (z.vx * 0.82 + dx * 3.4) * dt; m.z += (z.vz * 0.82 + dz * 3.4) * dt; m.lento = 0.2; m.lentoK = 0.6; } }, z.r * 1.15);
      pulso(0.32, () => { this.area(z.d, z.x, z.z, z.r, z.dano, { suave: true, carga: 0.35 }); this.rompe(z.x, z.z); });
    } else if (z.tipo === 'corriente') {
      for (const m of this.magos) if (m.vivo && aSegmento(m.x, m.z, z.ax, z.az, z.bx, z.bz).d < z.r + m.r * 0.4) { if (m.eq === z.eq) { m.rapido = Math.max(m.rapido, 0.25); m.rapidoK = Math.max(0.36, m.rapidoK * 0.99); } else { m.lento = 0.25; m.lentoK = 0.4; m.x += z.dx * 0.9 * dt; m.z += z.dz * 0.9 * dt; } }
    } else if (z.tipo === 'lluvia') pulso(z.dura / 11, () => {
      if (z.faltan-- <= 0) return;
      let x, y; const r = this.azar, v = this.magos.filter((m) => m.vivo && m.eq !== z.eq && hip(m.x - z.x, m.z - z.z) < z.r + 0.3);
      if (v.length && r() < 0.62) { const m = r.uno(v); x = m.x + r.entre(-0.45, 0.45); y = m.z + r.entre(-0.45, 0.45); } else { const a = r() * TAU, q = Math.sqrt(r()) * z.r; x = z.x + Math.cos(a) * q; y = z.z + Math.sin(a) * q; }
      this.avisa('rayito', { x, z: y, skin: z.skin, d: z.d }); this.luego.push({ en: this.t + 0.16, f: () => this.area(z.d, x, y, 0.8, z.dano, { carga: 0.35 }) });
    });
    else if (z.tipo === 'coraza') dentro((m) => { if (m.eq !== z.eq) { m.lento = 0.2; m.lentoK = 0.35; } });
    else if (z.tipo === 'lunallena') { dentro((m) => { if (m.eq !== z.eq) { m.lento = 0.3; m.lentoK = 0.42; } }); pulso(0.4, () => this.area(z.d, z.x, z.z, z.r, z.dano, { suave: true, carga: 0.35 })); if (z.t >= z.dura) { this.avisa('estalla', { x: z.x, z: z.z, r: z.r * 1.2, m: z.d }); this.area(z.d, z.x, z.z, z.r * 1.2, z.final, { empuja: 1.1, carga: 0.35 }); } }
    return z.t >= z.dura;
  }

  pasoTorreta(q, dt) {
    q.t += dt; q.espera -= dt;
    if (q.vida <= 0 || q.t >= q.dura) { this.avisa('finTorreta', { q }); return true; }
    if (q.espera <= 0) {
      const p = PODERES.prisma; let mejor = null, d0 = p.radio;
      for (const m of this.magos) if (m.vivo && m.eq !== q.eq && this.visible(m, q.eq)) { const d = hip(m.x - q.x, m.z - q.z); if (d < d0 && this.libre(q.x, q.z, m.x, m.z)) { d0 = d; mejor = m; } }
      if (mejor) { q.espera = p.cada; const a = Math.atan2(mejor.x - q.x, mejor.z - q.z); q.mira = a; this.tiros.push({ i: this.sigue++, tipo: 'prisma', d: q.d, eq: q.eq, skin: q.skin, x: q.x + Math.sin(a) * 0.5, z: q.z + Math.cos(a) * 0.5, vx: Math.sin(a) * 13, vz: Math.cos(a) * 13, r: 0.22, queda: p.radio + 0.8, dano: q.dano, toco: new Set(), edad: 0, especial: true }); this.avisa('tiraPrisma', { q }); } else q.espera = 0.15;
    }
    return false;
  }
}

// En qué parte del camino (0 a 1) se cruza un rayo con un muro de zarzas.
function cruce(ax, az, bx, bz, w) {
  const rx = bx - ax, rz = bz - az, sx = w.bx - w.ax, sz = w.bz - w.az, k = rx * sz - rz * sx; if (Math.abs(k) < 1e-9) return 1;
  const t = ((w.ax - ax) * sz - (w.az - az) * sx) / k, u = ((w.ax - ax) * rz - (w.az - az) * rx) / k;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? t : 1;
}
// La ola es una línea ancha, atravesada en su camino.
function distanciaOla(p, m) { const v = hip(p.vx, p.vz), ux = p.vx / v, uz = p.vz / v, dx = m.x - p.x, dz = m.z - p.z; const f = Math.abs(dx * ux + dz * uz), l = Math.abs(dx * uz - dz * ux); return hip(Math.max(0, f - 0.12), Math.max(0, l - p.r)); }
