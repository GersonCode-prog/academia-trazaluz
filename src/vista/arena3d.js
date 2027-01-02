// Construye el escenario a partir del mapa: piso, bloques, plantas, barandas y pozos. Lo de alrededor está en fondo.js.
import * as T from 'three';
import { cargarMalla, paletaObjetos, soltar } from './modelos.js';
import { pintar, TEMAS, comun } from './pintura.js';
import { PISO, MURO, CAJA, ARBUSTO, NUBE, BAJO, TORRE } from '../nucleo/mapas.js';
import { crearAzar } from '../nucleo/azar.js';
import { Fondo, PAISAJES, superficie } from './fondo.js';

const M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), E = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
const pone = (o, i, x, y, z, giro = 0, e = 1, ey = e) => o.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromAxisAngle(Y, giro), E.set(e, ey, e)));
export async function copias(nombre, n, cambios, tipo = 'objeto', sombra = true) {
  const g = await cargarMalla(`o-${nombre}`), o = new T.InstancedMesh(g.geo, pintar(await paletaObjetos(g.mats, cambios), tipo), Math.max(1, n)); o.count = n; o.castShadow = sombra; o.receiveShadow = true; o.frustumCulled = false; return o;
}

// ¿Esta casilla sin piso da al vacío de afuera, o es un pozo de en medio?
function afuera({ W, H, celdas }) {
  const ve = new Uint8Array(W * H), cola = []; const mete = (x, z) => { if (x < 0 || z < 0 || x >= W || z >= H || ve[z * W + x] || celdas[z * W + x] !== NUBE) return; ve[z * W + x] = 1; cola.push([x, z]); };
  for (let x = 0; x < W; x++) { mete(x, 0); mete(x, H - 1); } for (let z = 0; z < H; z++) { mete(0, z); mete(W - 1, z); } while (cola.length) { const [x, z] = cola.pop(); mete(x + 1, z); mete(x - 1, z); mete(x, z + 1); mete(x, z - 1); }
  return (x, z) => x < 0 || z < 0 || x >= W || z >= H || ve[z * W + x] === 1;
}

export class Arena3D {
  async arma(mapa, escena) {
    const t = (this.tema = TEMAS[mapa.tema]), { W, H, celdas } = mapa, r = crearAzar(mapa.id.length * 77 + W); this.grupo = new T.Group(); escena.add(this.grupo); this.mapa = mapa; this.altos = [];
    this.fuera = afuera(mapa); const c = (x, z) => (x < 0 || z < 0 || x >= W || z >= H ? NUBE : celdas[z * W + x]), hay = (x, z) => c(x, z) !== NUBE, alto = (x, z) => { const q = c(x, z); return q === MURO || q === CAJA || q === TORRE; };
    comun.uRim.value.set(t.rim); this.piso(mapa, t, r, c, hay, alto);
    const L = { muro: [], caja: [], mata: [], baranda: [] };
    for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) { const q = c(x, z); if (q === MURO) L.muro.push([x, z]); else if (q === CAJA) L.caja.push([x, z]); else if (q === ARBUSTO) L.mata.push([x, z]); if (hay(x, z)) for (const [dx, dz, g] of [[1, 0, Math.PI / 2], [-1, 0, Math.PI / 2], [0, 1, 0], [0, -1, 0]]) if (x + dx <= 0 || z + dz <= 0 || x + dx >= W - 1 || z + dz >= H - 1) { if (!hay(x + dx, z + dz)) L.baranda.push([x + 0.5 + dx * 0.62, z + 0.5 + dz * 0.62, g]); } }
    const tipos = (mapa.muros || t.muros).map((n) => (n === 'cajon2' ? 'cajon' : n)), grupos = tipos.map(() => []); L.muro.forEach(([x, z]) => grupos[tipos.length > 1 ? ((x * 7 + z * 13) % 5 < 3 ? 0 : 1) : 0].push([x, z]));
    const carga = []; const suma = (p, tapa) => carga.push(p.then((o) => { this.grupo.add(o); if (tapa) this.altos.push(o); return o; }));
    grupos.forEach((g, i) => g.length && suma(copias(tipos[i], g.length, tipos[i] === 'cajon' ? { ...t.paleta, madera: ['#5c6f8a', '#8aa0b4', '#bcd0d8', '#33405a'], madera2: ['#46556e', '#6a8098', '#9ab0bc', '#28324a'] } : t.paleta).then((o) => { g.forEach(([x, z], k) => pone(o, k, x + 0.5, 0, z + 0.5, tipos[i] === 'estante' ? 0 : Math.floor(r() * 4) * Math.PI / 2, tipos[i] === 'barril' ? 1.04 : 1, tipos[i] === 'barril' ? 0.96 + r() * 0.16 : 1)); return o; }), true));
    suma(copias('cajon', L.caja.length, {}).then((o) => { this.cajas = new Map(); L.caja.forEach(([x, z], k) => { pone(o, k, x + 0.5, 0, z + 0.5, Math.floor(r() * 4) * Math.PI / 2 + 0.06, 0.98); this.cajas.set(z * W + x, k); }); this.mCajas = o; return o; }), true);
    suma(copias(t.mata, L.mata.length, t.paleta, 'planta').then((o) => { L.mata.forEach(([x, z], k) => pone(o, k, x + 0.5 + r.entre(-0.06, 0.06), 0, z + 0.5 + r.entre(-0.06, 0.06), r() * 6.28, r.entre(1.12, 1.3), r.entre(0.78, 0.96))); return o; }), true);
    suma(copias('baranda', L.baranda.length, t.paleta).then((o) => { L.baranda.forEach(([x, z, g], k) => pone(o, k, x, 0, z, g)); return o; }));
    this.charcos(mapa, t); this.fondo = new Fondo(); carga.push(this.fondo.arma(mapa, t, crearAzar([...mapa.id].reduce((a, q) => (a * 31 + q.charCodeAt(0)) >>> 0, 7))).then((f) => this.grupo.add(f.grupo)));
    escena.fog = new T.Fog(PAISAJES[mapa.tema].neblina, 23, 54); await Promise.all(carga); return this;
  }
  piso(mapa, t, r, c, hay, alto) {
    const { W, H } = mapa, pos = [], nor = [], col = [], ind = [], k = new T.Color(), b = new T.Color(), junta = new T.Color(t.junta), hondo = new T.Color(t.junta).multiplyScalar(0.42), zona = new T.Color(t.zona), tonos = t.piso.map((h) => new T.Color(h)), viva = new T.Color(t.brasa || '#000').multiplyScalar(1.5);
    const frente = [], az = (x, z) => { const q = Math.sin(x * 127.1 + z * 311.7) * 43758.5; return q - Math.floor(q); }, plana = (x, z, y, n, radio, dentro, orilla) => { const o = v(x, y, z, [0, 1, 0], dentro), l = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, e = radio(i); l.push(v(x + Math.sin(a) * e, y, z + Math.cos(a) * e, [0, 1, 0], orilla)); } for (let i = 0; i < n; i++) ind.push(o, l[i], l[(i + 1) % n]); };
    const v = (x, y, z, n, q) => { pos.push(x, y, z); nor.push(...n); col.push(q.r, q.g, q.b); return pos.length / 3 - 1; };
    // qué tan encerrado está un punto: le da sombra suave al piso junto a los bloques
    const tapado = (x, z) => { let s = 0; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const cx = Math.floor(x) + dx, cz = Math.floor(z) + dz; if (!alto(cx, cz) && c(cx, cz) !== ARBUSTO) continue; const d = Math.hypot(Math.max(cx - x, 0, x - cx - 1), Math.max(cz - z, 0, z - cz - 1)); s = Math.max(s, (1 - d / 0.55) * (c(cx, cz) === ARBUSTO ? 0.75 : 1)); } return Math.max(0, s); };
    const losa = (x0, z0, x1, z1, base) => {
      const g = 0.028, h = 0.022, nx = Math.max(1, Math.round((x1 - x0) / 0.34)), nz = Math.max(1, Math.round((z1 - z0) / 0.34)), id = [];
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + g + ((x1 - x0 - 2 * g) * i) / nx, z = z0 + g + ((z1 - z0 - 2 * g) * j) / nz; const s = tapado(x, z); b.copy(base).lerp(hondo, 0.46 * s * s).multiplyScalar(1 + (r() - 0.5) * 0.03); id.push(v(x, 0, z, [0, 1, 0], b)); }
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; ind.push(id[a], id[a + nx + 1], id[a + 1], id[a + 1], id[a + nx + 1], id[a + nx + 2]); }
      const jun = t.brasa && Math.sin(x0 * 0.9 + 2) + Math.cos(z0 * 0.8 + x0 * 0.3) > 0.75 ? viva : junta, e = [[x0 + g, z0 + g], [x1 - g, z0 + g], [x1 - g, z1 - g], [x0 + g, z1 - g]], f = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], ns = [[0, 0.7, -0.7], [0.7, 0.7, 0], [0, 0.7, 0.7], [-0.7, 0.7, 0]];
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, n = ns[i], cl = b.copy(base).lerp(jun === viva ? viva : i === 0 || i === 3 ? zona : junta, jun === viva ? 0.3 : i === 0 || i === 3 ? 0.4 : 0.55), a = v(e[i][0], 0, e[i][1], n, cl), d = v(e[j][0], 0, e[j][1], n, cl), q = v(f[i][0], -h, f[i][1], n, jun), w = v(f[j][0], -h, f[j][1], n, jun); ind.push(a, d, q, d, w, q); }
    };
    for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
      if (!hay(x, z)) continue; const enZona = mapa.faro && Math.hypot(x + 0.5 - mapa.faro.x, z + 0.5 - mapa.faro.z) < 2.75;
      if (t.tablas) { const n = 3; for (let i = 0; i < n; i++) { if ((x + i) % 2 === 0 || !hay(x - 1, z) || ((x + i) % 2 && !hay(x + 1, z) && false)) { const largo = (x + i) % 2 === 0 && hay(x + 1, z) ? 2 : 1; k.copy(tonos[Math.floor(r() * tonos.length)]).multiplyScalar(r.entre(0.95, 1.05)); losa(x, z + i / n, x + largo, z + (i + 1) / n, k); } } }
      else if ((x * 3 + z * 5) % 7 === 0 && !enZona) { k.copy(tonos[(x + z) % tonos.length]); losa(x, z, x + 0.5, z + 1, k); k.copy(tonos[(x + z + 1) % tonos.length]); losa(x + 0.5, z, x + 1, z + 1, k); }
      else { k.copy(tonos[Math.floor(r() * tonos.length)]); if (enZona) k.lerp(zona, 0.55); losa(x, z, x + 1, z + 1, k); }
      // orilla: el grosor del piso donde termina. La de enfrente es la única que se ve completa y se arma aparte.
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (hay(x + dx, z + dz)) continue; if (dz === 1 && this.fuera(x, z + 1)) { frente.push([x, z + 1]); continue; } const a = [x + (dx > 0 ? 1 : 0), z + (dz > 0 ? 1 : 0)], d = dx ? [a[0], z + 1] : [x + 1, a[1]], n = [dx, 0, dz]; const af = dx && this.fuera(x + dx, z), ba = af ? Math.max(PAISAJES[mapa.tema].y, -6) : -1.5; if (af) { k.set(t.canto[2]); b.copy(k).lerp(hondo, 0.25); k.set(t.canto[3]).multiplyScalar(0.8); } else { b.copy(junta).lerp(zona, 0.25); k.copy(hondo); } const q = [v(a[0], -0.02, a[1], n, b), v(d[0], -0.02, d[1], n, b), v(a[0], ba, a[1], n, k), v(d[0], ba, d[1], n, k)]; (dx > 0 || dz < 0) ? ind.push(q[0], q[1], q[2], q[1], q[3], q[2]) : ind.push(q[0], q[2], q[1], q[1], q[2], q[3]); }
      // adornos: una figura en algunas losas y manchas de nieve, arena o musgo
      const solo = c(x, z) === PISO && [-1, 0, 1].every((i) => [-1, 0, 1].every((j) => hay(x + i, z + j)));
      if (solo && t.figura && !enZona && az(x, z) < 0.07) { const [pu, ad] = t.figura; plana(x + 0.5, z + 0.5, 0.004, pu * 2, (i) => (i % 2 ? 0.33 * ad : 0.33), k.copy(tonos[0]).lerp(junta, 0.34), k); }
      if (solo && t.parche && !enZona && az(z + 40, x) < t.parche[1] * (tapado(x + 0.5, z + 0.5) > 0 || alto(x + 1, z) || alto(x - 1, z) || alto(x, z + 1) || alto(x, z - 1) ? 2.6 : 0.7)) { const e = r.entre(0.34, 0.62), f = r() * 6.28; k.set(t.parche[0]); plana(x + r.entre(0.3, 0.7), z + r.entre(0.3, 0.7), 0.009, 26, (i) => e * (1 + 0.17 * Math.sin((i * Math.PI) / 6.5 + f) + 0.10 * Math.sin((i * Math.PI) / 4.333 + f * 2) + 0.05 * Math.sin((i * Math.PI) / 2.6 + f * 3)), k, b.copy(k).lerp(tonos[1], 0.22)); }
    }
    this.frente(t, frente, v, ind, PAISAJES[mapa.tema]);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(pos.length / 3 > 65535 ? new T.Uint32BufferAttribute(ind, 1) : new T.Uint16BufferAttribute(ind, 1));
    const m = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, color: new T.Color(3.1, 3.1, 3.1) }); const o = new T.Mesh(g, m); o.receiveShadow = true; this.grupo.add(o); this.mPiso = o;
  }
  // La pared de enfrente baja hasta la superficie o se pierde en la neblina.
  frente(t, lista, v, ind, { y: Y, neblina }) {
    const [tipo, ...cs] = t.canto, [claro, medio, hondo] = cs.map((h) => new T.Color(h)), lejos = new T.Color(neblina), fin = Math.max(Y, -6), flota = Y < -6.6, k = new T.Color(), az = (x, z) => { const q = Math.sin(x * 91.7 + z * 47.3) * 21843.7; return q - Math.floor(q); };
    const tono = (y, q, base = medio) => { const h = y / fin; k.copy(base).lerp(claro, Math.max(0, q - 0.5)).lerp(hondo, Math.min(1, Math.max(0, 0.5 - q) + 0.62 * h)); return flota ? k.lerp(lejos, Math.max(0, h - 0.42) ** 1.2 * 1.9) : k; };
    const cara = (p, n, c) => { const [a, b, d, e] = p.map((q, i) => v(...q, n, c[i] || c[0])); ind.push(a, d, b, b, d, e); }, H = [new T.Color(), new T.Color()];
    const plano = (x0, x1, y0, y1, z, q, n = [0, 0.16, 1]) => { H[0].copy(tono(y0, q)); H[1].copy(tono(y1, q)); cara([[x0, y0, z], [x1, y0, z], [x0, y1, z], [x1, y1, z]], n, [H[0], H[0], H[1], H[1]]); };
    for (const [x, z] of lista) {
      if (tipo === 'ladrillo') {
        H[0].copy(tono(0, 0.1)); H[1].copy(tono(fin, 0.1)); cara([[x, 0, z], [x + 1, 0, z], [x, fin, z], [x + 1, fin, z]], [0, 0, 1], [H[0], H[0], H[1], H[1]]);
        for (let i = 0, y = -0.06; y > fin + 0.1; i++) { const y1 = Math.max(fin, y - 0.46), g = 0.022; if (i % 2) for (const m of [0, 0.5]) plano(x + m + (m ? g : 0), x + m + 0.5 - (m ? 0 : g), y - g, y1 + g, z + 0.03, 0.3 + 0.5 * az(Math.floor(x + m + 0.5), i)); else plano(x + g, x + 1 - g, y - g, y1 + g, z + 0.03, 0.3 + 0.5 * az(x, i + 0.5)); y = y1; }
        if (x % 5 === 2) { const a = x + 0.16, b = x + 0.84, q = z + 0.34; plano(a, b, -0.3, fin, q, 0.66); H[0].copy(tono(-0.3, 0.25)); H[1].copy(tono(fin, 0.25)); cara([[a, -0.3, z], [a, -0.3, q], [a, fin, z], [a, fin, q]], [-1, 0.1, 0.2], [H[0], H[0], H[1], H[1]]); cara([[b, -0.3, q], [b, -0.3, z], [b, fin, q], [b, fin, z]], [1, 0.1, 0.2], [H[0], H[0], H[1], H[1]]); cara([[a, -0.16, z + 0.02], [b, -0.16, z + 0.02], [a, -0.3, q], [b, -0.3, q]], [0, 0.9, 0.5], [claro]); }
      } else if (tipo === 'roca') {
        const nf = Math.max(4, Math.round(-fin / 0.8)), pt = (i, j) => { const px = x + i / 2, h = j / nf; return [px + (az(px * 2, j) - 0.5) * 0.34, fin * (h + (j && j < nf ? (az(px * 3 + 1, j) - 0.5) * 0.09 : 0)), z + (j ? 0.06 + 0.42 * az(px * 5 + 2, j) + h * 0.5 : 0)]; };
        for (let i = 0; i < 2; i++) for (let j = 0; j < nf; j++) { const q = [pt(i, j), pt(i + 1, j), pt(i, j + 1), pt(i + 1, j + 1)]; for (const [a, b, d] of [[q[0], q[2], q[1]], [q[1], q[2], q[3]]]) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1, nn = n.map((m) => m / l); const c = tono((a[1] + b[1] + d[1]) / 3, 0.52 + nn[1] * 0.9 - nn[0] * 0.5); ind.push(v(...a, nn, c), v(...b, nn, c), v(...d, nn, c)); } }
        if (t.aire === 'nevada') { const bl = new T.Color('#ffffff'), az2 = new T.Color('#b4d4f4'); for (let i = 0; i < 3; i++) { const px = x + 0.17 + i / 3, l = 0.22 + 0.5 * az(px * 4, z); ind.push(v(px - 0.13, -0.02, z + 0.1, [0, 0.3, 1], bl), v(px, -l, z + 0.12, [0, 0, 1], az2), v(px + 0.13, -0.02, z + 0.1, [0, 0.3, 1], bl)); } }
      } else {
        plano(x, x + 1, -0.02, -0.34, z + 0.02, 0.72); H[0].copy(hondo); H[1].copy(hondo).multiplyScalar(0.55); cara([[x, -0.3, z - 0.9], [x + 1, -0.3, z - 0.9], [x, fin, z - 0.9], [x + 1, fin, z - 0.9]], [0, 0, 1], [H[0], H[0], H[1], H[1]]);
        if (x % 2) { const a = x + 0.34, b = x + 0.66, q = z - 0.02; plano(a, b, -0.34, fin, q, 0.62); H[0].copy(tono(-0.4, 0.28)); H[1].copy(tono(fin, 0.28)); cara([[a, -0.34, q - 0.3], [a, -0.34, q], [a, fin, q - 0.3], [a, fin, q]], [-1, 0, 0.3], [H[0], H[0], H[1], H[1]]); cara([[b, -0.34, q], [b, -0.34, q - 0.3], [b, fin, q], [b, fin, q - 0.3]], [1, 0, 0.3], [H[0], H[0], H[1], H[1]]); plano(a - 0.05, b + 0.05, -1.5, -1.72, q + 0.05, 0.3); }
        plano(x, x + 1, -1.52, -1.7, z - 0.12, 0.4);
      }
    }
  }
  // Los pozos del mapa se llenan de agua, lava o hielo.
  charcos(mapa, t) {
    const { W, H, celdas } = mapa, es = (x, z) => x >= 0 && z >= 0 && x < W && z < H && celdas[z * W + x] === NUBE && !this.fuera(x, z), pos = [], ori = [], ind = [], n = 4;
    for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) { if (!es(x, z)) continue; const o = pos.length / 3; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const px = x + i / n, pz = z + j / n; let d = 1; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (!es(x + a, z + b)) d = Math.min(d, Math.hypot(Math.max(x + a - px, 0, px - x - a - 1), Math.max(z + b - pz, 0, pz - z - b - 1))); pos.push(px, -0.26, pz); ori.push(d); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = o + j * (n + 1) + i; ind.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2); } }
    if (!ind.length) return; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('orilla', new T.Float32BufferAttribute(ori, 1)); g.setIndex(ind); const [tipo, ...col] = t.charco; this.grupo.add(new T.Mesh(g, superficie(tipo === 'lava' ? 'magma' : tipo, col, { charco: true, espuma: tipo === 'lava' ? col[3] : '#ffffff' })));
  }
  rompeCaja(x, z) { const i = this.cajas.get(Math.floor(z) * this.mapa.W + Math.floor(x)); if (i === undefined) return; pone(this.mCajas, i, x, -5, z, 0, 0.001); this.mCajas.instanceMatrix.needsUpdate = true; }
  // En el resultado se hunden los bloques y las plantas que taparían al mago. tapa(x, z) dice cuáles.
  despeja(tapa) { const l = []; for (const o of this.altos) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); const [x, y, z] = M.elements.slice(12); if (y > -1 && tapa(x, z)) l.push({ o, i, m: M.clone() }); } this.hunde = { l, t: 0 }; }
  paso(dt) { this.fondo.paso(); const h = this.hunde; if (!h) return; h.t = Math.min(1, h.t + dt / 0.4); const k = Math.max(0.001, 1 - h.t * h.t); for (const { o, i, m } of h.l) { o.setMatrixAt(i, M.copy(m).scale(E.set(k, k, k))); o.instanceMatrix.needsUpdate = true; } if (h.t >= 1) this.hunde = null; }
  tirar() { soltar(this.grupo); this.grupo.removeFromParent(); }
}
