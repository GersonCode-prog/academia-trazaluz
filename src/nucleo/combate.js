// Reglas del duelo. Aquí no hay dibujos ni sonido: la escena llama a
// actualizar(dt) y a lanzar(...), y escucha lo que pasa con "avisar".
import { HECHIZOS } from '../datos/hechizos.js';

export const REGLAS = {
  vida: 100,
  luz: 100,
  luzPorSegundo: 13,
  halo: { dura: 2.9, margen: 0.1, base: 0.6, extra: 0.4, justo: 0.75 },
  mareo: 2.8,
  golpeMareado: 1.5,
  cadenaMax: 6,
  porCadena: 0.08,
  cargaMax: 100,
};

const limitar = (v, a, b) => Math.min(b, Math.max(a, v));

export function crearCombate({ enemigo, companero, ritmo = 1, azar = Math.random, avisar = () => {} }) {
  const e = {
    tiempo: 0,
    terminado: null, // 'gana' | 'pierde'
    jugador: { vida: REGLAS.vida, luz: REGLAS.luz, escudo: null, carga: 0, cadena: 0 },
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
    cuentas: { trazos: 0, fallados: 0, precision: 0, danoRecibido: 0, bloqueos: 0, cortes: 0, mejorCadena: 0 },
  };
  let turno = 0;
  let ultimos = [];
  // Lo que tarda en llegar, desde el aviso, el ataque más lento de los que se responden con Halo.
  const esperaHalo = Math.max(0, ...Object.values(enemigo.ataques).filter((a) => a.respuesta === 'halo').map((a) => a.aviso + a.vuelo));
  // Cubrirse apenas sale el aviso siempre alcanza hasta el golpe, también en los ritmos lentos.
  const duraHalo = () => Math.max(REGLAS.halo.dura, esperaHalo / ritmo + REGLAS.halo.margen);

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
    const dano = Math.round(ataque.golpe * paso);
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

  // "atajo" es tocar la ficha en vez de dibujar: funciona, pero no arma cadena.
  function lanzar(id, precision, { atajo = false } = {}) {
    const h = HECHIZOS[id];
    const j = e.jugador;
    if (e.terminado) return { ok: false, motivo: 'fin' };
    if (j.luz < h.luz) {
      avisar('sinLuz', { hechizo: h });
      return { ok: false, motivo: 'luz' };
    }
    j.luz -= h.luz;
    const p = limitar(precision, 0, 1);
    e.cuentas.trazos++;
    e.cuentas.precision += p;
    j.cadena = atajo ? 0 : j.cadena + 1;
    e.cuentas.mejorCadena = Math.max(e.cuentas.mejorCadena, j.cadena);
    cargar(5 + p * 11);
    const impulso = 1 + REGLAS.porCadena * limitar(j.cadena - 1, 0, REGLAS.cadenaMax);
    const datos = { hechizo: h, precision: p, cadena: j.cadena };

    if (id === 'chispa') {
      const mareado = e.rival.fase === 'mareado' ? REGLAS.golpeMareado : 1;
      datos.dano = (6 + 13 * p) * impulso * mareado;
      datos.mareado = mareado > 1;
      avisar('chispa', datos);
      herir(datos.dano, 'chispa');
    } else if (id === 'halo') {
      const dura = duraHalo();
      j.escudo = { t: dura, dura, edad: 0, fuerza: REGLAS.halo.base + REGLAS.halo.extra * p, total: false };
      avisar('halo', datos);
    } else if (id === 'eco') {
      const r = e.rival;
      datos.corta = r.fase === 'prepara' && r.ataque.respuesta === 'eco' && p >= 0.2;
      avisar('eco', datos);
      if (datos.corta) {
        e.cuentas.cortes++;
        cargar(12);
        pasarA('mareado', REGLAS.mareo * (0.75 + 0.4 * p));
        avisar('mareo', { dura: r.dura });
        herir(5 + 5 * p, 'eco');
      } else {
        herir(3 + 3 * p, 'eco');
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
      j.escudo = { t: valor, dura: valor, edad: 0, fuerza: 1, total: true };
      e.rival.freno = valor;
    }
    return true;
  }

  // Cambia la velocidad del enemigo a medio duelo. El Halo que ya está puesto se
  // estira o se encoge igual que el ataque, para que siga cubriendo lo mismo.
  function ponerRitmo(nuevo) {
    const { escudo } = e.jugador;
    if (escudo && !escudo.total) {
      escudo.t *= ritmo / nuevo;
      escudo.dura *= ritmo / nuevo;
    }
    ritmo = nuevo;
  }

  function actualizar(dt) {
    if (e.terminado) return;
    e.tiempo += dt;
    const j = e.jugador;
    const r = e.rival;
    j.luz = Math.min(REGLAS.luz, j.luz + REGLAS.luzPorSegundo * dt);
    if (j.escudo) {
      j.escudo.t -= dt;
      j.escudo.edad += dt;
      if (j.escudo.t <= 0) {
        j.escudo = null;
        avisar('sinEscudo', {});
      }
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

  return { estado: e, actualizar, lanzar, fallar, llamarCompanero, ponerRitmo };
}
