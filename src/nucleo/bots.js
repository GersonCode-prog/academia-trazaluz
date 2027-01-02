// Los magos que maneja el juego. Cada uno piensa unas cuantas veces por segundo:
// qué quiere, a quién le pega, por dónde camina y cuándo usa su poder.
// 'destreza' (0 a 1) cambia su puntería, sus reflejos y qué tan listo es.
import { PODERES } from '../datos/magos.js';
import { entre, difAngulo } from './mundo.js';
const hip = Math.hypot;
const mezcla = (a, b, t) => a + (b - a) * t;
const VECINOS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
// Todos piensan una vez por paso; cada vez empieza una punta distinta de la lista.
export function piensan(l, dt, par) { for (let i = 0, n = l.length; i < n; i++) l[par ? i : n - 1 - i].paso(dt); }

// Distancia en pasos desde un punto a todo el mapa, rodeando paredes.
function camino(w, tx, tz) {
  const { W, H } = w.mapa, d = new Int16Array(W * H).fill(-1), cola = new Int32Array(W * H); let a = 0, b = 0;
  const i0 = entre(Math.floor(tz), 0, H - 1) * W + entre(Math.floor(tx), 0, W - 1); d[i0] = 0; cola[b++] = i0;
  while (a < b) { const i = cola[a++], x = i % W, z = (i / W) | 0; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, nz = z + dz, n = nz * W + nx; if (nx < 0 || nz < 0 || nx >= W || nz >= H || d[n] >= 0 || !w.pisable(nx + 0.5, nz + 0.5)) continue; d[n] = d[i] + 1; cola[b++] = n; } }
  return d;
}
function pasaAncho(w, ax, az, bx, bz, r) {
  const l = hip(bx - ax, bz - az) || 1, nx = (-(bz - az) / l) * r, nz = ((bx - ax) / l) * r;
  return w.libre(ax + nx, az + nz, bx + nx, bz + nz, true) && w.libre(ax - nx, az - nz, bx - nx, bz - nz, true) && w.pisable(bx, bz);
}

export class Cerebro {
  constructor(w, m) {
    this.w = w; this.m = m; const r = w.azar;
    this.s = m.destreza; this.espera = r.entre(0, 0.3); this.lado = r() < 0.5 ? 1 : -1; this.cambia = r.entre(0.4, 1.2);
    this.sg = m.x > w.mapa.W / 2 ? -1 : 1; // los de la derecha eligen camino como en un espejo, para que los dos lados sean iguales
    this.brio = r.entre(0.25, 1); this.obra = r.entre(0.2, 1); this.sitio = { a: r() * 6.283, r: r.entre(1.15, 2.2) }; this.meta = null; this.huye = false; this.foco = null; this.guarda = 0;
  }
  paso(dt) {
    const m = this.m; if (!m.vivo) { m.mx = m.mz = 0; this.foco = null; return; }
    this.cambia -= dt; if (this.cambia <= 0) { this.cambia = this.w.azar.entre(0.45, 1.5); if (this.w.azar() < 0.7) this.lado *= -1; }
    this.guarda -= dt; this.espera -= dt;
    if (this.espera <= 0) { this.espera = mezcla(0.34, 0.12, this.s) * this.w.azar.entre(0.8, 1.25); this.piensa(); }
    if (m.haz && this.foco) { m.apunta = { x: this.foco.x - m.x, z: this.foco.z - m.z }; }
  }

  piensa() {
    const { w, m } = this, r = w.azar, a = m.b.ataque;
    const solo = w.modo.id === 'ultimo', rivales = w.magos.filter((q) => q.vivo && q.eq !== m.eq && (!solo || hip(q.x - m.x, q.z - m.z) < 9) && w.visible(q, m.eq)).map((q) => ({ q, d: hip(q.x - m.x, q.z - m.z) })).sort((x, y) => x.d - y.d);
    const cerca = rivales[0]; const alcance = a.alcance;
    // ¿me retiro?
    const fuerza = m.vida / m.max;
    if (this.huye ? fuerza > 0.72 : fuerza < mezcla(0.16, 0.36, this.s) && cerca && cerca.d < 7) this.huye = !this.huye && r() < 0.35 + this.s * 0.6;
    const meta = this.objetivo(rivales);
    const conviene = !solo || !cerca || m.vida >= cerca.q.vida * mezcla(0.5, 0.85, this.brio * -1 + 1) || w.t > 85 || cerca.d < alcance * 0.55;
    // ---- pegar ----
    let foco = null, nota = 1e9;
    for (const { q, d } of rivales) {
      if (d > alcance + 0.5) continue;
      const ve = a.tipo === 'chispas' ? d < 3 || w.libre(m.x, m.z, q.x, q.z) : w.libre(m.x, m.z, q.x, q.z); if (!ve) continue;
      const n = d * 0.5 + (q.vida / q.max) * 4 + (q.invul > 0 ? 6 : 0) + (q.escudo > 0 ? 2 : 0) - q.estrellas * 1.4; if (n < nota) { nota = n; foco = q; }
    }
    this.foco = foco;
    if (foco && w.puedeAtacar(m)) {
      const d = hip(foco.x - m.x, foco.z - m.z), remata = foco.vida < a.dano * m.f * (a.tiros || 1) * 0.9;
      const ganas = (remata || m.cargas >= 2.9 ? 1 : d < alcance * 0.75 ? 0.85 : 0.5) * mezcla(0.22, 1, Math.min(1, this.s / 0.42));
      if (d < alcance * (0.99 - 0.06 * this.s) + foco.r && foco.invul <= 0.1 && r() < ganas) {
        const p = w.adelanta(m, foco, a.velocidad); const k = mezcla(0.25, 1, this.s);
        const tx = foco.x + (p.x - foco.x) * k, tz = foco.z + (p.z - foco.z) * k, err = mezcla(0.30, 0.055, this.s) * (r() + r() - 1);
        const ang = Math.atan2(tx - m.x, tz - m.z) + err * (1 + 0.8 * Math.max(0, 1 - this.s / 0.25)); m.apunta = { x: Math.sin(ang), z: Math.cos(ang) }; w.atacar(m, Math.sin(ang), Math.cos(ang));
      }
    }
    if (m.especial >= 1 && this.guarda <= 0 && r() < mezcla(0.06, 1, Math.min(1, this.s / 0.4))) this.poder(rivales, foco);
    // ---- caminar ----
    let tx = meta.x, tz = meta.z, pelea = foco && !meta.urge && conviene; if (solo && !conviene && cerca && cerca.d < 6.5 && !meta.urge) { const l = this.refugio(cerca.q); tx = l.x; tz = l.z; }
    if (this.huye && cerca) { const lejos = this.refugio(cerca.q); tx = lejos.x; tz = lejos.z; pelea = false; }
    let [vx, vz] = this.rumbo(tx, tz);
    const llega = hip(tx - m.x, tz - m.z) < 0.45; if (llega) vx = vz = 0;
    if (pelea) {
      const dx = foco.x - m.x, dz = foco.z - m.z, d = hip(dx, dz) || 1, quiere = m.b.distancia * (m.cargas < 0.8 && m.b.distancia > 2.5 ? 1.25 : 1);
      const hacia = entre((d - quiere) * 0.9, -1, 1), lado = this.lado * mezcla(0.35, 0.9, this.s), peso = meta.peso ?? 0.35;
      let sx = (dx / d) * hacia - (dz / d) * lado, sz = (dz / d) * hacia + (dx / d) * lado;
      if (!w.pisable(m.x + sx * 0.9, m.z + sz * 0.9)) { this.lado *= -1; sx = (dx / d) * hacia + (dz / d) * lado; sz = (dz / d) * hacia - (dx / d) * lado; }
      vx = vx * peso + sx * (1 - peso); vz = vz * peso + sz * (1 - peso);
    } else if (cerca && !this.huye && !meta.urge && cerca.d < 9 && m.b.distancia < 2.5 && this.brio > 0.4 && hip(meta.x - cerca.q.x, meta.z - cerca.q.z) < 6) [vx, vz] = this.rumbo(cerca.q.x, cerca.q.z);
    // ---- esquivar ----
    if (r() < this.s * 0.9) for (const p of w.tiros) {
      if (p.eq === m.eq) continue; const dx = m.x - p.x, dz = m.z - p.z, v = hip(p.vx, p.vz), f = (dx * p.vx + dz * p.vz) / v; if (f < 0 || f > 4.5) continue;
      const l = (dx * p.vz - dz * p.vx) / v; if (Math.abs(l) > p.r + m.r + 0.25) continue;
      const q = l >= 0 ? 1 : -1; const ex = (p.vz / v) * q, ez = (-p.vx / v) * q; if (w.pisable(m.x + ex * 0.8, m.z + ez * 0.8)) { vx = vx * 0.3 + ex; vz = vz * 0.3 + ez; } break;
    }
    for (const z of w.zonas) if (z.eq !== m.eq && z.x !== undefined && ['aviso', 'lluvia', 'remolino', 'lunallena'].includes(z.tipo)) { const dx = m.x - z.x, dz = m.z - z.z, d = hip(dx, dz); if (d < z.r + 0.9 && r() < 0.3 + this.s * 0.7) { vx = vx * 0.25 + dx / (d || 1); vz = vz * 0.25 + dz / (d || 1); } }
    // que no se amontonen
    for (const q of w.magos) if (q !== m && q.vivo && q.eq === m.eq) { const dx = m.x - q.x, dz = m.z - q.z, d = hip(dx, dz); if (d < 1.3 && d > 0) { vx += (dx / d) * 0.5; vz += (dz / d) * 0.5; } }
    const l = hip(vx, vz); m.mx = l > 0.08 ? vx / Math.max(1, l) : 0; m.mz = l > 0.08 ? vz / Math.max(1, l) : 0;
  }

  rumbo(tx, tz) {
    const { w, m } = this, d = hip(tx - m.x, tz - m.z); if (d < 0.1) return [0, 0];
    if (pasaAncho(w, m.x, m.z, tx, tz, m.r * 0.85)) return [(tx - m.x) / d, (tz - m.z) / d];
    const { W } = w.mapa; const k = Math.floor(tz) * W + Math.floor(tx); if (k !== this.ck || !this.campo || w.t > this.caduca) { this.campo = camino(w, tx, tz); this.ck = k; this.caduca = w.t + 3; }
    let x = Math.floor(m.x), z = Math.floor(m.z), va = null; const c = this.campo;
    for (let n = 0; n < 7; n++) {
      let mejor = null, v = c[z * W + x]; if (v < 0) v = 999;
      for (const [ex, ez] of VECINOS) { const dx = ex * this.sg, dz = ez * this.sg, nx = x + dx, nz = z + dz, q = c[nz * W + nx]; if (q === undefined || q < 0 || q >= v) continue; if (dx && dz && (!w.pisable(x + dx + 0.5, z + 0.5) || !w.pisable(x + 0.5, z + dz + 0.5))) continue; const p = q + (dx && dz ? 0.4 : 0); if (!mejor || p < mejor.p) mejor = { p, nx, nz }; }
      if (!mejor) break; x = mejor.nx; z = mejor.nz; if (n && !pasaAncho(w, m.x, m.z, x + 0.5, z + 0.5, m.r * 0.85)) break; va = { x: x + 0.5, z: z + 0.5 };
    }
    if (!va) return [(tx - m.x) / d, (tz - m.z) / d];
    const e = hip(va.x - m.x, va.z - m.z) || 1; return [(va.x - m.x) / e, (va.z - m.z) / e];
  }
  refugio(q) {
    const { w, m } = this, modo = w.modo; if (modo.id !== 'ultimo') { const s = modo.salida(m); return { x: s.x, z: s.z }; }
    const dx = m.x - q.x, dz = m.z - q.z, d = hip(dx, dz) || 1; let mejor = { x: modo.x, z: modo.z }, nota = -1e9;
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283, x = m.x + Math.sin(a) * 4, z = m.z + Math.cos(a) * 4; if (!w.pisable(x, z) || hip(x - modo.x, z - modo.z) > modo.radio - 1) continue; const n = (Math.sin(a) * dx + Math.cos(a) * dz) / d + (w.celda(x, z) === 3 ? 0.5 : 0); if (n > nota) { nota = n; mejor = { x, z }; } }
    return mejor;
  }

  // Lo que el modo pide: a dónde ir y qué tan importante es.
  objetivo(rivales) {
    const { w, m } = this, modo = w.modo, cerca = rivales[0];
    const punto = (c, k = 1) => ({ x: c.x + Math.sin(this.sitio.a) * this.sitio.r * k, z: c.z + Math.cos(this.sitio.a) * this.sitio.r * k });
    if (modo.id === 'faro') {
      const mio = modo.duenio === m.eq && !modo.pelea; const p = punto(modo, 0.95);
      if (mio && cerca && this.brio > 0.55 && m.vida > m.max * 0.5) return { x: modo.x + (cerca.q.x - modo.x) * 0.35, z: modo.z + (cerca.q.z - modo.z) * 0.35, peso: 0.25 };
      return { ...p, peso: hip(m.x - modo.x, m.z - modo.z) < modo.r ? 0.45 : 0.62 };
    }
    if (modo.id === 'estrellas') {
      const casa = modo.bases[m.eq], otra = modo.bases[1 - m.eq], quedan = modo.quedan, falta = 12 - modo.puntos[m.eq];
      let mejor = null, n0 = 1e9; for (const s of modo.sueltas) { let n = hip(s.x - m.x, s.z - m.z); for (const q of w.magos) if (q !== m && q.vivo && q.eq === m.eq && hip(q.x - s.x, q.z - s.z) < n) n += 3; if (n < n0) { n0 = n; mejor = s; } }
      const lleva = m.estrellas; if (lleva && (lleva >= 3 || lleva >= falta || this.huye || quedan < 16 || (lleva === 2 && n0 > 4) || n0 > 8 || (cerca && cerca.d < 5 && m.vida < m.max * 0.55))) return { ...casa, urge: !cerca || cerca.d > 3.2 || lleva >= 2, peso: 0.75 };
      if (mejor && n0 < 13 && (lleva < 3)) return { x: mejor.x, z: mejor.z, peso: n0 < 3.5 ? 0.7 : 0.5 };
      if (modo.puntos[1 - m.eq] > 0 && this.obra > 0.45 && !w.magos.some((q) => q.vivo && q.eq !== m.eq && hip(q.x - otra.x, q.z - otra.z) < 4)) return { ...otra, peso: 0.7 };
      return { ...punto(w.mapa.cae, 1.2), peso: 0.35 };
    }
    // último en pie
    const r0 = hip(m.x - modo.x, m.z - modo.z); if (r0 > modo.radio - 1.6) return { x: modo.x + Math.sin(this.sitio.a) * 1.5, z: modo.z + Math.cos(this.sitio.a) * 1.5, urge: r0 > modo.radio - 0.4, peso: 0.8 };
    let mejor = null, n0 = 1e9; for (const l of modo.llamas) { const n = hip(l.x - m.x, l.z - m.z) - 2; if (n < n0 && hip(l.x - modo.x, l.z - modo.z) < modo.radio - 0.5) { n0 = n; mejor = l; } }
    for (const f of modo.faroles) { if (f.listo || hip(f.x - modo.x, f.z - modo.z) > modo.radio - 1) continue; let n = hip(f.x - m.x, f.z - m.z); if (rivales.some(({ q }) => hip(q.x - f.x, q.z - f.z) < 2.5)) n += 5; if (n < n0) { n0 = n; mejor = f; } }
    if (mejor && n0 < 14) return { x: mejor.x, z: mejor.z, peso: n0 < 2 ? 0.8 : 0.5 };
    if (cerca && (cerca.q.vida < m.vida * (0.75 + this.brio * 0.4) || w.t > 85)) return { x: cerca.q.x, z: cerca.q.z, peso: 0.2 };
    return { x: modo.x + Math.sin(this.sitio.a + w.t * 0.05) * Math.min(modo.radio * 0.55, 6), z: modo.z + Math.cos(this.sitio.a + w.t * 0.05) * Math.min(modo.radio * 0.55, 6), peso: 0.3 };
  }

  poder(rivales, foco) {
    const { w, m } = this, r = w.azar, p = PODERES[m.poder], cerca = rivales[0]; const precision = entre(mezcla(0.45, 0.95, this.s) + r.entre(-0.15, 0.1), 0.2, 1);
    const tira = (q, k = 1, v = 0) => { const a = v ? w.adelanta(m, q, v) : q, e = mezcla(0.5, 0.1, this.s); const x = a.x + r.entre(-e, e), z = a.z + r.entre(-e, e); const d = hip(x - m.x, z - m.z); this.guarda = 0.5; return w.lanzar(m, x - m.x, z - m.z, (d * k) / p.alcance, precision); };
    const juntos = (x, z, rr) => rivales.filter(({ q }) => hip(q.x - x, q.z - z) < rr).length;
    const heridos = w.magos.filter((q) => q.vivo && q.eq === m.eq && q.vida < q.max * 0.6 && hip(q.x - m.x, q.z - m.z) < (p.radio || 5)).length, mal = m.vida < m.max * 0.45;
    switch (m.poder) {
      case 'zarzas': if (cerca && cerca.d < 4.2 && (mal || r() < 0.3 || cerca.d < 2.4)) tira(cerca.q); break;
      case 'raices': case 'geiser': case 'lluvia': { const c = rivales.filter((e) => e.d < p.alcance + 0.6).sort((a, b) => juntos(b.q.x, b.q.z, p.radio) - juntos(a.q.x, a.q.z, p.radio))[0]; if (c && (juntos(c.q.x, c.q.z, p.radio) > 1 || r() < 0.35)) tira(c.q, 1, 11); break; }
      case 'jardin': if (heridos + (mal ? 1 : 0) >= 1 || (w.modo.id === 'faro' && cerca && cerca.d < 6 && hip(m.x - w.modo.x, m.z - w.modo.z) < 2.5 && r() < 0.3)) w.lanzar(m, 0, 1, 0, precision); break;
      case 'remolino': case 'lunallena': case 'cometa': if (foco && hip(foco.x - m.x, foco.z - m.z) < p.alcance * 0.75) tira(foco, 1, p.velocidad); break;
      case 'brisa': if (mal && cerca && cerca.d < 4) { w.lanzar(m, m.x - cerca.q.x, m.z - cerca.q.z, 1, precision); } else if (cerca && cerca.d < 4.4 && (cerca.q.vida < 2300 * m.f || (m.cargas < 0.7 && m.vida > m.max * 0.6))) tira(cerca.q); break;
      case 'corriente': if (cerca && cerca.d < 8 && r() < 0.3) tira(cerca.q); break;
      case 'prisma': if (cerca && cerca.d < 7) tira(cerca.q, 0.35); break;
      case 'marea': if (heridos >= 2 || mal || juntos(m.x, m.z, 4) >= 2) w.lanzar(m, 0, 1, 0, precision); break;
      case 'burbujas': case 'coraza': if (cerca && cerca.d < 5.5 && (m.vida < m.max * 0.7 || r() < 0.18)) w.lanzar(m, 0, 1, 0, precision); break;
      case 'fogonazo': if (cerca && cerca.d < 4.2 && w.libre(m.x, m.z, cerca.q.x, cerca.q.z)) tira(cerca.q); break;
      case 'iman': if (juntos(m.x, m.z, 5.2) >= 2 || (cerca && cerca.d < 4.8 && r() < 0.35)) w.lanzar(m, 0, 1, 0, precision); break;
      case 'sombra': if (mal && cerca && cerca.d < 5) w.lanzar(m, m.x - cerca.q.x, m.z - cerca.q.z, 1, precision); else if (cerca && cerca.d < 5.8 && cerca.q.vida < 2600 * m.f) tira(cerca.q); break;
      case 'manto': if ((cerca && cerca.d < 7 && r() < 0.35) || (mal && cerca && cerca.d < 7)) { w.lanzar(m, 0, 1, 0, precision); } break;
    }
  }
}
