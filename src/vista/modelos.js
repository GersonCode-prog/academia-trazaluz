// Carga los modelos hechos en herramientas/modelos y los deja listos para dibujar.
import * as T from 'three';
import { gunzipSync } from 'three/examples/jsm/libs/fflate.module.js';
import { crearPaleta } from './pintura.js';

const guardado = new Map();
const unaVez = (k, f) => { if (!guardado.has(k)) { const p = f(); p.catch(() => guardado.delete(k)); guardado.set(k, p); } return guardado.get(k); };
export const RUTA = './modelos/';
const TEXTO = import.meta.env?.VITE_MODELOS === 'json', V = typeof __MODELOS__ === 'string' && !TEXTO ? `?v=${__MODELOS__}` : '';

export const cargarMalla = (nombre) => unaVez(nombre, async () => {
  const r = await fetch(TEXTO ? `./mallas/${nombre}.json` : `${RUTA}${nombre}.bin.gz${V}`); if (!r.ok) throw new Error(`No se pudo cargar ${nombre}`);
  let b = TEXTO ? Uint8Array.from(atob(await r.json()), (c) => c.charCodeAt(0)) : new Uint8Array(await r.arrayBuffer()); if (b[0] === 0x1f && b[1] === 0x8b) b = gunzipSync(b); // hay servidores que ya lo entregan abierto
  const buf = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), largo = new DataView(buf).getUint32(4, true); const c = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, largo)));
  let p = 8 + largo; const n = c.v, q = new Int16Array(buf, p, n * 3), pos = new Float32Array(n * 3); for (let i = 0; i < pos.length; i++) pos[i] = (q[i] / 32767) * c.esc;
  p += n * 6; p += (4 - (p % 4)) % 4; const nb = new Int8Array(buf, p, n * 4); p += n * 4; const pin = new Uint8Array(buf, p, n * 4); p += n * 4;
  const ind = n > 65535 ? new Uint32Array(buf.slice(p), 0, c.i) : new Uint16Array(buf, p, c.i), nor = new Float32Array(n * 3), hue = new Uint8Array(n * 4), pes = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { nor[i * 3] = nb[i * 4] / 127; nor[i * 3 + 1] = nb[i * 4 + 1] / 127; nor[i * 3 + 2] = nb[i * 4 + 2] / 127; hue[i * 4] = nb[i * 4 + 3]; pes[i * 4] = 255; }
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
