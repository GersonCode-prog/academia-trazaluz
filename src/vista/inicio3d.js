// El mirador del faro: aquí se para tu mago en el inicio y en su ficha.
import * as T from 'three';
import { crearMago, ESCALA } from './mago3d.js';
import { copias } from './arena3d.js';
import { Efectos, CELDA, magia } from './efectos.js';
import { pintar, crearPaleta, TEMAS } from './pintura.js';
import { mueveCosas, paisajeInicio } from './fondo.js';
import { AIRES, sopla } from './aires.js';
import { soltar } from './modelos.js';
import { magiaDe } from '../datos/colores.js';
import { suena } from '../sonido/sonido.js';
const M = new T.Matrix4(), rnd = (a, b) => a + Math.random() * (b - a);
export class Inicio3D {
  constructor(motor) {
    this.motor = motor; this.escena = new T.Scene(); this.camara = new T.PerspectiveCamera(24, 2, 0.5, 120); this.lado = 0; this.metaLado = 0; this.gira = -0.28; this.giraV = 0; this.cerca = 1; this.metaCerca = 1; this.t = 0; this.pide = 0;
    const s = (this.sol = new T.DirectionalLight('#fff0cc', 0.86)); s.position.set(-4, 7, 6); s.castShadow = true; s.shadow.mapSize.setScalar(1024); Object.assign(s.shadow.camera, { left: -3.4, right: 3.4, top: 4, bottom: -2, near: 1, far: 20 }); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.02; this.hemi = new T.HemisphereLight('#c4ecf4', '#d8a08c', 0.6); this.escena.add(s, this.hemi);
  }
  // El paisaje de atrás es el del mapa que toca a esta hora. Se arma aparte y se cambia cuando ya está listo.
  async ambienta(tema) {
    if (this.tema === tema) return; this.tema = tema; const n = (this.turno = (this.turno || 0) + 1), p = await paisajeInicio(tema, TEMAS[tema].paleta); if (n !== this.turno) { soltar(p.grupo); return; }
    if (this.paisaje) { this.paisaje.grupo.removeFromParent(); soltar(this.paisaje.grupo); } this.paisaje = p; this.escena.add(p.grupo); const [sol, f, arriba, abajo, k] = p.luz; this.sol.color.set(sol); this.sol.intensity = f; this.hemi.color.set(arriba); this.hemi.groundColor.set(abajo); this.hemi.intensity = k; this.escena.fog = new T.Fog(p.neblina, 22, 70);
  }
  async prepara(tema) {
    this.fx = new Efectos(this.escena); this.fx.suma.value = 0.6; const listo = this.ambienta(tema);
    const faro = await copias('granfaro', 1, {}, 'objeto', false); faro.setMatrixAt(0, new T.Matrix4().compose(new T.Vector3(8.6, -3.2, -18), new T.Quaternion().setFromEuler(new T.Euler(0, -0.5, 0)), new T.Vector3(1.5, 1.5, 1.5))); this.escena.add(faro); this.haz = new T.Mesh(new T.CylinderGeometry(1.6, 0.16, 1, 20, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5), magia('#fff6cf', '#ffe3a0', 4, 0.62)); this.haz.position.set(8.6, 3.2, -18); this.escena.add(this.haz);
    this.haz2 = new T.Mesh(this.haz.geometry, magia('#ffe45c', '#ff9d2e', 4)); this.haz2.material.blending = T.NormalBlending; this.haz2.material.uniforms.uAlfa.value = 1.15; this.haz2.position.copy(this.haz.position); this.haz2.visible = !!this.dorado; this.escena.add(this.haz2); // el de «las tres luces»: opuesto al de siempre y sin sumar luz, que sobre el cielo celeste se vería verde
    // tarima: tambor de latón y madera con baranda atrás
    const pal = crearPaleta({ p: ['#b87846', '#e4a868', '#ffd69c', '#6a3a24', 0, 0.15], l: ['#b0681f', '#f0b340', '#ffe694', '#6a360f', 0, 0.95], t: ['#125563', '#1f8f90', '#5ad0bc', '#08303d', 0, 0.4], c: ['#d8b494', '#fbe6c4', '#fffaf0', '#8f6a5a', 0, 0.15] }, ['p', 'l', 't', 'c']), mat = pintar(pal, 'objeto');
    const torno = (perfil, m, n2 = 72) => { const ge = new T.LatheGeometry(perfil.map(([r, y]) => new T.Vector2(r, y)), n2), c = ge.attributes.position.count, pi = new Uint8Array(c * 4); ge.computeBoundingBox(); const { min, max } = ge.boundingBox; for (let i = 0; i < c; i++) { pi[i * 4] = m; pi[i * 4 + 1] = 255 * ((ge.attributes.position.getY(i) - min.y) / (max.y - min.y || 1)); } ge.setAttribute('pinta', new T.BufferAttribute(pi, 4)); const o = new T.Mesh(ge, mat); o.receiveShadow = true; o.castShadow = true; this.escena.add(o); return o; };
    torno([[0, 0], [1.28, 0], [1.3, -0.02], [1.3, -0.05]], 3); torno([[1.27, -0.012], [1.34, 0.01], [1.46, 0.01], [1.5, -0.03], [1.5, -0.12], [1.44, -0.15]], 1); torno([[1.44, -0.14], [1.56, -0.16], [1.6, -0.34], [1.5, -0.5]], 2); torno([[1.48, -0.48], [1.66, -0.5], [1.7, -0.56], [1.66, -0.62], [1.5, -0.64]], 1); torno([[1.5, -0.62], [2.3, -0.66], [5.4, -0.66], [5.5, -0.72], [5.5, -1.6]], 0, 96); for (const r of [2.2, 3, 3.8, 4.6]) { const o = torno([[r, -0.655], [r + 0.025, -0.652], [r + 0.05, -0.655]], 0, 96); o.castShadow = false; }
    const na = 30, ba = await copias('baranda', na); for (let i = 0; i < na; i++) { const a = Math.PI * (0.52 + (i / (na - 1)) * 0.96 + 0.5), r = 5.1; ba.setMatrixAt(i, new T.Matrix4().compose(new T.Vector3(Math.cos(a) * -r * 1, -0.48, Math.sin(a) * r), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), a + Math.PI / 2), new T.Vector3(1.02, 1.5, 1))); } this.escena.add(ba); await listo; return this;
  }
  async poner(id, skin, ya) {
    const k = `${id}-${skin}`; if (this.clave === k) return; this.clave = k; const n = ++this.pide; const v = await crearMago(id, skin, 'alto'); if (n !== this.pide) { v.tirar(); return; } this.mago?.tirar(); this.mago = v; this.id = id; v.modo = 'posa'; v.raiz.scale.setScalar(1.06); this.escena.add(v.raiz); this.c = magiaDe(id, skin); this.entra = ya ? 1 : 0; v.aplasta.v = 5; for (let i = 0; i < 40; i++) v.animar(0.03, {}); v.aplasta = { x: 1, v: ya ? 0 : 6 };
    if (!ya) { this.fx.aro(0, 0, 0.3, 2, this.c.b, 0.6, 0.2, 0.3); this.fx.lluvia(16, { x: 0, z: 0, y: 0.3, radio: 0.5, color: [this.c.a, this.c.b], cel: CELDA.estrella, tam: 0.2, fuerza: 1.6, sube: 4, cae: 4, dura: 0.8 }); }
  }
  tocar() { if (!this.mago) return; const a = { bruno: 'abanico', tadeo: 'rafaga', nima: 'chispas', coralia: 'ola', fanal: 'haz', lua: 'medialuna' }[this.id]; this.n = (this.n || 0) + 1; this.mago.hacer(this.n % 3 === 0 ? 'poder' : a); suena(a, { vol: 0.5 }); this.fx.lluvia(10, { x: 0, z: 0.5, y: 1, color: [this.c.a, this.c.b], cel: CELDA.chispa, tam: 0.26, fuerza: 2.4, sube: 2.5, suma: 0.8, dura: 0.5 }); }
  festeja() { if (!this.mago) return; this.mago.ponModo('gana'); clearTimeout(this.f); this.f = setTimeout(() => { if (this.mago) { this.mago.modo = 'posa'; this.mago.cara('feliz', 1); } }, 1900); this.fx.aro(0, 0, 0.3, 2.4, '#ffe45c', 0.7, 0.2, 0.4); this.fx.lluvia(40, { x: 0, z: 0, y: 0.4, radio: 0.6, color: ['#ffe45c', this.c.a, this.c.b, '#ffffff'], cel: CELDA.estrella, tam: 0.24, fuerza: 2.4, sube: 6, cae: 5, dura: 1.3 }); }
  // Con las tres misiones cobradas el faro gira con luz dorada el resto del día.
  dora(si) { this.dorado = si; if (this.haz2) this.haz2.visible = si; }
  arrastra(dx) { this.giraV = dx * 0.012; this.gira += dx * 0.012; }
  tamano(w, h) { this.camara.aspect = w / h; this.w = w; this.h = h; this.camara.updateProjectionMatrix(); }
  paso(dt) {
    this.t += dt; this.lado += (this.metaLado - this.lado) * (1 - Math.exp(-7 * dt)); this.cerca += (this.metaCerca - this.cerca) * (1 - Math.exp(-6 * dt)); this.gira += this.giraV; this.giraV *= 0.92; this.gira += (-0.28 - this.gira) * (1 - Math.exp(-0.9 * dt)) * (Math.abs(this.giraV) < 0.002 ? 1 : 0); if (this.mago) { this.entra = Math.min(1, (this.entra ?? 1) + dt * 3); this.mago.raiz.rotation.y = this.gira; this.mago.raiz.position.y = (1 - this.entra) ** 2 * 1.6; this.mago.animar(dt, {}); this.mago.mirar(Math.sin(this.t * 0.5) * 0.6, Math.sin(this.t * 0.33) * 0.4); }
    if (this.paisaje) { mueveCosas(this.paisaje.vivas); sopla(this.fx, AIRES[this.paisaje.aire], dt * 0.8, { x: [-5.5, 5.5], y: [-1, 3.4], z: [-7, 1.5], tam: 0.6 }); } this.fx.pinta(0, 0, 1.9, 1.9, '#3a2030', { tipo: 4, alfa: 0.35 }); this.haz.rotation.set(0.05, this.t * 0.5, 0, 'YXZ'); this.haz.scale.set(0.9, 0.9, 16);
    if (this.dorado) { const { x, y, z } = this.haz.position; this.haz2.rotation.set(0.05, this.t * 0.5 + Math.PI, 0, 'YXZ'); this.haz2.scale.copy(this.haz.scale); this.fx.brilla(x, y, z + 1, 3.4 + 0.3 * Math.sin(this.t * 2.4), '#ffb43a', { alfa: 0.8, suma: 0.35 }); if (Math.random() < dt * 9) this.fx.chispa({ x: x + rnd(-1, 1), y: y + rnd(-0.5, 0.7), z: z + 1.4, vx: rnd(-0.5, 0.5), vy: rnd(0.3, 1.1), cae: 0.5, tam: rnd(0.3, 0.6), dura: rnd(1, 1.8), color: '#ffe45c', color2: '#ff9d2e', cel: CELDA.estrella, suma: 0.7, freno: 0.3, entra: 0.15, vr: 2 }); }
    this.fx.paso(dt);
    const d = 9.6 * this.cerca, y = 1.02 + (this.cerca < 1 ? 0.12 : 0); this.camara.position.set(Math.sin(this.t * 0.16) * 0.14, y + 0.62, d); this.camara.lookAt(0, y, 0); this.camara.setViewOffset(this.w, this.h, -this.lado * this.w, 0, this.w, this.h);
  }
}
