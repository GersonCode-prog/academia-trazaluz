// Un mago en 3D que se anima solo: no hay animaciones grabadas, todo se calcula.
// Los ángulos son [x, y, z] por hueso; con cero, los brazos cuelgan rectos.
import * as T from 'three';
import { cargarMalla, cargarTonos } from './modelos.js';
import { crearPaleta, pintar } from './pintura.js';
import { SKINS, cuatro } from '../datos/skins.js';

const PI = Math.PI, seno = Math.sin;
const suave = (t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
export const ESCALA = 0.6;

// Cómo se para cada quien cuando no hace nada.
const LISTO = { brazoD: [-0.35, 0, -0.42], manoD: [-1.02, 0, 0.1], brazoI: [0.12, 0.1, 0.34], manoI: [-0.62, 0, -0.18], torso: [0.04, 0, 0], cabeza: [0, 0, 0], vara: [0, 0, 0], piernaI: [0, 0.14, 0.05], piernaD: [0, -0.14, -0.05], cadera: [0, 0, 0] };
const PARADO = {
  bruno: { brazoD: [-0.42, 0, -0.5], brazoI: [0.1, 0.15, 0.5], manoI: [-0.95, 0, -0.75] },
  tadeo: { brazoD: [-0.3, 0, -0.34], brazoI: [0.25, 0, 0.28], manoI: [-0.9, 0, -0.9] },
  nima: { brazoD: [-0.55, 0, -0.5], manoD: [-0.9, 0, 0], brazoI: [-0.25, 0, 0.75], manoI: [-0.7, 0, 0] },
  coralia: { brazoD: [-0.35, 0, -0.5], brazoI: [0.05, 0, 0.55], manoI: [-0.8, 0, -0.5] },
  fanal: { brazoD: [-0.1, 0, -0.35], manoD: [-1.05, 0.15, 0], brazoI: [0.1, 0, 0.4], manoI: [-0.55, 0, -0.3] },
  lua: { brazoD: [-0.25, 0, -0.45], manoD: [-1.1, 0, 0], brazoI: [0.3, 0, 0.3], manoI: [-0.7, 0, -0.5] },
};
// Poses de presentación: las del inicio y las tarjetas.
const POSA = {
  bruno: { brazoD: [-1.0, -0.25, -0.66], manoD: [-0.5, -0.25, 0.05], vara: [0, 0, 0.3], brazoI: [0.2, 0.3, 0.62], manoI: [-1.2, 0, -1.15], piernaI: [-0.06, 0.3, 0.14], piernaD: [0.05, -0.18, -0.14], cabeza: [0.02, 0.2, -0.06] },
  tadeo: { brazoD: [-0.55, -0.1, -0.9], manoD: [-0.95, -0.1, 0.35], vara: [0, -0.45, 0], brazoI: [0.35, 0.2, 0.5], manoI: [-1.5, 0, -1.35], cadera: [0, 0, 0.05], torso: [-0.06, 0.12, -0.05], cabeza: [0.05, 0.18, 0.1], piernaI: [-0.12, 0.4, 0.16], piernaD: [0.05, -0.1, -0.06] },
  nima: { brazoD: [-2.5, 0, 0.3], manoD: [-0.1, 0, 0.1], brazoI: [0.25, 0.2, 0.75], manoI: [-1.5, 0, -1.3], cabeza: [-0.1, 0.12, 0.12], piernaI: [-0.35, 0.3, 0.12], piernaD: [0.1, -0.1, -0.08] },
  coralia: { brazoD: [-0.7, -0.1, -0.85], manoD: [-0.85, 0, 0.3], vara: [0, -0.55, 0], brazoI: [0.1, 0.2, 0.62], manoI: [-1.35, 0, -1.2], cadera: [0, 0, -0.07], torso: [0, 0.1, 0.1], cabeza: [0.02, 0.16, -0.1], piernaI: [0, 0.3, 0.1], piernaD: [0, -0.2, -0.02] },
  fanal: { brazoD: [-1.15, 0.1, -0.35], manoD: [-0.1, 0, 0.1], brazoI: [0.1, 0.2, 0.55], manoI: [-1.1, 0, -0.9], cabeza: [0, 0.14, 0.05], piernaI: [0, 0.3, 0.1], piernaD: [0, -0.2, -0.1] },
  lua: { brazoD: [-0.6, -0.2, -0.95], manoD: [-0.95, -0.1, 0.3], vara: [0, -0.6, 0], brazoI: [0.15, 0.1, 0.45], manoI: [-1.2, 0, -1.0], cadera: [0, 0, 0.06], torso: [0.02, 0.14, -0.04], cabeza: [0.1, 0.2, -0.1], piernaI: [-0.1, 0.35, 0.14], piernaD: [0.06, -0.1, -0.06] },
};
const GANA = { brazoD: [-2.8, 0, 0.42], manoD: [-0.15, 0, 0], brazoI: [-2.7, 0, -0.55], manoI: [-0.25, 0, 0], torso: [-0.12, 0, 0], cabeza: [-0.18, 0, 0.08] };
const PIERDE = { brazoD: [0.05, 0, -0.16], manoD: [-0.25, 0, 0], brazoI: [0.05, 0, 0.16], manoI: [-0.2, 0, 0], torso: [0.2, 0, 0], cabeza: [-0.08, 0, 0.16] }; // la cara se tiene que ver desde la cámara del resultado
// Ataques: [segundo, pose]. Una pose vacía es volver a lo normal.
const C0 = { brazoD: [-2.6, 0, 0.25], manoD: [-0.5, 0, 0], brazoI: [-2.6, 0, -0.25], manoI: [-0.5, 0, 0], torso: [-0.28, 0, 0], cadera: [-0.1, 0, 0], cabeza: [0.15, 0, 0] };
const ATAQUES = {
  abanico: { dura: 0.46, k: [[0, C0], [0.1, C0], [0.17, { brazoD: [-0.55, 0, -0.1], manoD: [-0.35, 0, 0], brazoI: [-0.55, 0, 0.1], manoI: [-0.3, 0, 0], torso: [0.6, 0, 0], cadera: [0.12, 0, 0], cabeza: [-0.35, 0, 0] }], [0.28, { brazoD: [-0.5, 0, -0.1], manoD: [-0.3, 0, 0], brazoI: [-0.5, 0, 0.1], manoI: [-0.3, 0, 0], torso: [0.5, 0, 0], cabeza: [-0.3, 0, 0] }], [0.46, {}]] },
  rafaga: { dura: 0.48, k: [[0, { brazoD: [-1.5, 0.9, -0.2], manoD: [-0.3, 0, 0], torso: [0, -0.5, 0] }], [0.06, { brazoD: [-1.5, -0.7, -0.1], manoD: [-0.1, 0, 0], torso: [0.1, 0.45, 0] }], [0.14, { brazoD: [-1.5, 0.7, -0.2], manoD: [-0.2, 0, 0], torso: [0.05, -0.35, 0] }], [0.25, { brazoD: [-1.55, -0.8, 0], manoD: [-0.1, 0, 0], torso: [0.14, 0.5, 0] }], [0.34, { brazoD: [-1.5, -0.6, 0], torso: [0.12, 0.35, 0] }], [0.48, {}]] },
  chispas: { dura: 0.4, k: [[0, { brazoD: [-1.55, 0.1, 0.1], manoD: [0, 0, 0], vara: [-1.45, 0, 0], brazoI: [-1.1, 0, 0.5], torso: [0.12, 0.35, 0], cadera: [0.06, 0, 0] }], [0.07, { brazoD: [-2.0, 0.1, 0.1], manoD: [-0.35, 0, 0], vara: [-1.2, 0, 0], brazoI: [0.3, 0, 0.9], torso: [-0.3, 0.2, 0], cadera: [-0.1, 0, 0], cabeza: [0.15, 0, 0] }], [0.18, { brazoD: [-1.5, 0.1, 0.1], manoD: [-0.1, 0, 0], vara: [-1.3, 0, 0], torso: [0.05, 0.2, 0] }], [0.4, {}]] },
  ola: { dura: 0.48, k: [[0, { brazoD: [-1.3, 1.1, -0.5], manoD: [-0.3, 0, 0], brazoI: [-0.6, 0, 0.9], torso: [0, -0.7, 0], cadera: [0, -0.2, 0] }], [0.09, { brazoD: [-1.5, -0.9, 0.1], manoD: [-0.05, 0, 0], brazoI: [-1.2, 0, 0.4], torso: [0.15, 0.7, 0], cadera: [0, 0.25, 0] }], [0.24, { brazoD: [-1.5, -1.0, 0.1], manoD: [0, 0, 0], brazoI: [-1.1, 0, 0.5], torso: [0.12, 0.65, 0] }], [0.48, {}]] },
  haz: { dura: 0.66, k: [[0, { brazoD: [-1.5, 0.15, 0.1], manoD: [0.0, 0, 0], vara: [-1.57, 0, 0], brazoI: [-1.3, -0.35, 0.1], manoI: [-0.3, 0, 0], torso: [0.1, 0.12, 0], cadera: [0.05, 0, 0] }], [0.56, { brazoD: [-1.5, 0.15, 0.1], manoD: [0.0, 0, 0], vara: [-1.57, 0, 0], brazoI: [-1.3, -0.35, 0.1], manoI: [-0.3, 0, 0], torso: [-0.02, 0.12, 0], cadera: [-0.06, 0, 0] }], [0.66, {}]] },
  medialuna: { dura: 0.44, k: [[0, { brazoD: [-2.3, 0.6, -0.9], manoD: [-0.9, 0, 0], torso: [-0.15, -0.8, 0], brazoI: [-0.9, 0, 0.6] }], [0.08, { brazoD: [-1.3, -0.9, 0.2], manoD: [-0.1, 0, 0], torso: [0.3, 0.75, 0], brazoI: [0.7, 0, 0.5], cadera: [0.1, 0.2, 0] }], [0.22, { brazoD: [-1.1, -1.0, 0.2], manoD: [-0.2, 0, 0], torso: [0.25, 0.7, 0], brazoI: [0.6, 0, 0.5] }], [0.44, {}]] },
  poder: { dura: 0.7, k: [[0, { brazoD: [-2.9, 0, 0.15], manoD: [-0.1, 0, 0], brazoI: [-1.6, 0, 1.0], torso: [-0.25, 0, 0], cabeza: [-0.3, 0, 0], cadera: [-0.08, 0, 0] }], [0.16, { brazoD: [-2.95, 0, 0.1], manoD: [0, 0, 0], brazoI: [-1.9, 0, 0.8], torso: [-0.3, 0, 0], cabeza: [-0.35, 0, 0] }], [0.26, { brazoD: [-1.2, 0, 0], manoD: [-0.1, 0, 0], brazoI: [-1.4, 0, 0.3], torso: [0.45, 0, 0], cadera: [0.12, 0, 0] }], [0.45, { brazoD: [-1.25, 0, 0], manoD: [-0.1, 0, 0], brazoI: [-1.3, 0, 0.35], torso: [0.35, 0, 0] }], [0.7, {}]] },
};
// Expresiones: párpados (izquierdo, derecho), cejas ([sube, gira]) y boca.
const GESTOS = {
  bruno: { p: [0.34, 0.46], c: [[0, -0.16], [0.055, -0.1]], b: 'A' }, tadeo: { p: [0.44, 0.5], c: [[0.02, -0.1], [0.05, -0.05]], b: 'A' }, nima: { p: [0.1, 0.1], c: [[0.03, 0], [0.03, 0]], b: 'B' }, coralia: { p: [0.26, 0.3], c: [[0.03, 0], [0.01, 0.1]], b: 'A' }, fanal: { p: [0.2, 0.2], c: [[0.02, 0], [0.02, 0]], b: 'A' }, lua: { p: [0.46, 0.5], c: [[0, 0.12], [0.03, -0.05]], b: 'A' },
  ataca: { p: [0.24, 0.24], c: [[-0.05, 0.28], [-0.05, 0.28]], b: 'B' }, duele: { p: [0.9, 0.9], c: [[0.03, -0.3], [0.03, -0.3]], b: 'C' }, rie: { p: [1, 1], c: [[0.07, -0.1], [0.07, -0.1]], b: 'B' }, triste: { p: [0.55, 0.55], c: [[0.02, -0.38], [0.02, -0.38]], b: 'C' }, feliz: { p: [0.14, 0.14], c: [[0.05, -0.05], [0.05, -0.05]], b: 'B' },
};
const GIRAN = ['cadera', 'torso', 'cabeza', 'brazoD', 'brazoI', 'manoD', 'manoI', 'vara', 'piernaD', 'piernaI'];

export class Mago3D {
  constructor(malla, tonos, id) {
    this.id = id; this.mat = pintar(crearPaleta(tonos, malla.mats), 'mago'); this.u = this.mat.userData.u;
    const hs = malla.huesos.map((h) => { const b = new T.Bone(); b.name = h.n; b.position.fromArray(h.p); b.rotation.order = 'ZYX'; return b; });
    malla.huesos.forEach((h, i) => { if (h.padre >= 0) hs[h.padre].add(hs[i]); });
    this.h = Object.fromEntries(hs.map((b) => [b.name, b])); hs[0].updateMatrixWorld(true);
    const piel = new T.SkinnedMesh(malla.geo, this.mat); piel.add(hs[0]); piel.bind(new T.Skeleton(hs), new T.Matrix4()); piel.castShadow = true; piel.frustumCulled = false; this.piel = piel;
    this.raiz = new T.Group(); this.raiz.add(piel); piel.scale.setScalar(ESCALA); this.piso = this.h.cadera.position.y;
    this.v = Object.fromEntries(GIRAN.map((k) => [k, [0, 0, 0]])); this.meta = Object.fromEntries(GIRAN.map((k) => [k, [0, 0, 0]])); this.quieto = { ...LISTO, ...PARADO[id] }; this.posa = { ...LISTO, ...PARADO[id], ...POSA[id] };
    this.ojos = this.h.iris?.position.clone(); this.cejas = { I: this.h.cejaI?.position.y, D: this.h.cejaD?.position.y };
    this.fase = Math.random() * 6; this.t = Math.random() * 20; this.acto = null; this.gesto = id; this.gestoT = 0; this.parpadeo = 2; this.cierra = 0; this.p = [0.3, 0.3]; this.c = [[0, 0], [0, 0]];
    this.aplasta = { x: 1, v: 0 }; this.inclina = { x: 0, z: 0, vx: 0, vz: 0 }; this.tela = { x: 0, v: 0, z: 0, w: 0 }; this.va = 0; this.golpeT = 0; this.ver = 1; this.modo = 'normal'; this.salto = 0;
    this.ponGesto(0, true); this.animar(0.001, {});
  }
  hacer(nombre) { const a = ATAQUES[nombre]; if (!a) return; this.acto = { a, t: 0 }; this.gesto = 'ataca'; this.gestoT = a.dura + 0.15; this.aplasta.v += nombre === 'poder' ? 5 : 2.4; }
  golpe(dx = 0, dz = 0, fuerte = 1, color = [1, 0.96, 0.9]) { this.golpeT = 0.1; this.u.uGolpe.value.set(...color, 0.3 + 0.35 * Math.min(1, fuerte)); this.aplasta.v -= 3.2 * fuerte; this.inclina.vx += dx * 5 * fuerte; this.inclina.vz += dz * 5 * fuerte; if (!this.acto) { this.gesto = 'duele'; this.gestoT = 0.28; } }
  cara(g, dura = 1) { this.gesto = g; this.gestoT = dura; }

  ponGesto(dt, ya) {
    const g = GESTOS[this.gesto] || GESTOS[this.id], k = ya ? 1 : 1 - Math.exp(-22 * dt);
    this.parpadeo -= dt; if (this.parpadeo < 0) { this.cierra = 0.13; this.parpadeo = 1.6 + Math.random() * 3.4; if (Math.random() < 0.2) this.parpadeo = 0.26; } this.cierra -= dt;
    ['I', 'D'].forEach((l, i) => {
      this.p[i] += (g.p[i] - this.p[i]) * k; const e = this.h[`parp${l}`]; if (e) e.scale.y = Math.max(0.001, this.cierra > 0 ? Math.max(this.p[i], 1 - Math.abs(this.cierra - 0.065) * 9) : this.p[i]);
      const q = this.c[i]; q[0] += (g.c[i][0] - q[0]) * k; q[1] += (g.c[i][1] - q[1]) * k; const c = this.h[`ceja${l}`]; if (c) { c.position.y = this.cejas[l] + q[0]; c.rotation.z = (l === 'I' ? -1 : 1) * q[1]; }
    });
    for (const b of 'ABC') { const o = this.h[`boca${b}`]; if (o) o.scale.setScalar(b === g.b ? 1 : 0.0001); }
  }

  /** e: { vel: 0..1.4 qué tan rápido va, atras: camina para atrás, gira, mareado, ax, az: hacia dónde acelera (en sus ejes) } */
  animar(dt, e = {}) {
    this.t += dt; const t = this.t, h = this.h, vel = e.vel || 0; this.va += (vel - this.va) * (1 - Math.exp(-14 * dt)); const w = this.va;
    const base = this.modo === 'posa' ? this.posa : this.modo === 'gana' ? GANA : this.modo === 'pierde' ? PIERDE : this.quieto;
    this.fase += dt * (5.2 + 7.2 * w) * (w > 0.05 ? 1 : 0) * (e.atras ? -1 : 1); const f = this.fase, paso = seno(f), respira = seno(t * 2.1);
    let act = null; if (this.acto) { this.acto.t += dt; if (this.acto.t >= this.acto.a.dura) this.acto = null; else act = this.acto; }
    let k0, k1, m = 0; if (act) { const k = act.a.k; let i = 0; while (i < k.length - 2 && act.t >= k[i + 1][0]) i++; k0 = k[i]; k1 = k[i + 1]; m = suave((act.t - k0[0]) / (k1[0] - k0[0])); }
    const amp = Math.min(1, w) * 0.85;
    for (const n of GIRAN) {
      const b = base[n] || LISTO[n], q = this.meta[n]; q[0] = b[0]; q[1] = b[1]; q[2] = b[2];
      if (n === 'piernaI') { q[0] += paso * amp; q[1] *= 1 - amp; } else if (n === 'piernaD') { q[0] -= paso * amp; q[1] *= 1 - amp; }
      else if (n === 'brazoI') { q[0] += -paso * amp * 0.75 + respira * 0.03; q[2] += respira * 0.03 + w * 0.12; } else if (n === 'brazoD') { q[0] += paso * amp * 0.3 + respira * 0.03; q[2] -= respira * 0.03; }
      else if (n === 'torso') { q[0] += w * 0.16 + respira * 0.015; q[1] += seno(f) * 0.1 * w; } else if (n === 'cabeza') { q[0] += -w * 0.06 + seno(t * 1.3) * 0.03; q[1] += seno(t * 0.7) * 0.07 * (1 - w) + (e.giraCabeza || 0); q[2] += seno(t * 0.9) * 0.03; }
      else if (n === 'cadera') { q[2] += seno(f) * 0.06 * w; }
      if (this.modo === 'gana' && n.startsWith('brazo')) q[0] += seno(t * 9) * 0.16; if (this.modo === 'gana' && n === 'cadera') q[2] += seno(t * 9) * 0.08;
      if (e.mareado) { if (n === 'cabeza') { q[0] += 0.2 * seno(t * 6); q[2] += 0.28 * Math.cos(t * 6); } else if (n === 'torso') { q[0] += 0.12 * seno(t * 6 + 1); q[2] += 0.12 * Math.cos(t * 6 + 1); } else if (n.startsWith('brazo')) q[0] = 0.1; }
      if (k0) { const a = k0[1][n], c = k1[1][n]; if (a || c) for (let i = 0; i < 3; i++) { const u = a ? a[i] : q[i], v = c ? c[i] : q[i]; q[i] = u + (v - u) * m; } }
      const v = this.v[n], r = 1 - Math.exp(-(act ? 38 : this.modo === 'posa' ? 7 : 17) * dt); for (let i = 0; i < 3; i++) v[i] += (q[i] - v[i]) * r; h[n]?.rotation.set(v[0], v[1], v[2]);
    }
    // rebotes: cuerpo, tela y pelo van un poquito atrasados
    const a = this.aplasta, inc = this.inclina, tl = this.tela, emp = w * 0.55 + (this.modo === 'gana' ? 0.2 * seno(t * 9) : 0) + 0.05 * seno(t * 1.8), lad = (e.gira || 0) * 0.3 + 0.04 * seno(t * 1.3), np = Math.ceil(dt / 0.017), d = dt / np;
    for (let i = 0; i < np; i++) { // en pasos chiquitos, para que no se descontrole si el celular va lento
      a.v += (-320 * (a.x - 1) - 20 * a.v) * d; a.x += a.v * d; inc.vx += (-190 * inc.x - 15 * inc.vx) * d; inc.x += inc.vx * d; inc.vz += (-190 * inc.z - 15 * inc.vz) * d; inc.z += inc.vz * d; tl.v += (-95 * (tl.x - emp) - 7.5 * tl.v) * d; tl.x += tl.v * d; tl.w += (-95 * (tl.z - lad) - 7.5 * tl.w) * d; tl.z += tl.w * d;
    } a.x = Math.min(1.35, Math.max(0.68, a.x));
    const x = Math.max(-0.5, Math.min(1.0, tl.x)), z = Math.max(-0.5, Math.min(0.5, tl.z));
    if (h.capa) h.capa.rotation.set(x * (this.id === 'tadeo' ? 0.95 : 0.34), 0, z); if (h.pelo) h.pelo.rotation.set(-x * (this.id === 'coralia' ? 0.16 : 0.32), 0, z * 0.7 + 0.03 * seno(t * 2.2));
    if (h.falda) { h.falda.rotation.set(x * 0.3, 0, z * 0.6 + paso * 0.07 * w); const s = 1 + 0.07 * Math.abs(a.v) * 0.06 + 0.05 * w; h.falda.scale.set(s, 1, s); } if (h.gira) h.gira.rotation.z += dt * (2 + w * 14 + (act ? 16 : 0));
    this.salto = this.modo === 'gana' ? Math.abs(seno(t * 4.5)) * 0.42 : e.aire ? seno(Math.min(1, 1 - e.aire / 0.8) * PI) * 2.6 : 0;
    h.cadera.position.y = this.piso + Math.abs(Math.cos(f)) * 0.085 * w + respira * 0.012 + this.salto; h.raiz.scale.set(1 / Math.sqrt(a.x), a.x, 1 / Math.sqrt(a.x)); h.raiz.rotation.set(inc.z * 0.32, 0, -inc.x * 0.32); if (e.aire) h.raiz.rotation.y = (1 - e.aire / 0.8) * PI * 2;
    if (this.gestoT > 0) { this.gestoT -= dt; if (this.gestoT <= 0) this.gesto = this.modo === 'gana' ? 'rie' : this.modo === 'pierde' ? 'triste' : this.id; } this.ponGesto(dt);
    if (this.golpeT > 0) { this.golpeT -= dt; if (this.golpeT <= 0) this.u.uGolpe.value.w = 0; } this.u.uVer.value += (this.ver - this.u.uVer.value) * Math.min(1, dt * 9);
  }
  ponModo(m) { this.modo = m; this.gestoT = 0; this.gesto = m === 'gana' ? 'rie' : m === 'pierde' ? 'triste' : this.id; }
  // Mira un punto con los ojos (de -1 a 1).
  mirar(x, y) { if (this.h.iris) this.h.iris.position.set(this.ojos.x + x * 0.03, this.ojos.y + y * 0.025, this.ojos.z); }
  tirar() { this.raiz.removeFromParent(); this.u.uPaleta.value.dispose(); this.mat.dispose(); this.piel.skeleton.dispose(); }
}

export async function crearMago(id, skin = 'base', calidad = 'bajo') {
  const s = SKINS[id][skin] || SKINS[id].base, nombre = s.maestra ? `${id}-maestra` : id; const [malla, tonos] = await Promise.all([cargarMalla(`${nombre}-${calidad}`), cargarTonos(nombre)]);
  const t = { ...tonos }; for (const [k, c] of Object.entries(s.tonos || {})) { const v = cuatro(c); t[k] = [...v, tonos[k]?.[4] ?? 0, tonos[k]?.[5] ?? 0.15]; } return new Mago3D(malla, t, id);
}
