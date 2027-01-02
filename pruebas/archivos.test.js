// Que no falte ningún dibujo ni modelo de los que pide el juego.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MAGOS, ORDEN, PODERES } from '../src/datos/magos.js';
import { SKINS, cuatro } from '../src/datos/skins.js';
import { FIGURAS, figuraIdeal, reconocer } from '../src/nucleo/trazos.js';
import { CANCIONES } from '../src/sonido/canciones.js';
import { MISIONES } from '../src/datos/misiones.js';
const hay = (f) => assert.ok(existsSync(new URL(`../public/${f}`, import.meta.url)), `falta public/${f}`);
const malla = (n) => { const b = gunzipSync(readFileSync(new URL(`../public/modelos/${n}.bin.gz`, import.meta.url))); const l = b.readUInt32LE(4); return { c: JSON.parse(b.subarray(8, 8 + l).toString()), total: b.length, l }; };

test('cada mago tiene su modelo, sus colores y sus fotos', () => { for (const id of ORDEN) for (const n of [id, `${id}-maestra`]) { hay(`modelos/${n}-alto.bin.gz`); hay(`modelos/${n}-bajo.bin.gz`); hay(`modelos/${n}.json`); hay(`imagenes/${n}.webp`); } for (const id of ORDEN) for (const [k, s] of Object.entries(SKINS[id])) if (s.precio) hay(`imagenes/${id}-${k}.webp`); });
test('los modelos tienen los huesos que usa la animación y son livianos', () => { for (const id of ORDEN) for (const n of [id, `${id}-maestra`]) { const { c } = malla(`${n}-bajo`); const h = c.huesos.map((x) => x.n); for (const b of ['raiz', 'cadera', 'torso', 'cabeza', 'brazoI', 'brazoD', 'manoI', 'manoD', 'vara', 'piernaI', 'piernaD', 'parpI', 'parpD', 'bocaA', 'bocaB', 'bocaC']) assert.ok(h.includes(b), `${n}: falta ${b}`); assert.ok(c.i / 3 < 10500, `${n}: ${c.i / 3} triángulos`); assert.ok(c.mats.length <= 32); } });
test('la ropa solo pinta materiales que existen', () => { for (const id of ORDEN) { const t = JSON.parse(readFileSync(new URL(`../public/modelos/${id}.json`, import.meta.url))); for (const s of Object.values(SKINS[id])) for (const [k, v] of Object.entries(s.tonos || {})) { assert.ok(t[k], `${id}: ${k}`); for (const h of cuatro(v)) assert.match(h, /^#[0-9a-f]{6}$/); } } });
test('cada misión tiene su dibujo, o la cara del mago que pide', () => { hay('imagenes/i-mision.webp'); for (const [k, d] of Object.entries(MISIONES)) if (d.grupo === 2) assert.ok(!d.dibujo, k); else hay(`imagenes/i-${d.dibujo}.webp`); });
test('todo lo que se descarga pesa menos de 8 MB', () => { let n = 0; for (const d of ['modelos', 'imagenes', 'musica']) for (const f of readdirSync(new URL(`../public/${d}`, import.meta.url))) n += statSync(new URL(`../public/${d}/${f}`, import.meta.url)).size; assert.ok(n < 8e6, `${(n / 1e6).toFixed(1)} MB`); });
test('la figura de cada poder se reconoce al calcarla y no se confunde', () => { for (const [k, p] of Object.entries(PODERES)) { assert.ok(FIGURAS[p.figura], k); const r = reconocer(figuraIdeal(p.figura, 400, 200, 170), [p.figura], 70); assert.ok(r.precision > 0.9, `${k}: ${r.precision}`); } assert.equal(reconocer([[0, 0], [40, 4], [90, 2], [160, 6], [220, 3], [300, 1]], ['circulo'], 70).figura, null); });
test('los tres poderes de un mago se dibujan distinto', () => { for (const id of ORDEN) assert.equal(new Set(MAGOS[id].poderes.map((k) => PODERES[k].figura)).size, 3, id); });

test('cada canción existe y su repetición cae dentro del archivo', () => {
  for (const [n, c] of Object.entries(CANCIONES)) {
    hay(`musica/${n}.mp3`); const dura = statSync(new URL(`../public/musica/${n}.mp3`, import.meta.url)).size / 16000; // 128 kbps son 16000 bytes por segundo
    if (c.hasta) { assert.ok(c.desde > 0 && c.hasta > c.desde + 30, n); assert.ok(c.hasta < dura, `${n}: la repetición se sale del archivo`); } else assert.ok(dura > 3 && dura < 12, n);
  }
  for (const n of ['faro', 'vela', 'gana', 'pierde']) assert.ok(CANCIONES[n], n);
});
