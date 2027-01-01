import { ANCHO, Base, COLOR, MENOS_MOVIMIENTO, Phaser } from './Base.js';
import { Trazador, pintarLuz } from './trazador.js';
import { crearPolilla } from './polilla.js';
import { conversar } from '../interfaz/capa.js';
import { pantallaBoletin, tableroDuelo } from '../interfaz/duelo.js';
import { pantallaAjustes } from '../interfaz/inicio.js';
import { ENEMIGOS, PISOS } from '../datos/pisos.js';
import { HECHIZOS, ORDEN_HECHIZOS } from '../datos/hechizos.js';
import { COMPANEROS } from '../datos/companeros.js';
import { crearCombate, REGLAS } from '../nucleo/combate.js';
import { calificar } from '../nucleo/calificacion.js';
import { figuraIdeal, reconocer } from '../nucleo/trazos.js';
import { accesoriosDe, cobrarDuelo, guardarNota, partida, RITMOS, varitaPuesta } from '../nucleo/guardado.js';
import { reglasDe, VARITAS } from '../datos/varitas.js';
import { DONDE } from '../interfaz/tienda.js';
import { ponerMusica, ponerTension, suena, vibrar } from '../nucleo/sonido.js';

const LENTO = 0.55; // velocidad del mundo mientras se dibuja
const ESCALA_RIVAL = 0.7;
const NOCHE = 0.88; // qué tan oscura queda la sala en la furia
const FIGURAS_DEL_DUELO = ORDEN_HECHIZOS.map((id) => HECHIZOS[id].figura);
const ATAJO = 0.3; // precisión fija al tocar una ficha: sirve, pero dibujar rinde el doble

export class Duelo extends Base {
  constructor() { super('Duelo'); }

  create({ piso = 'biblioteca', directo = false } = {}) {
    this.preparar();
    ponerMusica('duelo');
    this.piso = PISOS.find((p) => p.id === piso);
    this.datosRival = ENEMIGOS[this.piso.enemigo];
    this.companero = COMPANEROS[partida.companero];
    this.t = 0;
    this.congelado = 0;
    this.enCurso = false;
    this.pausado = false;
    this.vistos = {};
    this.golpeado = 0;
    this.vuelo = null; // la escena se reutiliza: que la polilla no siga yéndose por la ventana
    this.saltando = false;
    this.varita = VARITAS[varitaPuesta()];
    this.accesorios = accesoriosDe();
    this.visible = { rival: 1, vida: 1 };

    this.armarFondo();
    this.armarPersonajes();

    this.gAviso = this.add.graphics().setDepth(42); // se ve aun a oscuras
    this.gEscudo = this.add.graphics().setDepth(26);
    this.gOndas = this.add.graphics().setDepth(27);
    this.ondas = [];
    this.oscuridad = this.pieza(0, 0, 'oscuridad').setScale(this.accesorios.espalda === 'farito' ? 11.4 : 8.4) // la Mochila faro alumbra más
      .setAlpha(0).setDepth(40);
    // Lo que brilla del enemigo a oscuras: la panza llena de luz y los ojos.
    this.lucesRival = [this.brillo(0, 0, 118, 0xffc860, 0), this.brillo(0, 0, 34, 0xffe45c, 0), this.brillo(0, 0, 34, 0xffe45c, 0)].map((b) => b.setDepth(41));
    this.sombra = this.add.rectangle(-60, -60, ANCHO + 120, 2000, COLOR.tinta).setOrigin(0).setAlpha(0).setDepth(45);

    const polvo = (extra) => this.add.particles(0, 0, 'mota', { emitting: false, blendMode: 'ADD', ...extra });
    this.estallido = polvo({ lifespan: { min: 300, max: 760 }, speed: { min: 80, max: 460 }, scale: { start: 1, end: 0 }, rotate: { min: 0, max: 180 }, tint: [0xfff3a3, 0xffe45c, 0xffffff] }).setDepth(50);
    this.estela = polvo({ lifespan: 380, speed: { min: 6, max: 60 }, scale: { start: 0.75, end: 0 }, tint: [0xfff3a3, 0xffffff] }).setDepth(49);
    this.polvillo = this.add.particles(0, 0, 'punto', { emitting: false, lifespan: { min: 500, max: 1000 }, speed: { min: 20, max: 130 }, scale: { start: 0.7, end: 0.1 }, alpha: { start: 0.85, end: 0 }, tint: [0xd99a84, 0xb9736f, 0xf3cf9c] }).setDepth(15);
    this.magia = polvo({ lifespan: { min: 400, max: 900 }, speed: { min: 60, max: 320 }, scale: { start: 0.9, end: 0 }, tint: this.companero.color }).setDepth(50);

    this.tablero = tableroDuelo({
      rival: this.datosRival,
      companero: this.companero,
      nombre: partida.nombre,
      alPausar: () => this.pausar(),
      alCompanero: () => { if (this.enCurso && !this.pausado) this.combate.llamarCompanero(); },
      alAtajo: (id) => this.atajo(id),
    });

    this.trazador = new Trazador(this, {
      color: this.varita.color,
      zona: () => ({ arriba: 120, abajo: this.techoMando - 6 }),
      alEmpezar: () => {
        this.tweens.killTweensOf(this.sombra);
        this.tweens.add({ targets: this.sombra, alpha: 0.46, duration: 130 });
      },
      alTerminar: (p) => this.alTrazar(p),
    });
    this.trazador.activo = false;

    this.combate = crearCombate({
      enemigo: this.datosRival,
      companero: this.companero,
      varita: reglasDe(this.varita.id),
      ritmo: this.ritmo,
      avisar: (tipo, d) => this[`al_${tipo}`]?.(d),
    });

    const teclas = { ONE: 'chispa', TWO: 'halo', THREE: 'eco' };
    for (const [k, id] of Object.entries(teclas)) this.input.keyboard?.on(`keydown-${k}`, () => this.atajo(id));
    this.input.keyboard?.on('keydown-SPACE', () => { if (this.enCurso && !this.pausado) this.combate.llamarCompanero(); });
    this.input.keyboard?.on('keydown-ESC', () => this.pausar());
    this.alOcultar = () => { if (document.hidden) this.pausar(); };
    document.addEventListener('visibilitychange', this.alOcultar);

    this.colocar();
    this.aparecer();
    this.empezar(directo);
  }

  alSalir() {
    document.removeEventListener('visibilitychange', this.alOcultar);
    this.trazador?.soltar();
    suena.cortaZumbido();
  }

  // ---------- Armado ----------
  armarFondo() {
    this.moverCielo = this.cieloConNubes({
      x: 150, ancho: 420, alto: 1300, cielo: 'cielo-ventana',
      nubes: [
        { clave: 'nube-larga', x: 60, y: 330, escala: 0.7, alfa: 0.95, v: 9 },
        { clave: 'nube-chica', x: 300, y: 250, escala: 0.75, alfa: 0.8, v: 6 },
        { clave: 'nube-larga', x: 330, y: 450, escala: 0.95, alfa: 1, v: 13 },
        { clave: 'nube-larga', x: 20, y: 520, escala: 1, alfa: 1, v: 11 },
      ],
    });
    this.cieloPiezas = this.children.list.slice();
    this.solVentana = this.brillo(360, 0, 210, 0xfff0c0, 0.7).setDepth(0.15);
    this.pared = this.pieza(0, 0, 'biblioteca-pared', 0, 200 / 1440).setDepth(2);
    this.suelo = this.pieza(0, 0, 'suelo', 0, 0).setDepth(3);
    // Las lámparas de la sala, apagadas hasta ganar.
    this.lamparas = [[92, 250, 150], [628, 196, 140], [208, 150, 100]].map(([x, y, r]) => ({ x, y, im: this.brillo(x, 0, r, 0xffe45c, 0).setDepth(2.5) }));
  }

  armarPersonajes() {
    this.sombraRival = this.add.ellipse(0, 0, 250, 42, 0x06191c, 0.34).setDepth(5);
    this.rival = crearPolilla(this);
    this.rival.caja.setScale(ESCALA_RIVAL).setDepth(10);

    this.heroe = this.add.container(0, 0).setDepth(24);
    // El brazo gira desde el hombro y lleva la varita.
    this.manga = this.pieza(0, 0, 'heroe-brazo', 26 / 140, 160 / 190);
    this.palo = this.pieza(58, -88, 'heroe-varita', 0.5, 262 / 330).setScale(0.55).setRotation(0.28);
    this.luzMano = this.brillo(92, -205, 40, this.varita.color, 0.75);
    this.brazo = this.add.container(38, -206, [this.palo, this.manga, this.luzMano]).setRotation(0.62);
    this.cuerpoHeroe = this.pieza(0, 0, 'heroe-espalda', 0.5, 336 / 350);
    this.heroe.add([this.brazo, this.cuerpoHeroe]);

    this.amigo = this.pieza(0, 0, this.companero.id, 0.5, 0.92).setDepth(23);
    this.luzAmigo = this.brillo(0, 0, 110, this.companero.color, 0).setDepth(22);
  }

  get pisoLetreros() { return this.techoMando ?? this.alto; }

  colocar() {
    const h = this.alto;
    // Medida real del tablero de abajo (incluye la barra del teléfono).
    const marco = document.getElementById('marco').getBoundingClientRect();
    const u = marco.width / ANCHO;
    const mando = this.tablero.mando.getBoundingClientRect();
    // Hasta dónde baja el cartel del ataque (ver .aviso en pantallas.css): los letreros no lo cruzan.
    const { top } = this.tablero.raiz.querySelector('.rival').getBoundingClientRect();
    this.bajoCartel = (u > 0 ? (top - marco.top) / u : 24) + 116 + 104;
    this.techoMando = u > 0 && mando.height > 0 ? h - mando.height / u : h - 310;
    this.pies = this.techoMando - 26;
    this.ySuelo = this.pies - 262;
    this.rivalY = Math.max(352, this.techoMando * 0.4);
    const y0 = Math.min(195, this.ySuelo - 728);
    this.cieloPiezas.forEach((p) => { p.baseY ??= p.y; p.y = p.baseY + y0; });
    this.solVentana.y = y0 + 420;
    this.pared.y = y0;
    this.suelo.y = this.ySuelo;
    this.lamparas.forEach((l) => { l.im.y = y0 + l.y; });
    this.heroeX = 168;
    this.heroe.setPosition(this.heroeX, this.pies).setScale(0.74);
    this.amigoX = 584;
    this.amigoY = this.pies - 34;
    this.amigo.setPosition(this.amigoX, this.amigoY).setScale(0.72);
    this.luzAmigo.setPosition(this.amigoX, this.amigoY - 60);
    this.rivalX = 372;
    this.rival.caja.setPosition(this.rivalX, this.rivalY);
    this.sombraRival.setPosition(this.rivalX, this.ySuelo + 74);
  }

  get ritmo() { return RITMOS[partida.ajustes.ritmo]?.valor ?? 1; }

  get pechoHeroe() { return { x: this.heroeX + 4, y: this.pies - 132 }; }

  // ---------- Inicio, pausa y final ----------
  async empezar(directo) {
    // Entra volando desde arriba.
    this.entrada = 1;
    this.tweens.add({ targets: this, entrada: 0, duration: directo ? 500 : 1000, ease: 'Cubic.easeOut' });
    if (!directo && !partida.pisos[this.piso.id]) {
      await new Promise((r) => { this.time.delayedCall(700, r); });
      if (!this.scene.isActive()) return;
      await conversar([
        ['ocre', 'Cuando el anillo se cierre, cúbrete con Halo. Si empieza a zumbar, córtala con Eco.'],
        ['ocre', 'Mientras dibujas, todo va más lento. Respira y traza.'],
      ]);
      if (!this.scene.isActive()) return;
    }
    this.enCurso = true;
    this.trazador.activo = true;
    this.letrero(360, this.rivalY + 230, '¡A trazar!', { medida: 64, color: '#ffe45c', sube: 40, ms: 1000 });
  }

  pausar() {
    if (!this.enCurso || this.pausado) return;
    this.pausado = true;
    this.trazador.soltar();
    this.trazador.activo = false;
    this.sombra.setAlpha(0);
    this.tweens.pauseAll();
    this.time.paused = true;
    suena.cortaZumbido();
    const seguir = () => {
      this.pausado = false;
      this.trazador.activo = true;
      this.tweens.resumeAll();
      this.time.paused = false;
      this.combate.ponerRitmo(this.ritmo); // se pudo cambiar en la pausa
      const r = this.combate.estado.rival;
      if (r.fase === 'prepara' && r.ataque.respuesta === 'eco') suena.preparaZumbido(r.t / this.ritmo);
    };
    pantallaAjustes({ enDuelo: true, alCerrar: seguir, alSalir: () => { seguir(); this.enCurso = false; this.irA('Faro', { vista: 'mapa' }); } });
  }

  al_fin({ resultado }) {
    this.enCurso = false;
    this.trazador.soltar();
    this.trazador.activo = false;
    this.tablero.callar();
    this.tablero.resaltar(null);
    this.gAviso.clear();
    suena.cortaZumbido();
    this.tweens.add({ targets: this.sombra, alpha: 0, duration: 200 });
    const r = calificar(this.combate.estado);
    if (resultado === 'gana') this.time.delayedCall(240, () => this.victoria(r));
    else this.derrota(r);
  }

  victoria(r) {
    const anterior = partida.pisos[this.piso.id];
    const pago = cobrarDuelo(r, !anterior);
    const mejora = guardarNota(this.piso.id, r);
    ponerMusica(null);
    suena.gana();
    vibrar([30, 60, 30, 60, 80]);
    this.sacudir(0.01, 420);
    this.tablero.guardar();
    const { x, y } = this.rival.caja;
    this.rival.posar('mareo');
    this.rival.destello(0xfff3a3, 260);
    this.estallido.explode(46, x, y + 50);
    this.tweens.add({ targets: this.oscuridad, alpha: 0, duration: 900 });
    // La luz que se había comido vuelve a las lámparas.
    this.lamparas.forEach((l, i) => {
      for (let k = 0; k < 7; k++) {
        const m = this.pieza(x, y + 60, 'mota').setTint(0xfff3a3).setBlendMode(Phaser.BlendModes.ADD).setDepth(48);
        const c = new Phaser.Curves.QuadraticBezier(
          new Phaser.Math.Vector2(x, y + 60),
          new Phaser.Math.Vector2(Phaser.Math.Between(80, 640), y + Phaser.Math.Between(60, 340)),
          new Phaser.Math.Vector2(l.x, l.im.y),
        );
        const v = { t: 0 };
        this.tweens.add({
          targets: v, t: 1, delay: 260 + i * 200 + k * 60, duration: 760, ease: 'Sine.easeInOut',
          onUpdate: () => { const q = c.getPoint(v.t); m.setPosition(q.x, q.y).setRotation(v.t * 6); },
          onComplete: () => { m.destroy(); if (k === 0) this.tweens.add({ targets: l.im, alpha: 0.95, duration: 420, ease: 'Back.easeOut' }); },
        });
      }
    });
    // Sin tanta luz adentro, queda pequeñita y se va por la ventana.
    this.tweens.add({ targets: this.rival.panza, alpha: 0, duration: 900 });
    this.tweens.add({
      targets: this.rival.caja, scale: 0.17, delay: 420, duration: 900, ease: 'Cubic.easeInOut',
      onComplete: () => {
        this.rival.posar('calma');
        this.vuelo = { t: 0 };
        this.tweens.add({ targets: this.vuelo, t: 1, duration: 1500, ease: 'Sine.easeIn' });
      },
    });
    this.time.delayedCall(2900, () => pantallaBoletin({
      r, piso: this.piso, mejora, anterior, pago, tienes: partida.monedas,
      alRepetir: () => this.irA('Duelo', { piso: this.piso.id, directo: true }),
      alFaro: () => this.irA('Faro', { vista: 'mapa', encender: anterior ? null : this.piso.id }),
      alMeta: (meta) => this.irA('Faro', { vista: 'mapa', tienda: { seccion: DONDE[meta.tipo], probar: meta.claves } }),
    }));
  }

  derrota(r) {
    const pago = cobrarDuelo(r);
    ponerMusica(null);
    suena.pierde();
    vibrar([120, 60, 120]);
    this.tablero.guardar();
    this.tweens.add({ targets: this.oscuridad, alpha: 1, duration: 700 });
    this.tweens.add({ targets: this.cuerpoHeroe, scaleY: 0.9, duration: 300 });
    this.tweens.killTweensOf(this.brazo); // por si venía de lanzar un hechizo
    this.tweens.add({ targets: this.brazo, rotation: 2.3, duration: 420, ease: 'Bounce.easeOut' });
    this.tweens.add({ targets: this.luzMano, alpha: 0, duration: 420 });
    this.time.delayedCall(1300, () => pantallaBoletin({
      r, piso: this.piso, pago, tienes: partida.monedas,
      alRepetir: () => this.irA('Duelo', { piso: this.piso.id, directo: true }),
      alFaro: () => this.irA('Faro', { vista: 'mapa' }),
      alMeta: (meta) => this.irA('Faro', { vista: 'mapa', tienda: { seccion: DONDE[meta.tipo], probar: meta.claves } }),
    }));
  }

  // ---------- Trazos ----------
  alTrazar(puntos) {
    this.tweens.killTweensOf(this.sombra);
    this.tweens.add({ targets: this.sombra, alpha: 0, duration: 260 });
    if (!this.enCurso) return;
    const r = reconocer(puntos, FIGURAS_DEL_DUELO);
    if (!r.figura) {
      this.trazador.deshacer(puntos);
      if (puntos.length < 5) return; // fue solo un toque
      this.combate.fallar();
      suena.falla();
      const [x, y] = puntos[Math.floor(puntos.length / 2)];
      this.letrero(x, y, r.motivo === 'corto' ? 'Muy corto' : 'No se entendió', { medida: 36, color: '#f3d9b8', sube: 50 });
      return;
    }
    const h = Object.values(HECHIZOS).find((x) => x.figura === r.figura);
    if (this.combate.estado.jugador.luz < this.combate.costo(h.id)) {
      this.trazador.deshacer(puntos);
      this.combate.lanzar(h.id, r.precision); // avisa que falta luz
      return;
    }
    this.trazador.transformar(puntos, h, r.precision, (sitio) => this.lanzar(h, r.precision, sitio));
  }

  atajo(id) {
    if (!this.enCurso || this.pausado || this.trazador.dibujando) return;
    const h = HECHIZOS[id];
    // Si la ficha descansa o falta luz, el combate lo avisa y no pasa nada más.
    const { luz, descanso } = this.combate.estado.jugador;
    if (descanso[id] > 0 || luz < this.combate.costo(id)) { this.combate.lanzar(id, ATAJO, { atajo: true }); return; }
    const y = this.rivalY + 250;
    const g = this.add.graphics({ lineJoin: 'round' }).setDepth(61);
    pintarLuz(g, figuraIdeal(h.figura, 360, y, 150), h.color);
    this.lanzar(h, ATAJO, { x: 360, y, alto: 150, g }, true);
  }

  lanzar(h, precision, sitio, esAtajo = false) {
    if (!this.enCurso) { sitio.g.destroy(); return; }
    this.sitio = sitio;
    const res = this.combate.lanzar(h.id, precision, { atajo: esAtajo });
    if (!res.ok) { sitio.g.destroy(); return; }
    suena.hechizo(h.id, precision);
    vibrar(precision > 0.85 ? 26 : 14);
    this.tablero.resaltar(null);
    if (!esAtajo) this.letrero(sitio.x, Math.max(this.bajoCartel + 92, sitio.y - sitio.alto * 0.5 - 20), `${Math.round(precision * 100)}%`, { medida: precision > 0.88 ? 54 : 42, color: h.css, sube: 56, ms: 780 });
    if (res.cadena >= 3) this.letrero(610, this.techoMando - 250, `Cadena ×${res.cadena}`, { medida: 34, color: '#ffe45c', sube: 36, ms: 760 });
    this.tweens.killTweensOf(this.brazo);
    this.brazo.setRotation(0.05);
    this.tweens.add({ targets: this.brazo, rotation: 0.62, delay: 170, duration: 420, ease: 'Sine.easeOut' });
    // En la oscuridad, cada hechizo alumbra un momento.
    if (this.combate.estado.rival.furioso) {
      this.tweens.killTweensOf(this.oscuridad);
      this.oscuridad.setAlpha(0.3);
      this.tweens.add({ targets: this.oscuridad, alpha: NOCHE, delay: 260, duration: 900 });
    }
  }

  al_chispa({ precision, mareado }) {
    const { g, x, y } = this.sitio;
    g.destroy();
    const h = HECHIZOS.chispa;
    const destino = { x: this.rival.caja.x, y: this.rival.caja.y + 24 };
    const n = precision > 0.88 ? 3 : precision > 0.6 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const v = this.add.graphics({ lineJoin: 'round' }).setDepth(51);
      pintarLuz(v, figuraIdeal('triangulo', 0, 0, 62 - i * 12, 24), h.color, 0.62);
      v.setPosition(x, y);
      const lado = (i - (n - 1) / 2) * 130;
      const c = new Phaser.Curves.QuadraticBezier(
        new Phaser.Math.Vector2(x, y),
        new Phaser.Math.Vector2((x + destino.x) / 2 + lado, (y + destino.y) / 2 + 40),
        new Phaser.Math.Vector2(destino.x, destino.y),
      );
      const k = { t: 0 };
      this.tweens.add({
        targets: k, t: 1, delay: i * 45, duration: 220, ease: 'Quad.easeIn',
        onUpdate: () => { const q = c.getPoint(k.t); v.setPosition(q.x, q.y).setRotation(k.t * 9); this.estela.emitParticleAt(q.x, q.y, 1); },
        onComplete: () => {
          v.destroy();
          this.estallido.explode(8 + Math.round(precision * 12), destino.x, destino.y);
          if (i === 0) { suena.impacto(precision > 0.85 || mareado); this.golpear(mareado); }
        },
      });
    }
  }

  // Reacción del enemigo a un golpe.
  golpear(fuerte) {
    this.rival.destello();
    this.golpeado = 1;
    this.sacudir(fuerte ? 0.011 : 0.005, fuerte ? 200 : 110);
    if (!MENOS_MOVIMIENTO) this.congelado = fuerte ? 0.09 : 0.045;
  }

  al_golpe({ dano, origen }) {
    const espera = { chispa: 225, companero: 420, eco: 200 }[origen] ?? 0;
    this.time.delayedCall(espera, () => {
      const c = this.rival.caja;
      // Hacia un lado, para que no se junte con el porcentaje del trazo.
      const lado = c.x + (Math.random() < 0.5 ? -1 : 1) * Phaser.Math.Between(120, 170);
      this.letrero(lado, Math.max(this.bajoCartel + 212, c.y - 40), String(dano), { medida: dano >= 20 ? 66 : 50, color: origen === 'chispa' ? '#ffe45c' : '#fffaf0', sube: 110 });
      this.visible.rival = this.combate.estado.rival.vida / this.datosRival.vida;
    });
  }

  al_halo({ precision }) {
    const { g, x, y } = this.sitio;
    const p = this.pechoHeroe;
    this.tweens.add({ targets: g, x: p.x - x, y: p.y - y, duration: 200, ease: 'Quad.easeIn', onComplete: () => {
      g.destroy();
      const o = this.brillo(p.x, p.y, 90, HECHIZOS.halo.color, 0.9).setDepth(27);
      this.tweens.add({ targets: o, scale: 2.1 + precision, alpha: 0, duration: 460, ease: 'Cubic.easeOut', onComplete: () => o.destroy() });
    } });
  }

  al_eco({ corta }) {
    const { g, x, y } = this.sitio;
    this.tweens.add({ targets: g, alpha: 0, duration: 200, onComplete: () => g.destroy() });
    for (let i = 0; i < 3; i++) this.ondas.push({ x, y, hx: this.rival.caja.x, hy: this.rival.caja.y, t: -i * 0.09, dura: 0.34, color: HECHIZOS.eco.color, r0: 40, r1: 190 });
    if (!corta) this.time.delayedCall(200, () => this.rival.destello(HECHIZOS.eco.color, 60));
  }

  al_descansa() { suena.sinLuz(); }

  al_sinLuz() {
    suena.sinLuz();
    this.tablero.temblarLuz();
    this.letrero(360, this.techoMando - 60, 'Espera a tener luz', { medida: 34, color: '#ffe45c', sube: 40 });
  }

  // ---------- Ataques ----------
  al_prepara({ ataque, dura }) {
    const h = HECHIZOS[ataque.respuesta];
    this.vistos[ataque.clave] = (this.vistos[ataque.clave] ?? 0) + 1;
    this.rival.posar(ataque.respuesta === 'eco' ? 'zumbido' : 'polvo');
    if (ataque.respuesta === 'eco') suena.preparaZumbido(dura / this.ritmo); else suena.preparaPolvo();
    this.tablero.avisar(ataque.nombre, ataque.respuesta === 'eco' ? 'Córtalo con Eco' : 'Cúbrete con Halo', h); // se queda hasta que sale el ataque
    if (this.vistos[ataque.clave] <= 3) this.tablero.resaltar(h.id);
  }

  al_lanza({ ataque }) {
    this.tablero.resaltar(null);
    this.tablero.callar();
    suena.cortaZumbido();
    const o = this.rival.caja;
    const p = this.pechoHeroe;
    const ms = ataque.vuelo * 1000;
    if (ataque.respuesta === 'eco') {
      for (let i = 0; i < 4; i++) this.ondas.push({ x: o.x, y: o.y, hx: p.x, hy: p.y, t: -i * 0.05, dura: ataque.vuelo + 0.12, color: 0xd06a86, r0: 60, r1: 170 });
      return;
    }
    for (let i = 0; i < 16; i++) {
      const m = this.pieza(o.x + Phaser.Math.Between(-190, 190), o.y + Phaser.Math.Between(-120, 90), 'mota')
        .setTint(Phaser.Utils.Array.GetRandom([0xf3cf9c, 0xe98b6a, 0xd99a84])).setScale(Phaser.Math.FloatBetween(0.7, 1.5)).setDepth(28);
      this.tweens.add({
        targets: m, x: p.x + Phaser.Math.Between(-46, 46), y: p.y + Phaser.Math.Between(-60, 60), angle: 240,
        delay: i * 5, duration: ms, ease: 'Quad.easeIn', onComplete: () => m.destroy(),
      });
    }
  }

  al_bloqueo({ justo }) {
    const p = this.pechoHeroe;
    suena.bloqueo(justo);
    this.magia.setParticleTint(HECHIZOS.halo.color);
    this.magia.explode(justo ? 26 : 14, p.x, p.y);
    this.letrero(p.x + 90, p.y - 120, justo ? '¡Justo a tiempo!' : 'Bloqueado', { medida: justo ? 42 : 34, color: '#8fe0c8' });
    this.descansarPose();
  }

  al_herida({ dano }) {
    const p = this.pechoHeroe;
    this.visible.vida = this.combate.estado.jugador.vida / REGLAS.vida;
    this.descansarPose();
    this.letrero(p.x + 40, p.y - 100, `−${dano}`, { medida: 54, color: '#ff9a7a' });
    if (dano < 6) return;
    suena.herida();
    vibrar(60);
    this.sacudir(0.013, 230);
    this.polvillo.explode(16, p.x, p.y);
    this.tweens.add({ targets: this.heroe, x: this.heroeX - 22, duration: 70, yoyo: true, ease: 'Quad.easeOut' });
    [this.cuerpoHeroe, this.manga].forEach((s) => s.setTint(0xff9a7a));
    this.time.delayedCall(150, () => [this.cuerpoHeroe, this.manga].forEach((s) => s.active && s.clearTint()));
  }

  descansarPose() { if (this.combate.estado.rival.fase !== 'mareado') this.rival.posar('calma'); }

  al_mareo() {
    suena.cortaZumbido();
    this.tablero.callar();
    this.tablero.resaltar('chispa');
    this.time.delayedCall(200, () => {
      suena.mareo();
      this.golpear(true);
      this.rival.posar('mareo');
      this.letrero(this.rival.caja.x, this.rival.caja.y - 150, '¡Mareada!', { medida: 54, color: '#ff9a7a', ms: 1100 });
    });
  }

  al_despierta() { this.tablero.resaltar(null); this.rival.posar('calma'); }

  al_furia() {
    suena.cortaZumbido();
    suena.furia();
    ponerTension(1);
    this.tablero.resaltar(null);
    this.tablero.avisar('Se tragó la luz', 'Tus trazos alumbran la sala', null, 2800);
    this.sacudir(0.012, 500);
    if (this.combate.estado.rival.fase !== 'mareado') this.rival.posar('calma');
    this.tweens.killTweensOf(this.oscuridad);
    this.tweens.add({ targets: this.oscuridad, alpha: NOCHE, duration: 800, ease: 'Cubic.easeIn' });
    this.tweens.add({ targets: this.rival.panza, scale: 1.7, alpha: 0.95, duration: 800 });
  }

  // ---------- Compañero ----------
  al_listo() {
    suena.listo();
    this.letrero(this.amigoX - 20, this.amigoY - 150, `¡${this.companero.poder}!`, { medida: 36, color: '#ffe45c', ms: 1300 });
  }

  al_companero({ tipo }) {
    suena.companero();
    vibrar([20, 40, 40]);
    const o = this.rival.caja;
    const p = this.pechoHeroe;
    this.magia.setParticleTint(this.companero.color);
    this.magia.explode(22, this.amigoX, this.amigoY - 50);
    this.letrero(360, this.techoMando - 330, this.companero.poder, { medida: 66, color: '#ffe45c', sube: 40, ms: 1100 });
    this.saltando = true;
    const destino = tipo === 'golpe' || tipo === 'freno' ? { x: o.x, y: o.y + 60 } : { x: p.x + 90, y: p.y + 20 };
    this.tweens.chain({
      targets: this.amigo,
      tweens: [
        { x: destino.x, y: destino.y, scale: tipo === 'golpe' ? 0.95 : 0.8, duration: 400, ease: 'Cubic.easeIn',
          onUpdate: () => this.magia.emitParticleAt(this.amigo.x, this.amigo.y - 40, 1),
          onComplete: () => {
            if (tipo === 'golpe') { this.magia.explode(40, o.x, o.y); this.estallido.explode(24, o.x, o.y); suena.impacto(true); this.golpear(true); }
            if (tipo === 'cura') { this.visible.vida = this.combate.estado.jugador.vida / REGLAS.vida; this.letrero(p.x, p.y - 60, `+${this.companero.efecto.valor}`, { medida: 60, color: '#8fe0c8', sube: 50 }); this.magia.explode(30, p.x, p.y); }
            if (tipo === 'freno') { this.magia.explode(40, o.x, o.y); this.letrero(o.x, o.y - 130, '¡Va lenta!', { medida: 44, color: '#ffd2a8', ms: 1100 }); }
            if (['coraza', 'suave', 'fogata'].includes(tipo)) this.magia.explode(34, p.x, p.y);
          } },
        { x: this.amigoX, y: this.amigoY, scale: 0.72, delay: 120, duration: 460, ease: 'Sine.easeInOut', onComplete: () => { this.saltando = false; } },
      ],
    });
  }

  // ---------- Cada cuadro ----------
  update(_, ms) {
    if (this.pausado) return;
    const real = Math.min(ms, 50) / 1000;
    if (this.congelado > 0) { this.congelado -= real; return; }
    const dt = this.trazador.dibujando ? real * LENTO : real;
    this.t += dt;
    if (this.enCurso) this.combate.actualizar(dt);
    this.moverCielo(dt);

    const { jugador: j, rival: r } = this.combate.estado;
    this.golpeado = Math.max(0, this.golpeado - real * 4.5);
    this.moverRival(dt, r);
    this.pintarAviso(r);
    this.pintarEscudo(j);
    this.pintarOndas(real);

    // Quien dibuja lleva su luz: el hueco sigue al dedo o vuelve al estudiante.
    if (this.oscuridad.alpha > 0) {
      const meta = this.trazador.dibujando ? { x: this.trazador.punta.x, y: this.trazador.punta.y } : { x: this.pechoHeroe.x + 60, y: this.pechoHeroe.y - 20 };
      const k = Math.min(1, real * 7);
      this.oscuridad.x += (meta.x - this.oscuridad.x) * k;
      this.oscuridad.y += (meta.y - this.oscuridad.y) * k;
    }
    this.cuerpoHeroe.scaleX = 1 + 0.008 * Math.sin(this.t * 2.6);
    if (!this.saltando) {
      this.amigo.y = this.amigoY - Math.abs(Math.sin(this.t * 2.4)) * 7;
      const listo = j.carga >= REGLAS.cargaMax;
      this.luzAmigo.setAlpha(listo ? 0.5 + 0.25 * Math.sin(this.t * 7) : 0);
    }
    if (this.accesorios.espalda === 'globo') this.heroe.y = this.pies - 7 - 7 * Math.sin(this.t * 1.9);
    this.tablero.pintar({ rival: this.visible.rival, vida: this.visible.vida, luz: j.luz / REGLAS.luz, carga: j.carga / REGLAS.cargaMax, costo: this.combate.costo, descanso: j.descanso });
  }

  moverRival(dt, r) {
    const { caja } = this.rival;
    this.rival.mover(this.t, dt);
    if (this.vuelo) {
      // Se va por la ventana, ya inofensiva.
      const { t } = this.vuelo;
      caja.setPosition(this.rivalX + Math.sin(t * 9) * 70 + t * 40, this.rivalY + 40 - t * 260).setScale(0.17 * (1 - t * 0.75)).setRotation(Math.sin(t * 9) * 0.3);
      this.sombraRival.setAlpha(0);
      this.lucesRival.forEach((l) => l.setAlpha(0));
      return;
    }
    const mareo = this.rival.pose === 'mareo';
    const vive = r.fase !== 'vencido';
    const y = this.rivalY + (mareo ? 46 : Math.sin(this.t * 1.7) * 17) - (this.entrada ?? 0) * 620;
    const x = this.rivalX + (mareo ? Math.sin(this.t * 5) * 9 : Math.sin(this.t * 0.83) * 34) + this.golpeado * 16 * Math.sin(this.t * 70);
    caja.setPosition(x, y - this.golpeado * 12).setRotation(mareo ? 0.1 * Math.sin(this.t * 3) : 0.03 * Math.sin(this.t * 0.83));
    if (vive) caja.setScale(ESCALA_RIVAL * (1 + this.golpeado * 0.05));
    this.sombraRival.setPosition(x, this.ySuelo + 74).setAlpha(0.34);
    const noche = vive ? this.oscuridad.alpha / NOCHE : 0;
    const [panza, ...ojos] = this.lucesRival;
    panza.setPosition(x, caja.y + 56).setAlpha(noche * (0.62 + 0.14 * Math.sin(this.t * 4)));
    ojos.forEach((o, i) => o.setPosition(x + (i ? 21 : -21), caja.y - 37).setAlpha(mareo ? 0 : noche * 0.75));
    if (vive && this.rival.pose === 'polvo' && Math.random() < 0.5) this.polvillo.emitParticleAt(x + Phaser.Math.Between(-210, 210), y + Phaser.Math.Between(-130, 90), 1);
  }

  // Anillo que se cierra alrededor del enemigo mientras prepara un ataque.
  pintarAviso(r) {
    const g = this.gAviso.clear();
    if (r.fase === 'mareado') {
      const c = this.rival.caja;
      for (let i = 0; i < 4; i++) {
        const a = this.t * 4 + (i * Math.PI) / 2;
        g.fillStyle(0xffe45c, 0.95).fillCircle(c.x + Math.cos(a) * 92, c.y - 150 + Math.sin(a) * 24, 8 + Math.sin(a) * 3);
      }
      return;
    }
    if (r.fase !== 'prepara') return;
    const h = HECHIZOS[r.ataque.respuesta];
    const queda = Phaser.Math.Clamp(r.t / r.dura, 0, 1);
    const { x, y } = this.rival.caja;
    const radio = 226;
    g.lineStyle(9, COLOR.tinta, 0.42).strokeCircle(x, y, radio);
    g.lineStyle(13, h.color, 1).beginPath();
    g.arc(x, y, radio, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * queda, false);
    g.strokePath();
    g.lineStyle(5, h.color, 0.35 + (1 - queda) * 0.5).strokeCircle(x, y, radio + 130 * queda + 12);
  }

  pintarEscudo(j) {
    const g = this.gEscudo.clear();
    const { x, y } = this.pechoHeroe;
    this.pintarAmparo(g, j, x, y);
    if (!j.escudo) return;
    const e = j.escudo;
    const nace = Math.min(1, e.edad / 0.22);
    const fin = Math.min(1, e.t / 0.5);
    const color = e.total ? 0xffd2a8 : HECHIZOS.halo.color;
    const r = (128 + 4 * Math.sin(this.t * 6)) * (0.6 + 0.4 * nace);
    g.fillStyle(color, 0.17 * fin).fillCircle(x, y, r);
    g.lineStyle(20, color, 0.16 * fin).strokeCircle(x, y, r);
    g.lineStyle(6, 0xfffef0, 0.9 * fin).strokeCircle(x, y, r);
    g.lineStyle(9, color, 0.95 * fin).beginPath();
    g.arc(x, y, r + 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (e.t / e.dura), false);
    g.strokePath();
  }

  // Lo que dejan Lana y Lumbre: nubecitas que faltan por gastar, o brasas mientras dura la fogata.
  pintarAmparo(g, j, x, y) {
    for (let i = 0; i < j.suave; i++) {
      const a = this.t * 1.6 + (i * Math.PI * 2) / 3;
      const nx = x + Math.cos(a) * 112;
      const ny = y - 20 + Math.sin(a) * 40;
      g.fillStyle(0xffffff, 0.95).fillCircle(nx, ny, 17).fillCircle(nx - 17, ny + 6, 12).fillCircle(nx + 17, ny + 6, 12);
    }
    if (j.gratis > 0) {
      for (let i = 0; i < 6; i++) {
        const k = (this.t * 0.9 + i / 6) % 1;
        g.fillStyle(i % 2 ? 0xffc04a : 0xff8a3d, 0.9 * (1 - k)).fillCircle(x + Math.sin(i * 2.4 + k * 5) * 90, y + 90 - k * 230, 11 * (1 - k * 0.6));
      }
    }
  }

  pintarOndas(dt) {
    const g = this.gOndas.clear();
    this.ondas = this.ondas.filter((o) => {
      o.t += dt;
      if (o.t < 0) return true;
      const k = o.t / o.dura;
      if (k >= 1) return false;
      const x = o.x + (o.hx - o.x) * k;
      const y = o.y + (o.hy - o.y) * k;
      g.lineStyle(12 * (1 - k * 0.6), o.color, 0.9 * (1 - k * 0.7)).strokeCircle(x, y, o.r0 + (o.r1 - o.r0) * k);
      return true;
    });
  }
}
