import Phaser from 'phaser';
import { COLOR } from '../config.js';
import { caja, FIGURAS, figuraIdeal, repartir } from '../nucleo/trazos.js';
import { suena } from '../nucleo/sonido.js';

// Sigue el dedo, pinta el trazo de luz y entrega los puntos al soltar.
export class Trazador {
  // "color" es el de la luz de la varita.
  constructor(escena, { zona, alEmpezar = () => {}, alTerminar, hondo = 60, color = COLOR.limon }) {
    this.escena = escena;
    this.color = color;
    this.zona = zona; // () => ({ arriba, abajo })
    this.alEmpezar = alEmpezar;
    this.alTerminar = alTerminar;
    this.activo = true;
    this.puntos = null;
    this.dedo = null;
    this.g = escena.add.graphics({ lineJoin: 'round' }).setDepth(hondo);
    this.punta = escena.brillo(0, 0, 74, color, 0.95).setDepth(hondo + 1).setVisible(false);
    this.chispas = escena.add.particles(0, 0, 'mota', {
      emitting: false, lifespan: { min: 260, max: 620 }, speed: { min: 20, max: 110 },
      scale: { start: 0.62, end: 0 }, rotate: { min: 0, max: 180 }, tint: [color, 0xfff3a3, 0xffffff], blendMode: 'ADD',
    }).setDepth(hondo + 1);
    const { input } = escena;
    input.on(Phaser.Input.Events.POINTER_DOWN, this.baja, this);
    input.on(Phaser.Input.Events.POINTER_MOVE, this.mueve, this);
    input.on(Phaser.Input.Events.POINTER_UP, this.sube, this);
    input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.sube, this);
  }

  get dibujando() { return this.puntos !== null; }

  sitio(p) {
    const q = p.positionToCamera(this.escena.cameras.main);
    return [q.x, q.y];
  }

  baja(p) {
    if (!this.activo || this.puntos) return;
    const [x, y] = this.sitio(p);
    const z = this.zona();
    if (y < z.arriba || y > z.abajo) return;
    this.dedo = p.id;
    this.puntos = [[x, y]];
    this.ultimo = [x, y];
    this.antes = performance.now();
    this.punta.setPosition(x, y).setVisible(true);
    suena.trazoInicia();
    this.alEmpezar(x, y);
    this.pintar();
  }

  mueve(p) {
    if (!this.puntos || p.id !== this.dedo) return;
    const [rx, ry] = this.sitio(p);
    // Suaviza el temblor sin atrasar el trazo.
    const x = this.ultimo[0] + (rx - this.ultimo[0]) * 0.72;
    const y = this.ultimo[1] + (ry - this.ultimo[1]) * 0.72;
    const d = Math.hypot(x - this.ultimo[0], y - this.ultimo[1]);
    if (d < 3.5) return;
    this.puntos.push([x, y]);
    this.ultimo = [x, y];
    this.punta.setPosition(x, y);
    if (Math.random() < 0.6) this.chispas.emitParticleAt(x, y, 1);
    const ahora = performance.now();
    const rapidez = Math.min(1, d / Math.max(4, ahora - this.antes) / 1.6);
    this.antes = ahora;
    suena.trazoMueve(1 - y / this.escena.alto, rapidez);
    this.pintar();
  }

  sube(p) {
    if (!this.puntos || p.id !== this.dedo) return;
    const puntos = this.puntos;
    this.soltar();
    this.alTerminar(puntos);
  }

  // Deja de seguir el dedo sin lanzar nada.
  soltar() {
    this.puntos = null;
    this.dedo = null;
    this.punta.setVisible(false);
    this.g.clear();
    suena.trazoTermina();
  }

  pintar() {
    this.g.clear();
    pintarLuz(this.g, this.puntos, this.color);
  }

  // El trazo se acomoda en la figura limpia y luego llama a "despues".
  transformar(puntos, hechizo, precision, despues) {
    const { escena } = this;
    const c = caja(puntos);
    const ancha = FIGURAS[hechizo.figura].dibujo >= 2; // el infinito: el doble de ancho que de alto
    const alto = Phaser.Math.Clamp(Math.max(c.alto, c.ancho / (ancha ? 2 : 1.5)), ancha ? 100 : 130, ancha ? 250 : 330);
    const borde = ancha ? Math.max(130, alto + 20) : 130;
    const cx = Phaser.Math.Clamp(c.cx, borde, 720 - borde);
    const n = 64;
    const de = repartir(puntos, n);
    const a = emparejarInicio(de, figuraIdeal(hechizo.figura, cx, c.cy, alto, n));
    const g = escena.add.graphics({ lineJoin: 'round' }).setDepth(61);
    const v = { t: 0, brillo: 1 };
    escena.tweens.add({
      targets: v, t: 1, duration: 170, ease: 'Cubic.easeOut',
      onUpdate: () => {
        g.clear();
        pintarLuz(g, de.map((p, i) => [p[0] + (a[i][0] - p[0]) * v.t, p[1] + (a[i][1] - p[1]) * v.t]), hechizo.color);
      },
      onComplete: () => {
        this.chispas.setParticleTint?.(0xffffff);
        for (let i = 0; i < n; i += precision > 0.8 ? 3 : 6) this.chispas.emitParticleAt(a[i][0], a[i][1], 1);
        despues({ x: cx, y: c.cy, alto, g });
      },
    });
  }

  // Trazo que no se entendió: se apaga y cae.
  deshacer(puntos) {
    const g = this.escena.add.graphics({ lineJoin: 'round' }).setDepth(60);
    pintarLuz(g, puntos, 0xb9a893);
    this.escena.tweens.add({ targets: g, alpha: 0, y: 34, duration: 380, ease: 'Quad.easeIn', onComplete: () => g.destroy() });
  }
}

export function pintarLuz(g, puntos, color, grueso = 1) {
  if (puntos.length < 2) return;
  const v = puntos.map(([x, y]) => ({ x, y }));
  const capas = [[40, 0.1], [25, 0.2], [14, 0.6]];
  for (const [w, alfa] of capas) {
    g.lineStyle(w * grueso, color, alfa);
    g.strokePoints(v, false);
  }
  g.lineStyle(7 * grueso, 0xfffef0, 1);
  g.strokePoints(v, false);
  g.fillStyle(0xfffef0, 1);
  for (const p of [v[0], v[v.length - 1]]) g.fillCircle(p.x, p.y, 3.5 * grueso);
}

// Gira la lista de la figura (y su sentido) para que el cambio de forma sea corto.
function emparejarInicio(de, a) {
  const cerrada = Math.hypot(a[0][0] - a[a.length - 1][0], a[0][1] - a[a.length - 1][1]) < 3;
  const n = a.length;
  let mejor = a;
  let costo = Infinity;
  for (const lista of [a, [...a].reverse()]) {
    for (let k = 0; k < (cerrada ? n : 1); k += 4) {
      let s = 0;
      for (let i = 0; i < n; i += 4) {
        const q = lista[(i + k) % n];
        s += (q[0] - de[i][0]) ** 2 + (q[1] - de[i][1]) ** 2;
      }
      if (s < costo) {
        costo = s;
        mejor = Array.from({ length: n }, (_, i) => lista[(i + k) % n]);
      }
    }
  }
  return mejor;
}
