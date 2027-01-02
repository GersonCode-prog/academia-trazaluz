// Que no falte ningún dibujo ni modelo de los que pide el juego.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MAGOS, ORDEN, PODERES } from '../src/datos/magos.js';
import { SKINS, cuatro } from '../src/datos/skins.js';
import { FIGURAS, figuraSvg } from '../src/datos/figuras.js';
import { MAPAS } from '../src/nucleo/mapas.js';
import { TEMAS } from '../src/vista/pintura.js';
import { INICIOS, PAISAJES } from '../src/vista/fondo.js';
import { abrirMalla } from '../src/vista/modelos.js';
import { AIRES } from '../src/vista/aires.js';
import { CANCIONES } from '../src/sonido/canciones.js';
import { MISIONES, SEMANALES } from '../src/datos/misiones.js';
import { LIGAS } from '../src/datos/ligas.js';
const hay = (f) => assert.ok(existsSync(new URL(`../public/${f}`, import.meta.url)), `falta public/${f}`);
const malla = (n) => { const b = gunzipSync(readFileSync(new URL(`../public/modelos/${n}.bin.gz`, import.meta.url))); const l = b.readUInt32LE(4); return { c: JSON.parse(b.subarray(8, 8 + l).toString()), total: b.length, l }; };

test('cada mago tiene su modelo, sus colores y sus fotos', () => { for (const id of ORDEN) for (const n of [id, `${id}-maestra`]) { hay(`modelos/${n}-alto.bin.gz`); hay(`modelos/${n}-bajo.bin.gz`); hay(`modelos/${n}.json`); hay(`imagenes/${n}.webp`); } for (const id of ORDEN) for (const [k, s] of Object.entries(SKINS[id])) if (s.precio || s.pase) hay(`imagenes/${id}-${k}.webp`); });
test('los modelos tienen los huesos que usa la animación y son livianos', () => { for (const id of ORDEN) for (const n of [id, `${id}-maestra`]) { const { c } = malla(`${n}-bajo`); const h = c.huesos.map((x) => x.n); for (const b of ['raiz', 'cadera', 'torso', 'cabeza', 'brazoI', 'brazoD', 'manoI', 'manoD', 'vara', 'piernaI', 'piernaD', 'parpI', 'parpD', 'bocaA', 'bocaB', 'bocaC']) assert.ok(h.includes(b), `${n}: falta ${b}`); assert.ok(c.i / 3 < 10500, `${n}: ${c.i / 3} triángulos`); assert.ok(c.mats.length <= 32); } });
test('todos los modelos se abren bien', () => {
  for (const f of readdirSync(new URL('../public/modelos', import.meta.url)).filter((x) => x.endsWith('.bin.gz'))) {
    const { c, pos, nor, hue, pin, ind } = abrirMalla(gunzipSync(readFileSync(new URL(`../public/modelos/${f}`, import.meta.url)))); assert.equal(pos.length, c.v * 3, f); assert.equal(ind.length, c.i, f); assert.equal(c.i % 3, 0, f); let lejos = 0;
    for (let i = 0; i < c.v; i++) { lejos = Math.max(lejos, Math.abs(pos[i * 3]), Math.abs(pos[i * 3 + 1]), Math.abs(pos[i * 3 + 2])); const l = Math.hypot(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]); assert.ok(l > 0.9 && l < 1.1, `${f}: normal ${i} mide ${l}`); assert.ok(pin[i * 4] < c.mats.length && hue[i * 4] < c.huesos.length, f); }
    assert.ok(Math.abs(lejos - c.esc) < 1e-4, f); for (const i of ind) assert.ok(i < c.v, f);
  }
});
test('la ropa solo pinta materiales que existen', () => { for (const id of ORDEN) { const t = JSON.parse(readFileSync(new URL(`../public/modelos/${id}.json`, import.meta.url))); for (const s of Object.values(SKINS[id])) for (const [k, v] of Object.entries(s.tonos || {})) { assert.ok(t[k], `${id}: ${k}`); for (const h of cuatro(v)) assert.match(h, /^#[0-9a-f]{6}$/); } } });
test('cada liga tiene su emblema y el competitivo y el pase su icono', () => { for (const g of LIGAS) hay(`imagenes/l-${g.id}.webp`); hay('imagenes/i-competir.webp'); hay('imagenes/i-pase.webp'); });
test('cada misión tiene su dibujo, o la cara del mago que pide', () => { for (const [k, d] of Object.entries(SEMANALES)) { hay(`imagenes/i-${d.dibujo}.webp`); assert.ok((d.corto || d.texto).length <= 20, `${k}: no cabe en un renglón`); } for (const [k, d] of Object.entries(MISIONES)) if (d.grupo === 2) assert.ok(!d.dibujo, k); else hay(`imagenes/i-${d.dibujo}.webp`); });
test('todo lo que se descarga pesa menos de 8 MB', () => { let n = 0; for (const d of ['modelos', 'imagenes', 'musica']) for (const f of readdirSync(new URL(`../public/${d}`, import.meta.url))) n += statSync(new URL(`../public/${d}/${f}`, import.meta.url)).size; assert.ok(n < 8e6, `${(n / 1e6).toFixed(1)} MB`); });
test('cada poder tiene su sello', () => { for (const [k, p] of Object.entries(PODERES)) { assert.ok(FIGURAS[p.figura], k); assert.match(figuraSvg(p.figura, 100, 80, 12), /^M[\d. ]+(L[\d. ]+)+Z?$/); } });
test('los tres poderes de un mago tienen sellos distintos', () => { for (const id of ORDEN) assert.equal(new Set(MAGOS[id].poderes.map((k) => PODERES[k].figura)).size, 3, id); });

test('cada canción existe y su repetición cae dentro del archivo', () => {
  for (const [n, c] of Object.entries(CANCIONES)) {
    hay(`musica/${n}.mp3`); const dura = statSync(new URL(`../public/musica/${n}.mp3`, import.meta.url)).size / 16000; // 128 kbps son 16000 bytes por segundo
    if (c.hasta) { assert.ok(c.desde > 0 && c.hasta > c.desde + 30, n); assert.ok(c.hasta < dura, `${n}: la repetición se sale del archivo`); } else assert.ok(dura > 3 && dura < 12, n);
  }
  for (const n of ['faro', 'vela', 'gana', 'pierde']) assert.ok(CANCIONES[n], n);
});

test('cada mapa tiene su foto y su estilo completo', () => {
  const objeto = (n) => hay(`modelos/o-${n === 'cajon2' ? 'cajon' : n}.bin.gz`); hay('imagenes/nubes.webp');
  for (const [k, m] of Object.entries(MAPAS)) { hay(`imagenes/m-${k}.webp`); const t = TEMAS[m.tema]; assert.ok(t && PAISAJES[m.tema] && INICIOS[m.tema], k); assert.ok(AIRES[t.aire] && AIRES[INICIOS[m.tema].aire], k); for (const n of [...(m.muros || t.muros), t.mata]) objeto(n); for (const [n] of [...PAISAJES[m.tema].cosas, ...INICIOS[m.tema].cosas]) objeto(n); }
  const tonos = JSON.parse(readFileSync(new URL('../public/modelos/objetos.json', import.meta.url))); for (const f of readdirSync(new URL('../public/modelos', import.meta.url))) if (/^o-.*\.bin\.gz$/.test(f)) for (const n of malla(f.replace('.bin.gz', '')).c.mats) assert.ok(tonos[n], `${f}: ${n}`);
  for (const [k, t] of Object.entries(TEMAS)) for (const [n, v] of Object.entries(t.paleta)) { assert.ok(tonos[n], `${k}: ${n}`); assert.equal(v.length, 4); }
});
