// Carga los modelos hechos en herramientas/modelos y los deja listos para dibujar.
import * as T from 'three';
import { gunzipSync } from 'three/examples/jsm/libs/fflate.module.js';
import { crearPaleta } from './pintura.js';

const guardado = new Map();
const unaVez = (k, f) => { if (!guardado.has(k)) { const p = f(); p.catch(() => guardado.delete(k)); guardado.set(k, p); } return guardado.get(k); };
export const RUTA = './modelos/';
const TEXTO = import.meta.env?.VITE_MODELOS === 'json', V = typeof __MODELOS__ === 'string' ? __MODELOS__ : '';

// Los números vienen como la diferencia con el anterior y por capas de bytes (herramientas/modelos/empaque.py): así pesan un tercio menos.
export function abrirMalla(b) {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), largo = v.getUint32(4, true); if (v.getUint32(0, true) !== 0x5a5255) throw new Error('Modelo en un formato que no se conoce');
  const c = JSON.parse(new TextDecoder().decode(b.subarray(8, 8 + largo))), n = c.v, ancho = n > 65535 ? 4 : 2; let p = 8 + largo;
  const lee = (filas, cols, bytes, pon) => { for (let k = 0; k < cols; k++) { let a = 0; for (let i = 0; i < filas; i++) { let z = 0; for (let q = 0; q < bytes; q++) z |= b[p + (q * cols + k) * filas + i] << (8 * q); a = (a + ((z >>> 1) ^ -(z & 1))) | 0; pon(i, k, a); } } p += filas * cols * bytes; };
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), hue = new Uint8Array(n * 4), pin = new Uint8Array(n * 4), ind = ancho === 4 ? new Uint32Array(c.i) : new Uint16Array(c.i);
  lee(n, 3, 2, (i, k, a) => { pos[i * 3 + k] = (((a << 16) >> 16) / 32767) * c.esc; }); lee(n, 4, 1, (i, k, a) => { if (k < 3) nor[i * 3 + k] = ((a << 24) >> 24) / 127; else hue[i * 4] = a; }); lee(n, 4, 1, (i, k, a) => { pin[i * 4 + k] = a; }); lee(c.i, 1, ancho, (i, k, a) => { ind[i] = a; });
  return { c, pos, nor, hue, pin, ind };
}
export const cargarMalla = (nombre) => unaVez(nombre, async () => {
  const r = await fetch(TEXTO ? `./mallas/${nombre}.json` : `${RUTA}${nombre}.bin.gz${V}`); if (!r.ok) throw new Error(`No se pudo cargar ${nombre}`);
  let b = TEXTO ? Uint8Array.from(atob(await r.json()), (c) => c.charCodeAt(0)) : new Uint8Array(await r.arrayBuffer()); if (b[0] === 0x1f && b[1] === 0x8b) b = gunzipSync(b); // hay servidores que ya lo entregan abierto
  const { c, pos, nor, pin, hue, ind } = abrirMalla(b), pes = new Uint8Array(c.v * 4); for (let i = 0; i < c.v; i++) pes[i * 4] = 255;
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('pinta', new T.BufferAttribute(pin, 4)); g.setIndex(new T.BufferAttribute(ind, 1));
  if (c.huesos.length > 1) { g.setAttribute('skinIndex', new T.BufferAttribute(hue, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(pes, 4, true)); }
  g.computeBoundingSphere(); g.userData.guardada = true; return { geo: g, huesos: c.huesos, mats: c.mats };
});
export const cargarTonos = (nombre) => unaVez(`t-${nombre}`, async () => { const r = await fetch(`${RUTA}${nombre}.json${V}`); if (!r.ok) throw new Error(`No se pudo cargar ${nombre}`); return r.json(); });

// La paleta de un objeto con los cambios de color del escenario.
export async function paletaObjetos(mats, cambios = {}) {
  const t = { ...(await cargarTonos('objetos')) }; for (const [k, v] of Object.entries(cambios)) t[k] = [v[0], v[1], v[2], v[3], t[k]?.[4] ?? 0, t[k]?.[5] ?? 0.15];
  return crearPaleta(t, mats);
}

// Suelta de la memoria todo lo que se hizo solo para una escena. Lo que se usa siempre se queda.
export function soltar(raiz) {
  raiz.traverse((o) => { if (o.geometry && !o.geometry.userData.guardada) o.geometry.dispose(); for (const m of [o.material].flat()) if (m) { m.userData.u?.uPaleta.value.dispose(); m.map?.dispose(); m.dispose(); } if (o.isInstancedMesh) o.dispose(); if (o.isSkinnedMesh) o.skeleton.dispose(); });
}
