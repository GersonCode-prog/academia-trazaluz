// La pintura de juguete: cada vértice sabe de qué material es y cuánta sombra le toca,
// y los colores salen de una paleta. Cambiar de ropa es cambiar la paleta, no el modelo.
import * as T from 'three';

// Valores que comparten todos los materiales.
export const comun = {
  uTiempo: { value: 0 },
  uRim: { value: new T.Color('#bfe9ff') },
  uGente: { value: Array.from({ length: 8 }, () => new T.Vector3(0, 0, -99)) }, // x, z, radio con el que apartan las plantas
  uYo: { value: new T.Vector3(0, 0, 0) }, // dónde está el jugador y si está escondido
};

export function crearPaleta(tonos, mats) {
  const d = new Uint8Array(32 * 4 * 4); const c = new T.Color();
  mats.forEach((n, i) => {
    const t = tonos[n] || ['#ff00ff', '#ff00ff', '#ff00ff', '#ff00ff', 0, 0];
    for (let f = 0; f < 4; f++) { const h = parseInt(t[f].slice(1), 16), k = (f * 32 + i) * 4; d[k] = h >> 16; d[k + 1] = (h >> 8) & 255; d[k + 2] = h & 255; d[k + 3] = Math.round(255 * (f === 0 ? t[4] : f === 1 ? t[5] : 1)); }
  });
  const x = new T.DataTexture(d, 32, 4, T.RGBAFormat); x.colorSpace = T.SRGBColorSpace; x.minFilter = x.magFilter = T.NearestFilter; x.needsUpdate = true; return x;
}

const VERTICE = /* glsl */`
attribute vec4 pinta;
flat varying float vMat; varying vec3 vPin; varying vec3 vMundo; varying float vAlfa;
uniform float uTiempo; uniform vec3 uGente[8]; uniform vec3 uYo;
`;
const FRAGMENTO = /* glsl */`
uniform sampler2D uPaleta; uniform vec3 uRim; uniform vec4 uGolpe; uniform float uVer; uniform float uLuz; uniform float uMas;
flat varying float vMat; varying vec3 vPin; varying vec3 vMundo; varying float vAlfa;
vec3 gHueco; float gEmite; float gBrillo; vec3 gLuzDir; float gSombra;
float trama(vec2 p) { ivec2 q = ivec2(p) & 3; int i = q.x + q.y * 4; int m[16] = int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(m[i]) + .5) / 16.; }
`;
const LUZ = /* glsl */`
varying vec3 vViewPosition;
struct LambertMaterial { vec3 diffuseColor; float specularStrength; };
void RE_Direct_Lambert(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight) {
  float nl = dot(geometryNormal, directLight.direction);
  reflectedLight.directDiffuse += smoothstep(-.18, .82, nl) * directLight.color * material.diffuseColor;
  gLuzDir = directLight.direction; gSombra = min(1., directLight.color.g);
}
void RE_IndirectDiffuse_Lambert(const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight) {
  reflectedLight.indirectDiffuse += irradiance * mix(material.diffuseColor, gHueco, .26);
}
#define RE_Direct RE_Direct_Lambert
#define RE_IndirectDiffuse RE_IndirectDiffuse_Lambert
`;
const COLOR = /* glsl */`
{
  if (min(uVer, vAlfa) < .999 && trama(gl_FragCoord.xy) > min(uVer, vAlfa)) discard;
  int i = int(vMat + .5); vec4 p0 = texelFetch(uPaleta, ivec2(i, 0), 0), p1 = texelFetch(uPaleta, ivec2(i, 1), 0), p2 = texelFetch(uPaleta, ivec2(i, 2), 0), p3 = texelFetch(uPaleta, ivec2(i, 3), 0);
  float t = vPin.x; vec3 b = t < .5 ? mix(p0.rgb, p1.rgb, smoothstep(0., .5, t)) : mix(p1.rgb, p2.rgb, smoothstep(.5, 1., t));
  b = mix(b, p2.rgb, vPin.z * .6); b = mix(b, p3.rgb, vPin.y * .86);
  diffuseColor.rgb = b; gHueco = p3.rgb; gEmite = p0.a; gBrillo = p1.a; gSombra = 1.;
}
`;
const FINAL = /* glsl */`
{
  vec3 V = normalize(vViewPosition); float nv = saturate(dot(normal, V));
  vec3 H = normalize(gLuzDir + V); float s = pow(max(dot(normal, H), 0.), mix(10., 70., gBrillo));
  outgoingLight *= uMas; outgoingLight += smoothstep(.30, .74, s) * gBrillo * .55 * gSombra * mix(vec3(1.), diffuseColor.rgb * 2., .35);
  float borde = pow(1. - nv, 2.8) * smoothstep(-.25, .65, normal.y + normal.x * .35);
  outgoingLight += uRim * borde * .55 * (1. - gEmite);
  outgoingLight = mix(outgoingLight, diffuseColor.rgb * 1.12, gEmite * uLuz);
  outgoingLight = mix(outgoingLight, uGolpe.rgb, uGolpe.a);
}
#include <opaque_fragment>
`;

/** tipo: 'mago' | 'objeto' | 'planta' | 'ave' | 'pez' (los dos últimos se mueven solos) */
export function pintar(paleta, tipo = 'objeto') {
  const m = new T.MeshLambertMaterial({ color: '#ffffff' });
  const u = (m.userData.u = { uPaleta: { value: paleta }, uGolpe: { value: new T.Vector4(1, 1, 1, 0) }, uVer: { value: 1 }, uLuz: { value: 1 }, uMas: { value: tipo === 'mago' ? 1.34 : 1 } });
  const planta = tipo === 'planta';
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, comun, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${VERTICE}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vMat = pinta.x; vPin = vec3(pinta.y, pinta.z, pinta.w) / 255.; vAlfa = 1.;
        ${tipo === 'ave' ? 'transformed.y += abs(position.x) * sin(uTiempo * 6.5 + instanceMatrix[3].x * .4 + instanceMatrix[3].z) * .5 * step(-.2, sin(uTiempo * .9 + instanceMatrix[3].z)) ;' : tipo === 'pez' ? 'transformed.x += sin(uTiempo * 7. + position.z * 4.5 + instanceMatrix[3].x) * .13 * (position.z + .42);' : ''}
        ${planta ? `vec3 o = instanceMatrix[3].xyz; float al = max(0., position.y); float fu = al * al * .9;
        transformed.x += (sin(uTiempo * 1.5 + o.x * 1.1 + o.z * .7) * .05 + sin(uTiempo * 3.1 + o.z * 2. + position.x * 4.) * .018) * fu;
        vec2 em = vec2(0.); vec2 aqui = o.xz + (mat3(instanceMatrix) * position).xz; for (int i = 0; i < 8; i++) { vec2 d = aqui - uGente[i].xy; float l = length(d); em += d / (l + .01) * clamp(1. - l / max(uGente[i].z, .001), 0., 1.); }
        vec3 ld = transpose(mat3(instanceMatrix)) * vec3(em.x, 0., em.y); transformed.xz += ld.xz * .34 * min(1., al * 1.6); transformed.y -= length(em) * .16 * al;
        vAlfa = mix(1., .36, uYo.z * smoothstep(3.4, 2.2, distance(o.xz, uYo.xy)));` : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${FRAGMENTO}`).replace('#include <lights_lambert_pars_fragment>', LUZ).replace('#include <color_fragment>', COLOR).replace('#include <opaque_fragment>', FINAL);
  };
  m.customProgramCacheKey = () => `pintura-${tipo}`;
  return m;
}

// Colores de la luz, el piso y los objetos de cada lugar. Lo que se ve alrededor está en fondo.js.
// canto: cómo se ve el borde de enfrente (ladrillo, roca o postes) y sus colores. charco: con qué se llenan los pozos.
// parche: manchas sobre el piso (nieve, arena, musgo). figura: [puntas, adentro] del adorno de algunas losas.
export const TEMAS = {
  alba: { sol: '#fff0d0', fsol: 0.78, arriba: '#bfe3f2', abajo: '#c79a94', fcielo: 0.48, rim: '#d4f4ff', piso: ['#f3cf98', '#ecc086', '#f9dcae', '#e2b078'], junta: '#a8744f', zona: '#fff0c8', suma: 0.5, dir: [-4.5, 9, 3.6], muros: ['piedra'], mata: 'mata1', paleta: {},
    canto: ['ladrillo', '#e2b692', '#c48f78', '#7d5560'], charco: ['mar', '#1f8f9c', '#46bfb8', '#a4ecd8', '#ffffff'], parche: ['#cdd28c', 0.035], figura: [8, 0.55], aire: 'petalos' },
  verde: { sol: '#fff6cc', fsol: 0.8, arriba: '#c0ecd8', abajo: '#7f9a78', fcielo: 0.5, rim: '#e4ffd8', piso: ['#bfd491', '#acc67c', '#d3e2a8', '#9ab86c'], junta: '#6f8a58', zona: '#f4ffd0', suma: 0.6, dir: [-3.8, 9, 4.2], muros: ['maceta', 'piedra'], mata: 'mata2',
    canto: ['ladrillo', '#b9c79a', '#8fa27c', '#4f6a58'], charco: ['mar', '#1d7f74', '#3fae8c', '#9fe0a0', '#f4ffd8'], parche: ['#86b85a', 0.10], figura: [5, 0.5], aire: 'hojas',
    paleta: { piedra: ['#9aa88a', '#c3cfa6', '#e6eccb', '#5c6e5c'], piedra2: ['#b4c094', '#dbe4b8', '#f4f8dc', '#6e8062'], zocalo: ['#6a7d62', '#8fa37c', '#b4c49a', '#3c4d44'] } },
  ocaso: { sol: '#ffd6a0', fsol: 0.86, arriba: '#e6a8c4', abajo: '#8a5a86', fcielo: 0.46, rim: '#ffc8a8', piso: ['#d99a63', '#cb8852', '#e6ac76', '#bd7846'], junta: '#7a4638', zona: '#ffe2ae', suma: 0.72, dir: [-6, 7.2, 2.6], muros: ['barril', 'cajon2'], mata: 'mata2', tablas: true,
    canto: ['postes', '#c98a58', '#9a6044', '#4a2c40'], charco: ['mar', '#7a4a96', '#c0648e', '#ffae90', '#ffe3a0'], aire: 'brillos',
    paleta: { hoja: ['#a8742f', '#e0aa48', '#ffe08a', '#6a4020'], hoja2: ['#c98a38', '#f2c860', '#fff0a8', '#7c4c24'], hoja3: ['#8a5a2c', '#c08a3e', '#ecc066', '#54321c'], flor: ['#d8506a', '#ff8a7a', '#ffc8a4', '#8f2c48'], piedra: ['#a8746c', '#dca488', '#f8d0a8', '#6a4050'], piedra2: ['#c08a78', '#f0c09c', '#ffe2be', '#7c4c58'], zocalo: ['#7c4c58', '#a8706c', '#cf9684', '#4a2c40'] } },
  noche: { sol: '#b8c8ff', fsol: 0.66, arriba: '#8490e0', abajo: '#4a3a78', fcielo: 0.62, rim: '#a8c8ff', piso: ['#7f88c4', '#7179b6', '#919ad2', '#646ca6'], junta: '#444a86', zona: '#ccd8ff', suma: 0.95, dir: [4.5, 9, 2.6], muros: ['runas'], mata: 'mata1',
    canto: ['ladrillo', '#6a72b4', '#4a5096', '#262a60'], charco: ['mar', '#3a2f8c', '#6a4fd0', '#a88aff', '#f0e0ff'], parche: ['#4f8fa8', 0.06], figura: [4, 0.36], aire: 'luciernagas',
    paleta: { piedra: ['#4a5096', '#6f78be', '#a4b0ea', '#2a2c62'], piedra2: ['#5f68b0', '#8c98dc', '#c8d2ff', '#34387a'], zocalo: ['#383c7c', '#525a9e', '#7880c6', '#20224e'], hoja: ['#1f5c80', '#2f8a9c', '#6fd0c0', '#123658'], hoja2: ['#2f7c94', '#4cb0b0', '#a0ecd0', '#184868'], hoja3: ['#1a4870', '#26708a', '#4ca8a8', '#0e2a4c'], flor: ['#b070e0', '#e0a0ff', '#fbe0ff', '#6a3c9c'] } },
  nieve: { sol: '#fff2dc', fsol: 0.84, arriba: '#c4e0ff', abajo: '#8c9fd0', fcielo: 0.54, rim: '#eefaff', piso: ['#b4cbe4', '#a6bfdc', '#c4d7ec', '#9ab4d4'], junta: '#6f8cb8', zona: '#f4fbff', suma: 0.5, dir: [-5, 8.6, 3.8], muros: ['hielo', 'piedra'], mata: 'pinitos',
    canto: ['roca', '#a9b6d4', '#7f8db4', '#4f5c8a'], charco: ['mar', '#2f6fb0', '#5aa6d8', '#c8ecff', '#ffffff'], parche: ['#f6fbff', 0.20], figura: [6, 0.26], aire: 'nevada',
    paleta: { piedra: ['#7c8cb4', '#a8b6d6', '#dce6f6', '#4c5a88'], piedra2: ['#98a8cc', '#c6d3ea', '#f2f8ff', '#5f6ea0'], zocalo: ['#5c6c98', '#8292bc', '#b0bedc', '#36426e'], teja: ['#c2d6ee', '#eef6ff', '#ffffff', '#86a2cc'], tejaclara: ['#d8e6f6', '#fafdff', '#ffffff', '#9fb8dc'], hoja: ['#1c7a68', '#37ab84', '#8fe0ac', '#0f4a4c'], hoja3: ['#14605c', '#238a72', '#62c49a', '#0a3a44'] } },
  brasas: { sol: '#ffd0a0', fsol: 0.86, arriba: '#d08cb0', abajo: '#c0583a', fcielo: 0.62, rim: '#ffb480', piso: ['#7d6a86', '#705e7a', '#8c7894', '#64536e'], junta: '#3a2846', zona: '#ffdca0', suma: 0.8, dir: [-4.6, 8.6, 3.4], muros: ['basalto', 'caldero'], mata: 'algas', brasa: '#ff7a26',
    canto: ['roca', '#7a6688', '#54435f', '#2a1c34'], charco: ['lava', '#2c1c34', '#5a4058', '#ff6a24', '#ffd65a'], parche: ['#5c4b67', 0.07], figura: [3, 0.42], aire: 'ascuas',
    paleta: { piedra: ['#54435f', '#7a6688', '#a890b4', '#2a1c34'], piedra2: ['#665270', '#8f7a9c', '#bca6c6', '#34243f'], zocalo: ['#3f2f4b', '#5f4c6c', '#84709a', '#1f1428'], alga: ['#8a1f2c', '#d2402e', '#ff8a4a', '#4c0e22'], hoja2: ['#c0481c', '#f58426', '#ffd05c', '#6e2012'], coral3: ['#f0a02c', '#ffd24e', '#fff2a8', '#a8581a'], coral1: ['#f0a02c', '#ffe074', '#fffbd0', '#a8581a'], roca: ['#3f2f4b', '#5f4c6c', '#84709a', '#1f1428'] } },
  coral: { sol: '#fff6dc', fsol: 0.82, arriba: '#c4e8f4', abajo: '#9a8cb0', fcielo: 0.46, rim: '#c4fff6', piso: ['#f8d8b4', '#f1c8a2', '#fde6c8', '#e8ba94'], junta: '#b07c68', zona: '#dcfff2', suma: 0.55, dir: [-4.2, 9, 4], muros: ['coral', 'piedra'], mata: 'algas',
    canto: ['roca', '#7fb4b0', '#4f8a98', '#23566c'], charco: ['mar', '#1f8fae', '#3cc4c0', '#b4f6e0', '#ffffff'], parche: ['#ffefd2', 0.13], figura: [5, 0.42], aire: 'burbujas',
    paleta: { piedra: ['#4f98a4', '#86cac4', '#d0f6e4', '#2c6478'], piedra2: ['#7cbcbc', '#b4e6d8', '#f0fff6', '#3f7c8c'], zocalo: ['#3f7f94', '#68b0b4', '#a4dcd0', '#24506c'], teja: ['#d94a72', '#ff8a94', '#ffc8bc', '#8f2452'], tejaclara: ['#ff8a94', '#ffb4ac', '#ffe4d8', '#b03c60'] } },
  arena: { sol: '#fff0c4', fsol: 0.88, arriba: '#c0e4f0', abajo: '#cc9468', fcielo: 0.46, rim: '#fff0c8', piso: ['#e4bc80', '#d9ae70', '#eecb94', '#cda062'], junta: '#9a6a3c', zona: '#fff4cc', suma: 0.5, dir: [-5.4, 8, 3.2], muros: ['columna', 'vasija'], mata: 'juncos',
    canto: ['ladrillo', '#e6b878', '#c08c54', '#7c4c2a'], charco: ['mar', '#1f8a92', '#3fbcae', '#a8ecc8', '#ffffff'], parche: ['#f6dc9e', 0.16], figura: [8, 0.5], aire: 'arenisca',
    paleta: { piedra: ['#bd8346', '#e8b873', '#ffe0a4', '#7c4c2a'], piedra2: ['#d2a262', '#f6d79c', '#fff2c8', '#8f6236'], zocalo: ['#a06a3c', '#cc9454', '#efc07c', '#64391f'] } },
};
