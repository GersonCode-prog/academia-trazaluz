// Lo que se puede comprobar de la pantalla sin abrir el navegador.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { MAPAS, leerMapa, PISO, ARBUSTO } from '../src/nucleo/mapas.js';
import { ANGULO, lejosPara, miraArriba } from '../src/vista/camara.js';
import { plural } from '../src/interfaz/marco.js';

// Las mismas pantallas acostadas de herramientas/revisar-pantallas.py.
const PANTALLAS = [[725, 331], [852, 340], [852, 393], [664, 393], [667, 325], [553, 375], [800, 312], [672, 360], [1024, 704], [1366, 650]];
const orilla = (k) => { const m = leerMapa(k); for (let z = 0; z < m.H; z++) for (let x = 0; x < m.W; x++) if ([PISO, ARBUSTO].includes(m.celdas[z * m.W + x])) return z + 0.3; };

test('en la orilla de arriba el marcador no tapa el nombre de ningún mago', () => {
  for (const mapa of Object.keys(MAPAS)) for (const [w, h] of PANTALLAS) for (const alto of [1.95, 2.15, 2.5]) {
    const z = orilla(mapa), lejos = lejosPara(w / h), mira = Math.min(2.6, miraArriba(lejos, z, alto + 0.12)), a = (ANGULO * Math.PI) / 180, c = new T.PerspectiveCamera(30, w / h, 1, 160), quien = `${mapa} ${w}x${h} alto ${alto}`;
    c.position.set(0, Math.sin(a) * lejos, mira + Math.cos(a) * lejos); c.lookAt(0, 0.5, mira); c.updateMatrixWorld();
    const pixel = (y, sube = 0) => { const v = new T.Vector3(0, y, z).applyMatrix4(c.matrixWorldInverse); v.y += sube; v.applyMatrix4(c.projectionMatrix); return ((1 - v.y) / 2) * h; };
    const u = Math.min(h / 390, w / 720), arriba = pixel(alto + 0.12, 0.82); assert.ok(arriba >= 38 * u, `${quien}: el nombre empieza en ${arriba.toFixed(0)} y el marcador acaba en ${(38 * u).toFixed(0)}`);
    assert.ok(pixel(0) < h * 0.6, `${quien}: el mago queda muy abajo`);
  }
});

test('una sola copa se dice «copa»', () => { assert.equal(plural(1, 'copa', 'copas'), 'copa'); assert.equal(plural(-1, 'copa', 'copas'), 'copa'); assert.equal(plural(0, 'copa', 'copas'), 'copas'); assert.equal(plural(8, 'copa', 'copas'), 'copas'); });
