import { ANCHO, Base, COLOR, MENOS_MOVIMIENTO, NITIDEZ } from './Base.js';
import { crearPolilla } from './polilla.js';
import { cargarPersonaje } from '../arte/cargar.js';
import { conversar, quitar } from '../interfaz/capa.js';
import { pantallaMercado, pantallaTienda } from '../interfaz/tienda.js';
import { pantallaAjustes, pantallaCompanero, pantallaFaro, pantallaPersonaje, pantallaTitulo } from '../interfaz/inicio.js';
import { usarInvitacion, verInvitacion } from '../interfaz/sala.js';
import { extrasPuestos, partida, ropaPuesta } from '../nucleo/guardado.js';
import { ponerMusica, suena } from '../nucleo/sonido.js';

// Altura de cada piso dentro del dibujo del faro (faro.svg mide 520 x 1040).
const PISO_EN_DIBUJO = { salon: 832, biblioteca: 604, campanas: 440, lampara: 262 };

// Portada y mapa: el faro sobre el mar de nubes.
export class Faro extends Base {
  constructor() { super('Faro'); }

  // "tienda" abre una tienda al llegar: { seccion, probar }.
  create({ vista = 'titulo', encender = null, tienda = null } = {}) {
    this.preparar();
    ponerMusica('faro');
    this.vista = vista;
    this.t = 0;
    const h = this.alto;

    this.moverCielo = this.cieloConNubes({
      alto: 1700,
      nubes: [
        { clave: 'nube-chica', x: 120, y: h * 0.44, escala: 0.8, alfa: 0.75, v: 7 },
        { clave: 'nube-larga', x: 610, y: h * 0.34, escala: 0.62, alfa: 0.6, v: 5 },
        { clave: 'nube-larga', x: 60, y: h * 0.6, escala: 0.9, alfa: 0.9, v: 10 },
      ],
    });
    this.sol = this.pieza(560, 0, 'brillo').setScale(2.9).setTint(0xfff0c0).setAlpha(0.95).setDepth(0.1);
    this.disco = this.add.circle(560, 0, 84, 0xfffbe6).setDepth(0.11);

    const mar = (clave, hondo) => [0, 1].map((i) => this.pieza(i * 1080, 0, clave, 0, 0).setDepth(hondo));
    this.lejos = mar('mar-lejos', 1);
    this.cerca = mar('mar-cerca', 5);

    // El faro y sus luces.
    this.torre = this.add.container(0, 0).setDepth(3);
    const faro = this.pieza(0, 0, 'faro', 0.5, 1);
    this.luces = {
      salon: this.pieza(0, 0, 'faro-luz-salon', 0.5, 1),
      biblioteca: this.pieza(0, 0, 'faro-luz-biblioteca', 0.5, 1),
    };
    this.halos = {
      salon: this.brillo(0, PISO_EN_DIBUJO.salon - 1040, 190, 0xffd35c, 0.4),
      biblioteca: this.brillo(0, PISO_EN_DIBUJO.biblioteca - 1040, 210, 0xffd35c, 0.45),
    };
    this.torre.add([faro, ...Object.values(this.luces), ...Object.values(this.halos)]);
    const encendidos = { salon: partida.practica, biblioteca: Boolean(partida.pisos.biblioteca) };
    for (const [id, si] of Object.entries(encendidos)) {
      const ver = si && encender !== id;
      this.luces[id].setAlpha(ver ? 1 : 0);
      this.halos[id].setAlpha(ver ? 0.45 : 0);
    }

    // Polillas que rondan la lámpara apagada.
    this.rondan = [0, 1, 2].map((i) => {
      const p = crearPolilla(this);
      p.caja.setScale(0.15 - i * 0.025).setDepth(i === 1 ? 2.5 : 4);
      p.panza.setAlpha(0.9);
      return { p, fase: i * 2.1, radio: 150 + i * 46, v: 0.5 + i * 0.13 };
    });

    // Motas de luz que suben de las nubes.
    this.motas = this.add.particles(0, 0, 'mota', {
      x: { min: 0, max: ANCHO }, y: this.alto - 60, lifespan: { min: 5000, max: 9000 }, frequency: 420,
      speedY: { min: -70, max: -30 }, speedX: { min: -12, max: 22 }, scale: { min: 0.2, max: 0.6 },
      alpha: { values: [0, 0.9, 0] }, tint: 0xfff6c2, blendMode: 'ADD', advance: MENOS_MOVIMIENTO ? 0 : 5000,
    }).setDepth(6);

    this.colocar();
    this.aparecer();
    if (tienda) { this.moverTorre('mapa', true); this.abrirTienda(tienda.seccion, { probar: tienda.probar }); }
    else if (vista === 'mapa') this.verMapa(true);
    else this.verTitulo();
    if (encender && this.luces[encender]) this.time.delayedCall(650, () => this.encenderPiso(encender));
  }

  // Dónde va el faro en cada vista.
  sitioTorre(vista = this.vista) {
    if (vista === 'mapa') { // más arriba, para que el botón del duelo no tape el primer piso
      const pie = this.alto - 192;
      return { x: 206, y: pie, scale: Math.min(1.1, (pie - 160) / 1040) };
    }
    const base = this.alto - 150;
    return { x: 360, y: base, scale: Math.min(0.98, (base - 322) / 1040) };
  }

  colocar() {
    const h = this.alto;
    this.sol.y = this.disco.y = h * 0.57;
    this.lejos.forEach((m) => { m.y = h - 420; });
    this.cerca.forEach((m) => { m.y = h - 268; });
    const s = this.sitioTorre();
    this.torre.setPosition(s.x, s.y).setScale(s.scale);
    this.mapa?.acomodar(this.alturas());
  }

  alturas() {
    const s = this.sitioTorre('mapa');
    return Object.fromEntries(Object.entries(PISO_EN_DIBUJO).map(([id, y]) => [id, Math.round(s.y - (1040 - y) * s.scale)]));
  }

  moverTorre(vista, yaEsta) {
    this.vista = vista;
    const s = this.sitioTorre();
    if (yaEsta) this.torre.setPosition(s.x, s.y).setScale(s.scale);
    else this.tweens.add({ targets: this.torre, x: s.x, y: s.y, scale: s.scale, duration: 620, ease: 'Cubic.easeInOut' });
  }

  verTitulo() {
    this.moverTorre('titulo', true);
    const raiz = pantallaTitulo({
      conPartida: Boolean(partida.nombre),
      invitado: Boolean(verInvitacion()),
      alJugar: () => {
        quitar(raiz);
        if (partida.nombre) this.verMapa(); else this.primerDia();
      },
      alAjustar: () => pantallaAjustes({ alBorrar: () => this.scene.restart({}) }),
    });
  }

  // Primero el hechicero y después el nombre y el compañero.
  primerDia(nombre = '', companero = null) {
    pantallaPersonaje({ alListo: async () => { await this.vestir(); this.primerCompanero(nombre, companero); } });
  }

  primerCompanero(nombre, companero) {
    pantallaCompanero({
      nombre,
      companero,
      alCancelar: (escrito, elegido) => this.primerDia(escrito, elegido),
      alListo: async () => {
        await conversar([
          ['ocre', `${partida.nombre}, qué bueno que llegaste. El faro se está apagando piso por piso.`],
          ['ocre', 'Son los tragaluces. Suben de abajo de las nubes y se comen todo lo que brilla.'],
          ['ocre', 'Aquí la magia no se dice, se dibuja. Ven, te enseño tres trazos.'],
        ]);
        if (this.scene.isActive()) this.irA('Salon', { primera: true });
      },
    });
  }

  // Deja listo para el salón y el duelo el dibujo del hechicero elegido, con su ropa.
  async vestir() {
    try { await cargarPersonaje(this.textures, NITIDEZ, partida.personaje, ropaPuesta(), extrasPuestos()); } catch (error) { console.error(error); }
  }

  verMapa(yaEsta = false) {
    // Llegó con el enlace de un amigo y ya sabe trazar: a la sala.
    if (partida.practica && verInvitacion()) { this.scene.start('Arena', { codigo: usarInvitacion() }); return; }
    this.moverTorre('mapa', yaEsta);
    this.mapa = pantallaFaro({
      alPiso: (p) => {
        if (p.tipo === 'practica') this.irA('Salon', { primera: !partida.practica });
        else this.irA('Duelo', { piso: p.id });
      },
      alArena: () => this.irA('Arena'),
      alCompanero: () => { quitar(this.mapa.raiz); this.abrirTienda('animales'); },
      alPersonaje: () => {
        quitar(this.mapa.raiz);
        pantallaPersonaje({ alListo: async () => { await this.vestir(); this.verMapa(true); }, alCancelar: () => this.verMapa(true) });
      },
      alMercado: () => { quitar(this.mapa.raiz); this.verMercado(); },
      alRopa: () => { quitar(this.mapa.raiz); this.abrirTienda('ropa'); },
      alAjustar: () => pantallaAjustes({ alBorrar: () => this.scene.restart({}) }),
    });
    this.mapa.acomodar(this.alturas());
  }

  // Las tiendas se abren desde el mercado o directo desde el mapa, y vuelven a donde estaban.
  verMercado() {
    pantallaMercado({
      alTienda: (seccion) => this.abrirTienda(seccion, { alVolver: () => this.verMercado() }),
      alMeta: (seccion, probar) => this.abrirTienda(seccion, { probar, alVolver: () => this.verMercado() }),
      alVolver: () => this.verMapa(true),
    });
  }

  abrirTienda(seccion, { probar = null, alVolver = () => this.verMapa(true) } = {}) {
    pantallaTienda({ seccion, probar, alListo: async () => { await this.vestir(); alVolver(); }, alCancelar: alVolver });
  }

  encenderPiso(id) {
    suena.companero();
    const destello = this.brillo(this.torre.x, this.alturas()[id], 60, COLOR.limon, 1).setDepth(4.5);
    this.tweens.add({ targets: destello, scale: 4.2, alpha: 0, duration: 1100, ease: 'Cubic.easeOut', onComplete: () => destello.destroy() });
    this.tweens.add({ targets: this.luces[id], alpha: 1, duration: 500 });
    this.tweens.add({ targets: this.halos[id], alpha: 0.45, duration: 900 });
  }

  update(_, ms) {
    const dt = Math.min(ms, 50) / 1000;
    this.t += dt;
    this.moverCielo(dt);
    for (const [lista, v] of [[this.lejos, 9], [this.cerca, 20]]) {
      const x = -((this.t * v) % 1080);
      lista.forEach((m, i) => { m.x = x + i * 1080; });
    }
    this.cerca.forEach((m) => { m.y = this.alto - 268 + Math.sin(this.t * 0.7) * 5; });
    const s = this.torre;
    const lx = s.x;
    const ly = s.y - (1040 - PISO_EN_DIBUJO.lampara) * s.scale;
    for (const { p, fase, radio, v } of this.rondan) {
      const a = this.t * v + fase;
      const x = lx + Math.cos(a) * radio;
      p.caja.setPosition(x, ly + Math.sin(a * 1.7) * 62 - 20).setRotation(-Math.sin(a) * 0.35);
      p.mover(this.t * 2.6 + fase, dt);
    }
  }
}
