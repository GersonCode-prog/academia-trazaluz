// Lo que se ve alrededor: el mar, la nieve, la lava... con sus islas, barcos y nubes.
// Lo usan las batallas (visto desde arriba) y el inicio (visto de frente).
import * as T from 'three';
import { cargarMalla, paletaObjetos } from './modelos.js';
import { comun, pintar } from './pintura.js';

const TAU = Math.PI * 2, M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S = new T.Vector3();

// ---------- Superficies: se pintan solas, punto por punto ----------
const RUIDO = /* glsl */`
float az(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az(i), az(i + vec2(1, 0)), f.x), mix(az(i + vec2(0, 1)), az(i + vec2(1, 1)), f.x), f.y); }
float nb(vec2 p) { return n2(p) * .55 + n2(p * 2.1 + 5.3) * .29 + n2(p * 4.3 + 1.7) * .16; }
// celdas: x = qué tan lejos está el centro, y = qué tan lejos está la orilla, zw = hacia dónde está el centro
vec4 celdas(vec2 p, float t) { vec2 i = floor(p), f = fract(p), mr = vec2(0.); float a = 9., b = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), h = vec2(az(i + g), az(i + g + 31.7)); h = .5 + .38 * sin(t + 6.2831 * h); vec2 r = g + h - f; float d = dot(r, r); if (d < a) { b = a; a = d; mr = r; } else if (d < b) b = d; } return vec4(sqrt(a), sqrt(b) - sqrt(a), mr); }
`;
// Cada una recibe p (dónde) y t (cuándo) y usa cuatro colores: a hondo, b medio, c claro, d el que brilla.
const SUELOS = {
  mar: `vec3 suelo(vec2 p, float t) { vec2 q = p * .34 + vec2(n2(p * .25 + t * .07), n2(p * .25 - t * .06 + 9.)) * 1.5; vec4 v = celdas(q, t * .55), w = celdas(q * 1.9 + 3., -t * .4);
    float ola = nb(p * .16 + vec2(t * .05, 0.)); vec3 k = mix(a, b, smoothstep(.28, .72, ola)); k = mix(k, c, smoothstep(.12, .03, v.y) * .62 * smoothstep(.30, .62, ola + .12)); k = mix(k, c, smoothstep(.09, .0, w.y) * .22);
    k = mix(k, d, smoothstep(.80, .93, n2(p * vec2(.9, 2.6) + vec2(t * .5, t * .2))) * smoothstep(.45, .75, ola) * .8); return k; }`,
  nubes: `vec3 suelo(vec2 p, float t) { p.x += t * .12; float h = nb(p * .15), l = nb((p + vec2(-1.1, -1.3)) * .15), luz = clamp(.5 + (h - l) * 4.2, 0., 1.); vec3 k = mix(a, b, smoothstep(.26, .58, h)); return mix(k, mix(c, d, smoothstep(.6, .95, luz)), smoothstep(.34, .74, h) * smoothstep(.22, .75, luz)); }`,
  nieve: `vec3 suelo(vec2 p, float t) { float h = nb(p * .17), l = nb((p + vec2(-.9, -1.2)) * .17), luz = clamp(.52 + (h - l) * 5.5, 0., 1.); vec3 k = mix(a, c, smoothstep(.16, .80, luz)); k = mix(k, d, smoothstep(.72, .95, luz));
    float rio = abs(p.y * .8 + sin(p.x * .21 + 1.) * 3.4 + sin(p.x * .47) * 1.2 + 6.4); vec4 v = celdas(p * .55, 0.); vec3 agua = mix(b, mix(b, d, .5), smoothstep(.10, .02, v.y)); agua = mix(agua, d, smoothstep(.62, .7, n2(p * .5 + 4.)) * .35);
    k = mix(k, agua, smoothstep(1.75, 1.6, rio)); k = mix(k, a, smoothstep(.35, 0., abs(rio - 1.85)) * .55); vec2 i = floor(p * 5.); return mix(k, vec3(1.), step(.97, az(i)) * smoothstep(.34, .10, length(fract(p * 5.) - .5)) * smoothstep(.3, 1., sin(t * 2. + az(i + 3.) * 40.))); }`,
  lava: `vec3 suelo(vec2 p, float t) { vec2 q = p * .27 + vec2(n2(p * .3), n2(p * .3 + 7.)) * .9; vec4 v = celdas(q, 2.); float pulso = .68 + .32 * sin(t * .9 + n2(p * .35) * 11.), rio = smoothstep(.50, .62, nb(p * .095 + 2.)); float luz = smoothstep(.55, .05, v.x);
    vec3 costra = mix(a, b, .25 + .55 * luz + .3 * (n2(p * 1.7) - .5)); float g = smoothstep(.20, .05, v.y); costra = mix(costra, c * .75, g * pulso); costra = mix(costra, d, smoothstep(.07, .0, v.y) * pulso);
    vec2 f = p * .42 + vec2(nb(p * .3 + t * .07), nb(p * .3 - t * .06)) * 2.2; float o = nb(f); vec3 viva = mix(c * .82, c, smoothstep(.3, .55, o)); viva = mix(viva, d, smoothstep(.56, .70, o)); vec4 w = celdas(p * .5 + t * .03, 1.); viva = mix(viva, b * 1.15, smoothstep(.30, .22, w.x) * .8); return mix(costra, viva, rio); }`,
  magma: `vec3 suelo(vec2 p, float t) { vec2 f = p * .55 + vec2(nb(p * .5 + t * .10), nb(p * .5 - t * .08)) * 1.9; float o = nb(f); vec3 k = mix(c * .88, c, smoothstep(.3, .5, o)); k = mix(k, d, smoothstep(.52, .66, o)); vec4 w = celdas(p * .9 + vec2(t * .05, 0.), t * .1); return mix(k, mix(b, c, .25), smoothstep(.27, .20, w.x)); }`,
  arrecife: `vec3 suelo(vec2 p, float t) { float f = nb(p * .2 + 3.); vec4 m = celdas(p * .8, 1.); vec3 k = mix(c, a, smoothstep(.46, .58, f)); k = mix(k, a * .78, smoothstep(.46, .58, f) * smoothstep(.34, .12, m.x)); k = mix(k, b, .46);
    vec2 q = p * .5 + vec2(n2(p * .4 + t * .1), n2(p * .4 - t * .09)) * .9; float u = celdas(q, t * .7).y, w = celdas(q * 1.35 + 4., -t * .6).y; k = mix(k, d, smoothstep(.17, .0, u) * .42 + smoothstep(.15, .0, w) * .26); return k; }`,
  dunas: `vec3 suelo(vec2 p, float t) { float o = p.y * .24 + p.x * .10 + nb(p * .12) * 2.6, w = fract(o), cara = smoothstep(.0, .74, w) * smoothstep(1., .86, w); vec3 k = mix(a, b, smoothstep(.0, .45, cara)); k = mix(k, c, smoothstep(.40, 1., cara)); k = mix(k, a * .94, smoothstep(.86, .97, w));
    k *= 1. + .035 * sin((p.y * 1.0 + p.x * .35 + nb(p * .5) * 1.6) * 9.); return mix(k, d, step(.98, az(floor(p * 5.))) * smoothstep(.3, .1, length(fract(p * 5.) - .5)) * .6); }`,
  bosque: `vec4 copa(vec2 q, float e) { vec4 v = celdas(q, 1.); float an = atan(v.w, v.z), r = v.x + .035 * sin(an * 7. + v.x * 9.) + .02 * sin(an * 13.); float h = sqrt(max(0., 1. - (r * r) / (e * e))); vec3 no = normalize(vec3(-v.z * 1.5, h * .62 + .08, -v.w * 1.5)); return vec4(smoothstep(e, e - .035, r), dot(no, normalize(vec3(-.52, .8, .1))), smoothstep(e + .22, e - .05, r), h); }
    vec3 suelo(vec2 p, float t) { vec2 m = vec2(sin(t * .5 + p.y * .3), cos(t * .4 + p.x * .3)) * .014; float ho = (n2(p * 3.4) - .5) * .30; vec4 u = copa(p * .62 + 9.3 + m, .60), w = copa(p * .40 + m, .56);
    vec3 k = mix(a * .55, mix(a * .8, b * .95, smoothstep(.1, .8, u.y + ho)), u.x); k *= mix(1., .58, w.z); vec3 g = mix(a, b, smoothstep(.12, .55, w.y + ho)); g = mix(g, mix(c, d, smoothstep(.45, .75, n2(p * .33)) * .7), smoothstep(.52, .92, w.y + ho)); return mix(k, g, w.x); }`,
};
const VS = /* glsl */`attribute float orilla; varying vec3 vP; varying float vO; void main() { vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; vO = orilla; gl_Position = projectionMatrix * viewMatrix * p; }`;
/**
 * tipo: una de SUELOS. col: [hondo, medio, claro, brillo]. neblina: el color en el que se pierde lo lejano.
 * charco: es un pozo dentro del piso y lleva espuma en la orilla.
 */
export function superficie(tipo, col, { neblina = col[1], lejos = [24, 46], sombra = null, islas = [], charco = false, espuma = null } = {}) {
  const n = Math.max(1, islas.length), c = (h) => ({ value: new T.Color(h) });
  return new T.ShaderMaterial({
    uniforms: { a: c(col[0]), b: c(col[1]), c: c(col[2]), d: c(col[3]), uNe: c(neblina), uEs: c(espuma || col[3]), uLejos: { value: new T.Vector2(...lejos) }, uTiempo: comun.uTiempo, uSombra: { value: new T.Vector4(...(sombra || [0, 0, -9, -9])) }, uIslas: { value: Array.from({ length: n }, (_, i) => new T.Vector3(...(islas[i] || [0, 0, 0]))) } },
    vertexShader: VS, fragmentShader: /* glsl */`uniform vec3 a, b, c, d, uNe, uEs; uniform vec2 uLejos; uniform vec4 uSombra; uniform vec3 uIslas[${n}]; uniform float uTiempo; varying vec3 vP; varying float vO; ${RUIDO} ${SUELOS[tipo]}
      void main() { vec3 k = suelo(vP.xz, uTiempo);
        ${charco ? `float e = vO + (n2(vP.xz * 3.4 + uTiempo * .5) - .5) * .09; ${tipo === 'magma' ? '' : 'k = mix(k, k * .62, smoothstep(.42, .0, e) * .55);'} k = mix(k, uEs, smoothstep(.085, .045, e) * .85 + smoothstep(.03, .0, abs(e - .19 - .03 * sin(uTiempo * 1.7))) * .38);` : `${islas.length ? `float ao = 9.; for (int i = 0; i < ${n}; i++) ao = min(ao, distance(vP.xz, uIslas[i].xy) - uIslas[i].z); ao += (n2(vP.xz * 2.2 + uTiempo * .4) - .5) * .34; k = mix(k, uEs, smoothstep(.16, .06, ao) * .85 + smoothstep(.07, .0, abs(ao - .46 - .07 * sin(uTiempo * 1.3))) * .5);` : ''}
        vec2 o = abs(vP.xz - uSombra.xy) - uSombra.zw; float s = length(max(o, 0.)) + min(max(o.x, o.y), 0.); k *= mix(.66, 1., smoothstep(-1.4, 1.8, s));
        k = mix(k, uNe, smoothstep(uLejos.x, uLejos.y, distance(vP, cameraPosition)));`}
        gl_FragColor = vec4(k, 1.);\n#include <colorspace_fragment>\n}`,
  });
}

// ---------- Nubes ----------
let hojaNubes = null;
const dibujoNubes = () => (hojaNubes ??= new Promise((ok, no) => new T.TextureLoader().load('./imagenes/nubes.webp', (t) => { t.premultiplyAlpha = true; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.userData.guardada = true; ok(t); }, undefined, () => { hojaNubes = null; no(new Error('No se pudieron cargar las nubes')); })));
/** lista: [{ x, y, z, ancho, alto, alfa, cual }]. De lado: las que se ven de frente, para el inicio. */
export async function nubes(lista, col, { deLado = false, neblina = col[1], lejos = [26, 52], camara } = {}) {
  const t = await dibujoNubes(), n = Math.max(1, lista.length), o = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { uT: { value: t }, a: { value: new T.Color(col[0]) }, b: { value: new T.Color(col[1]) }, c: { value: new T.Color(col[2]) }, uNe: { value: new T.Color(neblina) }, uLejos: { value: new T.Vector2(...lejos) }, uTiempo: comun.uTiempo },
    vertexShader: /* glsl */`attribute vec4 aN; uniform float uTiempo; varying vec2 vUv; varying float vA, vL; void main() { vec4 p = instanceMatrix * vec4(0., 0., 0., 1.); p.x += sin(uTiempo * .07 * aN.z + p.z * .7) * 1.3; p.y += sin(uTiempo * .45 * aN.z + p.x * .6) * .09; vec4 v = viewMatrix * p; v.xy += position.xy * vec2(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz)); vec2 u = vec2(position.x * sign(aN.y) + .5, position.y + .5); vUv = (vec2(mod(aN.x, 2.), 3. - floor(aN.x / 2.)) + clamp(u, .004, .996)) / vec2(2., 4.); vA = aN.w; vL = -v.z; gl_Position = projectionMatrix * v; }`,
    fragmentShader: /* glsl */`uniform sampler2D uT; uniform vec3 a, b, c, uNe; uniform vec2 uLejos; varying vec2 vUv; varying float vA, vL; void main() { vec4 q = texture2D(uT, vUv); if (q.a < .01) discard; float l = q.r / q.a; vec3 k = l < .5 ? mix(c, b, l * 2.) : mix(b, a, l * 2. - 1.); k = mix(k, uNe, smoothstep(uLejos.x, uLejos.y, vL)); gl_FragColor = vec4(k, 1.);\n#include <colorspace_fragment>\n gl_FragColor *= q.a * vA; }`,
  }), n);
  // se dibujan de la más lejana a la más cercana; la cámara siempre mira igual, así que basta ordenarlas una vez
  const d = camara || [0, -Math.sin(51 * Math.PI / 180), -Math.cos(51 * Math.PI / 180)], orden = [...lista].sort((p, q) => (q.x * d[0] + q.y * d[1] + q.z * d[2]) - (p.x * d[0] + p.y * d[1] + p.z * d[2])), at = new Float32Array(n * 4);
  orden.forEach((p, i) => { o.setMatrixAt(i, M.makeScale(p.ancho, p.alto ?? p.ancho * 0.5, 1).setPosition(p.x, p.y, p.z)); at.set([(p.cual ?? i) % 4 + (deLado ? 4 : 0), i % 3 ? 1 : -1, 0.7 + (i % 5) * 0.15, p.alfa ?? 1], i * 4); });
  o.geometry.setAttribute('aN', new T.InstancedBufferAttribute(at, 4)); o.count = lista.length; o.frustumCulled = false; o.renderOrder = 2; return o;
}

// ---------- Cosas: islas, barcos, pinos ----------
// mueve: quieto | flota (se mece) | sube (globos) | vuela (da vueltas) | nada (peces) | late (medusas)
const ponen = (o, i, c, t) => {
  let { x, y, z, g, e } = c, rx = 0, rz = 0; const f = c.f;
  if (c.mueve === 'flota') { y += Math.sin(t * 0.9 + f) * 0.10; rx = Math.sin(t * 0.8 + f) * 0.05; rz = Math.sin(t * 0.6 + f * 2) * 0.06; g += Math.sin(t * 0.17 + f) * 0.12; }
  else if (c.mueve === 'levita') y += Math.sin(t * 0.5 + f) * 0.16;
  else if (c.mueve === 'sube') { y += Math.sin(t * 0.35 + f) * 0.45; x += Math.sin(t * 0.09 + f) * 1.1; g += t * 0.05; }
  else if (c.mueve === 'vuela') { const a = t * c.v + f, r = c.r; x += Math.cos(a) * r; z += Math.sin(a) * r * 0.62; y += Math.sin(a * 2.3 + f) * 0.3; g = Math.atan2(-Math.sin(a) * Math.sign(c.v), Math.cos(a) * 0.62 * Math.sign(c.v)); rz = -0.3 * Math.sign(c.v); }
  else if (c.mueve === 'nada') { const a = t * c.v + f, r = c.r; x += Math.cos(a) * r; z += Math.sin(a) * r * 0.6; g = Math.atan2(-Math.sin(a) * Math.sign(c.v), Math.cos(a) * 0.6 * Math.sign(c.v)) + Math.PI; }
  else if (c.mueve === 'late') { y += Math.sin(t * 0.7 + f) * 0.4; x += Math.sin(t * 0.2 + f) * 0.5; rx = Math.sin(t * 0.4 + f) * 0.14; const k = 1 + 0.07 * Math.sin(t * 2.2 + f); o.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, g, rz)), S.set(e * k, e / k, e * k))); return; }
  o.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, g, rz)), S.set(e, e, e)));
};
const PINTA = { vuela: 'ave', nada: 'pez' };
export async function cosas(nombre, lista, paleta = {}) {
  const g = await cargarMalla(`o-${nombre}`), o = new T.InstancedMesh(g.geo, pintar(await paletaObjetos(g.mats, paleta), PINTA[lista[0]?.mueve] || 'objeto'), Math.max(1, lista.length));
  o.count = lista.length; o.frustumCulled = false; lista.forEach((c, i) => ponen(o, i, c, 0)); o.userData.lista = lista; o.userData.viva = lista.some((c) => c.mueve && c.mueve !== 'quieto'); return o;
}
export function mueveCosas(grupo) { const t = comun.uTiempo.value; for (const o of grupo) { if (!o.userData.viva) continue; o.userData.lista.forEach((c, i) => ponen(o, i, c, t)); o.instanceMatrix.needsUpdate = true; } }

// ---------- El paisaje de cada tema ----------
// y: a qué altura queda la superficie (el piso de la batalla está en 0). cosas: [nombre, cuántas, tamaño, dónde, cómo se mueve, radio]
//   dónde: suelo (sobre la superficie), isla (flota en el aire), cielo (vuela). Las primeras buscan lugar arriba, que es lo que más se ve.
export const PAISAJES = {
  alba: { suelo: 'nubes', y: -11, col: ['#86b6cf', '#f0c3b4', '#ffe9cf', '#fffaf0'], neblina: '#d6e9e2', nube: ['#fffdf6', '#fbd9c2', '#a9bcd6'], nubes: 46, cosas: [['granfaro', 1, 1.15, 'isla', 'quieto', 2.2], ['casaisla', 2, 1, 'isla', 'levita', 1.9], ['islote', 3, 0.95, 'isla', 'levita', 1.6], ['globo', 3, 0.78, 'cielo', 'sube', 1], ['ave', 7, 0.5, 'cielo', 'vuela', 0]] },
  verde: { suelo: 'bosque', y: -8, col: ['#12604f', '#2c9460', '#7ccb5c', '#c9ea72'], neblina: '#bfe6c0', nube: ['#ffffff', '#e2f6d8', '#9fd0b4'], nubes: 15, cosas: [['domo', 2, 1.05, 'isla', 'levita', 1.9], ['arbolon', 9, 1.45, 'suelo', 'quieto', 1.7], ['islote', 2, 1, 'isla', 'levita', 1.6], ['globo', 1, 0.8, 'cielo', 'sube', 1], ['ave', 8, 0.5, 'cielo', 'vuela', 0]] },
  ocaso: { suelo: 'mar', y: -3.6, col: ['#5a3a86', '#a4568e', '#ff9f86', '#ffe3a0'], neblina: '#f7a184', nube: ['#ffe9cc', '#ffb396', '#b070a8'], nubes: 9, islas: true, cosas: [['velero', 5, 1.15, 'suelo', 'flota', 1.3], ['granfaro', 1, 0.95, 'suelo', 'quieto', 2], ['penasco', 7, 0.9, 'suelo', 'quieto', 0.9], ['ave', 9, 0.52, 'cielo', 'vuela', 0]] },
  noche: { suelo: 'nubes', y: -9, col: ['#1a1f5c', '#3b3f96', '#6f74cc', '#b9c0ff'], neblina: '#4a4fae', nube: ['#c4ccff', '#7f86dc', '#343a8c'], nubes: 34, cosas: [['setas', 4, 1.1, 'isla', 'levita', 1.7], ['islote', 2, 0.95, 'isla', 'levita', 1.6], ['casaisla', 1, 1, 'isla', 'levita', 1.9], ['medusa', 5, 0.8, 'cielo', 'late', 0.6]] },
  nieve: { suelo: 'nieve', y: -6.5, col: ['#8fb0e0', '#5fb4de', '#e6f1ff', '#ffffff'], neblina: '#cfe4f8', nube: ['#ffffff', '#dcebfb', '#9fbbe2'], nubes: 10, cosas: [['monte', 3, 1.15, 'suelo', 'quieto', 2.6], ['cabana', 2, 1.25, 'suelo', 'quieto', 1.5], ['abeto', 26, 1.15, 'suelo', 'quieto', 0.8], ['globo', 1, 0.8, 'cielo', 'sube', 1], ['ave', 4, 0.5, 'cielo', 'vuela', 0]] },
  brasas: { suelo: 'lava', y: -5, col: ['#2c1c34', '#5a4058', '#ff6a24', '#ffd65a'], neblina: '#8f3a3c', nube: ['#c98a92', '#7a4a66', '#3a2444'], nubes: 9, islas: true, cosas: [['volcan', 2, 1.1, 'suelo', 'quieto', 2.5], ['aguja', 11, 1, 'suelo', 'quieto', 1.2]] },
  coral: { suelo: 'arrecife', y: -3.4, col: ['#2a7fa0', '#35c3c0', '#f6e3b0', '#e8fff6'], neblina: '#8fe6de', nube: ['#ffffff', '#d9f8f2', '#8fd0d8'], nubes: 5, islas: true, cosas: [['coralote', 6, 1, 'suelo', 'quieto', 1.4], ['penasco', 4, 0.8, 'suelo', 'quieto', 0.9], ['velero', 1, 1.1, 'suelo', 'flota', 1.3], ['medusa', 6, 0.9, 'bajo', 'late', 0.7], ['pez', 12, 0.85, 'bajo', 'nada', 0], ['ave', 5, 0.5, 'cielo', 'vuela', 0]] },
  arena: { suelo: 'dunas', y: -4.6, col: ['#c98548', '#e9ae66', '#ffd890', '#fff3c4'], neblina: '#f6dca4', nube: ['#fffaf0', '#ffe6bc', '#d8b08c'], nubes: 6, cosas: [['ruina', 3, 1.15, 'suelo', 'quieto', 2], ['palmera', 9, 1.2, 'suelo', 'quieto', 1.2], ['penasco', 5, 0.8, 'suelo', 'quieto', 0.9], ['globo', 1, 0.8, 'cielo', 'sube', 1], ['ave', 6, 0.52, 'cielo', 'vuela', 0]] },
};
// Colores propios de lo que se ve alrededor, encima de la paleta del tema.
const TINTES = {
  ocaso: { penasco: { roca: ['#6a4478', '#9a6090', '#e09a94', '#3c2450'], roca2: ['#8a5688', '#c07c98', '#ffc0a0', '#50305c'] }, granfaro: {} },
  coral: { penasco: { roca: ['#3f7f94', '#68b0b4', '#b8ecd8', '#24506c'], roca2: ['#58a0a8', '#8cd0c8', '#dcfff0', '#2c6478'] } },
  arena: { penasco: { roca: ['#a86c3c', '#d49a58', '#ffd08c', '#6a3f24'], roca2: ['#bd8346', '#e8b873', '#ffe6b0', '#7c4c2a'] } },
};

export class Fondo {
  /** mapa: el de la batalla. t: el tema (colores de la luz y de los objetos). r: azar con semilla, para que cada mapa se vea siempre igual. */
  async arma(mapa, t, r) {
    const p = (this.p = PAISAJES[mapa.tema]), { W, H } = mapa, g = (this.grupo = new T.Group()), Y = p.y, puestas = [], grupos = new Map(); this.vivas = [];
    // ¿dónde cabe? Arriba se ve más hondo; a los lados, una franja. Nada se pone delante: taparía la batalla.
    const arriba = (y) => [-3.6 + y * 1.36, -0.4 + y * 0.98], lado = (y) => [3.4 - y * 0.72, -0.6 - y * 0.36];
    const libre = (x, z, rr) => puestas.every((q) => Math.hypot(q.x - x, q.z - z) > q.rr + rr);
    const busca = (y, rr, i) => { for (let k = 0; k < 60; k++) { let x, z; if (i % 2 === 0 || k > 44) { const [lej, cer] = arriba(y); x = r.entre(-4, W + 4); z = r.entre(lej, cer - rr); } else { const [lej, cer] = lado(y), q = r.entre(cer + rr, lej + rr * 0.4), iz = (i >> 1) % 2; x = iz ? 1 - q : W - 1 + q; z = r.entre(-3, H - 3); } if (libre(x, z, rr * (k > 30 ? 0.7 : 1))) return { x, z }; } return null; };
    const anota = (n, c) => { if (!grupos.has(n)) grupos.set(n, []); grupos.get(n).push(c); };
    for (const [nombre, cuantas, tam, donde, mueve, rr] of p.cosas) for (let i = 0; i < Math.round(cuantas * (donde === 'suelo' || rr === 0 ? (W * H) / 590 : 1)); i++) {
      const e = tam * r.entre(0.84, 1.16), f = r() * TAU;
      if (mueve === 'vuela' || mueve === 'nada') { const bajo = donde === 'bajo', iz = i % 3; anota(nombre, { x: iz === 0 ? r.entre(0, W) : iz === 1 ? -3.5 : W + 3.5, y: bajo ? Y + r.entre(0.05, 0.3) : r.entre(-3.6, -1.6), z: iz === 0 ? (bajo ? Y * 1.2 - 2.4 : -4.4) : r.entre(0, H), g: 0, e, f, mueve, r: r.entre(1.6, 3), v: (r() < 0.5 ? 1 : -1) * (bajo ? r.entre(0.24, 0.44) : r.entre(0.3, 0.5)) }); continue; }
      const y = donde === 'suelo' ? Y : donde === 'bajo' ? Y + 0.5 : donde === 'cielo' ? r.entre(-4.4, -2.9) : r.entre(Math.max(Y + 2.2, -6.2), -3.6), s = busca(y, rr * tam, i); if (!s) continue; puestas.push({ ...s, rr: rr * e }); anota(nombre, { ...s, y, g: nombre === 'granfaro' || nombre === 'ruina' || nombre === 'cabana' || nombre === 'casaisla' || nombre === 'domo' ? r.entre(-0.5, 0.5) : f, e, f, mueve });
    }
    const islas = p.islas ? [...grupos].flatMap(([n, l]) => (['penasco', 'aguja', 'volcan', 'granfaro', 'coralote', 'velero'].includes(n) ? l.map((c) => [c.x, c.z, { penasco: 0.78, aguja: 1, volcan: 2.5, granfaro: 1.75, coralote: 1.15, velero: 0.5 }[n] * c.e]) : [])).slice(0, 24) : [];
    const k = -Y / t.dir[1], plano = new T.Mesh(new T.PlaneGeometry(W + 64, H + 64), superficie(p.suelo, p.col, { neblina: p.neblina, sombra: [W / 2 - t.dir[0] * k, H / 2 - t.dir[2] * k, W / 2 - 1, H / 2 - 1], islas, espuma: p.suelo === 'lava' ? p.col[3] : '#ffffff' }));
    plano.rotation.x = -Math.PI / 2; plano.position.set(W / 2, Y, H / 2 - 6); plano.renderOrder = 1; plano.updateMatrix(); g.add(plano); // después de lo sólido: así no se pinta lo que queda tapado
    const l = [], n = Math.round(p.nubes * (W > 32 ? 1.3 : 1)); for (let i = 0; i < n; i++) { const hondo = r.entre(Math.max(Y + 0.8, -9), -3), donde = i % 4, [lej, cer] = arriba(hondo), [lx, cx] = lado(hondo), ancho = r.entre(3.6, 7) * (p.nubes > 20 ? 1 : 0.8); l.push({ x: donde < 2 ? ((i * 0.618) % 1) * (W + 10) - 5 : donde === 2 ? 1 - r.entre(cx + ancho * 0.42, lx + 2) : W - 1 + r.entre(cx + ancho * 0.42, lx + 2), y: hondo, z: donde < 2 ? r.entre(lej - 1, cer - ancho * 0.2) : r.entre(-3, H - 1), ancho, alfa: p.nubes > 20 ? 1 : 0.86, cual: i }); }
    const tareas = [...grupos].map(async ([nombre, lista]) => { const o = await cosas(nombre === 'penasco' ? 'penasco' : nombre, lista, { ...t.paleta, ...TINTES[mapa.tema]?.[nombre] }); g.add(o); if (o.userData.viva) this.vivas.push(o); }); if (l.length) tareas.push(nubes(l, p.nube, { neblina: p.neblina }).then((o) => g.add(o))); await Promise.all(tareas); return this;
  }
  paso() { mueveCosas(this.vivas); }
}

// ---------- El inicio: el mismo lugar visto de frente ----------
// cielo: [arriba, medio, horizonte, debajo]. astro: [x, y, tamaño, color]. cosas: [nombre, x, y, z, giro, tamaño, cómo se mueve, radio, rapidez]
// El faro grande lo pone inicio3d.js, siempre a la derecha.
export const INICIOS = {
  alba: { cielo: ['#2fa4bd', '#9fe3d6', '#ffe2b4', '#ffd0a4'], astro: [0.69, 0.50, 0.15, '#fff8d6'], luz: ['#fff0cc', 0.86, '#c4ecf4', '#d8a08c', 0.6], y: -5, nubes: 34, cosas: [['casaisla', -5.2, -0.9, -15, 0.35, 1.05, 'levita'], ['casaisla', 15.6, 1.1, -31, -0.4, 1.1, 'levita'], ['islote', -13.2, 1.6, -27, 0.6, 1, 'levita'], ['islote', 3.4, 2.6, -36, 2, 1.05, 'levita'], ['globo', -3.1, 1.9, -24, 0, 0.95, 'sube'], ['globo', 5.2, 2.9, -33, 1, 0.95, 'sube'], ['globo', -10.8, 3.5, -36, 2, 0.9, 'sube']], aves: 7, aire: 'petalos' },
  verde: { cielo: ['#2f9fb4', '#a6e4c4', '#f6f6c8', '#cfe89c'], astro: [0.69, 0.50, 0.15, '#fffbd8'], luz: ['#fff6d0', 0.86, '#c8f0dc', '#a8b080', 0.6], y: -6.4, nubes: 22, cosas: [['domo', -5.3, -1.0, -15, 0.3, 1.05, 'levita'], ['domo', 15.4, 1.3, -31, 0, 1, 'levita'], ['islote', -12.6, 1.7, -28, 0.6, 1, 'levita'], ['islote', 3.6, 2.7, -36, 2, 1, 'levita'], ['arbolon', -2.9, -4.2, -21, 0, 2.3], ['arbolon', 3.9, -4.6, -22, 1, 2.5], ['arbolon', -9.9, -4.3, -20, 2, 2.6], ['arbolon', 12.6, -4.6, -24, 3, 2.6], ['globo', -3.3, 2.6, -28, 0, 0.9, 'sube']], aves: 9, aire: 'hojas' },
  ocaso: { cielo: ['#5a3f94', '#d8688c', '#ffb47e', '#ffa07c'], astro: [0.62, 0.43, 0.17, '#fff0b4'], luz: ['#ffd6a4', 0.92, '#ecb4cc', '#8f5c86', 0.62], y: -3.2, nubes: 12, cosas: [['velero', -4.5, -2.9, -13.5, 0.9, 1.6, 'flota'], ['velero', -2.6, -3.1, -27, -0.8, 1.35, 'flota'], ['velero', 4.3, -3.1, -33, 1.2, 1.4, 'flota'], ['velero', 15.2, -3.1, -30, 0.5, 1.4, 'flota'], ['penasco', -9.7, -3.2, -19, 0, 1.9], ['penasco', 12.4, -3.2, -16, 2, 1.3], ['penasco', -14.8, -3.2, -32, 4, 2.6]], aves: 11, aire: 'brillos' },
  noche: { cielo: ['#10143f', '#2f3484', '#7a6cc4', '#5a54b0'], astro: [0.40, 0.70, 0.055, '#fff6d0'], estrellas: 1, luz: ['#ccd6ff', 0.84, '#98a4f6', '#5a4690', 0.74], y: -5, nubes: 30, cosas: [['setas', -5.1, -1.1, -15, 0.5, 1.1, 'levita'], ['setas', 15.2, 1.1, -30, 0, 1.1, 'levita'], ['casaisla', -12.8, 1.4, -28, 0.3, 1, 'levita'], ['islote', 3.5, 2.6, -36, 2, 1, 'levita'], ['medusa', -3.2, 1.2, -19, 0, 1.0, 'late'], ['medusa', -9.2, 2.3, -24, 1, 0.9, 'late'], ['medusa', 4.2, 1.5, -24, 2, 0.85, 'late'], ['medusa', 12.2, 2.9, -27, 3, 0.9, 'late']], aves: 0, aire: 'luciernagas' },
  nieve: { cielo: ['#3f8fcc', '#a8d8f4', '#f4faff', '#dcecfb'], astro: [0.69, 0.55, 0.12, '#fffdf0'], luz: ['#fff6e4', 0.88, '#d0e6ff', '#98a8d4', 0.62], y: -3.6, nubes: 14, cosas: [['monte', -11.4, -3.6, -30, 0, 2.5], ['monte', -2.6, -3.6, -36, 1.2, 2.1], ['monte', 5.2, -3.6, -38, 2.4, 2.4], ['monte', 16.5, -3.6, -33, 3.4, 2.5], ['cabana', -4.9, -2.7, -15, 0.5, 1.6], ['abeto', -7.2, -3.3, -15.5, 0, 1.5], ['abeto', -3.0, -3.4, -17.5, 1, 1.35], ['abeto', -10.3, -3.5, -18.5, 2, 1.7], ['abeto', -2.7, -3.5, -21, 3, 1.4], ['abeto', 3.5, -3.5, -21, 4, 1.5], ['abeto', 5.1, -3.5, -24, 5, 1.6], ['abeto', 11.9, -3.5, -18, 6, 1.6], ['abeto', 13.9, -3.5, -21, 1, 1.7], ['globo', -3.3, 2.5, -27, 0, 0.9, 'sube']], aves: 4, aire: 'nevada' },
  brasas: { cielo: ['#34163a', '#8a2f46', '#ff7a3c', '#a83a30'], astro: [0.69, 0.45, 0.13, '#ffd27a'], luz: ['#ffd2a2', 0.92, '#dc98b0', '#c0603e', 0.68], y: -3.4, nubes: 13, cosas: [['volcan', -6.6, -3.4, -23, 0.4, 2.2], ['volcan', 15.8, -3.4, -33, 1.4, 2.4], ['volcan', 3.0, -3.4, -38, 2, 1.7], ['aguja', -2.7, -3.6, -18, 0, 1.15], ['aguja', -12.4, -3.6, -26, 2, 1.7], ['aguja', 3.9, -3.6, -23, 3, 1.3], ['aguja', 12.6, -3.6, -18, 1, 1.4]], aves: 0, aire: 'ascuas' },
  coral: { cielo: ['#1f8fc0', '#8fe0ea', '#f6fbe0', '#a8ece0'], astro: [0.69, 0.50, 0.14, '#fffce0'], luz: ['#fff8de', 0.88, '#c0f0f4', '#c0a894', 0.6], y: -3.2, nubes: 16, cosas: [['coralote', -4.7, -2.5, -14.5, 0.2, 1.6], ['coralote', 12.8, -2.9, -18, 2, 1.6], ['coralote', -2.9, -2.9, -24, 1, 1.5], ['penasco', -10.8, -3.2, -22, 2, 2], ['velero', 4.2, -3.1, -30, 0.9, 1.4, 'flota'], ['medusa', -3.9, -2.2, -16.5, 0, 0.95, 'late'], ['medusa', -8.7, -2.1, -16, 2, 0.9, 'late'], ['medusa', 4.0, -2.2, -19, 4, 0.9, 'late']], aves: 9, aire: 'burbujas' },
  arena: { cielo: ['#3fa8d0', '#b4e4e4', '#fff0c4', '#f6d79a'], astro: [0.69, 0.52, 0.17, '#fffbd8'], luz: ['#fff2cc', 0.88, '#cce8f2', '#cc9a6c', 0.6], y: -3.4, nubes: 10, cosas: [['ruina', -5.6, -3.0, -16.5, 0.5, 1.6], ['ruina', 14.8, -3.1, -29, -0.5, 1.7], ['palmera', -2.9, -3.2, -20, 0, 1.6], ['palmera', -10.0, -3.2, -20, 2, 1.8], ['palmera', 3.8, -3.2, -24, 3, 1.6], ['palmera', 12.4, -3.2, -18, 4, 1.7], ['penasco', -13.6, -3.4, -31, 1, 2.9], ['penasco', 4.6, -3.4, -37, 3, 3.2], ['globo', -3.1, 2.3, -27, 0, 0.9, 'sube']], aves: 6, aire: 'arenisca' },
};
const CIELO = /* glsl */`uniform vec3 a, b, c, d, uSol; uniform vec3 uAstro; uniform float uEstrellas, uTiempo; varying vec2 v; float az(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  void main() { float y = v.y; vec3 k = mix(d, c, smoothstep(.30, .43, y)); k = mix(k, b, smoothstep(.43, .56, y)); k = mix(k, a, smoothstep(.56, .78, y)); float l = distance(v * vec2(1.8, 1.), uAstro.xy * vec2(1.8, 1.)), r = uAstro.z; k = mix(k, uSol, smoothstep(r, 0., l) * .85 + smoothstep(r * .30, r * .27, l) * .3);
    vec2 q = v * vec2(190., 105.), i = floor(q); float e = az(i); k += uEstrellas * step(.975, e) * smoothstep(.34, .0, length(fract(q) - .5)) * (.55 + .45 * sin(uTiempo * 1.7 + e * 900.)) * smoothstep(.46, .62, y); gl_FragColor = vec4(k, 1.);\n#include <colorspace_fragment>\n}`;
export async function paisajeInicio(tema, paleta) {
  const p = PAISAJES[tema], q = INICIOS[tema], g = new T.Group(), vivas = [], c = (h) => ({ value: new T.Color(h) }); let s = 7; const rnd = (a, b) => { s = (s * 16807) % 2147483647; return a + ((s - 1) / 2147483646) * (b - a); };
  const cielo = new T.Mesh(new T.PlaneGeometry(90, 50), new T.ShaderMaterial({ depthWrite: false, uniforms: { a: c(q.cielo[0]), b: c(q.cielo[1]), c: c(q.cielo[2]), d: c(q.cielo[3]), uSol: c(q.astro[3]), uAstro: { value: new T.Vector3(...q.astro.slice(0, 3)) }, uEstrellas: { value: q.estrellas || 0 }, uTiempo: comun.uTiempo }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: CIELO })); cielo.position.set(0, 2, -46); cielo.scale.setScalar(1.18); cielo.renderOrder = -5; g.add(cielo);
  const islas = p.islas ? q.cosas.filter(([n]) => ['penasco', 'aguja', 'volcan', 'coralote', 'velero'].includes(n)).map(([n, x, , z, , e]) => [x, z, { penasco: 0.78, aguja: 1, volcan: 2.5, coralote: 1.15, velero: 0.5 }[n] * e]) : [];
  const suelo = new T.Mesh(new T.PlaneGeometry(110, 46), superficie(p.suelo, p.col, { neblina: q.cielo[2], lejos: [20, 50], islas, espuma: p.suelo === 'lava' ? p.col[3] : '#ffffff' })); suelo.rotation.x = -Math.PI / 2; suelo.position.set(0, q.y, -22); suelo.renderOrder = 1; g.add(suelo);
  const grupos = new Map(); q.cosas.forEach(([n, x, y, z, gi, e, mueve = 'quieto'], i) => { if (!grupos.has(n)) grupos.set(n, []); grupos.get(n).push({ x, y, z, g: gi, e, mueve, f: i * 1.7 }); });
  if (q.aves) grupos.set('ave', Array.from({ length: q.aves }, (_, i) => ({ x: [-5, 4.5, -10][i % 3] + rnd(-1, 1), y: rnd(1.4, 4.4), z: rnd(-30, -17), g: 0, e: rnd(0.5, 0.8), f: rnd(0, 6), mueve: 'vuela', r: rnd(2.4, 5), v: (i % 2 ? 1 : -1) * rnd(0.22, 0.36) })));
  const l = [], denso = q.nubes > 20; for (let i = 0; i < q.nubes; i++) { const alta = !denso && i % 2 === 0, z = rnd(-38, alta ? -24 : denso ? -7 : -20), an = rnd(4, 7) * (1 - z / 42); l.push({ x: (((i * 0.618) % 1) * 2 - 1) * (7 - z * 0.56), y: denso ? q.y + 0.9 + rnd(-0.2, 0.9) - z * 0.035 : alta ? rnd(3.4, 6.4) : q.y + 1.9 - z * 0.05, z, ancho: an, alto: an * (alta ? 0.34 : 0.44), alfa: 1, cual: i }); }
  await Promise.all([...[...grupos].map(async ([n, lista]) => { const o = await cosas(n, lista, { ...paleta, ...TINTES[tema]?.[n] }); g.add(o); if (o.userData.viva) vivas.push(o); }), nubes(l, p.nube, { deLado: true, neblina: q.cielo[2], lejos: [26, 62], camara: [0, 0, -1] }).then((o) => g.add(o))]);
  return { grupo: g, vivas, luz: q.luz, aire: q.aire, neblina: q.cielo[2] };
}
