// Los tres modos de juego: quién nace dónde, cómo se gana y cuándo termina.
export const MODOS = {
  faro: { nombre: 'Encender el faro', corto: 'Faro', equipos: true, dura: 130, meta: 45, texto: 'Quédense en el centro para encender el faro. Gana el equipo que lo mantenga encendido 45 segundos.', consejo: 'Si hay rivales adentro, nadie suma.' },
  estrellas: { nombre: 'Robo de estrellas', corto: 'Estrellas', equipos: true, dura: 140, meta: 12, texto: 'Junta estrellas y llévalas a tu base. También puedes robarlas de la base rival. Gana quien llegue a 12.', consejo: 'Si te derrotan, sueltas las que llevas.' },
  ultimo: { nombre: 'Último mago en pie', corto: 'Último', equipos: false, dura: 150, texto: 'Ocho magos, una sola vida y la niebla cerrándose. Enciende faroles para ganar llamas: dan vida y daño.', consejo: 'La niebla quema. Mantente adentro.' },
};
const hip = Math.hypot;

class Base {
  constructor(w) { this.w = w; this.quedan = MODOS[this.id].dura; this.puntos = [0, 0]; this.extra = false; }
  salida(m) { const l = this.w.mapa.salidas[m.eq]; const i = this.w.magos ? this.w.magos.filter((q) => q.eq === m.eq).indexOf(m) : 0; return l[(i < 0 ? 0 : i) % l.length]; }
  alCaer(m) { m.renace = 4; }
  reloj(dt) {
    if (this.quedan > 0) { this.quedan -= dt; return; }
    if (this.puntos[0] !== this.puntos[1]) this.termina(this.puntos[0] > this.puntos[1] ? 0 : 1);
    else if (!this.extra) { this.extra = true; this.quedan = 25; this.w.avisa('extra', {}); } else this.termina(-1);
  }
  termina(gana) { if (!this.w.fin) { this.w.fin = { gana, t: this.w.t }; this.w.avisa('fin', { gana }); } }
}

class Faro extends Base {
  get id() { return 'faro'; }
  constructor(w) { super(w); this.r = 2.75; this.x = w.mapa.faro.x; this.z = w.mapa.faro.z; this.duenio = -1; this.pelea = false; }
  paso(dt) {
    const c = [0, 0];
    for (const m of this.w.magos) if (m.vivo && hip(m.x - this.x, m.z - this.z) < this.r + 0.2) { c[m.eq]++; }
    this.pelea = c[0] > 0 && c[1] > 0;
    const d = this.pelea ? this.duenio : c[0] ? 0 : c[1] ? 1 : -1;
    if (!this.pelea && d !== this.duenio) { this.duenio = d; this.w.avisa('faro', { eq: d }); }
    if (!this.pelea && d >= 0) {
      const a = Math.floor(this.puntos[d]); this.puntos[d] += dt;
      for (const m of this.w.magos) if (m.vivo && m.eq === d && hip(m.x - this.x, m.z - this.z) < this.r + 0.2) m.cuenta.meta += dt;
      if (Math.floor(this.puntos[d]) !== a) this.w.avisa('punto', { eq: d, n: Math.floor(this.puntos[d]) });
      if (this.puntos[d] >= MODOS.faro.meta) { this.puntos[d] = MODOS.faro.meta; return this.termina(d); }
    }
    this.reloj(dt);
  }
}

class Estrellas extends Base {
  get id() { return 'estrellas'; }
  constructor(w) { super(w); this.sueltas = []; this.sale = 0.5; this.n = 0; this.bases = [w.mapa.bases[0], w.mapa.bases[1]]; this.r = 1.45; this.robo = new Map(); }
  suelta(x, z, vx, vz) { this.sueltas.push({ i: this.n++, x, z, vx, vz, t: 0 }); }
  alCaer(m) { super.alCaer(m); for (let i = 0; i < m.estrellas; i++) { const a = (i / m.estrellas) * 6.283 + 0.5; this.suelta(m.x, m.z, Math.sin(a) * 3.4, Math.cos(a) * 3.4); } m.estrellas = 0; }
  paso(dt) {
    const w = this.w; this.sale -= dt;
    if (this.sale <= 0) { this.sale = this.n < 3 ? 1.2 : 5.6; if (this.sueltas.length < 6) { const a = w.azar() * 6.283; this.suelta(w.mapa.cae.x, w.mapa.cae.z, Math.sin(a) * 4.2, Math.cos(a) * 4.2); w.avisa('saleEstrella', { x: w.mapa.cae.x, z: w.mapa.cae.z }); } }
    for (let i = this.sueltas.length - 1; i >= 0; i--) {
      const s = this.sueltas[i]; s.t += dt;
      const f = Math.exp(-3.4 * dt); const nx = s.x + s.vx * dt, nz = s.z + s.vz * dt;
      if (w.pisable(nx, s.z)) s.x = nx; else s.vx *= -0.5; if (w.pisable(s.x, nz)) s.z = nz; else s.vz *= -0.5; s.vx *= f; s.vz *= f;
      if (s.t < 0.5) continue;
      for (const m of w.magos) if (m.vivo && m.estrellas < 3 && hip(m.x - s.x, m.z - s.z) < 0.8) { m.estrellas++; this.sueltas.splice(i, 1); w.avisa('agarra', { m, x: s.x, z: s.z }); break; }
    }
    for (const m of w.magos) {
      if (!m.vivo) { this.robo.delete(m); continue; }
      const mia = this.bases[m.eq], otra = this.bases[1 - m.eq];
      if (m.estrellas && hip(m.x - mia.x, m.z - mia.z) < this.r) {
        m.deja = (m.deja || 0) - dt;
        if (m.deja <= 0) { m.deja = 0.28; m.estrellas--; m.cuenta.meta++; this.puntos[m.eq]++; w.avisa('entrega', { m, eq: m.eq, n: this.puntos[m.eq] }); if (this.puntos[m.eq] >= MODOS.estrellas.meta) return this.termina(m.eq); }
      } else m.deja = 0.1;
      if (m.estrellas < 3 && this.puntos[1 - m.eq] > 0 && hip(m.x - otra.x, m.z - otra.z) < this.r) {
        const t = (this.robo.get(m) || 0) + dt; this.robo.set(m, t);
        if (t >= 1.5) { this.robo.set(m, 0); this.puntos[1 - m.eq]--; m.estrellas++; m.cuenta.meta += 2; w.avisa('roba', { m, eq: 1 - m.eq, n: this.puntos[1 - m.eq] }); }
      } else this.robo.delete(m);
    }
    this.reloj(dt);
  }
}

class Ultimo extends Base {
  get id() { return 'ultimo'; }
  constructor(w) {
    super(w); this.x = w.mapa.centro.x; this.z = w.mapa.centro.z; this.radio = 20.5; this.lugares = [];
    this.faroles = w.mapa.faroles.map((p, i) => ({ i, ...p, luz: 0, listo: false })); this.llamas = [];
  }
  salida(m) { return this.w.mapa.salidas[m.eq][0]; }
  get vivos() { return this.w.magos.filter((m) => m.vivo).length; }
  subeLlama(m) { m.llamas++; const v = Math.round(m.b.vida * 0.085); m.max += v; m.vida += v; m.f *= 1.065; m.cuenta.meta++; this.w.avisa('llama', { m }); }
  alCaer(m, o) {
    m.renace = 0; const lugar = this.vivos + 1; m.lugar = lugar; this.lugares.push(m); this.w.avisa('lugar', { m, lugar });
    const n = Math.max(1, Math.ceil(m.llamas / 2)); for (let i = 0; i < n; i++) { const a = (i / n) * 6.283; this.llamas.push({ x: m.x + Math.sin(a) * 0.6, z: m.z + Math.cos(a) * 0.6, t: 0 }); }
    if (this.vivos <= 1) { const g = this.w.magos.find((q) => q.vivo); if (g) g.lugar = 1; this.termina(g ? g.eq : m.eq); if (!g) m.lugar = 1; }
  }
  paso(dt) {
    const w = this.w, t = w.t; this.quedan -= dt;
    const k = Math.min(1, Math.max(0, (t - 12) / 74)); this.radio = 20.5 - 16.9 * k; if (t > 98) this.radio = Math.max(0.01, 3.6 - (t - 98) * 0.13);
    this.pulso = (this.pulso || 0) - dt;
    if (this.pulso <= 0) { this.pulso = 0.5; for (const m of w.magos) if (m.vivo && hip(m.x - this.x, m.z - this.z) > this.radio) { m.enNiebla = true; w.danar(m, m.max * (t > 98 ? 0.10 : 0.055), null, { suave: true }); } else m.enNiebla = false; }
    if (w.fin) return;
    for (const f of this.faroles) {
      if (f.listo) continue; let q = null;
      for (const m of w.magos) if (m.vivo && hip(m.x - f.x, m.z - f.z) < 1.25) { q = q && q !== m ? null : m; if (!q) break; }
      if (q) { f.luz += dt / 1.3; if (f.luz >= 1) { f.listo = true; f.de = q.eq; w.avisa('farol', { f, m: q }); this.subeLlama(q); } } else f.luz = Math.max(0, f.luz - dt * 0.6);
    }
    for (let i = this.llamas.length - 1; i >= 0; i--) { const l = this.llamas[i]; l.t += dt; if (l.t < 0.4) continue; for (const m of w.magos) if (m.vivo && hip(m.x - l.x, m.z - l.z) < 0.85) { this.llamas.splice(i, 1); this.subeLlama(m); break; } }
  }
}

// Si la batalla de «Último mago en pie» se acaba para ti antes que para los demás, los que siguen peleando
// todavía no tienen puesto: van arriba de la tabla y dicen «En pie».
export function repartePuestos(magos) { magos.filter((m) => !m.lugar).sort((a, b) => b.vida - a.vida).forEach((m, i) => { m.lugar = i + 1; m.enPie = true; }); }

export const crearModo = (id, w) => new { faro: Faro, estrellas: Estrellas, ultimo: Ultimo }[id](w);
