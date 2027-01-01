// Reglas del duelo entre dos magos. Los dos lados ("yo" y "rival") juegan con las mismas:
// aquí no se sabe si enfrente hay un bot o una persona. Tampoco hay dibujos ni sonido: la
// escena llama a actualizar(dt) y a lanzar(...), y escucha lo que pasa con "avisar".
//
// Lo especial es el choque de luz: si dos Chispas se encuentran en el aire, los dos magos
// empujan la misma luz. Cada quien traza la figura que se le pide y la luz se va hacia el
// que dibuja peor.
import { cuatroHechizos, HECHIZOS } from '../datos/hechizos.js';
import { fuerzaVarita } from '../datos/varitas.js';

export const PVP = {
  vida: 240,
  luz: 100,
  luzInicial: 70,
  luzPorSegundo: 12,
  limite: 90, // segundos; después viene el último choque
  chispa: { vuelo: 1.15, base: 8, extra: 14 },
  halo: { dura: 3.2, base: 0.6, extra: 0.4, justo: 0.75, reflejo: 10 },
  eco: { vuelo: 0.5, base: 4, extra: 5, apaga: 26, mareo: 1.7 },
  prisma: { vuelo: 1, base: 5, extra: 6, rompe: 14, mareo: 0.9 },
  // Vida que devuelve. Después descansa unos segundos, se haya dibujado o tocado: así saca de
  // un apuro, pero no gana quien se cura sin parar.
  lazo: { base: 6, extra: 21, descanso: 15 },
  mareado: 1.35, // los golpes duelen más a quien está mareado
  choque: { dura: 6, final: 8, base: 0.13, extra: 0.25, golpe: 18, premio: 20, parejo: 0.05, empate: 6, cerca: 0.12 },
  porCadena: 0.05,
  cadenaMax: 6,
  cargaMax: 100,
  descanso: 5,
  suave: 0.5,
  fogata: 1.3,
  coraza: { freno: 3.5, vida: 8 }, // Roco además frena al rival y tapa alguna grieta
};

export const otro = (lado) => (lado === 'yo' ? 'rival' : 'yo');
const limitar = (v, a, b) => Math.min(b, Math.max(a, v));

function mago({ varita = {}, companero, hechizos }) {
  return {
    varita, // sus reglas (datos/varitas.js)
    companero,
    hechizos: cuatroHechizos(hechizos), // los cuatro que trae: no puede usar otros
    vida: PVP.vida,
    luz: PVP.luzInicial,
    escudo: null, // { t, dura, edad, fuerza, total }
    trazo: null, // { id, t, dura }: lo que está dibujando, si se puede ver
    mareo: 0,
    lento: 0, // viento en contra de Vela
    suave: 0, // golpes que amortigua Lana
    gratis: 0, // Fogata de Lumbre
    carga: 0,
    cadena: 0,
    descanso: {}, // fichas tocadas
    lazo: 0, // lo que le falta a Lazo para volver a salir
    cuentas: { trazos: 0, toques: 0, perfectos: 0, fallados: 0, precision: 0, danoRecibido: 0, bloqueos: 0, cortes: 0, rotos: 0, curado: 0, choques: 0, mejorCadena: 0 },
  };
}

export function crearDuelo({ yo, rival, limite = PVP.limite, azar = Math.random, avisar = () => {} }) {
  const e = {
    tiempo: 0,
    terminado: null, // 'yo' | 'rival' | 'empate'
    lados: { yo: mago(yo), rival: mago(rival) },
    enCamino: [], // hechizos volando: { n, id, de, a, t, dura, dano, precision }
    choque: null, // { pos, t, dura, final, pide: { yo, rival } }; pos va de -1 (yo) a 1 (rival)
    choques: 0,
  };
  let serie = 0;

  const costo = (lado, id) => {
    const m = e.lados[lado];
    return m.gratis > 0 ? 0 : HECHIZOS[id].luz * (m.varita.gasto ?? 1);
  };

  function cargar(lado, v) {
    const m = e.lados[lado];
    const antes = m.carga;
    m.carga = limitar(antes + v, 0, PVP.cargaMax);
    if (antes < PVP.cargaMax && m.carga >= PVP.cargaMax) avisar('listo', { lado });
  }

  function acabar(gana) {
    if (e.terminado) return;
    e.terminado = gana;
    e.enCamino = [];
    e.choque = null;
    avisar('fin', { gana });
  }

  // Un golpe que llega. Devuelve lo que dolió de verdad.
  function herir(lado, dano, origen) {
    const m = e.lados[lado];
    let real = dano * (m.mareo > 0 && origen !== 'choque' ? PVP.mareado : 1);
    if (m.suave > 0 && real >= 3) {
      real *= PVP.suave;
      m.suave--;
    }
    real = Math.min(m.vida, Math.round(real));
    if (real <= 0) return 0;
    m.vida -= real;
    m.cuentas.danoRecibido += real;
    avisar('golpe', { lado, dano: real, origen, mareado: m.mareo > 0 });
    if (m.vida <= 0) acabar(otro(lado));
    return real;
  }

  function marear(lado, segundos) {
    const m = e.lados[lado];
    m.trazo = null;
    m.mareo = Math.max(m.mareo, segundos);
    avisar('mareo', { lado, dura: segundos });
  }

  // ---------- Trazos ----------
  // Avisa que ese lado empezó a dibujar algo que el otro puede ver. Quien no lo use
  // (la persona que juega contra un bot) simplemente lanza. Si todavía no se sabe qué figura
  // será, como con el dedo de una persona, "id" es null.
  function trazar(lado, id, dura) {
    const m = e.lados[lado];
    if (e.terminado || e.choque || m.mareo > 0 || (id !== null && !m.hechizos.includes(id))) return false;
    m.trazo = { id, t: 0, dura };
    avisar('traza', { lado, id, dura });
    return true;
  }
  function soltarTrazo(lado) { e.lados[lado].trazo = null; }

  function fallar(lado) {
    const m = e.lados[lado];
    m.cuentas.fallados++;
    m.cadena = 0;
    m.trazo = null;
    avisar('falla', { lado });
  }

  // Por qué ese hechizo no puede salir ahora, o null si sí puede.
  function impide(lado, id, atajo = false) {
    const m = e.lados[lado];
    if (e.terminado) return 'fin';
    if (!m.hechizos.includes(id)) return 'noLleva';
    if (e.choque && e.choque.pide[lado] !== id) return 'otra';
    if (!e.choque && m.mareo > 0) return 'mareo';
    if (atajo && m.descanso[id] > 0) return 'descansa';
    if (e.choque) return null; // en el choque la luz es de los dos
    if (id === 'lazo' && m.vida >= PVP.vida) return 'lleno'; // curarse sin heridas sería tirar la luz
    if (id === 'lazo' && m.lazo > 0) return 'descansa';
    return m.luz < costo(lado, id) ? 'luz' : null;
  }
  const AVISO = { mareo: 'mareado', descansa: 'descansa', lleno: 'lleno', luz: 'sinLuz' };

  function lanzar(lado, id, precision, { atajo = false } = {}) {
    const h = HECHIZOS[id];
    const m = e.lados[lado];
    const r = e.lados[otro(lado)];
    const motivo = impide(lado, id, atajo);
    if (motivo) {
      if (AVISO[motivo]) avisar(AVISO[motivo], { lado, hechizo: h });
      return { ok: false, motivo };
    }
    if (!e.choque) m.luz -= costo(lado, id);
    m.trazo = null;
    const p = limitar(precision, 0, 1);
    m.cuentas.trazos++;
    m.cuentas.precision += p;
    if (atajo) { m.descanso[id] = PVP.descanso; m.cuentas.toques++; } else if (p >= 0.9) m.cuentas.perfectos++;
    m.cadena = atajo ? 0 : m.cadena + 1;
    m.cuentas.mejorCadena = Math.max(m.cuentas.mejorCadena, m.cadena);
    const datos = { ok: true, lado, hechizo: h, precision: p, cadena: m.cadena };
    if (e.choque) return { ...datos, ...empujar(lado, p) };

    cargar(lado, 4 + p * 8);
    const fuerza = fuerzaVarita(m.varita, id, p) * (m.gratis > 0 ? PVP.fogata : 1);
    if (id === 'chispa') {
      const impulso = 1 + PVP.porCadena * limitar(m.cadena - 1, 0, PVP.cadenaMax);
      volar(lado, id, (PVP.chispa.base + PVP.chispa.extra * p) * fuerza * impulso, p);
    } else if (id === 'halo') {
      const { dura, base, extra } = PVP.halo;
      const halo = { t: dura, dura, edad: 0, fuerza: limitar(base + extra * p + (m.varita.halo ?? 0), 0, 1), total: false };
      if (!m.escudo?.total) m.escudo = halo; // la Coraza cubre más
      avisar('halo', datos);
    } else if (id === 'eco') {
      // Cortar es inmediato: si el otro está dibujando, pierde el trazo.
      datos.corta = Boolean(r.trazo) && p >= 0.2;
      avisar('eco', datos);
      if (datos.corta) {
        m.cuentas.cortes++;
        cargar(lado, 10);
        marear(otro(lado), PVP.eco.mareo * (0.75 + 0.4 * p) * (m.varita.eco ?? 1));
        herir(otro(lado), (PVP.eco.base + PVP.eco.extra * p) * fuerza, 'eco');
      } else volar(lado, id, (PVP.eco.base + PVP.eco.extra * p) * fuerza, p);
    } else if (id === 'prisma') {
      volar(lado, id, (PVP.prisma.base + PVP.prisma.extra * p) * fuerza, p);
    } else if (id === 'lazo') {
      // Las varitas cambian lo que pega, no lo que cura.
      const cura = Math.min(PVP.vida - m.vida, Math.round(PVP.lazo.base + PVP.lazo.extra * p));
      m.vida += cura;
      m.lazo = PVP.lazo.descanso;
      m.cuentas.curado += cura;
      avisar('lazo', { ...datos, cura });
    }
    return datos;
  }

  function volar(de, id, dano, precision) {
    const dura = PVP[id].vuelo;
    const x = { n: ++serie, id, de, a: otro(de), t: dura, dura, dano, precision };
    avisar('vuela', { ...x });
    // Dos Chispas de frente se encuentran: empieza el choque.
    const contra = id === 'chispa' && e.enCamino.find((y) => y.id === 'chispa' && y.a === de && y.t > PVP.choque.cerca);
    if (!contra) { e.enCamino.push(x); return; }
    e.enCamino = e.enCamino.filter((y) => y !== contra);
    const ventaja = limitar((dano - contra.dano) / 60, -0.2, 0.2);
    empezarChoque(de === 'yo' ? ventaja : -ventaja);
  }

  // ---------- Choque de luz ----------
  // A cada quien se le piden solo las figuras que trae.
  const pedir = (lado, antes) => {
    const lista = e.lados[lado].hechizos.filter((id) => id !== antes);
    return lista[Math.min(lista.length - 1, Math.floor(azar() * lista.length))];
  };

  function empezarChoque(pos, final = false) {
    const dura = final ? PVP.choque.final : PVP.choque.dura;
    for (const m of Object.values(e.lados)) { m.trazo = null; m.mareo = 0; }
    e.choques++;
    e.choque = { pos, t: dura, dura, final, pide: { yo: 'chispa', rival: 'chispa' } };
    avisar('choque', { final, dura, pide: 'chispa' });
  }

  function empujar(lado, p) {
    const c = e.choque;
    const paso = PVP.choque.base + PVP.choque.extra * p;
    c.pos = limitar(c.pos + (lado === 'yo' ? paso : -paso), -1, 1);
    c.pide[lado] = pedir(lado, c.pide[lado]);
    const datos = { empuja: true, pos: c.pos, pide: c.pide[lado] };
    avisar('empuja', { lado, precision: p, ...datos });
    if (Math.abs(c.pos) >= 1) cerrarChoque();
    return datos;
  }

  function cerrarChoque() {
    const { pos, final } = e.choque;
    e.choque = null;
    const parejo = Math.abs(pos) <= PVP.choque.parejo;
    let gana = parejo ? null : pos > 0 ? 'yo' : 'rival';
    if (final) {
      // El último choque decide. Si quedó en medio, gana quien tenga más vida.
      const { yo: a, rival: b } = e.lados;
      if (!gana && a.vida !== b.vida) gana = a.vida > b.vida ? 'yo' : 'rival';
      if (gana) e.lados[gana].cuentas.choques++;
      avisar('finChoque', { gana, pos, final, dano: 0 });
      if (gana) { e.lados[otro(gana)].vida = 0; avisar('golpe', { lado: otro(gana), dano: 99, origen: 'final', mareado: false }); }
      acabar(gana ?? 'empate');
      return;
    }
    const dano = gana ? PVP.choque.golpe + PVP.choque.premio * Math.abs(pos) : PVP.choque.empate;
    if (gana) e.lados[gana].cuentas.choques++;
    avisar('finChoque', { gana, pos, final, dano });
    if (gana) {
      cargar(gana, 14);
      herir(otro(gana), dano, 'choque');
    } else {
      herir('yo', dano, 'choque');
      if (!e.terminado) herir('rival', dano, 'choque');
    }
  }

  // ---------- Lo que llega ----------
  function llegar(x) {
    const m = e.lados[x.a];
    if (x.id === 'chispa') {
      let pasa = 1;
      let justo = false;
      if (m.escudo) {
        pasa = 1 - m.escudo.fuerza;
        justo = !m.escudo.total && m.escudo.edad < PVP.halo.justo;
        if (!m.escudo.total) m.escudo = null;
      }
      if (pasa <= 0.45) {
        m.cuentas.bloqueos++;
        cargar(x.a, justo ? 18 : 9);
        avisar('bloqueo', { lado: x.a, justo });
        herir(x.a, x.dano * pasa, 'bloqueado');
        if (justo && !e.terminado) herir(x.de, PVP.halo.reflejo, 'reflejo');
      } else {
        m.cadena = 0;
        herir(x.a, x.dano * pasa, 'chispa');
      }
      return;
    }
    if (x.id === 'eco') {
      if (m.escudo) {
        m.cuentas.bloqueos++;
        avisar('bloqueo', { lado: x.a, justo: false });
        return;
      }
      m.luz = Math.max(0, m.luz - PVP.eco.apaga * (0.6 + 0.4 * x.precision));
      m.cadena = 0;
      avisar('apaga', { lado: x.a });
      herir(x.a, x.dano, 'eco');
      return;
    }
    // Prisma: contra un Halo rompe y marea; a la Coraza solo la rompe; sin escudo apenas pega.
    if (!m.escudo) { herir(x.a, x.dano, 'prisma'); return; }
    const { total } = m.escudo;
    m.escudo = null;
    e.lados[x.de].cuentas.rotos++;
    cargar(x.de, 10);
    avisar('rompe', { lado: x.a, total });
    if (!total) marear(x.a, PVP.prisma.mareo);
    herir(x.a, x.dano + (total ? 0 : PVP.prisma.rompe), 'prisma');
  }

  // ---------- Compañeros ----------
  function llamarCompanero(lado) {
    const m = e.lados[lado];
    const r = e.lados[otro(lado)];
    if (e.terminado || e.choque || m.carga < PVP.cargaMax) return false;
    m.carga = 0;
    const { tipo, valor } = m.companero.efecto;
    avisar('companero', { lado, tipo, valor });
    if (tipo === 'golpe') herir(otro(lado), valor, 'companero');
    if (tipo === 'cura') { m.vida = Math.min(PVP.vida, m.vida + valor); m.luz = PVP.luz; }
    if (tipo === 'coraza') {
      m.escudo = { t: valor, dura: valor, edad: 0, fuerza: 1, total: true };
      m.vida = Math.min(PVP.vida, m.vida + PVP.coraza.vida);
      r.lento = Math.max(r.lento, PVP.coraza.freno);
    }
    if (tipo === 'suave') m.suave = valor;
    if (tipo === 'fogata') { m.gratis = valor; m.luz = PVP.luz; }
    if (tipo === 'freno') r.lento = valor;
    return true;
  }

  // Alguien se fue a media pelea: gana el otro.
  const abandonar = (lado) => acabar(otro(lado));

  // ---------- Cada cuadro ----------
  function actualizar(dt) {
    if (e.terminado) return;
    if (e.choque) {
      // Mientras chocan, lo demás espera.
      e.choque.t -= dt;
      if (e.choque.t <= 0) cerrarChoque();
      return;
    }
    e.tiempo += dt;
    for (const [lado, m] of Object.entries(e.lados)) {
      const paso = m.lento > 0 ? dt * 0.5 : dt;
      m.lento = Math.max(0, m.lento - dt);
      m.luz = Math.min(PVP.luz, m.luz + PVP.luzPorSegundo * (m.varita.luz ?? 1) * paso);
      m.gratis = Math.max(0, m.gratis - dt);
      m.lazo = Math.max(0, m.lazo - dt);
      for (const id of Object.keys(m.descanso)) m.descanso[id] = Math.max(0, m.descanso[id] - dt);
      if (m.trazo) m.trazo.t += paso;
      if (m.mareo > 0) {
        m.mareo = Math.max(0, m.mareo - dt);
        if (!m.mareo) avisar('despierta', { lado });
      }
      if (m.escudo) {
        m.escudo.t -= dt;
        m.escudo.edad += dt;
        if (m.escudo.t <= 0) { m.escudo = null; avisar('sinEscudo', { lado }); }
      }
    }
    for (const x of [...e.enCamino]) {
      // El viento de Vela también frena lo que ese mago ya había lanzado.
      x.t -= e.lados[x.de].lento > 0 ? dt * 0.5 : dt;
      if (x.t > 0) continue;
      e.enCamino = e.enCamino.filter((y) => y !== x);
      llegar(x);
      if (e.terminado) return;
    }
    if (e.tiempo >= limite) {
      e.enCamino = [];
      const { yo: a, rival: b } = e.lados;
      empezarChoque(limitar((a.vida - b.vida) / PVP.vida, -0.45, 0.45), true);
    }
  }

  return { estado: e, actualizar, trazar, soltarTrazo, lanzar, impide, costo, fallar, llamarCompanero, abandonar };
}

// Nota del duelo, de 0 a 100: precisión 50, vida que te quedó 30 y choques 20. Con "persona",
// el consejo no habla de lo que solo pasa contra los rivales del juego.
export function calificarDuelo(estado, { persona = false } = {}) {
  const { yo, rival } = estado.lados;
  const c = yo.cuentas;
  const intentos = c.trazos + c.fallados;
  const precision = intentos ? c.precision / intentos : 0;
  const gana = estado.terminado === 'yo';
  const jugados = c.choques + rival.cuentas.choques;
  const choques = jugados ? c.choques / jugados : precision;
  const nota = gana ? Math.round(precision * 50 + (yo.vida / PVP.vida) * 30 + choques * 20) : 0;
  return {
    gana,
    empate: estado.terminado === 'empate',
    nota,
    precision: Math.round(precision * 100),
    choques: c.choques,
    deChoques: estado.choques,
    cadena: c.mejorCadena,
    perfectos: c.perfectos,
    toques: c.toques,
    trazos: c.trazos,
    vida: Math.round((yo.vida / PVP.vida) * 100),
    tiempo: Math.round(estado.tiempo),
    consejo: consejo({ gana, precision, c, rival, persona, trae: (id) => yo.hechizos.includes(id) }),
  };
}

// Solo habla de los hechizos que se llevaron al duelo.
function consejo({ gana, precision, c, rival, persona, trae }) {
  if (c.trazos && c.toques > c.trazos / 2) return 'Dibuja en vez de tocar las fichas: un trazo limpio pega casi el doble.';
  if (!gana && trae('halo') && c.bloqueos < 2) return persona ? 'Cuando venga su triángulo, cúbrete con Halo o responde con Chispa.' : 'Mira su varita: si traza un triángulo, cúbrete con Halo o responde con Chispa.';
  if (!gana && trae('lazo') && !c.curado) return 'Si te queda poca vida, dibuja Lazo: mientras más limpio, más te cura.';
  if (!gana && rival.cuentas.choques > c.choques) return 'En el choque gana quien traza limpio y seguido. No te apures de más.';
  if (precision < 0.7) return persona ? 'Dibuja un poco más grande y cierra bien cada figura: lo limpio pega más.' : 'Dibuja un poco más grande: mientras trazas, el duelo va más lento.';
  if (trae('eco') && c.cortes < 1) return 'Prueba Eco mientras tu rival dibuja: le corta el trazo y lo deja mareado.';
  if (trae('prisma') && rival.hechizos.includes('halo') && c.rotos < 1) return 'Si tu rival se cubre, Prisma le rompe el Halo.';
  if (c.choques < 1) return 'Lanza Chispa cuando la suya venga en camino y habrá choque de luz.';
  return persona ? 'Buen pulso. Ese duelo pide revancha.' : 'Buen pulso. Prueba con un rival más difícil.';
}
