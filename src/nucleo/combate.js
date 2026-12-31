// Reglas del duelo. Aquí no hay dibujos ni sonido: la escena llama a
// actualizar(dt) y a lanzar(...), y escucha lo que pasa con "avisar".
import { HECHIZOS } from '../datos/hechizos.js';
import { fuerzaVarita } from '../datos/varitas.js';

export const REGLAS = {
  vida: 100,
  luz: 100,
  luzPorSegundo: 13,
  halo: { dura: 2.9, margen: 0.1, base: 0.6, extra: 0.4, justo: 0.75 },
  coraza: { margen: 0.2 },
  mareo: 2.8,
  golpeMareado: 1.5,
  cadenaMax: 6,
  porCadena: 0.08,
  cargaMax: 100,
  descanso: 5, // segundos que una ficha tocada tarda en volver a servir
  suave: 0.5, // lo que pasa de cada golpe con el Colchón de Lana
  fogata: 1.5, // lo que crece el daño mientras arde la Fogata de Lumbre
};

const limitar = (v, a, b) => Math.min(b, Math.max(a, v));

// "varita" son sus reglas (ver datos/varitas.js); vacío es una varita sin cambios.
export function crearCombate({ enemigo, companero, varita = {}, ritmo = 1, azar = Math.random, avisar = () => {} }) {
  const e = {
    tiempo: 0,
    terminado: null, // 'gana' | 'pierde'
    // "escudo" es lo que cubre ahora; "reserva", un Halo que espera debajo de la Coraza.
    // "suave" son los golpes que todavía amortigua Lana; "gratis", lo que le queda a la Fogata
    // de Lumbre, y "descanso", lo que le falta a cada ficha tocada.
    jugador: { vida: REGLAS.vida, luz: REGLAS.luz, escudo: null, reserva: null, carga: 0, cadena: 0, suave: 0, gratis: 0, descanso: {} },
    rival: {
      vida: enemigo.vida,
      vidaMax: enemigo.vida,
      fase: 'espera', // espera | prepara | lanza | mareado | vencido
      t: 2.4,
      dura: 2.4,
      ataque: null,
      furioso: false,
      freno: 0,
    },
    cuentas: { trazos: 0, toques: 0, perfectos: 0, fallados: 0, precision: 0, danoRecibido: 0, bloqueos: 0, cortes: 0, mejorCadena: 0 },
  };
  let turno = 0;
  let ultimos = [];
  // Lo que tarda en llegar, desde el aviso, el ataque más lento de los que se responden con Halo.
  const esperaHalo = Math.max(0, ...Object.values(enemigo.ataques).filter((a) => a.respuesta === 'halo').map((a) => a.aviso + a.vuelo));
  // Cubrirse apenas sale el aviso siempre alcanza hasta el golpe, también en los ritmos lentos.
  const duraHalo = () => Math.max(
    REGLAS.halo.dura,
    esperaHalo / ritmo + REGLAS.halo.margen,
    e.rival.ataque?.respuesta === 'halo' ? faltaParaGolpe() + REGLAS.halo.margen : 0,
  );

  // Segundos que faltan para que llegue el ataque en camino (0 si no hay). Mientras dura
  // el freno de Roco, el enemigo avanza a la mitad.
  function faltaParaGolpe() {
    const r = e.rival;
    if (r.fase !== 'prepara' && r.fase !== 'lanza') return 0;
    const camino = (r.t + (r.fase === 'prepara' ? r.ataque.vuelo : 0)) / ritmo;
    return camino + Math.min(camino, Math.max(0, r.freno) / 2);
  }

  // La Coraza de Roco no se acaba antes de que llegue el ataque que frena.
  function estirarCoraza() {
    const { escudo } = e.jugador;
    if (!escudo?.total) return;
    escudo.t = Math.max(escudo.t, faltaParaGolpe() + REGLAS.coraza.margen);
    escudo.dura = Math.max(escudo.dura, escudo.t);
  }

  function elegirAtaque() {
    if (turno < enemigo.apertura.length) return enemigo.apertura[turno];
    const lista = Object.entries(enemigo.pesos)
      .filter(([k]) => !(ultimos.length >= 2 && ultimos.every((u) => u === k)));
    const total = lista.reduce((s, [, p]) => s + p, 0);
    let r = azar() * total;
    for (const [k, p] of lista) {
      r -= p;
      if (r <= 0) return k;
    }
    return lista[lista.length - 1][0];
  }

  function pasarA(fase, dura, ataque = null) {
    e.rival.fase = fase;
    e.rival.t = dura;
    e.rival.dura = dura;
    e.rival.ataque = ataque;
  }

  function descansar() {
    const [a, b] = enemigo.espera;
    const apuro = e.rival.furioso ? 0.72 : 1;
    pasarA('espera', (a + azar() * (b - a)) * apuro);
  }

  function preparar() {
    const clave = elegirAtaque();
    turno++;
    ultimos = [...ultimos, clave].slice(-2);
    const ataque = { clave, ...enemigo.ataques[clave] };
    pasarA('prepara', ataque.aviso * (e.rival.furioso ? 0.84 : 1), ataque);
    if (e.rival.freno > 0) estirarCoraza();
    avisar('prepara', { ataque, dura: e.rival.dura });
  }

  function herir(dano, origen) {
    const real = Math.min(e.rival.vida, dano);
    e.rival.vida -= real;
    avisar('golpe', { dano: Math.round(dano), origen });
    if (e.rival.vida <= 0.001) {
      e.rival.vida = 0;
      pasarA('vencido', Infinity);
      e.terminado = 'gana';
      avisar('fin', { resultado: 'gana' });
    } else if (!e.rival.furioso && e.rival.vida <= e.rival.vidaMax * enemigo.furia) {
      e.rival.furioso = true;
      if (e.rival.fase !== 'mareado') descansar();
      avisar('furia', {});
    }
  }

  function impacto(ataque) {
    const j = e.jugador;
    let paso = 1;
    let justo = false;
    if (j.escudo) {
      let cubre = j.escudo.fuerza;
      if (ataque.atraviesa && !j.escudo.total) cubre *= ataque.atraviesa;
      paso = 1 - cubre;
      justo = !j.escudo.total && !ataque.atraviesa && j.escudo.edad < REGLAS.halo.justo;
      if (!j.escudo.total) j.escudo = null;
    }
    let dano = Math.round(ataque.golpe * paso);
    if (dano > 0 && j.suave > 0) {
      dano = Math.round(dano * REGLAS.suave);
      j.suave--;
    }
    if (paso <= 0.45) {
      e.cuentas.bloqueos++;
      cargar(justo ? 22 : 10);
      avisar('bloqueo', { dano, justo });
      if (justo) herir(8, 'reflejo');
    } else {
      j.cadena = 0;
    }
    if (dano > 0) {
      j.vida = Math.max(0, j.vida - dano);
      e.cuentas.danoRecibido += dano;
      avisar('herida', { dano, ataque });
    }
    if (j.vida <= 0 && !e.terminado) {
      e.terminado = 'pierde';
      avisar('fin', { resultado: 'pierde' });
    }
  }

  function cargar(v) {
    const antes = e.jugador.carga;
    e.jugador.carga = limitar(antes + v, 0, REGLAS.cargaMax);
    if (antes < REGLAS.cargaMax && e.jugador.carga >= REGLAS.cargaMax) avisar('listo', {});
  }

  // Lo que gasta un hechizo con esta varita; nada mientras arde la Fogata de Lumbre.
  const costo = (id) => (e.jugador.gratis > 0 ? 0 : HECHIZOS[id].luz * (varita.gasto ?? 1));

  // "atajo" es tocar la ficha en vez de dibujar: funciona, pero no arma cadena y esa
  // ficha descansa unos segundos.
  function lanzar(id, precision, { atajo = false } = {}) {
    const h = HECHIZOS[id];
    const j = e.jugador;
    if (e.terminado) return { ok: false, motivo: 'fin' };
    if (atajo && j.descanso[id] > 0) {
      avisar('descansa', { hechizo: h });
      return { ok: false, motivo: 'descansa' };
    }
    if (j.luz < costo(id)) {
      avisar('sinLuz', { hechizo: h });
      return { ok: false, motivo: 'luz' };
    }
    j.luz -= costo(id);
    const p = limitar(precision, 0, 1);
    const fuerza = fuerzaVarita(varita, id, p) * (j.gratis > 0 ? REGLAS.fogata : 1);
    if (atajo) { j.descanso[id] = REGLAS.descanso; e.cuentas.toques++; }
    else if (p >= 0.9) e.cuentas.perfectos++;
    e.cuentas.trazos++;
    e.cuentas.precision += p;
    j.cadena = atajo ? 0 : j.cadena + 1;
    e.cuentas.mejorCadena = Math.max(e.cuentas.mejorCadena, j.cadena);
    cargar(5 + p * 11);
    const impulso = 1 + REGLAS.porCadena * limitar(j.cadena - 1, 0, REGLAS.cadenaMax);
    const datos = { hechizo: h, precision: p, cadena: j.cadena };

    if (id === 'chispa') {
      const mareado = e.rival.fase === 'mareado' ? REGLAS.golpeMareado : 1;
      datos.dano = (6 + 13 * p) * impulso * mareado * fuerza;
      datos.mareado = mareado > 1;
      avisar('chispa', datos);
      herir(datos.dano, 'chispa');
    } else if (id === 'halo') {
      const dura = duraHalo();
      const halo = { t: dura, dura, edad: 0, fuerza: REGLAS.halo.base + REGLAS.halo.extra * p + (varita.halo ?? 0), total: false };
      if (j.escudo?.total) j.reserva = halo; // la Coraza cubre más: el Halo queda debajo
      else j.escudo = halo;
      avisar('halo', datos);
    } else if (id === 'eco') {
      const r = e.rival;
      datos.corta = r.fase === 'prepara' && r.ataque.respuesta === 'eco' && p >= 0.2;
      avisar('eco', datos);
      if (datos.corta) {
        e.cuentas.cortes++;
        cargar(12);
        pasarA('mareado', REGLAS.mareo * (0.75 + 0.4 * p) * (varita.eco ?? 1));
        avisar('mareo', { dura: r.dura });
        herir((5 + 5 * p) * fuerza, 'eco');
      } else {
        herir((3 + 3 * p) * fuerza, 'eco');
      }
    }
    return { ok: true, ...datos };
  }

  function fallar() {
    e.cuentas.fallados++;
    e.jugador.cadena = 0;
  }

  function llamarCompanero() {
    const j = e.jugador;
    if (e.terminado || j.carga < REGLAS.cargaMax) return false;
    j.carga = 0;
    const { tipo, valor } = companero.efecto;
    avisar('companero', { tipo, valor });
    if (tipo === 'golpe') herir(valor, 'companero');
    if (tipo === 'cura') {
      j.vida = Math.min(REGLAS.vida, j.vida + valor);
      j.luz = REGLAS.luz;
    }
    if (tipo === 'coraza') {
      if (j.escudo && !j.escudo.total) j.reserva = j.escudo;
      j.escudo = { t: valor, dura: valor, edad: 0, fuerza: 1, total: true };
      e.rival.freno = valor;
      estirarCoraza();
    }
    if (tipo === 'suave') j.suave = valor;
    if (tipo === 'fogata') {
      j.gratis = valor;
      j.luz = REGLAS.luz;
    }
    if (tipo === 'freno') e.rival.freno = Math.max(e.rival.freno, valor);
    return true;
  }

  // Cambia la velocidad del enemigo a medio duelo. El Halo que ya está puesto se
  // estira o se encoge igual que el ataque, para que siga cubriendo lo mismo.
  function ponerRitmo(nuevo) {
    for (const halo of [e.jugador.escudo, e.jugador.reserva]) {
      if (!halo || halo.total) continue;
      halo.t *= ritmo / nuevo;
      halo.dura *= ritmo / nuevo;
    }
    ritmo = nuevo;
    if (faltaParaGolpe() > 0) estirarCoraza();
  }

  function actualizar(dt) {
    if (e.terminado) return;
    e.tiempo += dt;
    const j = e.jugador;
    const r = e.rival;
    j.luz = Math.min(REGLAS.luz, j.luz + REGLAS.luzPorSegundo * (varita.luz ?? 1) * dt);
    j.gratis = Math.max(0, j.gratis - dt);
    for (const id of Object.keys(j.descanso)) j.descanso[id] = Math.max(0, j.descanso[id] - dt);
    for (const x of [j.escudo, j.reserva]) {
      if (!x) continue;
      x.t -= dt;
      x.edad += dt;
    }
    if (j.reserva?.t <= 0) j.reserva = null;
    if (j.escudo?.t <= 0) {
      j.escudo = j.reserva;
      j.reserva = null;
      if (!j.escudo) avisar('sinEscudo', {});
    }
    let paso = dt * ritmo;
    if (r.freno > 0) {
      r.freno -= dt;
      paso *= 0.5;
    }
    r.t -= paso;
    if (r.t > 0) return;
    if (r.fase === 'espera') preparar();
    else if (r.fase === 'prepara') {
      const { ataque } = r;
      pasarA('lanza', ataque.vuelo, ataque);
      avisar('lanza', { ataque });
    } else if (r.fase === 'lanza') {
      const { ataque } = r;
      descansar();
      impacto(ataque);
    } else if (r.fase === 'mareado') {
      descansar();
      avisar('despierta', {});
    }
  }

  return { estado: e, actualizar, lanzar, costo, fallar, llamarCompanero, ponerRitmo };
}
