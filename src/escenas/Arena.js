import { ANCHO, Base, COLOR, MENOS_MOVIMIENTO, NITIDEZ, Phaser } from './Base.js';
import { pintarLuz, Trazador } from './trazador.js';
import { cargarMagos, cargarPersonaje } from '../arte/cargar.js';
import { PUNTA_DE_FRENTE } from '../arte/vestuario.js';
import { callarDialogo, conversar, quitar } from '../interfaz/capa.js';
import { foto, nombreDe, pantallaResultado, pantallaRivales, presentar, yoMago } from '../interfaz/arena.js';
import { tableroDuelo } from '../interfaz/duelo.js';
import { pantallaAjustes } from '../interfaz/inicio.js';
import { pantallaAmigo, pantallaResultadoAmigo, ponerGestos, porQueSeCerro } from '../interfaz/sala.js';
import { DONDE } from '../interfaz/tienda.js';
import { COMPANEROS } from '../datos/companeros.js';
import { GESTOS } from '../datos/gestos.js';
import { HECHIZOS } from '../datos/hechizos.js';
import { rivalesPara, rivalSorpresa } from '../datos/rivales.js';
import { reglasDe, VARITAS } from '../datos/varitas.js';
import { crearBot, NIVELES } from '../nucleo/bot.js';
import { crearDueloEnLinea } from '../nucleo/enlinea.js';
import { abandonarMago, cobrarMago, guardarPartida, misHechizos, partida } from '../nucleo/guardado.js';
import { calificarDuelo, crearDuelo, PVP } from '../nucleo/pvp.js';
import { abrirSala, crearCodigo, enlaceSala } from '../nucleo/red.js';
import { buscarSitio, cajaLetrero } from '../nucleo/sitio.js';
import { ponerMusica, ponerTension, suena, vibrar } from '../nucleo/sonido.js';
import { figuraIdeal, reconocer } from '../nucleo/trazos.js';

const LENTO = 0.6; // velocidad del mundo mientras se dibuja; en el choque no hay ayuda
const ATAJO = 0.3; // precisión fija al tocar una ficha
const porFigura = (figura) => Object.values(HECHIZOS).find((h) => h.figura === figura);
const ROJIZO = 0xff8f9a; // la luz del rival, para distinguirla de la tuya
const VERDOSO = 0x7fe8b0; // y la tuya en los choques

// Rayo de luz trenzado entre dos puntos. "t" lo hace ondular.
function pintarRayo(g, x0, y0, x1, y1, color, t, grueso = 1) {
  const largo = Math.hypot(x1 - x0, y1 - y0);
  if (largo < 4) return;
  const ux = (x1 - x0) / largo;
  const uy = (y1 - y0) / largo;
  for (const [w, alfa] of [[92, 0.1], [66, 0.16], [44, 0.26], [27, 0.7]]) g.lineStyle(w * grueso, color, alfa).lineBetween(x0, y0, x1, y1);
  for (const [ancho, vueltas, fase, w] of [[25, 0.042, 0, 5], [25, 0.042, Math.PI, 5], [42, 0.027, 1.3, 2.6], [42, 0.027, 4.4, 2.6]]) {
    const p = [];
    const n = Math.max(8, Math.round(largo / 13));
    for (let i = 0; i <= n; i++) {
      const d = (largo * i) / n;
      const a = ancho * grueso * Math.sin(d * vueltas - t * 9 + fase) * Math.sin((Math.PI * i) / n) ** 0.6;
      p.push({ x: x0 + ux * d - uy * a, y: y0 + uy * d + ux * a });
    }
    g.lineStyle((w + 6) * grueso, color, 0.62).strokePoints(p, false);
    g.lineStyle(w * grueso * 0.62, 0xfffef0, 0.95).strokePoints(p, false);
  }
  g.lineStyle(10 * grueso, 0xfffef0, 1).lineBetween(x0, y0, x1, y1);
}

// Duelo de magos en la azotea. Las reglas están en nucleo/pvp.js y el rival lo mueve nucleo/bot.js,
// o un amigo desde su teléfono (nucleo/enlinea.js). Entre dos personas el tiempo no se detiene:
// ni pausa ni cámara lenta.
export class Arena extends Base {
  constructor() { super('Arena'); }

  // Con "rival" entra directo al duelo (revancha); sin él, primero se elige. "verHechizos"
  // abre la ventana de los hechizos (al volver de aprender uno). Para retar a un amigo: "codigo"
  // entra a esa sala, "aviso" abre la pantalla de salas con ese texto, y "sala" con "ronda" es
  // la revancha.
  create({ rival = null, elegido = 0, verHechizos = false, codigo = null, aviso = '', sala = null, ronda = 1 } = {}) {
    this.preparar();
    this.vuelta = (this.vuelta ?? 0) + 1; // la escena se reutiliza: así se sabe si algo es de la vez anterior
    this.sala = sala;
    this.ronda = ronda;
    this.pasaSala = false; // la sala sigue abierta al reiniciar la escena
    this.enLinea = false;
    this.empezo = false;
    this.porque = null;
    this.amigos = null;
    this.gestos = null;
    this.final = null;
    this.pregunta = null;
    this.bot = null;
    this.t = 0;
    this.rival = null;
    this.duelo = null;
    this.tablero = null;
    this.trazador = null;
    this.enCurso = false;
    this.pausado = false;
    this.congelado = 0;
    this.elegido = elegido;
    this.vistos = {};
    this.vuelos = new Map();
    this.ondas = [];
    this.cintas = [];
    // La escena se reutiliza: nada del duelo anterior se queda a medias.
    this.saltando = false;
    this.saltaRival = false;
    this.vencido = false;
    this.remate = null;
    this.empujon = 0;
    this.segundos = null;
    this.armarFondo();
    this.colocar();
    this.aparecer();
    this.alOcultar = () => { if (this.sala) this.ausentar(document.hidden); else if (document.hidden) this.pausar(); };
    this.alCerrar = () => this.sala?.salir();
    document.addEventListener('visibilitychange', this.alOcultar);
    window.addEventListener('pagehide', this.alCerrar);
    if (sala?.estado === 'cerrada') { this.sala = null; this.retar({ aviso: porQueSeCerro(sala.motivo, { nombre: sala.otro.nombre }) }); }
    else if (rival) this.entrar(rival);
    else if (codigo || aviso) this.retar({ codigo, aviso });
    else this.elegir(verHechizos);
  }

  alSalir() {
    document.removeEventListener('visibilitychange', this.alOcultar);
    window.removeEventListener('pagehide', this.alCerrar);
    clearTimeout(this.relojGrito);
    this.trazador?.soltar();
    if (!this.pasaSala) this.dejarSala();
    suena.cortaChoque();
  }

  // ---------- Fondo ----------
  armarFondo() {
    this.cielo = this.pieza(0, 0, 'cielo-noche', 0, 0);
    this.estrellas = this.pieza(0, 0, 'estrellas', 0, 0).setDepth(0.05);
    this.luna = [this.brillo(508, 0, 210, 0xffe0b0, 0.55), this.add.circle(508, 0, 74, 0xfff3d6)].map((x) => x.setDepth(0.1));
    this.nubes = [
      { clave: 'nube-larga', x: 90, dy: -330, escala: 0.62, alfa: 0.3, v: 6 },
      { clave: 'nube-larga', x: 560, dy: -260, escala: 0.8, alfa: 0.38, v: 9 },
      { clave: 'nube-chica', x: 300, dy: -190, escala: 0.8, alfa: 0.5, v: 12 },
    ].map((n) => ({ ...n, im: this.pieza(n.x, 0, n.clave).setScale(n.escala).setAlpha(n.alfa).setTint(0xffc9b8).setDepth(0.3) }));
    const mar = (clave, tono, hondo) => [0, 1].map((i) => this.pieza(i * 1080, 0, clave, 0, 0).setTint(tono).setDepth(hondo));
    this.lejos = mar('mar-lejos', 0xd9a0b0, 1);
    this.cerca = mar('mar-cerca', 0xffd9c8, 1.5);
    this.piso = this.pieza(0, 0, 'azotea', 0, 0).setDepth(3);
    this.faroles = [44, 676].map((x) => ({ poste: this.pieza(x, 0, 'farol', 0.5, 452 / 460).setDepth(3.5), luz: this.brillo(x, 0, 120, 0xffb14a, 0.6).setDepth(3.6) }));
  }

  get techo() { return this.techoMando ?? this.alto - 330; }

  colocar() {
    const h = this.alto;
    const marco = document.getElementById('marco').getBoundingClientRect();
    const u = marco.width / ANCHO;
    if (this.tablero) {
      const mando = this.tablero.mando.getBoundingClientRect();
      this.techoMando = u > 0 && mando.height > 0 ? h - mando.height / u : h - 330;
    }
    const T = this.techo;
    // El borde de la azotea queda a la mitad de lo que deja libre el tablero.
    this.yPiso = Math.round(T * 0.5);
    this.cielo.setDisplaySize(ANCHO, this.yPiso / 0.62);
    this.luna.forEach((x) => { x.y = Math.max(170, this.yPiso * 0.42); });
    this.nubes.forEach((n) => { n.im.y = Math.max(60, this.yPiso + n.dy * (T / 1226)); });
    this.lejos.forEach((m) => { m.y = this.yPiso - 236; });
    this.cerca.forEach((m) => { m.y = this.yPiso - 118; });
    this.piso.y = this.yPiso - 12;
    this.faroles.forEach((f) => { f.poste.setY(this.yPiso + 150).setScale(0.86); f.luz.y = this.yPiso - 130; });
    if (!this.duelo) return;
    // El rival, de frente y al fondo; quien juega, grande y de espaldas, tapado por el tablero.
    const k = Phaser.Math.Clamp(T / 1226, 0.66, 1);
    this.pieRival = this.yPiso + 58 * k;
    this.eRival = Math.min(0.98, (this.pieRival - 118) / 440);
    this.xRival = 486;
    this.magoRival.setPosition(this.xRival, this.pieRival).setScale(this.eRival);
    this.sombraRival.setPosition(this.xRival, this.pieRival - 4).setScale(this.eRival);
    this.eHeroe = 0.62 + 0.88 * k;
    this.xHeroe = 100 + 62 * k;
    this.pieHeroe = T - 217 * this.eHeroe + 336 * this.eHeroe;
    this.heroe.setPosition(this.xHeroe, this.pieHeroe).setScale(this.eHeroe);
    this.xAmigo = 634;
    this.yAmigo = T - 26;
    this.amigo.setPosition(this.xAmigo, this.yAmigo).setScale(0.62 + 0.2 * k);
    this.amigoRival.setPosition(this.xRival + 148 * this.eRival, this.pieRival + 16).setScale(0.44 * k);
    // Lo que dibuja el rival se ve a su lado y siempre por debajo del cartel.
    const pausa = this.tablero.raiz.querySelector('#pausa').getBoundingClientRect();
    const muesca = u > 0 && pausa.height > 0 ? (pausa.top - marco.top) / u - 24 : 0;
    const alto = 128 * this.eRival;
    this.sitioTrazo = { x: Math.max(80, this.xRival - 206 * this.eRival), y: Math.max(this.pieRival - 300 * this.eRival, muesca + 280 + alto / 2), alto };
    this.guia = { x: 480, y: (this.pieRival + T) / 2 - 10, alto: Math.min(212, (T - this.pieRival) * 0.52) };
    if (this.duelo.estado.choque) this.ponerGuia(this.duelo.estado.choque.pide.yo);
  }

  // Puntos que usan los hechizos.
  get pecho() { return { x: this.xHeroe + 14, y: this.techo - 78 * this.eHeroe }; }
  get pechoRival() { return { x: this.xRival, y: this.pieRival - 190 * this.eRival }; }
  get puntaRival() { return { x: this.xRival - (PUNTA_DE_FRENTE.x - 150) * this.eRival, y: this.magoRival.y - (424 - PUNTA_DE_FRENTE.y) * this.eRival }; }
  get punta() {
    const a = this.brazo.rotation;
    const [lx, ly] = [92, -205];
    return { x: this.heroe.x + (38 + lx * Math.cos(a) - ly * Math.sin(a)) * this.eHeroe, y: this.heroe.y + (-206 + lx * Math.sin(a) + ly * Math.cos(a)) * this.eHeroe };
  }

  // ---------- Elegir y presentar ----------
  elegir(verHechizos = false) {
    ponerMusica('faro');
    pantallaRivales({
      rivales: rivalesPara(partida.personaje),
      elegido: this.elegido,
      verHechizos,
      alElegir: (rival, i) => { this.elegido = i; this.entrar(rival ?? rivalSorpresa(partida.personaje)); },
      alVolver: () => this.irA('Faro', { vista: 'mapa' }),
      alAprender: (i) => this.irA('Salon', { desdeArena: { elegido: i } }),
      alAmigo: () => this.retar(),
    });
  }

  // ---------- Retar a un amigo ----------
  retar({ codigo = null, aviso = '' } = {}) {
    ponerMusica('faro');
    this.amigos = pantallaAmigo({
      alAbrir: () => this.conectar(crearCodigo(), true),
      alEntrar: (c) => this.conectar(c, false),
      alCancelar: () => this.dejarSala(),
      alVolver: () => { this.dejarSala(); this.amigos = null; this.elegir(); },
    });
    if (codigo) this.conectar(codigo, false); else if (aviso) this.amigos.avisar(aviso);
  }

  conectar(codigo, anfitrion) {
    this.dejarSala();
    const ficha = { ...yoMago(), nombre: partida.nombre, companero: partida.companero, hechizos: misHechizos() };
    let sala = null;
    try {
      // Lo que pasa en la sala llega a los métodos "sala_...", igual que lo del duelo a "al_...".
      sala = abrirSala({ codigo, anfitrion, ficha, avisar: (tipo, d) => { if (sala && this.sala === sala) this[`sala_${tipo}`]?.(d); } });
    } catch (error) {
      console.error(error);
      this.amigos.avisar('Este navegador no puede abrir salas. Actualízalo o prueba con otro.');
      return;
    }
    this.sala = sala;
    if (document.hidden) sala.ausente(true);
    if (anfitrion) this.amigos.esperar(codigo, enlaceSala(codigo, location.href)); else this.amigos.buscar(codigo);
  }

  // Irse de la sala por decisión propia: desde aquí ya no interesa lo que avise.
  dejarSala() {
    const { sala } = this;
    this.sala = null;
    sala?.salir();
  }

  // Al cambiar de aplicación, el otro espera.
  ausentar(si) {
    if (si) this.soltarDedo();
    this.sala.ausente(si);
  }

  soltarDedo() {
    if (!this.trazador) return;
    if (this.trazador.dibujando) { this.trazador.soltar(); this.duelo.soltarTrazo('yo'); }
    this.tweens.killTweensOf(this.sombra);
    this.sombra.setAlpha(0);
  }

  get suNombre() { return this.sala?.otro?.nombre ?? (this.rival ? nombreDe(this.rival) : 'Tu amigo'); }

  sala_juntos({ otro }) {
    const { sala } = this;
    suena.listo();
    vibrar([30, 40, 30]);
    this.amigos.llego(otro);
    this.time.delayedCall(1100, () => {
      if (this.sala !== sala || !this.amigos) return;
      this.amigos.cerrar();
      this.amigos = null;
      this.entrar(otro);
    });
  }

  sala_cerrada({ motivo }) {
    const porque = porQueSeCerro(motivo, { codigo: this.sala.codigo, nombre: this.suNombre });
    if (this.amigos) { this.sala = null; this.amigos.avisar(porque); return; }
    if (this.final) { this.final.cerroSala(porque); return; }
    if (this.duelo?.estado.terminado) return; // ya se sabe quién ganó: el resultado verá que se cerró
    if (this.empezo) {
      this.porque = motivo;
      this.duelo.abandonar(motivo === 'seFue' ? 'rival' : 'yo');
      return;
    }
    // Todavía no empezaban: de vuelta a las salas.
    this.sala = null;
    callarDialogo();
    this.irA('Arena', { aviso: porque, elegido: this.elegido });
  }

  sala_inquieto() {
    if (!this.duelo || this.duelo.estado.terminado) return;
    this.soltarDedo();
    this.trazador.activo = false;
    this.borrarTrazoRival();
    suena.cortaChoque();
    this.esperar();
  }

  sala_vuelve() {
    if (!this.enCurso) return; // todavía no empezaban: el letrero se quita al empezar
    this.esperar(false);
    this.trazador.activo = true;
    const { choque } = this.duelo.estado;
    if (choque) suena.choque(choque.t);
    this.gritar('¡Sigan!', { ms: 800 });
  }

  // Letrero de que falta el otro.
  esperar(si = true) {
    const caja = this.tablero.raiz.querySelector('.espera-red');
    caja.hidden = !si;
    if (!si) return;
    caja.querySelector('b').textContent = `Esperando a ${this.suNombre}`;
    caja.querySelector('small').textContent = this.empezo ? 'El duelo se detuvo. Si no vuelve, ganas tú.' : 'Ya casi empiezan.';
  }

  mandarGesto(id) {
    if (!this.sala?.gesto(id)) return false;
    if (!this.final) this.letrero(this.pecho.x + 150, this.pecho.y - 150, GESTOS[id], { medida: 40, color: '#fffaf0', sube: 60, ms: 1500 });
    return true;
  }
  sala_gesto({ gesto }) {
    if (this.final) this.final.dice(GESTOS[gesto]);
    else if (this.duelo) { suena.pasa(); this.letrero(this.xRival - 90, this.pieRival - 340 * this.eRival, GESTOS[gesto], { medida: 44, color: '#ffd9e0', sube: 60, ms: 1700 }); }
  }

  sala_revancha() {
    if (this.final && this.sala.suRevancha === this.ronda + 1) this.final.quiereOtra();
    this.verRevancha();
  }
  // Empieza cuando los dos la pidieron.
  verRevancha() {
    const ronda = this.ronda + 1;
    if (!this.pidio || this.saliendo || this.sala?.estado === 'cerrada' || this.sala?.suRevancha !== ronda) return;
    this.final.cerrar();
    this.pasaSala = true;
    this.irA('Arena', { rival: this.rival, sala: this.sala, ronda, elegido: this.elegido });
  }

  async entrar(rival) {
    this.rival = rival;
    this.enLinea = Boolean(this.sala);
    const { vuelta } = this;
    const sigue = () => this.vuelta === vuelta && this.scene.isActive() && !this.saliendo;
    const yo = yoMago();
    ponerMusica('arena');
    suena.versus();
    // Las texturas se preparan mientras se ve la presentación. Quien juega se ve más grande aquí.
    await Promise.all([
      presentar(rival, yo),
      cargarMagos(this.textures, NITIDEZ, { 'rival-frente': rival }),
      cargarPersonaje(this.textures, NITIDEZ * 1.35, yo.id, yo.ropa, yo),
    ]).catch((error) => console.error(error));
    if (!sigue()) return;
    this.armar(yo);
    await this.explicar();
    if (!sigue()) return;
    if (!this.enLinea) { this.empezar(); return; }
    // Empieza cuando los dos están listos: ver "al_empieza".
    this.duelo.listo();
    this.time.delayedCall(600, () => { if (!this.empezo && !this.saliendo) this.esperar(); });
  }

  // La primera vez, la maestra cuenta lo que cambia contra otro mago.
  async explicar() {
    if (partida.sabeDuelo) return;
    // Habla solo de los hechizos que se llevan.
    const llevo = (x) => this.hechizos.includes(x);
    await conversar([
      ['ocre', `Otro mago no es una polilla: también se cubre. ${llevo('prisma') ? 'Prisma, un cuadrado, le rompe el Halo.' : 'Si lo ves dentro de un Halo, guarda tu Chispa.'}`],
      ['ocre', `${this.enLinea ? 'Cuando su varita se enciende, está dibujando. Si te manda un triángulo,' : 'Mira su varita. Si dibuja un triángulo,'} ${llevo('halo') ? 'cúbrete con Halo… o respóndele' : 'respóndele'} con otra Chispa.`],
      ['ocre', 'Si las dos Chispas chocan, traza lo que aparezca, limpio y seguido. La luz se va contra quien dibuja peor.'],
    ]);
    if (this.saliendo) return; // el amigo se fue y no terminó de leer
    guardarPartida({ sabeDuelo: true });
  }

  armar(yo) {
    this.yo = yo;
    this.companero = COMPANEROS[partida.companero];
    this.suCompanero = COMPANEROS[this.rival.companero];
    this.varita = VARITAS[yo.varita];
    this.suVarita = VARITAS[this.rival.varita];
    this.hechizos = misHechizos();
    this.figuras = this.hechizos.map((id) => HECHIZOS[id].figura);

    // Rival
    this.sombraRival = this.add.ellipse(0, 0, 220, 34, 0x04191c, 0.5).setDepth(9);
    this.dibujoRival = this.pieza(0, 0, 'rival-frente', 0.5, 424 / 440).setFlipX(true);
    this.luzRival = this.brillo(-(PUNTA_DE_FRENTE.x - 150), -(424 - PUNTA_DE_FRENTE.y), 56, this.suVarita.color, 0.6);
    this.magoRival = this.add.container(0, 0, [this.dibujoRival, this.luzRival]).setDepth(10);
    this.amigoRival = this.pieza(0, 0, this.suCompanero.id, 0.5, 0.92).setDepth(10.5).setFlipX(true);

    // Quien juega
    this.palo = this.pieza(58, -88, 'heroe-varita', 0.5, 262 / 330).setScale(0.55).setRotation(0.28);
    this.manga = this.pieza(0, 0, 'heroe-brazo', 26 / 140, 160 / 190);
    this.luzMano = this.brillo(92, -205, 34, this.varita.color, 0.7);
    this.brazo = this.add.container(38, -206, [this.palo, this.manga, this.luzMano]).setRotation(0.2);
    this.cuerpo = this.pieza(0, 0, 'heroe-espalda', 0.5, 336 / 350);
    this.heroe = this.add.container(0, 0, [this.brazo, this.cuerpo]).setDepth(24);
    this.amigo = this.pieza(0, 0, this.companero.id, 0.5, 0.92).setDepth(23);
    this.luzAmigo = this.brillo(0, 0, 100, this.companero.color, 0).setDepth(22);

    this.gTrazoRival = this.add.graphics({ lineJoin: 'round' }).setDepth(20);
    this.luzTrazo = this.brillo(0, 0, 40, 0xffffff, 0.9).setDepth(21).setVisible(false);
    this.gEscudos = this.add.graphics().setDepth(26);
    this.gOndas = this.add.graphics().setDepth(27);
    this.gRayo = this.add.graphics().setDepth(29);
    this.luzBola = this.brillo(0, 0, 250, 0xffe9a0, 0.6).setDepth(30).setVisible(false);
    this.rayosBola = this.pieza(0, 0, 'rayos').setTint(0xfff3a3).setBlendMode(Phaser.BlendModes.ADD).setDepth(30.5).setVisible(false);
    this.bola = this.pieza(0, 0, 'lente').setDepth(31).setVisible(false);
    this.gGuia = this.add.graphics().setDepth(28);
    this.luzGuia = this.brillo(0, 0, 38, COLOR.limon, 0.9).setDepth(28.5).setVisible(false);
    this.sombra = this.add.rectangle(-60, -60, ANCHO + 120, 2000, COLOR.tinta).setOrigin(0).setAlpha(0).setDepth(45);
    this.destello = this.add.rectangle(-60, -60, ANCHO + 120, 2000, 0xfff6d0).setOrigin(0).setAlpha(0).setDepth(70);

    const polvo = (extra) => this.add.particles(0, 0, 'mota', { emitting: false, blendMode: 'ADD', ...extra });
    this.estallido = polvo({ lifespan: { min: 320, max: 820 }, speed: { min: 90, max: 520 }, scale: { start: 1.05, end: 0 }, rotate: { min: 0, max: 180 }, tint: [0xfff3a3, 0xffe45c, 0xffffff] }).setDepth(50);
    this.estela = polvo({ lifespan: 380, speed: { min: 6, max: 60 }, scale: { start: 0.75, end: 0 }, tint: [0xfff3a3, 0xffffff] }).setDepth(49);
    this.magia = polvo({ lifespan: { min: 400, max: 900 }, speed: { min: 60, max: 340 }, scale: { start: 0.9, end: 0 }, tint: 0xffffff }).setDepth(50);
    this.polvillo = this.add.particles(0, 0, 'punto', { emitting: false, lifespan: { min: 500, max: 1000 }, speed: { min: 20, max: 150 }, scale: { start: 0.7, end: 0.1 }, alpha: { start: 0.85, end: 0 }, tint: [0xffb0a0, 0xffd9c8, 0xd98a94] }).setDepth(15);

    this.tablero = tableroDuelo({
      rival: { nombre: nombreDe(this.rival) },
      salida: this.enLinea,
      companero: this.companero,
      nombre: partida.nombre,
      hechizos: this.hechizos,
      retratos: { rival: foto(this.rival), yo: foto(yo) },
      alPausar: () => this.pausar(),
      alCompanero: () => { if (this.enCurso && !this.pausado) this.duelo.llamarCompanero('yo'); },
      alAtajo: (id) => this.atajo(id),
    });
    this.tablero.raiz.insertAdjacentHTML('beforeend', '<div class="medidor" hidden aria-hidden="true"><i></i><b></b></div><div class="grito" hidden></div><span class="reloj" aria-hidden="true"></span>');
    if (this.enLinea) {
      this.tablero.raiz.insertAdjacentHTML('beforeend', '<div class="espera-red" role="status" hidden><i aria-hidden="true"></i><b></b><small></small></div>');
      this.gestos = ponerGestos(this.tablero, (id) => this.mandarGesto(id));
    }
    this.medidor = this.tablero.raiz.querySelector('.medidor');
    this.reloj = this.tablero.raiz.querySelector('.reloj');

    this.trazador = new Trazador(this, {
      color: this.varita.color,
      zona: () => ({ arriba: 112, abajo: this.techo - 6 }),
      alEmpezar: () => {
        this.gestos?.cerrar();
        if (this.duelo.estado.choque) return;
        if (this.enLinea) this.duelo.trazar('yo', null); // para que el otro vea que estás dibujando
        this.tweens.killTweensOf(this.sombra);
        this.tweens.add({ targets: this.sombra, alpha: this.enLinea ? 0.24 : 0.42, duration: 130 });
      },
      alTerminar: (p) => this.alTrazar(p),
    });
    this.trazador.activo = false;

    const magos = {
      yo: { varita: reglasDe(yo.varita), companero: this.companero, hechizos: this.hechizos },
      rival: { varita: reglasDe(this.rival.varita), companero: this.suCompanero, hechizos: this.rival.hechizos },
      avisar: (tipo, d) => this[`al_${tipo}`]?.(d),
    };
    if (this.enLinea) this.duelo = crearDueloEnLinea({ ...magos, sala: this.sala, ronda: this.ronda });
    else {
      this.duelo = crearDuelo(magos);
      this.bot = crearBot({ duelo: this.duelo, nivel: this.rival.nivel });
    }

    ['ONE', 'TWO', 'THREE', 'FOUR'].forEach((k, i) => this.input.keyboard?.on(`keydown-${k}`, () => this.atajo(this.hechizos[i])));
    this.input.keyboard?.on('keydown-SPACE', () => { if (this.enCurso && !this.pausado) this.duelo.llamarCompanero('yo'); });
    this.input.keyboard?.on('keydown-ESC', () => this.pausar());

    this.colocar();
    this.tablero.pintar(this.numeros());
    // Entran a escena: el rival cae en su lugar y quien juega sube desde abajo (o llega volando).
    const vuela = yo.accesorios.espalda === 'alas';
    this.magoRival.setAlpha(0).y -= 60;
    this.tweens.add({ targets: this.magoRival, alpha: 1, y: this.pieRival, duration: 420, ease: 'Bounce.easeOut' });
    const { x, y } = this.heroe;
    this.heroe.setPosition(vuela ? x - 260 : x, vuela ? y - 620 : y + 320);
    this.tweens.add({ targets: this.heroe, x, y, duration: vuela ? 820 : 460, ease: vuela ? 'Sine.easeInOut' : 'Back.easeOut' });
  }

  al_empieza() {
    this.esperar(false);
    this.empezar();
  }

  empezar() {
    this.empezo = true;
    this.enCurso = true;
    this.trazador.activo = true;
    this.gritar('¡A trazar!', { ms: 1000 });
    suena.listo();
  }

  numeros() {
    const { yo, rival } = this.duelo.estado.lados;
    // Mientras Lazo descansa, su ficha se vuelve a trazar sola, como las que se tocan.
    const lazo = Math.max(yo.descanso.lazo ?? 0, this.duelo.estado.choque ? 0 : (yo.lazo / PVP.lazo.descanso) * PVP.descanso);
    return {
      rival: rival.vida / PVP.vida, vida: yo.vida / PVP.vida, luz: yo.luz / PVP.luz, carga: yo.carga / PVP.cargaMax,
      costo: (id) => (this.duelo.estado.choque ? 0 : this.duelo.costo('yo', id)), descanso: { ...yo.descanso, lazo },
    };
  }

  // Palabras grandes, como en un cartel. "clase" cambia el color y el sitio; "apoyo" es un
  // renglón chico debajo.
  gritar(texto, { clase = '', ms = 1200, apoyo = '' } = {}) {
    const g = this.tablero.raiz.querySelector('.grito');
    clearTimeout(this.relojGrito);
    g.className = `grito ${clase}`;
    g.textContent = texto;
    if (apoyo) g.append(Object.assign(document.createElement('small'), { textContent: apoyo }));
    g.hidden = false;
    g.style.animation = 'none';
    void g.offsetWidth;
    g.style.animation = '';
    this.relojGrito = setTimeout(() => { g.hidden = true; }, ms);
    // Los letreros que ya estaban ahí se corren a un lado. Solo a un lado: van subiendo.
    const [caja] = this.cajasFijas();
    for (const { t, mide, fin } of this.letreros) {
      if (caja && t.active) t.x += buscarSitio(cajaLetrero({ x: t.x, y: t.y, ...mide, sube: t.y - fin }), [caja], { x0: 10, x1: ANCHO - 10, y0: Infinity, y1: -Infinity }).dx;
    }
  }

  get pisoLetreros() { return this.tablero ? this.techo : this.alto; }
  // El cartel del choque es texto de la página. Se mide sin contar su animación de entrada.
  cajasFijas() {
    const g = this.tablero?.raiz.querySelector('.grito');
    if (!g || g.hidden || !g.classList.contains('choca')) return [];
    const u = g.offsetParent.clientWidth / ANCHO;
    return u > 0 ? [{ x0: g.offsetLeft / u, x1: (g.offsetLeft + g.offsetWidth) / u, y0: g.offsetTop / u, y1: (g.offsetTop + g.offsetHeight) / u }] : [];
  }

  // ---------- Pausa y final ----------
  pausar() {
    if (this.enLinea) { this.preguntarSalir(); return; }
    if (!this.enCurso || this.pausado) return;
    this.pausado = true;
    this.trazador.soltar();
    this.trazador.activo = false;
    this.sombra.setAlpha(0);
    this.tweens.pauseAll();
    this.time.paused = true;
    suena.cortaChoque();
    const seguir = () => {
      this.pausado = false;
      this.trazador.activo = true;
      this.tweens.resumeAll();
      this.time.paused = false;
      if (this.duelo.estado.choque) suena.choque(this.duelo.estado.choque.t);
    };
    pantallaAjustes({
      enDuelo: true,
      conRitmo: false,
      alSalirSePierde: 'Cuenta como un duelo perdido.',
      alCerrar: seguir,
      alSalir: () => { seguir(); this.enCurso = false; suena.cortaChoque(); abandonarMago(); this.irA('Faro', { vista: 'mapa' }); },
    });
  }

  // Entre dos personas no hay pausa: el duelo sigue mientras se decide.
  preguntarSalir() {
    if (this.duelo.estado.terminado || this.saliendo || this.pregunta?.isConnected) return;
    this.soltarDedo();
    this.pregunta = pantallaAjustes({
      enDuelo: true,
      conRitmo: false,
      titulo: '¿Quieres salir?',
      alSalirSePierde: 'El duelo no se detiene. Si sales, lo pierdes.',
      alSalir: () => { this.enCurso = false; this.dejarSala(); this.irA('Faro', { vista: 'mapa' }); },
    });
  }

  al_fin({ gana }) {
    this.enCurso = false;
    this.trazador.soltar();
    this.trazador.activo = false;
    this.tablero.callar();
    this.tablero.resaltar(null);
    this.cerrarChoque();
    this.borrarTrazoRival();
    this.quitarVuelos();
    if (this.enLinea) { this.acabarConAmigo(gana); return; }
    const r = calificarDuelo(this.duelo.estado);
    const nivel = NIVELES[this.rival.nivel];
    const pago = cobrarMago(r, { pago: nivel.pago, sorpresa: this.rival.sorpresa });
    ponerMusica(null);
    ponerTension(0);
    if (gana === 'yo') this.caerRival(); else this.caerYo();
    this.time.delayedCall(gana === 'yo' ? 1900 : 1700, () => {
      this.tablero.guardar();
      pantallaResultado({
        r, rival: this.rival, yo: this.yo, pago, tienes: partida.monedas,
        alRevancha: () => this.irA('Arena', { rival: this.rival, elegido: this.elegido }),
        alOtro: () => this.irA('Arena', { elegido: this.elegido }),
        alFaro: () => this.irA('Faro', { vista: 'mapa' }),
        alMeta: (meta) => this.irA('Faro', { vista: 'mapa', tienda: { seccion: DONDE[meta.tipo], probar: meta.claves } }),
      });
    });
  }

  // Entre amigos no hay monedas ni racha: alguien podría jugar contra sí mismo en dos ventanas.
  acabarConAmigo(gana) {
    quitar(this.pregunta);
    this.esperar(false);
    this.gestos.cerrar();
    ponerMusica(null);
    ponerTension(0);
    if (gana !== 'yo') this.caerYo(); else if (this.porque) this.irseRival(); else this.caerRival();
    const r = calificarDuelo(this.duelo.estado, { persona: true });
    this.time.delayedCall(gana === 'yo' ? 1900 : 1700, () => {
      if (this.saliendo) return;
      const { sala } = this;
      this.tablero.guardar();
      this.pidio = false;
      this.final = pantallaResultadoAmigo({
        r, rival: this.rival, yo: this.yo, motivo: this.porque, sigue: sala.estado !== 'cerrada',
        alRevancha: () => { this.pidio = true; sala.pedirRevancha(this.ronda + 1); this.verRevancha(); },
        alGesto: (id) => this.mandarGesto(id),
        alOtro: () => { this.dejarSala(); this.irA('Arena', { elegido: this.elegido }); },
        alFaro: () => { this.dejarSala(); this.irA('Faro', { vista: 'mapa' }); },
      });
      if (sala.estado !== 'cerrada' && sala.suRevancha === this.ronda + 1) this.final.quiereOtra();
    });
  }

  // El otro se fue a media pelea: su luz se apaga y ya.
  irseRival() {
    suena.gana();
    const p = this.pechoRival;
    this.gritar(`${this.suNombre} se fue`, { clase: 'abajo', ms: 1500 });
    this.magia.setParticleTint(this.suVarita.color);
    this.magia.explode(40, p.x, p.y);
    this.tweens.killTweensOf([this.magoRival, this.amigoRival]);
    this.tweens.add({ targets: [this.magoRival, this.amigoRival, this.sombraRival], alpha: 0, duration: 500, ease: 'Quad.easeOut' });
    this.brazoArriba(1400);
  }

  caerRival() {
    suena.gana();
    vibrar([30, 60, 30, 60, 80]);
    const p = this.pechoRival;
    this.fogonazo(0.85, 700);
    this.sacudir(0.016, 520);
    this.estallido.explode(60, p.x, p.y);
    this.gritar('¡Golpe final!', { clase: 'abajo', ms: 1500 });
    this.tweens.killTweensOf(this.magoRival);
    this.tweens.add({ targets: this.luzRival, alpha: 0, duration: 300 });
    this.tweens.add({ targets: this.magoRival, rotation: 0.26, x: this.xRival + 46, duration: 420, ease: 'Quad.easeOut' });
    this.tweens.add({ targets: this.magoRival, y: this.pieRival + 26, scaleY: this.eRival * 0.86, delay: 420, duration: 260, ease: 'Bounce.easeOut' });
    this.vencido = true; // se queda apagado: ver "al_golpe"
    this.brazoArriba(1400);
  }

  caerYo() {
    suena.pierde();
    vibrar([120, 60, 120]);
    this.sacudir(0.014, 420);
    this.tweens.killTweensOf(this.brazo);
    this.tweens.add({ targets: this.brazo, rotation: 2.1, duration: 520, ease: 'Bounce.easeOut' });
    this.tweens.add({ targets: this.luzMano, alpha: 0, duration: 420 });
    this.tweens.add({ targets: this.heroe, y: this.heroe.y + 66, duration: 560, ease: 'Quad.easeOut' });
    this.tweens.add({ targets: this.sombra, alpha: 0.5, duration: 900 });
    this.tweens.add({ targets: this.magoRival, y: this.pieRival - 34, duration: 220, yoyo: true, repeat: 2, ease: 'Quad.easeOut' });
  }

  // ---------- Trazos de quien juega ----------
  alTrazar(puntos) {
    this.tweens.killTweensOf(this.sombra);
    this.tweens.add({ targets: this.sombra, alpha: 0, duration: 240 });
    if (!this.enCurso) return;
    const e = this.duelo.estado;
    const r = reconocer(puntos, e.choque ? [HECHIZOS[e.choque.pide.yo].figura] : this.figuras);
    // Si se parece más a uno que se quedó en casa, se le dice y no cuenta como falla.
    const todas = e.choque ? r : reconocer(puntos);
    if (todas.figura && !this.figuras.includes(todas.figura) && todas.precision > r.precision) {
      const h = porFigura(todas.figura);
      this.trazador.deshacer(puntos);
      this.duelo.soltarTrazo('yo');
      suena.sinLuz();
      this.letrero(...puntos[Math.floor(puntos.length / 2)], `Hoy no llevas ${h.nombre}`, { medida: 36, color: h.css, sube: 50, ms: 1000 });
      return;
    }
    if (!r.figura) {
      this.trazador.deshacer(puntos);
      if (puntos.length < 5) { this.duelo.soltarTrazo('yo'); return; } // fue solo un toque
      const [x, y] = puntos[Math.floor(puntos.length / 2)];
      this.duelo.fallar('yo');
      suena.falla();
      this.letrero(x, y, r.motivo === 'corto' ? 'Muy corto' : e.choque ? 'Esa no era' : 'No se entendió', { medida: 36, color: '#f3d9b8', sube: 50 });
      return;
    }
    const h = porFigura(r.figura);
    if (this.duelo.impide('yo', h.id)) {
      this.trazador.deshacer(puntos);
      this.duelo.soltarTrazo('yo');
      this.duelo.lanzar('yo', h.id, r.precision); // avisa por qué no salió
      return;
    }
    this.trazador.transformar(puntos, h, r.precision, (sitio) => this.lanzar(h, r.precision, sitio));
  }

  atajo(id) {
    if (!this.enCurso || this.pausado || this.trazador.dibujando) return;
    const motivo = this.duelo.impide('yo', id, true);
    if (motivo === 'otra') { suena.sinLuz(); return; }
    if (motivo) { this.duelo.lanzar('yo', id, ATAJO, { atajo: true }); return; } // avisa por qué no salió
    const h = HECHIZOS[id];
    const { x, y } = this.guia;
    const g = this.add.graphics({ lineJoin: 'round' }).setDepth(61);
    const alto = h.figura === 'infinito' ? 100 : 140;
    pintarLuz(g, figuraIdeal(h.figura, x, y, alto), h.color);
    this.lanzar(h, ATAJO, { x, y, alto, g }, true);
  }

  lanzar(h, precision, sitio, esAtajo = false) {
    if (!this.enCurso) { sitio.g.destroy(); return; }
    this.sitio = sitio;
    const res = this.duelo.lanzar('yo', h.id, precision, { atajo: esAtajo });
    if (!res.ok) { sitio.g.destroy(); return; }
    suena.hechizo(h.id, precision);
    vibrar(precision > 0.85 ? 26 : 14);
    if (!esAtajo) this.letrero(sitio.x, Math.max(this.pieRival + 40, sitio.y - sitio.alto * 0.5 - 20), `${Math.round(precision * 100)}%`, { medida: precision > 0.88 ? 54 : 42, color: h.css, sube: 56, ms: 780 });
    if (res.cadena >= 3 && !res.empuja) this.letrero(590, this.techo - 210, `Cadena ×${res.cadena}`, { medida: 34, color: '#ffe45c', sube: 36, ms: 760 });
    this.sacarBrazo();
    // El trazo viaja a la varita y desde ahí sale el hechizo.
    const meta = (h.id === 'halo' || h.id === 'lazo') && !res.empuja ? this.pecho : this.punta;
    this.tweens.add({ targets: sitio.g, x: meta.x - sitio.x, y: meta.y - sitio.y, alpha: 0.2, duration: 150, ease: 'Quad.easeIn', onComplete: () => sitio.g.destroy() });
    this.tablero.resaltar(this.duelo.estado.choque?.pide.yo ?? null);
  }

  sacarBrazo() {
    this.tweens.killTweensOf(this.brazo);
    this.brazo.setRotation(-0.1);
    this.tweens.add({ targets: this.brazo, rotation: 0.2, delay: 190, duration: 420, ease: 'Sine.easeOut' });
  }
  brazoArriba(ms) {
    this.tweens.killTweensOf(this.brazo);
    this.tweens.add({ targets: this.brazo, rotation: -0.35, duration: 260, yoyo: true, hold: ms, ease: 'Back.easeOut' });
  }

  // ---------- Lo que dibuja el rival ----------
  al_traza({ lado, id, dura }) {
    if (lado !== 'rival') return;
    if (!id) { this.trazaLibre(dura); return; }
    const h = HECHIZOS[id];
    const { x, y, alto } = this.sitioTrazo;
    this.trazoRival = { h, p: figuraIdeal(h.figura, x, y, h.figura === 'infinito' ? alto * 0.72 : alto, 64) };
    suena.trazaRival(dura);
    this.vistos[id] = (this.vistos[id] ?? 0) + 1;
    // El consejo habla solo de lo que se lleva puesto.
    const llevo = (x) => this.hechizos.includes(x);
    const conChispa = this.vistos.chispa === 2 || !llevo('halo');
    const que = {
      chispa: ['Prepara Chispa', conChispa ? 'Respóndele con Chispa' : 'Cúbrete con Halo'],
      eco: ['Prepara Eco', llevo('halo') ? 'Un Halo lo para' : 'Te va a quitar luz'],
      halo: ['Se va a cubrir', llevo('prisma') ? 'Rómpelo con Prisma' : 'Guarda tu Chispa'],
      prisma: ['Prepara Prisma', llevo('halo') ? 'Rompe tu Halo' : 'Sin Halo, apenas pega'],
      lazo: ['Se va a curar', llevo('eco') ? 'Córtalo con Eco' : 'Aprovecha y ataca'],
    }[id];
    if (this.vistos[id] <= 3) this.tablero.avisar(que[0], que[1], h); // se queda hasta que termina de trazar
    const responde = { chispa: conChispa ? 'chispa' : 'halo', lazo: 'eco' }[id];
    this.tablero.resaltar(responde && this.vistos[id] <= 2 ? responde : null);
  }

  // De una persona solo se sabe que está dibujando, no qué: una luz inquieta junto a su varita.
  trazaLibre(dura) {
    this.trazoRival = { libre: true, desde: this.t };
    suena.trazaRival(dura);
    this.vistos.libre = (this.vistos.libre ?? 0) + 1;
    if (this.vistos.libre <= 2) this.tablero.avisar('Está dibujando', this.hechizos.includes('eco') ? 'Eco le corta el trazo' : 'Prepárate');
  }
  pintarTrazoLibre(g) {
    const { x, y, alto } = this.sitioTrazo;
    const va = this.t - this.trazoRival.desde;
    const p = [];
    for (let i = 0; i < 30; i++) {
      const s = va - i * 0.02;
      if (s < 0) break;
      p.push([x + Math.sin(s * 5.1) * alto * 0.5, y + Math.sin(s * 7.7 + 0.8) * alto * 0.36]);
    }
    if (p.length < 2) return;
    pintarLuz(g, p, this.suVarita.color, 0.72);
    this.luzTrazo.setPosition(...p[0]).setTint(this.suVarita.color).setVisible(true);
    if (Math.random() < 0.4) this.estela.emitParticleAt(...p[0], 1);
  }

  pintarTrazoRival() {
    const g = this.gTrazoRival.clear();
    const trazo = this.duelo.estado.lados.rival.trazo;
    if (!this.trazoRival || !trazo) { if (this.trazoRival) this.borrarTrazoRival(); return; }
    if (this.trazoRival.libre) { this.pintarTrazoLibre(g); return; }
    const { h, p } = this.trazoRival;
    const n = Math.max(2, Math.ceil(Math.min(1, trazo.t / trazo.dura) * p.length));
    g.lineStyle(4, h.color, 0.25).strokePoints(p.map(([x, y]) => ({ x, y })), h.figura !== 'onda');
    pintarLuz(g, p.slice(0, n), h.color, 0.72);
    const [x, y] = p[n - 1];
    this.luzTrazo.setPosition(x, y).setTint(h.color).setVisible(true);
    if (Math.random() < 0.4) this.estela.emitParticleAt(x, y, 1);
  }
  borrarTrazoRival() {
    if (this.trazoRival) this.tablero.callar();
    this.trazoRival = null;
    this.gTrazoRival.clear();
    this.luzTrazo.setVisible(false);
  }

  al_falla({ lado }) {
    if (lado !== 'rival') return;
    const p = this.puntaRival;
    this.polvillo.explode(12, p.x - 40, p.y + 20);
    if (!this.duelo.estado.choque) this.letrero(p.x, p.y - 20, 'Le tembló', { medida: 32, color: '#f3d9b8', sube: 40 });
  }

  // ---------- Hechizos en el aire ----------
  al_vuela({ n, id, de, precision }) {
    const mio = de === 'yo';
    const h = HECHIZOS[id];
    const desde = mio ? this.punta : this.puntaRival;
    const hasta = mio ? this.pechoRival : this.pecho;
    if (!mio) { suena.lanzaRival(id); this.inclinarRival(); }
    if (!mio && this.enLinea && id === 'chispa') {
      this.vistos.chispa = (this.vistos.chispa ?? 0) + 1;
      if (this.vistos.chispa <= 2) this.tablero.avisar('Viene una Chispa', this.hechizos.includes('halo') ? 'Cúbrete con Halo' : 'Respóndele con Chispa', h, 1100);
    }
    const g = this.add.graphics({ lineJoin: 'round' }).setDepth(mio ? 28 : 28.2);
    const color = mio ? h.color : id === 'chispa' ? ROJIZO : h.color;
    if (id === 'eco') { g.lineStyle(16, color, 0.35).strokeCircle(0, 0, 60).lineStyle(8, 0xfffef0, 0.95).strokeCircle(0, 0, 60).lineStyle(6, color, 0.9).strokeCircle(0, 0, 42); }
    else pintarLuz(g, figuraIdeal(h.figura, 0, 0, 108, 28), color, 0.9);
    this.vuelos.set(n, { g, id, desde, hasta, mio, curva: (Math.random() - 0.5) * 130, limpio: precision > 0.85 });
  }

  moverVuelos() {
    const { enCamino } = this.duelo.estado;
    for (const [n, v] of this.vuelos) {
      const x = enCamino.find((q) => q.n === n);
      if (!x) { v.g.destroy(); this.vuelos.delete(n); continue; }
      const k = 1 - x.t / x.dura;
      const e = k * k * (3 - 2 * k);
      const px = v.desde.x + (v.hasta.x - v.desde.x) * e + Math.sin(k * Math.PI) * v.curva;
      const py = v.desde.y + (v.hasta.y - v.desde.y) * e;
      const s = v.mio ? 1.05 - 0.5 * k : 0.5 + 0.95 * k;
      v.g.setPosition(px, py).setScale(s).setRotation(v.id === 'eco' ? 0 : this.t * (v.mio ? 7 : -6));
      if (Math.random() < 0.7) this.estela.emitParticleAt(px, py, v.limpio ? 2 : 1);
    }
  }
  quitarVuelos() { for (const v of this.vuelos.values()) v.g.destroy(); this.vuelos.clear(); }

  inclinarRival() {
    this.tweens.killTweensOf(this.dibujoRival);
    this.dibujoRival.setRotation(0);
    this.tweens.add({ targets: this.dibujoRival, rotation: -0.07, duration: 90, yoyo: true, ease: 'Quad.easeOut' });
  }

  // ---------- Golpes ----------
  al_golpe({ lado, dano, origen, mareado }) {
    if (lado === 'rival') {
      const p = this.pechoRival;
      const fuerte = dano >= 24;
      this.estallido.explode(fuerte ? 34 : 14, p.x, p.y);
      suena.impacto(fuerte);
      this.dibujoRival.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
      this.time.delayedCall(80, () => this.dibujoRival.active && this.dibujoRival.setTint(this.vencido ? 0xb9a6c9 : 0xffffff).setTintMode(Phaser.TintModes.MULTIPLY));
      this.empujon = 1;
      this.sacudir(fuerte ? 0.011 : 0.005, fuerte ? 220 : 110);
      if (!MENOS_MOVIMIENTO) this.congelado = fuerte ? 0.09 : 0.04;
      if (origen !== 'final') this.letrero(p.x - 110, p.y - 60, String(dano), { medida: fuerte ? 88 : mareado ? 64 : 52, color: fuerte ? '#fffef0' : '#ffe45c', borde: fuerte ? '#a8332d' : '#0b2a2e', sube: 110, ms: fuerte ? 1150 : 850 });
      return;
    }
    const p = this.pecho;
    if (origen !== 'final') this.letrero(p.x + 150, p.y - 70, `−${dano}`, { medida: dano >= 24 ? 76 : 54, color: '#ff9a7a' });
    if (dano < 6) return;
    suena.herida();
    vibrar(60);
    this.sacudir(dano >= 24 ? 0.017 : 0.012, 240);
    this.polvillo.explode(18, p.x, p.y);
    [this.cuerpo, this.manga].forEach((s) => s.setTint(0xff9a7a));
    this.time.delayedCall(150, () => [this.cuerpo, this.manga].forEach((s) => s.active && s.clearTint()));
  }

  al_halo({ lado }) {
    const p = lado === 'yo' ? this.pecho : this.pechoRival;
    const o = this.brillo(p.x, p.y, 90, HECHIZOS.halo.color, 0.9).setDepth(27);
    this.tweens.add({ targets: o, scale: lado === 'yo' ? 3.6 : 2.2, alpha: 0, duration: 460, ease: 'Cubic.easeOut', onComplete: () => o.destroy() });
    if (lado === 'rival') { suena.hechizo('halo', 0.4); this.inclinarRival(); }
  }

  // Una cinta de luz en forma de infinito le da vuelta a quien se cura.
  al_lazo({ lado, cura }) {
    const mio = lado === 'yo';
    const p = mio ? this.pecho : this.pechoRival;
    const alto = mio ? 118 * this.eHeroe / 1.5 + 24 : 140 * this.eRival;
    this.cintas.push({ lado, p: figuraIdeal('infinito', 0, 0, alto, 72), t: 0, dura: 0.95 });
    const o = this.brillo(p.x, p.y, 80, HECHIZOS.lazo.color, 0.7).setDepth(26.5);
    this.tweens.add({ targets: o, scale: mio ? 2.9 : 1.9, alpha: 0, duration: 620, ease: 'Cubic.easeOut', onComplete: () => o.destroy() });
    this.letrero(p.x + (mio ? 170 : -90), p.y - 70, `+${cura}`, { medida: mio ? 62 : 48, color: HECHIZOS.lazo.css, sube: 70, ms: 950 });
    if (!mio) { suena.hechizo('lazo', 0.4); this.inclinarRival(); this.tablero.resaltar(null); }
  }

  al_bloqueo({ lado, justo }) {
    suena.bloqueo(justo);
    const p = lado === 'yo' ? this.pecho : this.pechoRival;
    this.magia.setParticleTint(HECHIZOS.halo.color);
    this.magia.explode(justo ? 30 : 16, p.x + (lado === 'yo' ? 60 : -40), p.y - (lado === 'yo' ? 120 : 0));
    if (lado === 'rival') { this.letrero(p.x - 90, p.y - 90, 'Se cubrió', { medida: 36, color: '#8fe0c8' }); return; }
    if (justo) this.gritar('¡Justo a tiempo!', { clase: 'menta', ms: 1000 });
    else this.letrero(p.x + 170, p.y - 90, 'Bloqueado', { medida: 38, color: '#8fe0c8' });
  }

  al_rompe({ lado }) {
    suena.rompe();
    const p = lado === 'yo' ? this.pecho : this.pechoRival;
    this.magia.setParticleTint([0xc9a5ff, 0x8fe0c8, 0xffffff]);
    this.magia.explode(44, p.x, p.y);
    this.sacudir(0.01, 200);
    this.letrero(p.x + (lado === 'yo' ? 160 : -90), p.y - 110, lado === 'yo' ? '¡Te rompió el Halo!' : '¡Halo roto!', { medida: 42, color: '#d9c2ff', ms: 1100 });
  }

  al_eco({ lado, corta }) {
    if (!corta) return;
    const [a, b] = lado === 'yo' ? [this.punta, this.puntaRival] : [this.puntaRival, this.pecho];
    for (let i = 0; i < 3; i++) this.ondas.push({ x: a.x, y: a.y, hx: b.x, hy: b.y, t: -i * 0.08, dura: 0.32, color: HECHIZOS.eco.color, r0: 36, r1: 150 });
  }

  al_mareo({ lado }) {
    if (lado === 'rival') {
      this.borrarTrazoRival();
      this.tablero.callar();
      suena.mareo();
      this.letrero(this.xRival - 60, this.pieRival - 400 * this.eRival, '¡Mareado!', { medida: 46, color: '#ff9a7a', ms: 1000 });
      this.tablero.resaltar('chispa');
    } else {
      // Entre dos personas, el mareo también corta lo que se estaba dibujando.
      if (this.enLinea && this.trazador.dibujando) { const { puntos } = this.trazador; this.soltarDedo(); this.trazador.deshacer(puntos); }
      suena.mareo();
      this.letrero(this.pecho.x + 170, this.pecho.y - 130, 'Te mareó', { medida: 42, color: '#ff9a7a', ms: 900 });
    }
  }
  al_despierta({ lado }) { if (lado === 'rival') this.tablero.resaltar(null); }
  al_mareado() { suena.sinLuz(); this.letrero(this.pecho.x + 180, this.techo - 60, 'Espera, sigues mareado', { medida: 34, color: '#ff9a7a', sube: 40 }); }

  al_apaga({ lado }) {
    const p = lado === 'yo' ? this.pecho : this.pechoRival;
    this.letrero(p.x + (lado === 'yo' ? 170 : -80), p.y - 120, lado === 'yo' ? 'Te quitó luz' : 'Pierde luz', { medida: 38, color: '#ff9a7a' });
    if (lado === 'yo') this.tablero.temblarLuz();
  }

  al_sinLuz({ lado }) {
    if (lado !== 'yo') return;
    suena.sinLuz();
    this.tablero.temblarLuz();
    this.letrero(420, this.techo - 60, 'Espera a tener luz', { medida: 34, color: '#ffe45c', sube: 40 });
  }
  al_descansa({ lado, hechizo }) {
    if (lado !== 'yo') return;
    suena.sinLuz();
    // Las demás solo descansan si se tocan; Lazo, también dibujado: hay que decirlo.
    if (hechizo.id === 'lazo') this.letrero(420, this.techo - 60, 'Lazo está descansando', { medida: 34, color: hechizo.css, sube: 40 });
  }
  al_lleno({ lado }) {
    if (lado !== 'yo') return;
    suena.sinLuz();
    this.letrero(420, this.techo - 60, 'No tienes heridas', { medida: 34, color: HECHIZOS.lazo.css, sube: 40 });
  }

  // ---------- Choque de luz ----------
  al_choque({ final, dura, pide }) {
    this.quitarVuelos();
    this.borrarTrazoRival();
    this.tablero.callar();
    this.tweens.killTweensOf(this.sombra);
    this.sombra.setAlpha(0);
    this.posBola = this.duelo.estado.choque?.pos ?? 0; // con mala señal puede llegar cuando ya acabó
    this.bola.setVisible(true).setScale(0.2);
    this.luzBola.setVisible(true);
    this.rayosBola.setVisible(true);
    this.tweens.add({ targets: this.bola, scale: 0.86, duration: 300, ease: 'Back.easeOut' });
    this.fogonazo(0.6, 320);
    this.sacudir(0.013, 300);
    vibrar([40, 30, 40]);
    suena.choque(dura);
    ponerTension(1);
    this.medidor.hidden = false;
    this.vistos.choque = (this.vistos.choque ?? 0) + 1;
    const apoyo = final ? 'Quien gane este, gana el duelo' : this.vistos.choque <= 2 ? 'Traza la figura, limpio y sin parar' : '';
    this.gritar(final ? '¡Último choque!' : '¡Choque de luz!', { clase: 'choca', ms: apoyo ? 2400 : 1500, apoyo });
    this.ponerGuia(pide);
  }

  // La figura que toca, punteada, con una luz que la recorre.
  ponerGuia(id) {
    const g = this.gGuia.clear();
    this.luzGuia.setVisible(false);
    this.pGuia = null;
    if (!id) return;
    const h = HECHIZOS[id];
    const { x, y, alto } = this.guia;
    const p = figuraIdeal(h.figura, x, y, alto * ({ onda: 0.72, infinito: 0.64 }[h.figura] ?? 1), 64);
    this.pGuia = p;
    g.fillStyle(COLOR.tinta, 0.34).fillCircle(x, y, alto * 0.86);
    g.lineStyle(5, h.color, 0.5).strokeCircle(x, y, alto * 0.86);
    g.fillStyle(h.color, 0.9);
    p.forEach(([a, b], i) => { if (i % 2 === 0) g.fillCircle(a, b, 5); });
    this.luzGuia.setVisible(true).setTint(h.color);
    this.tablero.resaltar(id);
  }

  al_empuja({ lado, precision, pide }) {
    const p = this.bola;
    const mio = lado === 'yo';
    suena.empuja(precision, mio);
    this.magia.setParticleTint(mio ? this.varita.color : ROJIZO);
    this.magia.explode(8 + Math.round(precision * 16), p.x, p.y);
    this.tweens.killTweensOf(this.bola);
    this.bola.setScale(1.12);
    this.tweens.add({ targets: this.bola, scale: 0.86, duration: 240, ease: 'Quad.easeOut' });
    if (mio) this.ponerGuia(pide); else this.inclinarRival();
  }

  al_finChoque({ gana, pos, final }) {
    const { x, y } = this.bola;
    this.cerrarChoque();
    this.fogonazo(gana ? 0.7 : 0.35, 420);
    this.estallido.explode(gana ? 60 : 24, x, y);
    suena.finChoque(gana === 'yo');
    vibrar(gana === 'yo' ? [30, 40, 70] : 90);
    const texto = !gana ? 'Quedaron parejos' : gana === 'yo' ? (Math.abs(pos) >= 1 ? '¡Choque perfecto!' : '¡Ganaste el choque!') : 'Perdiste el choque';
    if (!final) this.gritar(texto, { clase: gana === 'yo' ? 'choca' : 'choca coral', ms: 1300 });
    // Lo que queda del rayo se va contra quien perdió.
    if (!gana) return;
    const [de, a, color] = gana === 'yo' ? [this.punta, this.pechoRival, VERDOSO] : [this.puntaRival, this.pecho, ROJIZO];
    this.remate = { de, a, color, t: 0, dura: 0.42 };
  }

  cerrarChoque() {
    if (!this.bola) return;
    this.bola.setVisible(false);
    this.luzBola.setVisible(false);
    this.rayosBola.setVisible(false);
    this.gRayo.clear();
    this.ponerGuia(null);
    this.medidor.hidden = true;
    this.tablero.resaltar(null);
    suena.cortaChoque();
    ponerTension(this.duelo.estado.lados.yo.vida < 80 || this.duelo.estado.lados.rival.vida < 80 ? 1 : 0);
  }

  pintarChoque(dt) {
    const g = this.gRayo.clear();
    if (this.remate) {
      const r = this.remate;
      r.t += dt;
      if (r.t >= r.dura) this.remate = null;
      else pintarRayo(g, r.de.x, r.de.y, r.a.x, r.a.y, r.color, this.t, 1.7 * (1 - r.t / r.dura) + 0.2);
    }
    const c = this.duelo.estado.choque;
    if (!c) return;
    this.posBola += (c.pos - this.posBola) * Math.min(1, dt * 9);
    const a = this.puntaRival;
    const b = this.punta;
    const k = 0.5 - this.posBola * 0.42;
    const x = a.x + (b.x - a.x) * k + Math.sin(this.t * 31) * 3;
    const y = a.y + (b.y - a.y) * k + Math.cos(this.t * 27) * 3;
    pintarRayo(g, b.x, b.y, x, y, VERDOSO, this.t);
    pintarRayo(g, a.x, a.y, x, y, ROJIZO, this.t + 2);
    this.bola.setPosition(x, y).setRotation(this.t * 1.7);
    this.luzBola.setPosition(x, y).setScale((250 + 30 * Math.sin(this.t * 17)) / 128);
    this.rayosBola.setPosition(x, y).setRotation(-this.t * 0.5).setScale(0.92 + 0.08 * Math.sin(this.t * 13));
    if (Math.random() < 0.8) this.estallido.emitParticleAt(x, y, 1);
    this.sacudirSuave(c);
    this.medidor.style.setProperty('--p', String(0.5 + this.posBola * 0.5));
    this.medidor.classList.toggle('poco', c.t < 2);
    if (this.pGuia) {
      const q = this.pGuia[Math.min(this.pGuia.length - 1, Math.floor(((this.t * 0.95) % 1) * this.pGuia.length))];
      this.luzGuia.setPosition(q[0], q[1]).setAlpha(this.trazador.dibujando ? 0 : 0.95);
      this.gGuia.setAlpha(this.trazador.dibujando ? 0.4 : 1);
    }
  }
  sacudirSuave(c) { if (!MENOS_MOVIMIENTO && c.t % 0.5 < 0.02) this.cameras.main.shake(110, 0.0026, true); }

  fogonazo(alfa, ms) {
    this.tweens.killTweensOf(this.destello);
    this.destello.setAlpha(MENOS_MOVIMIENTO ? alfa * 0.4 : alfa);
    this.tweens.add({ targets: this.destello, alpha: 0, duration: ms, ease: 'Quad.easeOut' });
  }

  // ---------- Compañeros ----------
  al_listo({ lado }) {
    if (lado !== 'yo') return;
    suena.listo();
    this.letrero(this.xAmigo - 60, this.yAmigo - 160, `¡${this.companero.poder}!`, { medida: 36, color: '#ffe45c', ms: 1300 });
  }

  al_companero({ lado, tipo, valor }) {
    const mio = lado === 'yo';
    const c = mio ? this.companero : this.suCompanero;
    const quien = mio ? this.amigo : this.amigoRival;
    const casa = mio ? { x: this.xAmigo, y: this.yAmigo, s: this.amigo.scaleY } : { x: this.amigoRival.x, y: this.amigoRival.y, s: this.amigoRival.scaleY };
    const suyo = mio ? this.pecho : this.pechoRival;
    const otro = mio ? this.pechoRival : this.pecho;
    const ataca = tipo === 'golpe' || tipo === 'freno';
    const destino = ataca ? otro : { x: suyo.x + (mio ? 190 : -110), y: suyo.y + 30 };
    suena.companero();
    if (mio) vibrar([20, 40, 40]);
    this.magia.setParticleTint(c.color);
    this.magia.explode(22, casa.x, casa.y - 40);
    this.letrero(mio ? 400 : this.xRival - 90, mio ? this.techo - 270 : this.pieRival - 330 * this.eRival, c.poder, { medida: mio ? 62 : 44, color: mio ? '#ffe45c' : '#ffb8c4', sube: 40, ms: 1100 });
    this[mio ? 'saltando' : 'saltaRival'] = true;
    this.tweens.chain({
      targets: quien,
      tweens: [
        { x: destino.x, y: destino.y, scale: casa.s * (ataca ? (mio ? 0.8 : 1.9) : 1.15), duration: 380, ease: 'Cubic.easeIn', onUpdate: () => this.magia.emitParticleAt(quien.x, quien.y - 30, 1), onComplete: () => {
          this.magia.explode(36, destino.x, destino.y - 20);
          if (tipo === 'cura') this.letrero(suyo.x + 120, suyo.y - 60, `+${valor}`, { medida: 58, color: '#8fe0c8', sube: 60 });
          if (tipo === 'freno') this.letrero(otro.x + (mio ? -60 : 170), otro.y - 120, mio ? '¡Va lento!' : 'Viento en contra', { medida: 40, color: '#ffd2a8', ms: 1100 });
        } },
        { x: casa.x, y: casa.y, scale: casa.s, delay: 120, duration: 440, ease: 'Sine.easeInOut', onComplete: () => { this[mio ? 'saltando' : 'saltaRival'] = false; } },
      ],
    });
  }

  // ---------- Cada cuadro ----------
  update(_, ms) {
    const real = Math.min(ms, 50) / 1000;
    if (this.pausado) return;
    this.t += real;
    this.moverFondo(real);
    if (!this.duelo) return;
    // Entre dos personas el tiempo corre igual para los dos, también antes de empezar.
    if (this.enLinea && !this.duelo.estado.terminado) this.duelo.actualizar(real);
    if (this.congelado > 0) { this.congelado -= real; return; }
    const e = this.duelo.estado;
    const dt = this.trazador.dibujando && !e.choque ? real * LENTO : real;
    if (this.enCurso && this.bot) { this.duelo.actualizar(dt); this.bot.actualizar(dt); }
    this.moverMagos(real, e.lados);
    this.pintarTrazoRival();
    this.moverVuelos();
    this.pintarEscudos(e.lados);
    this.pintarOndas(real);
    this.pintarCintas(real);
    this.pintarChoque(real);
    const queda = Math.max(0, Math.ceil(PVP.limite - e.tiempo));
    if (this.segundos !== queda) { this.segundos = queda; this.reloj.textContent = `${Math.floor(queda / 60)}:${String(queda % 60).padStart(2, '0')}`; this.reloj.classList.toggle('poco', queda <= 15); }
    this.tablero.pintar(this.numeros());
  }

  moverFondo(dt) {
    for (const n of this.nubes) { n.im.x += n.v * dt; const m = n.im.displayWidth / 2; if (n.im.x - m > ANCHO) n.im.x = -m; }
    for (const [lista, v] of [[this.lejos, 7], [this.cerca, 15]]) { const x = -((this.t * v) % 1080); lista.forEach((m, i) => { m.x = x + i * 1080; }); }
    this.faroles.forEach((f, i) => f.luz.setAlpha(0.52 + 0.1 * Math.sin(this.t * 5 + i * 2)));
  }

  moverMagos(dt, { yo, rival }) {
    this.empujon = Math.max(0, (this.empujon ?? 0) - dt * 4.5);
    if (this.enCurso) {
      const mareado = rival.mareo > 0;
      this.magoRival.x = this.xRival + (mareado ? Math.sin(this.t * 6) * 9 : Math.sin(this.t * 1.1) * 7) + this.empujon * 26 * Math.cos(this.t * 60);
      this.magoRival.rotation = mareado ? 0.1 * Math.sin(this.t * 4) : 0;
      this.magoRival.scaleY = this.eRival * (1 + 0.012 * Math.sin(this.t * 2.7));
      this.dibujoRival.setAlpha(1);
    }
    this.luzRival.setScale(((rival.trazo || this.duelo.estado.choque ? 86 : 56) + 6 * Math.sin(this.t * 8)) / 128);
    this.cuerpo.scaleX = 1 + 0.008 * Math.sin(this.t * 2.6);
    if (this.enCurso && this.yo.accesorios.espalda === 'globo') this.heroe.y = this.pieHeroe - 10 - 10 * Math.sin(this.t * 1.9);
    // En el choque, tu compañero le deja sitio a la figura.
    const chocan = Boolean(this.duelo.estado.choque);
    this.amigo.alpha += ((chocan ? 0.25 : 1) - this.amigo.alpha) * Math.min(1, dt * 9);
    if (!this.saltando) {
      this.amigo.y = this.yAmigo - Math.abs(Math.sin(this.t * 2.4)) * 7;
      this.luzAmigo.setPosition(this.xAmigo, this.yAmigo - 60).setAlpha(yo.carga >= PVP.cargaMax && !chocan ? 0.5 + 0.25 * Math.sin(this.t * 7) : 0);
    }
    if (rival.mareo > 0 && this.enCurso) {
      for (let i = 0; i < 4; i++) {
        const a = this.t * 4 + (i * Math.PI) / 2;
        this.gTrazoRival.fillStyle(0xffe45c, 0.95).fillCircle(this.magoRival.x + Math.cos(a) * 74 * this.eRival, this.pieRival - (432 - Math.sin(a) * 18) * this.eRival, 8);
      }
    }
  }

  pintarEscudos({ yo, rival }) {
    const g = this.gEscudos.clear();
    for (const [m, p, base] of [[yo, this.pecho, 176 * this.eHeroe / 1.5 + 44], [rival, this.pechoRival, 196 * this.eRival]]) {
      if (m.suave > 0) {
        for (let i = 0; i < m.suave; i++) {
          const a = this.t * 1.6 + (i * Math.PI * 2) / 3;
          const x = p.x + Math.cos(a) * base * 0.8;
          const y = p.y - 20 + Math.sin(a) * base * 0.3;
          g.fillStyle(0xffffff, 0.95).fillCircle(x, y, 17).fillCircle(x - 17, y + 6, 12).fillCircle(x + 17, y + 6, 12);
        }
      }
      if (m.gratis > 0) {
        for (let i = 0; i < 7; i++) {
          const k = (this.t * 0.9 + i / 7) % 1;
          g.fillStyle(i % 2 ? 0xffc04a : 0xff8a3d, 0.9 * (1 - k)).fillCircle(p.x + Math.sin(i * 2.4 + k * 5) * base * 0.62, p.y + base * 0.6 - k * base * 1.6, 12 * (1 - k * 0.6));
        }
      }
      if (m.lento > 0) {
        for (let i = 0; i < 4; i++) {
          const k = (this.t * 1.3 + i / 4) % 1;
          const y = p.y - base * 0.7 + i * base * 0.4;
          g.lineStyle(5, 0xffe0c4, 0.75 * Math.sin(k * Math.PI)).lineBetween(p.x - base + k * base * 1.6, y, p.x - base * 0.6 + k * base * 1.6, y - 8);
        }
      }
      const e = m.escudo;
      if (!e) continue;
      const nace = Math.min(1, e.edad / 0.2);
      const fin = Math.min(1, e.t / 0.5);
      const color = e.total ? 0xffd2a8 : HECHIZOS.halo.color;
      const r = (base + 4 * Math.sin(this.t * 6)) * (0.6 + 0.4 * nace);
      g.fillStyle(color, 0.15 * fin).fillCircle(p.x, p.y, r);
      g.lineStyle(22, color, 0.16 * fin).strokeCircle(p.x, p.y, r);
      g.lineStyle(6, 0xfffef0, 0.9 * fin).strokeCircle(p.x, p.y, r);
      g.lineStyle(9, color, 0.95 * fin).beginPath();
      g.arc(p.x, p.y, r + 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (e.t / e.dura), false);
      g.strokePath();
    }
  }

  pintarOndas(dt) {
    const g = this.gOndas.clear();
    this.ondas = this.ondas.filter((o) => {
      o.t += dt;
      if (o.t < 0) return true;
      const k = o.t / o.dura;
      if (k >= 1) return false;
      g.lineStyle(12 * (1 - k * 0.6), o.color, 0.9 * (1 - k * 0.7)).strokeCircle(o.x + (o.hx - o.x) * k, o.y + (o.hy - o.y) * k, o.r0 + (o.r1 - o.r0) * k);
      return true;
    });
  }

  // La cinta se dibuja sola de punta a punta, sube un poco y se apaga. Va en la misma capa
  // que las ondas, que ya quedó limpia en este cuadro.
  pintarCintas(dt) {
    const g = this.gOndas;
    this.cintas = this.cintas.filter((c) => {
      c.t += dt;
      const k = c.t / c.dura;
      if (k >= 1) return false;
      const q = c.lado === 'yo' ? this.pecho : this.pechoRival;
      const n = c.p.length;
      const cabeza = Math.ceil(Math.min(1, k * 1.9) * n);
      const cola = Math.floor(Math.max(0, k * 1.9 - 0.9) * n);
      const tramo = c.p.slice(cola, Math.max(cola + 2, cabeza)).map(([x, y]) => ({ x: q.x + x, y: q.y + y - 46 * k }));
      if (tramo.length < 2) return false;
      const alfa = 1 - Math.max(0, k - 0.7) / 0.3;
      for (const [w, a] of [[30, 0.16], [17, 0.5], [6, 1]]) g.lineStyle(w, w > 6 ? HECHIZOS.lazo.color : 0xfffef0, a * alfa).strokePoints(tramo, false);
      const punta = tramo[tramo.length - 1];
      g.fillStyle(0xfffef0, alfa).fillCircle(punta.x, punta.y, 8);
      if (Math.random() < 0.5) this.estela.emitParticleAt(punta.x, punta.y, 1);
      return true;
    });
  }
}
