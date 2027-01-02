// Construye el escenario a partir del mapa: piso, bloques, plantas, barandas y nubes.
import * as T from 'three';
import { cargarMalla, paletaObjetos, soltar } from './modelos.js';
import { pintar, TEMAS, comun } from './pintura.js';
import { PISO, MURO, CAJA, ARBUSTO, NUBE, BAJO, TORRE } from '../nucleo/mapas.js';
import { crearAzar } from '../nucleo/azar.js';

const M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), E = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
const pone = (o, i, x, y, z, giro = 0, e = 1, ey = e) => o.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromAxisAngle(Y, giro), E.set(e, ey, e)));
export async function copias(nombre, n, cambios, tipo = 'objeto', sombra = true) {
  const g = await cargarMalla(`o-${nombre}`), o = new T.InstancedMesh(g.geo, pintar(await paletaObjetos(g.mats, cambios), tipo), Math.max(1, n)); o.count = n; o.castShadow = sombra; o.receiveShadow = true; o.frustumCulled = false; return o;
}

export class Arena3D {
  async arma(mapa, escena, { estantes = false } = {}) {
    const t = (this.tema = TEMAS[mapa.tema]), { W, H, celdas } = mapa, r = crearAzar(mapa.id.length * 77 + W); this.grupo = new T.Group(); escena.add(this.grupo); this.mapa = mapa; this.altos = [];
    const c = (x, z) => (x < 0 || z < 0 || x >= W || z >= H ? NUBE : celdas[z * W + x]), hay = (x, z) => c(x, z) !== NUBE, alto = (x, z) => { const q = c(x, z); return q === MURO || q === CAJA || q === TORRE; };
    comun.uRim.value.set(t.rim); this.piso(mapa, t, r, c, hay, alto);
    const L = { muro: [], caja: [], mata: [], baranda: [] };
    for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) { const q = c(x, z); if (q === MURO) L.muro.push([x, z]); else if (q === CAJA) L.caja.push([x, z]); else if (q === ARBUSTO) L.mata.push([x, z]); if (hay(x, z)) for (const [dx, dz, g] of [[1, 0, Math.PI / 2], [-1, 0, Math.PI / 2], [0, 1, 0], [0, -1, 0]]) if (x + dx <= 0 || z + dz <= 0 || x + dx >= W - 1 || z + dz >= H - 1) { if (!hay(x + dx, z + dz)) L.baranda.push([x + 0.5 + dx * 0.62, z + 0.5 + dz * 0.62, g]); } }
    const tipos = (estantes ? ['estante', 'piedra'] : t.muros).map((n) => (n === 'cajon2' ? 'cajon' : n)), grupos = tipos.map(() => []); L.muro.forEach(([x, z]) => grupos[tipos.length > 1 ? ((x * 7 + z * 13) % 5 < 3 ? 0 : 1) : 0].push([x, z]));
    const carga = []; const suma = (p, tapa) => carga.push(p.then((o) => { this.grupo.add(o); if (tapa) this.altos.push(o); return o; }));
    grupos.forEach((g, i) => g.length && suma(copias(tipos[i], g.length, tipos[i] === 'cajon' ? { ...t.paleta, madera: ['#5c6f8a', '#8aa0b4', '#bcd0d8', '#33405a'], madera2: ['#46556e', '#6a8098', '#9ab0bc', '#28324a'] } : t.paleta).then((o) => { g.forEach(([x, z], k) => pone(o, k, x + 0.5, 0, z + 0.5, tipos[i] === 'estante' ? 0 : Math.floor(r() * 4) * Math.PI / 2, tipos[i] === 'barril' ? 1.04 : 1, tipos[i] === 'barril' ? 0.96 + r() * 0.16 : 1)); return o; }), true));
    suma(copias('cajon', L.caja.length, {}).then((o) => { this.cajas = new Map(); L.caja.forEach(([x, z], k) => { pone(o, k, x + 0.5, 0, z + 0.5, Math.floor(r() * 4) * Math.PI / 2 + 0.06, 0.98); this.cajas.set(z * W + x, k); }); this.mCajas = o; return o; }), true);
    suma(copias(t.mata, L.mata.length, t.paleta, 'planta').then((o) => { L.mata.forEach(([x, z], k) => pone(o, k, x + 0.5 + r.entre(-0.06, 0.06), 0, z + 0.5 + r.entre(-0.06, 0.06), r() * 6.28, r.entre(1.12, 1.3), r.entre(0.78, 0.96))); return o; }), true);
    suma(copias('baranda', L.baranda.length, t.paleta).then((o) => { L.baranda.forEach(([x, z, g], k) => pone(o, k, x, 0, z, g)); return o; }));
    suma(this.cielo(mapa, t, r)); await Promise.all(carga); return this;
  }
  piso(mapa, t, r, c, hay, alto) {
    const { W, H } = mapa, pos = [], nor = [], col = [], ind = [], k = new T.Color(), b = new T.Color(), junta = new T.Color(t.junta), hondo = new T.Color(t.junta).multiplyScalar(0.42), zona = new T.Color(t.zona), tonos = t.piso.map((h) => new T.Color(h));
    const v = (x, y, z, n, q) => { pos.push(x, y, z); nor.push(...n); col.push(q.r, q.g, q.b); return pos.length / 3 - 1; };
    // qué tan encerrado está un punto: le da sombra suave al piso junto a los bloques
    const tapado = (x, z) => { let s = 0; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const cx = Math.floor(x) + dx, cz = Math.floor(z) + dz; if (!alto(cx, cz) && c(cx, cz) !== ARBUSTO) continue; const d = Math.hypot(Math.max(cx - x, 0, x - cx - 1), Math.max(cz - z, 0, z - cz - 1)); s = Math.max(s, (1 - d / 0.55) * (c(cx, cz) === ARBUSTO ? 0.75 : 1)); } return Math.max(0, s); };
    const losa = (x0, z0, x1, z1, base) => {
      const g = 0.028, h = 0.022, nx = Math.max(1, Math.round((x1 - x0) / 0.34)), nz = Math.max(1, Math.round((z1 - z0) / 0.34)), id = [];
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + g + ((x1 - x0 - 2 * g) * i) / nx, z = z0 + g + ((z1 - z0 - 2 * g) * j) / nz; const s = tapado(x, z); b.copy(base).lerp(hondo, 0.46 * s * s).multiplyScalar(1 + (r() - 0.5) * 0.03); id.push(v(x, 0, z, [0, 1, 0], b)); }
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; ind.push(id[a], id[a + nx + 1], id[a + 1], id[a + 1], id[a + nx + 1], id[a + nx + 2]); }
      const e = [[x0 + g, z0 + g], [x1 - g, z0 + g], [x1 - g, z1 - g], [x0 + g, z1 - g]], f = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], ns = [[0, 0.7, -0.7], [0.7, 0.7, 0], [0, 0.7, 0.7], [-0.7, 0.7, 0]];
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, n = ns[i], cl = b.copy(base).lerp(i === 0 || i === 3 ? zona : junta, i === 0 || i === 3 ? 0.4 : 0.55), a = v(e[i][0], 0, e[i][1], n, cl), d = v(e[j][0], 0, e[j][1], n, cl), q = v(f[i][0], -h, f[i][1], n, junta), w = v(f[j][0], -h, f[j][1], n, junta); ind.push(a, d, q, d, w, q); }
    };
    for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
      if (!hay(x, z)) continue; const enZona = mapa.faro && Math.hypot(x + 0.5 - mapa.faro.x, z + 0.5 - mapa.faro.z) < 2.75;
      if (t.tablas) { const n = 3; for (let i = 0; i < n; i++) { if ((x + i) % 2 === 0 || !hay(x - 1, z) || ((x + i) % 2 && !hay(x + 1, z) && false)) { const largo = (x + i) % 2 === 0 && hay(x + 1, z) ? 2 : 1; k.copy(tonos[Math.floor(r() * tonos.length)]).multiplyScalar(r.entre(0.95, 1.05)); losa(x, z + i / n, x + largo, z + (i + 1) / n, k); } } }
      else if ((x * 3 + z * 5) % 7 === 0 && !enZona) { k.copy(tonos[(x + z) % tonos.length]); losa(x, z, x + 0.5, z + 1, k); k.copy(tonos[(x + z + 1) % tonos.length]); losa(x + 0.5, z, x + 1, z + 1, k); }
      else { k.copy(tonos[Math.floor(r() * tonos.length)]); if (enZona) k.lerp(zona, 0.55); losa(x, z, x + 1, z + 1, k); }
      // orilla: el grosor de la terraza donde termina el piso
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!hay(x + dx, z + dz)) { const a = [x + (dx > 0 ? 1 : 0), z + (dz > 0 ? 1 : 0)], d = dx ? [a[0], z + 1] : [x + 1, a[1]], n = [dx, 0, dz]; b.copy(junta).lerp(zona, 0.25); const q = [v(a[0], -0.02, a[1], n, b), v(d[0], -0.02, d[1], n, b), v(a[0], -1.5, a[1], n, hondo), v(d[0], -1.5, d[1], n, hondo)]; (dx > 0 || dz < 0) ? ind.push(q[0], q[1], q[2], q[1], q[3], q[2]) : ind.push(q[0], q[2], q[1], q[1], q[2], q[3]); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(pos.length / 3 > 65535 ? new T.Uint32BufferAttribute(ind, 1) : new T.Uint16BufferAttribute(ind, 1));
    const m = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, color: new T.Color(3.1, 3.1, 3.1) }); const o = new T.Mesh(g, m); o.receiveShadow = true; this.grupo.add(o); this.mPiso = o;
  }
  async cielo(mapa, t, r) {
    const g = new T.Group(), { W, H } = mapa, cx = W / 2, cz = H / 2; const f = new T.Mesh(new T.PlaneGeometry(150, 120, 1, 24), new T.ShaderMaterial({ depthWrite: false, uniforms: { a: { value: new T.Color(t.cielo[0]) }, b: { value: new T.Color(t.cielo[1]) }, c: { value: new T.Color(t.cielo[2]) } }, vertexShader: 'varying float v; void main(){ v = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 a, b, c; varying float v; void main(){ float k = smoothstep(.38, .72, v); gl_FragColor = vec4(k < .5 ? mix(a, b, k * 2.) : mix(b, c, k * 2. - 1.), 1.);\n#include <colorspace_fragment>\n}' }));
    f.rotation.x = -Math.PI / 2 + 0.3; f.position.set(cx, -15, cz); f.renderOrder = -5; g.add(f);
    // nubes: bolas aplastadas, claras arriba y de color abajo
    const n = 110, nb = new T.InstancedMesh(new T.IcosahedronGeometry(1, 2), new T.ShaderMaterial({ uniforms: { a: { value: new T.Color(t.nube[0]) }, b: { value: new T.Color(t.nube[1]) }, c: { value: new T.Color(t.nube[2]) }, uTiempo: comun.uTiempo }, vertexShader: 'uniform float uTiempo; varying float v; varying float h; void main(){ vec4 p = instanceMatrix * vec4(position, 1.); p.x += sin(uTiempo * .12 + p.z * .3) * .8; p.y += sin(uTiempo * .35 + p.x * .5) * .12; v = normalize(mat3(instanceMatrix) * normal).y; h = smoothstep(-9., -2.4, p.y); gl_Position = projectionMatrix * viewMatrix * p; }', fragmentShader: 'uniform vec3 a, b, c; varying float v; varying float h; void main(){ vec3 k = mix(b, a, smoothstep(-.1, .75, v)); k = mix(c, k, smoothstep(-.7, .25, v)); gl_FragColor = vec4(mix(c, k, .35 + .65 * h), 1.);\n#include <colorspace_fragment>\n}' }), n); nb.frustumCulled = false;
    for (let i = 0; i < n; i++) { const lado = i % 4, l = r.entre(1, 11), a = r(); const x = lado === 0 ? -l : lado === 1 ? W + l : a * (W + 20) - 10, z = lado === 2 ? -l : lado === 3 ? H + l * 0.7 : a * (H + 16) - 8; const e = r.entre(1.1, 2.9); M.compose(P.set(x, r.entre(-7.5, -3.1) - (l < 2.5 ? 1 : 0), z), Q.identity(), E.set(e * 1.35, e * 0.72, e)); nb.setMatrixAt(i, M); } g.add(nb);
    const is = await copias('islote', 4, t.paleta, 'objeto', false); [[-6, -4.5, -5, 0.3, 1.1], [W + 6, -5, -4, 2, 1.25], [cx + 7, -6, -10, 1, 1], [-7, -5.5, H + 1, 4, 1]].forEach(([x, y, z, q, e], i) => pone(is, i, x, y, z, q, e)); g.add(is); const gf = await copias('granfaro', 1, {}, 'objeto', false); pone(gf, 0, cx - 5, -4.4, -7.5, 0.5, 1.25); g.add(gf); return g;
  }
  rompeCaja(x, z) { const i = this.cajas.get(Math.floor(z) * this.mapa.W + Math.floor(x)); if (i === undefined) return; pone(this.mCajas, i, x, -5, z, 0, 0.001); this.mCajas.instanceMatrix.needsUpdate = true; }
  // En el resultado se hunden los bloques y las plantas que taparían al mago. tapa(x, z) dice cuáles.
  despeja(tapa) { const l = []; for (const o of this.altos) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); const [x, y, z] = M.elements.slice(12); if (y > -1 && tapa(x, z)) l.push({ o, i, m: M.clone() }); } this.hunde = { l, t: 0 }; }
  paso(dt) { const h = this.hunde; if (!h) return; h.t = Math.min(1, h.t + dt / 0.4); const k = Math.max(0.001, 1 - h.t * h.t); for (const { o, i, m } of h.l) { o.setMatrixAt(i, M.copy(m).scale(E.set(k, k, k))); o.instanceMatrix.needsUpdate = true; } if (h.t >= 1) this.hunde = null; }
  tirar() { soltar(this.grupo); this.grupo.removeFromParent(); }
}
