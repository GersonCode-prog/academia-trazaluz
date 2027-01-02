// Chispas, marcas en el piso y piezas de magia. Todo se dibuja en muy pocas llamadas
// para que corra bien en el celular.
import * as T from 'three';
import { comun } from './pintura.js';

const TAU = Math.PI * 2;
const azar = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
const tinte = new Map();
export const color = (h) => { if (Array.isArray(h)) return h; let c = tinte.get(h); if (!c) { const k = new T.Color(h); c = [k.r, k.g, k.b]; tinte.set(h, c); } return c; };

// Dibujitos que usan las chispas: cuadrícula de 4 x 4.
export const CELDA = { suave: 0, chispa: 1, hoja: 2, gota: 3, aro: 4, humo: 5, pluma: 6, rayo: 7, estrella: 8, luna: 9, linea: 10, petalo: 11, punto: 12, cruz: 13, giro: 14, astilla: 15 };
function atlas() {
  const L = 128, c = document.createElement('canvas'); c.width = c.height = L * 4; const x = c.getContext('2d');
  const en = (i, f) => { x.save(); x.translate((i % 4) * L + L / 2, Math.floor(i / 4) * L + L / 2); x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = x.lineJoin = 'round'; f(); x.restore(); };
  const radial = (r, paradas) => { const g = x.createRadialGradient(0, 0, 0, 0, 0, r); paradas.forEach(([p, a]) => g.addColorStop(p, `rgba(255,255,255,${a})`)); x.fillStyle = g; x.fillRect(-64, -64, 128, 128); };
  const pol = (pts) => { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill(); };
  const estrella = (n, R, r) => pol(Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * TAU - Math.PI / 2, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q]; }));
  en(0, () => radial(62, [[0, 1], [0.25, 0.62], [0.6, 0.18], [1, 0]])); en(1, () => { radial(40, [[0, 0.9], [0.4, 0.25], [1, 0]]); x.fillStyle = '#fff'; estrella(4, 60, 9); });
  en(2, () => { x.beginPath(); x.moveTo(0, -56); x.bezierCurveTo(46, -24, 40, 30, 0, 56); x.bezierCurveTo(-40, 30, -46, -24, 0, -56); x.fill(); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 5; x.globalAlpha = 0.5; x.beginPath(); x.moveTo(0, -40); x.lineTo(0, 46); x.stroke(); });
  en(3, () => { x.beginPath(); x.moveTo(0, -54); x.bezierCurveTo(20, -14, 38, 6, 38, 24); x.arc(0, 24, 38, 0, Math.PI); x.bezierCurveTo(-38, 6, -20, -14, 0, -54); x.fill(); });
  en(4, () => { x.lineWidth = 10; x.beginPath(); x.arc(0, 0, 50, 0, TAU); x.stroke(); }); en(5, () => { for (const [a, b, r] of [[0, 8, 34], [-26, 12, 24], [26, 12, 24], [-14, -14, 26], [16, -12, 24]]) { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); } });
  en(6, () => { x.beginPath(); x.moveTo(0, -58); x.bezierCurveTo(26, -30, 22, 20, 4, 40); x.lineTo(0, 60); x.lineTo(-4, 40); x.bezierCurveTo(-22, 20, -26, -30, 0, -58); x.fill(); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 4; for (const y of [-14, 6, 24]) { x.beginPath(); x.moveTo(0, y); x.lineTo(24, y - 16); x.stroke(); } });
  en(7, () => pol([[10, -60], [-26, 6], [-4, 6], [-14, 60], [28, -12], [4, -12]])); en(8, () => estrella(5, 58, 27)); en(9, () => { x.beginPath(); x.arc(0, 0, 54, 0, TAU); x.fill(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(20, -8, 44, 0, TAU); x.fill(); });
  en(10, () => { const g = x.createLinearGradient(0, -62, 0, 62); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(0, 0, 11, 62, 0, 0, TAU); x.fill(); });
  en(11, () => { x.beginPath(); x.ellipse(0, 0, 30, 50, 0.3, 0, TAU); x.fill(); }); en(12, () => { x.beginPath(); x.arc(0, 0, 46, 0, TAU); x.fill(); }); en(13, () => { x.fillRect(-16, -50, 32, 100); x.fillRect(-50, -16, 100, 32); });
  en(14, () => { x.lineWidth = 11; x.beginPath(); for (let i = 0; i <= 60; i++) { const a = i * 0.21, r = 6 + i * 0.78; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.stroke(); }); en(15, () => pol([[0, -50], [22, 6], [6, 50], [-20, 10]]));
  const t = new T.CanvasTexture(c); t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; return t;
}

const VP = /* glsl */`
attribute vec4 aA, aB, aC; attribute float aD; varying vec2 vUv; varying vec4 vC; varying float vD;
void main() {
  vec2 q = position.xy; float c = cos(aA.w), s = sin(aA.w); vec3 p = aA.xyz; float modo = aB.w; vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), U = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]), F = vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]);
  if (modo < .5) { vec2 r = mat2(c, s, -s, c) * (q * aB.xy); p += R * r.x + U * r.y; }
  else if (modo < 1.5) { vec2 r = mat2(c, -s, s, c) * (q * aB.xy); p += vec3(r.x, 0., r.y); }
  else { vec3 d = vec3(s, 0., c); vec3 l = normalize(cross(d, F)); p += d * q.y * aB.y + l * q.x * aB.x; }
  float i = aB.z; vUv = (vec2(mod(i, 4.), floor(i / 4.)) + vec2(q.x + .5, modo > 1.5 ? .5 - q.y : q.y * -1. + .5) * .98 + .01) / 4.;
  vC = aC; vD = aD; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}`;
const FP = /* glsl */`uniform sampler2D uT; uniform float uS; varying vec2 vUv; varying vec4 vC; varying float vD; void main() { float a = texture2D(uT, vUv).a * vC.a; if (a < .004) discard; gl_FragColor = vec4(vC.rgb * a, a * (1. - vD * uS)); 
#include <colorspace_fragment>
}`;
const VM = /* glsl */`attribute vec4 mA, mB, mC; varying vec2 vP; varying vec4 vC; varying vec3 vT; void main() { vP = position.xy * 2.; float c = cos(mA.z), s = sin(mA.z); vec2 q = position.xy * mB.xy; vec2 r = vec2(q.x * c + q.y * s, -q.x * s + q.y * c); vC = mC; vT = vec3(mA.w, mB.zw); gl_Position = projectionMatrix * viewMatrix * vec4(mA.x + r.x, .035, mA.y + r.y, 1.); }`;
const FM = /* glsl */`
uniform float uTiempo; varying vec2 vP; varying vec4 vC; varying vec3 vT;
void main() {
  float d = length(vP), e = fwidth(d) * 1.2, a = 0., an = atan(vP.x, vP.y), g = vT.y, h = vT.z; int t = int(vT.x + .5);
  if (t == 0) { a = smoothstep(1., 1. - e, d) * max(smoothstep(1. - g - e, 1. - g, d), h); }
  else if (t == 1) { float q = abs(an); float dentro = smoothstep(g, g - .012 - e * .6, q) * smoothstep(1., 1. - e, d); float borde = max(smoothstep(.93 - e, .93, d), smoothstep(g - .05 / max(d, .12), g - .02, q)); a = dentro * mix(.34 + .22 * d, 1., borde) * smoothstep(.06, .22, d); }
  else if (t == 2) { float y = vP.y * .5 + .5, x = abs(vP.x), ex = fwidth(x) * 1.2; float punta = smoothstep(1., .985, y); float fl = smoothstep(.55, .5, abs(fract(y * h - uTiempo * 1.6 - (1. - x) * .5 * .7) - .5)); a = smoothstep(1., 1. - ex, x) * punta * max(smoothstep(1. - g - ex, 1. - g, x), .26 + .20 * y + .10 * fl) * smoothstep(0., .08, y); }
  else if (t == 3) { float s = smoothstep(.62, .58, abs(fract((an + uTiempo * .5) / 6.2832 * g) - .5) * 2.); a = smoothstep(1., 1. - e, d) * smoothstep(1. - h - e, 1. - h, d) * s; }
  else if (t == 4) { a = smoothstep(1., 0., d); a *= a; }
  else if (t == 5) { float s = step((an + 3.14159) / 6.28318, g); a = smoothstep(1., 1. - e, d) * smoothstep(1. - h - e, 1. - h, d) * mix(.22, 1., s); }
  else if (t == 6) { float w = .86 + .12 * abs(fract(an / 6.2832 * g) - .5) * 2.; a = smoothstep(w, w - e, d) * smoothstep(w - h - e, w - h, d); }
  else if (t == 7) { float o = sin(d * 16. - uTiempo * 5.) * .5 + .5; a = smoothstep(1., 1. - e, d) * max(smoothstep(.95 - e, .95, d), g + h * o * (1. - d)); }
  else if (t == 8) { float y = vP.y * .5 + .5; float n = fract(y * 3. - uTiempo * 1.1 + sin(vP.x * 9. + floor(vP.x * 4.) * 1.7) * .35); a = smoothstep(1., .82, abs(vP.x)) * smoothstep(0., .06, y) * smoothstep(1., .94, y) * (.20 + .5 * smoothstep(.72, 1., n) * step(.3, fract(vP.x * 4.))); }
  a *= vC.a; if (a < .004) discard; gl_FragColor = vec4(vC.rgb, a);
#include <colorspace_fragment>
}`;
// Piezas de magia: 0 sólida con borde de color, 1 con franjas que giran, 2 burbuja, 3 rayo de ataque, 4 luz tranquila de faro.
const VG = /* glsl */`varying vec3 vN, vV; varying vec2 vU; varying vec3 vL; void main() { vec4 p = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vV = -p.xyz; vU = uv; vL = position; gl_Position = projectionMatrix * p; }`;
const FG = /* glsl */`
uniform vec3 uA, uB; uniform float uAlfa, uTiempo, uGiro; uniform int uTipo; varying vec3 vN, vV; varying vec2 vU; varying vec3 vL;
void main() {
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; float f = 1. - abs(dot(n, normalize(vV))); vec3 c = mix(uA, uB, smoothstep(.12, .85, f)); float a = uAlfa;
  if (uTipo == 1) { float s = fract(vU.x * 3. + vU.y * 2.2 - uTiempo * uGiro); float w = smoothstep(.0, .12, s) * smoothstep(.62, .46, s); if (w < .5) discard; c = mix(uB, uA, smoothstep(.1, .4, s)); a *= smoothstep(0., .1, vU.y) * smoothstep(1., .86, vU.y); }
  else if (uTipo == 2) { float b = smoothstep(.45, 1., f); float br = smoothstep(.86, .93, dot(n, normalize(vec3(-.45, .62, .64)))); c = mix(uB, uA, b); a *= b * .85 + .10 + br * .8; c += br; }
  else if (uTipo == 3) { float y = vU.y; float o = .75 + .25 * sin(y * 30. - uTiempo * 22.); a *= smoothstep(.0, .04, y) * smoothstep(1., .55, y) * pow(1. - f, .8) * o; c = mix(uB, uA, pow(1. - f, 2.)); }
  else if (uTipo == 4) { float y = vU.y; a *= smoothstep(0., .02, y) * pow(1. - y, 1.5) * pow(1. - f, 1.3); c = mix(uB, uA, 1. - f); }
  gl_FragColor = vec4(c, a);
#include <colorspace_fragment>
}`;
export function magia(a, b, tipo = 0, alfa = 1) {
  const t = tipo > 0; return new T.ShaderMaterial({ vertexShader: VG, fragmentShader: FG, transparent: t, depthWrite: !t || tipo === 1, side: t ? T.DoubleSide : T.FrontSide, blending: tipo >= 3 ? T.AdditiveBlending : T.NormalBlending, uniforms: { uA: { value: new T.Color(a) }, uB: { value: new T.Color(b) }, uAlfa: { value: alfa }, uTipo: { value: tipo }, uGiro: { value: 1.6 }, uTiempo: comun.uTiempo } });
}

// ---------- Formas ----------
const forma = (pts) => { const s = new T.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
const extruir = (s, g, b) => { const e = new T.ExtrudeGeometry(s, { depth: g, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, steps: 1, curveSegments: 10 }); e.translate(0, 0, -g / 2); return e; };
export const FORMAS = {};
export function prepararFormas() {
  if (FORMAS.esfera) return FORMAS;
  FORMAS.esfera = new T.IcosahedronGeometry(1, 3); FORMAS.bolita = new T.IcosahedronGeometry(1, 2);
  FORMAS.estrella = extruir(forma(Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * TAU, q = i % 2 ? 0.46 : 0.9; return [Math.sin(a) * q, Math.cos(a) * q]; })), 0.18, 0.14);
  const l = new T.Shape(); l.absarc(0, 0, 0.95, -2.25, 2.25, false); l.absarc(0.42, 0, 0.78, 1.9, -1.9, true); FORMAS.luna = extruir(l, 0.10, 0.07); FORMAS.luna.rotateX(-Math.PI / 2).rotateY(-Math.PI / 2);
  const r = new T.Shape(); r.absarc(0, 0, 1, -0.95, 0.95, false); r.absarc(-0.62, 0, 1.22, 0.66, -0.66, true); FORMAS.rafaga = extruir(r, 0.05, 0.04); FORMAS.rafaga.translate(-0.8, 0, 0).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2);
  // la ola: cresta que se enrosca hacia adelante, más baja en las puntas
  const perfil = [[-0.62, 0], [-0.36, 0.3], [-0.1, 0.62], [0.16, 0.78], [0.38, 0.72], [0.44, 0.54], [0.3, 0.44], [0.2, 0.24], [0.3, 0]], pos = [], uv = [], ind = [], N = 16;
  for (let i = 0; i <= N; i++) { const u = (i / N) * 2 - 1, k = Math.pow(1 - Math.pow(Math.abs(u), 2.6), 0.55) * 0.94 + 0.06; perfil.forEach(([z, y], j) => { pos.push(u, y * k, z * (0.45 + 0.55 * k) - 0.34 * u * u); uv.push(i / N, j / 8); }); }
  for (let i = 0; i < N; i++) for (let j = 0; j < 8; j++) { const a = i * 9 + j, b = a + 9; ind.push(a, a + 1, b, b, a + 1, b + 1); } const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); o.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); o.setIndex(ind); o.computeVertexNormals(); FORMAS.ola = o;
  FORMAS.tornado = new T.LatheGeometry(Array.from({ length: 13 }, (_, i) => { const t = i / 12; return new T.Vector2(0.22 + 0.78 * t ** 1.25 + 0.06 * Math.sin(t * 14), t * 1.9); }), 28); FORMAS.columna = new T.CylinderGeometry(1, 1, 1, 24, 1, true).translate(0, 0.5, 0); FORMAS.cono = new T.CylinderGeometry(1.25, 0.75, 1, 24, 1, true).translate(0, 0.5, 0);
  FORMAS.fuente = new T.LatheGeometry([[0.66, 0], [0.5, 0.12], [0.38, 0.42], [0.37, 0.7], [0.5, 0.88], [0.74, 0.97], [0.8, 1.05], [0.66, 1.15], [0.34, 1.24], [0, 1.27]].map(([a, b]) => new T.Vector2(a, b)), 28);
  FORMAS.haz = new T.CylinderGeometry(1, 1, 1, 16, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5); for (const g of Object.values(FORMAS)) g.userData.guardada = true; return FORMAS;
}

// ---------- Sistema ----------
const MAX = 760, MARCAS = 110;
export class Efectos {
  constructor(escena, reducido = false) {
    prepararFormas(); this.escena = escena; this.k = reducido ? 0.5 : 1; this.n = 0; this.p = Array.from({ length: MAX }, () => ({})); this.vivos = []; this.libres = this.p.map((_, i) => i); this.marca = []; this.brillo = []; this.fijas = []; this.piezas = [];
    const plano = (nombres, max) => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); nombres.forEach(([n, t]) => { const a = new T.InstancedBufferAttribute(new Float32Array(max * t), t); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); }); g.instanceCount = 0; return g; };
    this.gp = plano([['aA', 4], ['aB', 4], ['aC', 4], ['aD', 1]], MAX + 160); const mp = new T.ShaderMaterial({ vertexShader: VP, fragmentShader: FP, uniforms: { uT: { value: atlas() }, uS: (this.suma = { value: 1 }) }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation });
    this.mp = new T.Mesh(this.gp, mp); this.mp.frustumCulled = false; this.mp.renderOrder = 20; escena.add(this.mp);
    this.gm = plano([['mA', 4], ['mB', 4], ['mC', 4]], MARCAS); this.mm = new T.Mesh(this.gm, new T.ShaderMaterial({ vertexShader: VM, fragmentShader: FM, uniforms: { uTiempo: comun.uTiempo }, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); this.mm.frustumCulled = false; this.mm.renderOrder = 2; escena.add(this.mm);
  }
  // Una chispa. Todo lo que no se diga queda con un valor normal.
  chispa(o) {
    const i = this.libres.pop(); if (i === undefined) return; const p = this.p[i];
    p.x = o.x; p.y = o.y ?? 0.8; p.z = o.z; p.vx = o.vx || 0; p.vy = o.vy || 0; p.vz = o.vz || 0; p.t = 0; p.dura = o.dura || 0.5; p.a = o.tam ?? 0.3; p.b = o.fin ?? 0; p.rot = o.rot ?? azar(TAU); p.vr = o.vr || 0; p.c = color(o.color || '#ffffff'); p.c2 = o.color2 ? color(o.color2) : p.c; p.alfa = o.alfa ?? 1; p.cel = o.cel ?? 0; p.sum = o.suma ?? 0; p.g = o.cae || 0; p.fr = o.freno ?? 1.5; p.modo = o.modo || 0; p.largo = o.largo || 1; p.entra = o.entra || 0; this.vivos.push(i);
  }
  // Un puñado de chispas que salen de un punto.
  lluvia(n, o) {
    for (let i = 0; i < Math.ceil(n * this.k); i++) { const a = o.dir !== undefined ? o.dir + azar(-1, 1) * (o.abre ?? 0.5) : azar(TAU), v = azar(0.35, 1) * (o.fuerza ?? 4), r = azar(o.radio || 0); this.chispa({ ...o, x: o.x + Math.sin(a) * r, z: o.z + Math.cos(a) * r, y: (o.y ?? 0.8) + azar(-1, 1) * (o.alto ?? 0.15), vx: Math.sin(a) * v, vz: Math.cos(a) * v, vy: azar(0.3, 1) * (o.sube ?? 3), tam: (o.tam ?? 0.3) * azar(0.6, 1.25), dura: (o.dura ?? 0.6) * azar(0.6, 1.2), vr: azar(-1, 1) * (o.vr ?? 6), color: Array.isArray(o.color) && typeof o.color[0] === 'string' ? o.color[Math.floor(azar(o.color.length))] : o.color, rot: o.modo === 2 ? a : undefined }); }
  }
  // Algo que solo se dibuja en este cuadro.
  brilla(x, y, z, tam, c, { cel = 0, suma = 1, rot = 0, modo = 0, largo = 1, alfa = 1 } = {}) { if (this.brillo.length < 158) this.brillo.push([x, y, z, rot, tam, tam * largo, cel, modo, color(c), alfa, suma]); }
  // Marca en el piso, también de un solo cuadro. tipo: 0 aro, 1 abanico, 2 carril, 3 aro cortado, 4 sombra, 5 avance, 6 aro rival, 7 zona, 8 viento.
  pinta(x, z, sx, sz, c, { tipo = 0, rot = 0, a = 0.1, b = 0, alfa = 1 } = {}) { if (this.marca.length < MARCAS) this.marca.push([x, z, rot, tipo, sx, sz, a, b, color(c), alfa]); }
  // Aro que crece y se va.
  aro(x, z, r0, r1, c, dura = 0.45, grueso = 0.16, lleno = 0) { this.fijas.push({ x, z, r0, r1, c, dura, grueso, lleno, t: 0 }); }
  // Pieza de magia con vida propia: f(pieza, 0..1, dt)
  pieza(geo, mat, dura, f, x = 0, y = 0, z = 0) { const o = new T.Mesh(typeof geo === 'string' ? FORMAS[geo] : geo, mat); o.position.set(x, y, z); o.renderOrder = mat.transparent ? 12 : 0; this.escena.add(o); const p = { o, mat, t: 0, dura, f }; this.piezas.push(p); f(o, 0, 0); return p; }

  paso(dt) {
    const P = this.p, A = this.gp.attributes.aA.array, B = this.gp.attributes.aB.array, C = this.gp.attributes.aC.array, D = this.gp.attributes.aD.array; let n = 0;
    for (let j = this.vivos.length - 1; j >= 0; j--) {
      const i = this.vivos[j], p = P[i]; p.t += dt; if (p.t >= p.dura) { this.libres.push(i); this.vivos[j] = this.vivos[this.vivos.length - 1]; this.vivos.pop(); continue; } if (p.t < 0) continue;
      const f = Math.exp(-p.fr * dt); p.vx *= f; p.vz *= f; p.vy = p.vy * f - p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < 0.06 && p.g > 0) { p.y = 0.06; p.vy *= -0.35; } p.rot += p.vr * dt;
      const u = p.t / p.dura, s = (p.a + (p.b - p.a) * u * u) * (p.entra ? Math.min(1, u / p.entra) : 1), k = n * 4; A[k] = p.x; A[k + 1] = p.y; A[k + 2] = p.z; A[k + 3] = p.rot; B[k] = s; B[k + 1] = s * p.largo; B[k + 2] = p.cel; B[k + 3] = p.modo; for (let q = 0; q < 3; q++) C[k + q] = p.c[q] + (p.c2[q] - p.c[q]) * u; C[k + 3] = p.alfa * (u > 0.7 ? (1 - u) / 0.3 : 1); D[n++] = p.sum;
    }
    for (const b of this.brillo) { const k = n * 4; A[k] = b[0]; A[k + 1] = b[1]; A[k + 2] = b[2]; A[k + 3] = b[3]; B[k] = b[4]; B[k + 1] = b[5]; B[k + 2] = b[6]; B[k + 3] = b[7]; C[k] = b[8][0]; C[k + 1] = b[8][1]; C[k + 2] = b[8][2]; C[k + 3] = b[9]; D[n++] = b[10]; } this.brillo.length = 0;
    this.gp.instanceCount = n; for (const a of ['aA', 'aB', 'aC', 'aD']) { const q = this.gp.attributes[a]; q.clearUpdateRanges(); q.addUpdateRange(0, n * q.itemSize); q.needsUpdate = true; }
    for (let i = this.fijas.length - 1; i >= 0; i--) { const a = this.fijas[i]; a.t += dt; const u = a.t / a.dura; if (u >= 1) { this.fijas.splice(i, 1); continue; } const e = 1 - (1 - u) ** 3, r = a.r0 + (a.r1 - a.r0) * e; this.pinta(a.x, a.z, r * 2, r * 2, a.c, { tipo: 0, a: a.grueso * (1 - u * 0.7), b: a.lleno * (1 - u), alfa: 1 - u * u }); }
    const MA = this.gm.attributes.mA.array, MB = this.gm.attributes.mB.array, MC = this.gm.attributes.mC.array; this.marca.forEach((m, i) => { const k = i * 4; MA[k] = m[0]; MA[k + 1] = m[1]; MA[k + 2] = m[2]; MA[k + 3] = m[3]; MB[k] = m[4]; MB[k + 1] = m[5]; MB[k + 2] = m[6]; MB[k + 3] = m[7]; MC[k] = m[8][0]; MC[k + 1] = m[8][1]; MC[k + 2] = m[8][2]; MC[k + 3] = m[9]; }); this.gm.instanceCount = this.marca.length; for (const a of ['mA', 'mB', 'mC']) this.gm.attributes[a].needsUpdate = true; this.marca.length = 0;
    for (let i = this.piezas.length - 1; i >= 0; i--) { const p = this.piezas[i]; p.t += dt; if (p.fin || p.t >= p.dura) { p.o.removeFromParent(); p.mat.dispose(); this.piezas.splice(i, 1); } else p.f(p.o, p.t / p.dura, dt); }
  }
  limpia() { for (const p of this.piezas) { p.o.removeFromParent(); p.mat.dispose(); } this.piezas = []; this.fijas = []; }
}
