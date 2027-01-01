import Phaser from 'phaser';
import { ANCHO, COLOR, MENOS_MOVIMIENTO, NITIDEZ } from '../config.js';
import { vaciarCapa } from '../interfaz/capa.js';
import { buscarSitio, cajaLetrero } from '../nucleo/sitio.js';

// Lo que comparten todas las escenas: cámara, medidas y piezas de dibujo.
export class Base extends Phaser.Scene {
  // Alto de la pantalla en medidas del diseño (720 de ancho).
  get alto() { return this.scale.height / NITIDEZ; }

  preparar() {
    vaciarCapa();
    this.letreros = []; // los que se están leyendo
    this.cameras.main.setOrigin(0, 0).setZoom(NITIDEZ).setScroll(0, 0);
    let antes = this.scale.height;
    const alCambiar = () => {
      if (this.scale.height === antes) return;
      antes = this.scale.height;
      this.colocar();
    };
    this.scale.on(Phaser.Scale.Events.RESIZE, alCambiar);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, alCambiar);
      this.alSalir();
    });
  }

  colocar() {}
  alSalir() {}

  // Imagen con su medida real aunque la textura sea más nítida.
  pieza(x, y, clave, ox = 0.5, oy = 0.5) {
    const im = this.add.image(x, y, clave);
    const r = im.frame.source.resolution;
    return im.setSize(im.frame.realWidth / r, im.frame.realHeight / r).setOrigin(ox, oy);
  }

  brillo(x, y, radio, color, alfa = 1) {
    return this.pieza(x, y, 'brillo').setScale(radio / 128).setTint(color).setAlpha(alfa).setBlendMode(Phaser.BlendModes.ADD);
  }

  // Oscurece y cambia de escena. Siempre manda datos: sin ellos, Phaser le repetiría a la
  // escena los de la vez anterior.
  irA(escena, datos = {}) {
    if (this.saliendo) return;
    this.saliendo = true;
    this.cameras.main.fadeOut(260, 11, 42, 46);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.saliendo = false;
      this.scene.start(escena, datos);
    });
  }

  aparecer() {
    this.saliendo = false;
    this.cameras.main.fadeIn(360, 11, 42, 46);
  }

  sacudir(fuerza = 0.006, ms = 160) {
    if (!MENOS_MOVIMIENTO) this.cameras.main.shake(ms, fuerza, true);
  }

  // Hasta dónde pueden bajar los letreros al hacerse a un lado: en los duelos, el tablero.
  get pisoLetreros() { return this.alto; }
  // Cajas que los letreros tampoco deben tapar, además de los otros letreros.
  cajasFijas() { return []; }

  // Número o palabra que salta y se desvanece. Si hay otro en su lugar, se hace a un lado.
  letrero(x, y, texto, { color = '#fff3e1', medida = 44, sube = 90, ms = 850, borde = '#0b2a2e' } = {}) {
    const t = this.add.text(x, y, texto, {
      fontFamily: '"Dela Gothic One", sans-serif', fontSize: `${medida}px`, color, stroke: borde, strokeThickness: medida * 0.2,
    }).setResolution(NITIDEZ).setOrigin(0.5).setDepth(80);
    const medio = Math.max(110, t.width / 2 + 10); // que quepa completo, por largo que sea
    const mide = { ancho: t.width, alto: t.height };
    const px = Phaser.Math.Clamp(x, medio, ANCHO - medio);
    this.letreros = this.letreros.filter((l) => l.t.active && l.t.alpha > 0.3);
    const ocupadas = [...this.letreros.map((l) => cajaLetrero({ x: l.t.x, y: l.t.y, ...l.mide, sube: l.t.y - l.fin })), ...this.cajasFijas()];
    const { dx, dy } = buscarSitio(cajaLetrero({ x: px, y, ...mide, sube }), ocupadas, { x0: 10, x1: ANCHO - 10, y0: 0, y1: this.pisoLetreros });
    y += dy;
    t.setPosition(px + dx, y).setScale(0.4);
    this.letreros.push({ t, mide, fin: y - sube });
    this.tweens.add({ targets: t, scale: 1, duration: 170, ease: 'Back.easeOut' });
    this.tweens.add({ targets: t, y: y - sube, duration: ms, ease: 'Cubic.easeOut' });
    this.tweens.add({ targets: t, alpha: 0, delay: ms * 0.6, duration: ms * 0.4, onComplete: () => t.destroy() });
    return t;
  }

  // Cielo del atardecer con nubes que avanzan. Devuelve cómo moverlo.
  cieloConNubes({ x = 0, y = 0, ancho = ANCHO, alto = this.alto, cielo = 'cielo-tarde', nubes = [], hondo = 0 }) {
    this.pieza(x, y, cielo, 0, 0).setDisplaySize(ancho, alto).setDepth(hondo);
    const lista = nubes.map((n) => ({
      im: this.pieza(x + n.x, y + n.y, n.clave).setScale(n.escala).setAlpha(n.alfa ?? 1).setDepth(hondo + 0.2),
      v: n.v,
    }));
    return (dt) => {
      for (const { im, v } of lista) {
        im.x += v * dt;
        const medio = im.displayWidth / 2;
        if (im.x - medio > x + ancho) im.x = x - medio;
      }
    };
  }
}

export { Phaser, ANCHO, COLOR, NITIDEZ, MENOS_MOVIMIENTO };
