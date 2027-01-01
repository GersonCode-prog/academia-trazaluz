import { ANCHO, Base, COLOR } from './Base.js';
import { Trazador, pintarLuz } from './trazador.js';
import { alTocar, callarDialogo, conversar, ICONO, montar } from '../interfaz/capa.js';
import { fichas } from '../interfaz/duelo.js';
import { HECHIZOS, HECHIZOS_DE_MAGO, ORDEN_HECHIZOS } from '../datos/hechizos.js';
import { VARITAS } from '../datos/varitas.js';
import { COMPANEROS } from '../datos/companeros.js';
import { figuraIdeal, reconocer } from '../nucleo/trazos.js';
import { guardarPartida, partida, varitaPuesta } from '../nucleo/guardado.js';
import { ponerMusica, suena, vibrar } from '../nucleo/sonido.js';

const RADIO = 266; // vidrio de la pizarra

export function elogio(p) {
  if (p >= 0.92) return '¡Perfecto!';
  if (p >= 0.78) return 'Muy bien';
  if (p >= 0.58) return 'Bien';
  return 'Tembló';
}

// Salón de trazos: la maestra enseña los tres primeros hechizos y después se practica libre.
// Lazo se enseña aparte, la siguiente vez que se entra.
export class Salon extends Base {
  constructor() { super('Salon'); }

  // "desdeArena" ({ elegido }) es para venir a aprender Lazo desde el duelo de magos y volver.
  create({ primera = false, desdeArena = null } = {}) {
    this.preparar();
    this.desdeArena = desdeArena;
    ponerMusica('faro');
    this.t = 0;
    this.meta = null;
    this.guia = null;
    this.pared = this.pieza(0, 0, 'salon-pared', 0, 200 / 1440);
    this.suelo = this.pieza(0, 0, 'suelo', 0, 0).setDepth(0.5);
    this.focos = Array.from({ length: 8 }, () => this.brillo(0, 0, 66, 0xffe45c, 0.35).setDepth(1));
    this.reflejo = this.brillo(360, 0, 300, 0x8fe0c8, 0.16).setDepth(1);
    this.amigo = this.pieza(0, 0, partida.companero, 0.5, 1).setScale(0.86).setDepth(3);
    // Quien practica mira la pizarra, con la ropa que lleva puesta.
    this.manga = this.pieza(0, 0, 'heroe-brazo', 26 / 140, 160 / 190);
    this.palo = this.pieza(58, -88, 'heroe-varita', 0.5, 262 / 330).setScale(0.55).setRotation(0.28);
    this.brazo = this.add.container(38, -206, [this.palo, this.manga, this.brillo(92, -205, 40, VARITAS[varitaPuesta()].color, 0.75)]).setRotation(0.62);
    this.cuerpoHeroe = this.pieza(0, 0, 'heroe-espalda', 0.5, 336 / 350);
    this.heroe = this.add.container(0, 0, [this.brazo, this.cuerpoHeroe]).setScale(0.56).setDepth(4);
    this.banco = this.pieza(0, 0, 'banco', 0.5, 0.08).setScale(0.86).setDepth(3.9); // para alcanzar la pizarra
    this.gGuia = this.add.graphics().setDepth(20);
    this.luzGuia = this.brillo(0, 0, 42, COLOR.limon, 0.9).setDepth(21).setVisible(false);

    this.trazador = new Trazador(this, {
      color: VARITAS[varitaPuesta()].color,
      zona: () => ({ arriba: 110, abajo: this.centro + RADIO + 40 }),
      alTerminar: (puntos) => this.alTrazar(puntos),
    });
    this.trazador.activo = false;

    this.ui = montar('practica', `
      <div class="cabeza"><button class="redondo" id="volver" type="button" aria-label="Volver al faro">${ICONO.atras}</button><h2>Salón de trazos</h2></div>
      <div class="indica" aria-live="polite"><h3></h3><p></p><div class="veces"></div></div>`);
    alTocar(this.ui.querySelector('#volver'), () => {
      if (desdeArena) this.irA('Arena', desdeArena); else this.irA('Faro', { vista: partida.practica ? 'mapa' : 'titulo' });
      callarDialogo(); // la clase se queda donde iba
    });

    this.colocar();
    this.aparecer();
    if (primera) this.leccion(); else if (!partida.sabeLazo) this.leccionLazo(); else this.libre();
  }

  colocar() {
    const h = this.alto;
    // La pizarra baja un poco en teléfonos altos.
    this.centro = 420 + (h - 1180) * 0.36;
    const y0 = this.centro - 474;
    this.pared.y = y0;
    this.suelo.y = y0 + 1010;
    this.focos.forEach((f, i) => { const x = (i + 1) * 80; f.setPosition(x, y0 + 86 + 62 * Math.sin((x / 720) * Math.PI)); });
    this.reflejo.y = this.centro;
    this.amigo.setPosition(608, y0 + 806);
    // De pie en el banco, justo arriba del letrero, para que se vea toda su ropa.
    this.heroe.setPosition(102, y0 + 808);
    this.banco.setPosition(102, y0 + 808);
    this.ui.querySelector('.indica').style.setProperty('--y', this.centro + 366);
    if (this.guia) this.ponerGuia(this.guia.h);
  }

  alSalir() { this.trazador?.soltar(); }

  // La clase sigue mientras nadie se vaya del salón.
  get enClase() { return this.scene.isActive() && !this.saliendo; }

  indicar(titulo, texto, h, veces = null) {
    const caja = this.ui.querySelector('.indica');
    caja.style.setProperty('--c', h ? h.css : 'var(--limon)');
    caja.querySelector('h3').textContent = titulo;
    caja.querySelector('p').textContent = texto;
    caja.querySelector('.veces').innerHTML = veces ? Array.from({ length: veces[1] }, (_, i) => `<i class="${i < veces[0] ? 'ya' : ''}"></i>`).join('') : '';
  }

  // Dibuja la figura con puntos y una luz que la recorre.
  ponerGuia(h) {
    this.gGuia.clear();
    this.guia = null;
    this.luzGuia.setVisible(false);
    if (!h) return;
    const p = figuraIdeal(h.figura, 360, this.centro + (h.figura === 'triangulo' ? -14 : 0), { onda: 210, infinito: 205 }[h.figura] ?? 300, 72);
    this.guia = { h, p };
    this.gGuia.fillStyle(h.color, 0.55);
    p.forEach(([x, y], i) => { if (i % 2 === 0) this.gGuia.fillCircle(x, y, 5.5); });
    this.gGuia.fillStyle(h.color, 1).fillCircle(p[0][0], p[0][1], 13);
    this.luzGuia.setVisible(true).setTint(h.color);
  }

  async leccion() {
    for (const id of ORDEN_HECHIZOS) {
      const h = HECHIZOS[id];
      this.ponerGuia(h);
      this.indicar('', '', null); // que no siga hablando del hechizo anterior
      await conversar([['ocre', h.leccion]]);
      if (!this.enClase) return;
      await this.ensenar(h);
      if (!this.enClase) return;
    }
    this.ponerGuia(null);
    this.indicar('', '', null);
    guardarPartida({ practica: true });
    const c = COMPANEROS[partida.companero];
    await conversar([
      ['ocre', 'Tienes buen pulso. Con esos tres trazos se puede defender un faro entero.'],
      [c.id, c.antes],
      ['ocre', 'Entonces ya empezó. Vayan a la biblioteca, yo cuido la escalera.'],
    ]);
    if (this.enClase) this.irA('Duelo', { piso: 'biblioteca' });
  }

  async leccionLazo() {
    const h = HECHIZOS.lazo;
    this.ponerGuia(h);
    await conversar([
      ['ocre', 'Ya tienes pulso para uno más. Este lo inventé una noche de tormenta, para no apagarme.'],
      ['ocre', h.leccion],
    ]);
    if (!this.enClase) return;
    await this.ensenar(h);
    guardarPartida({ sabeLazo: true });
    if (!this.enClase) return;
    this.ponerGuia(null);
    this.indicar('', '', null);
    await conversar([['ocre', 'A un duelo de magos llevas cuatro hechizos. Si quieres llevar Lazo, otro se queda conmigo.']]);
    if (!this.enClase) return;
    if (this.desdeArena) this.irA('Arena', { ...this.desdeArena, verHechizos: true }); else this.libre();
  }

  // Dos aciertos por hechizo: el primero con guía y el segundo de memoria.
  ensenar(h) {
    return new Promise((resolver) => {
      this.meta = { h, van: 0, resolver };
      this.trazador.activo = true;
      this.indicar(h.nombre, `Dibuja ${h.trazo}. Puedes empezar donde quieras.`, h, [0, 2]);
    });
  }

  alTrazar(puntos) {
    const permitidas = this.meta ? [this.meta.h.figura] : undefined;
    const r = reconocer(puntos, permitidas);
    if (!r.figura || (this.meta && r.precision < 0.3)) {
      this.trazador.deshacer(puntos);
      suena.falla();
      if (this.meta) {
        const { h, van } = this.meta;
        this.indicar(h.nombre, r.motivo === 'corto' ? 'Muy corto. Dibújalo grande, sin levantar el dedo.' : `Casi. Es ${h.trazo}, de un solo trazo.`, h, [van, 2]);
        if (!this.guia) this.ponerGuia(h);
      } else {
        this.letrero(360, this.centro, r.motivo === 'corto' ? 'Muy corto' : 'No se entendió', { medida: 40, color: '#f3d9b8' });
      }
      return;
    }
    const h = Object.values(HECHIZOS).find((x) => x.figura === r.figura);
    this.trazador.activo = false;
    this.tweens.killTweensOf(this.brazo);
    this.brazo.setRotation(0.05);
    this.tweens.add({ targets: this.brazo, rotation: 0.62, delay: 170, duration: 420, ease: 'Sine.easeOut' });
    suena.hechizo(h.id, r.precision);
    vibrar(18);
    this.trazador.transformar(puntos, h, r.precision, ({ x, y, alto, g }) => {
      this.letrero(x, y - alto * 0.5 - 24, `${Math.round(r.precision * 100)}%`, { medida: 62, color: h.css, sube: 60, ms: 1100 });
      this.letrero(x, y + alto * 0.5 + 44, elogio(r.precision), { medida: 38, sube: 20, ms: 1100 });
      const onda = this.brillo(x, y, 60, h.color, 0.9).setDepth(59);
      this.tweens.add({ targets: onda, scale: 3.6, alpha: 0, duration: 620, ease: 'Cubic.easeOut', onComplete: () => onda.destroy() });
      this.tweens.add({ targets: g, alpha: 0, delay: 460, duration: 320, onComplete: () => { g.destroy(); this.siguiente(h, r); } });
    });
  }

  siguiente(h, r) {
    if (!this.meta) {
      this.trazador.activo = true;
      this.indicar(h.nombre, `${Math.round(r.precision * 100)}% de precisión`, h);
      return;
    }
    const m = this.meta;
    m.van++;
    if (m.van < 2) {
      this.trazador.activo = true;
      this.ponerGuia(null);
      this.indicar(h.nombre, 'Eso es. Ahora de memoria.', h, [m.van, 2]);
      return;
    }
    this.meta = null;
    this.indicar(h.nombre, h.efecto, h, [2, 2]);
    this.time.delayedCall(420, m.resolver);
  }

  libre() {
    this.trazador.activo = true;
    this.indicar('Práctica libre', 'Dibuja cualquiera de los cinco. Toca una ficha para ver su guía.', null);
    const pie = document.createElement('div');
    pie.className = 'libre de-magos';
    pie.innerHTML = `<div class="fichas">${fichas((h) => h.efecto, HECHIZOS_DE_MAGO)}</div>`;
    this.ui.append(pie);
    const lista = pie.querySelectorAll('.ficha-hechizo');
    lista.forEach((f) => alTocar(f, () => {
      const h = HECHIZOS[f.dataset.id];
      const quita = this.guia?.h === h;
      this.ponerGuia(quita ? null : h);
      lista.forEach((o) => o.setAttribute('aria-pressed', String(!quita && o === f)));
      this.indicar(h.nombre, quita ? 'De memoria, entonces.' : `Dibuja ${h.trazo}.`, h);
    }, 'pasa'));
  }

  update(_, ms) {
    const dt = Math.min(ms, 50) / 1000;
    this.t += dt;
    this.focos.forEach((f, i) => f.setAlpha(0.3 + 0.1 * Math.sin(this.t * 2.2 + i * 1.3)));
    this.amigo.setScale(0.86, 0.86 + 0.018 * Math.sin(this.t * 3));
    this.cuerpoHeroe.scaleX = 1 + 0.008 * Math.sin(this.t * 2.6);
    if (this.guia) {
      const { p } = this.guia;
      const k = (this.t * 0.42) % 1;
      const i = Math.min(p.length - 1, Math.floor(k * p.length));
      this.luzGuia.setPosition(p[i][0], p[i][1]).setAlpha(this.trazador.dibujando ? 0 : 0.95 * Math.min(1, (1 - k) * 8, k * 12));
    }
  }
}

export { ANCHO, pintarLuz };
