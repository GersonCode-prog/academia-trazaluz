// El duelo de magos entre dos teléfonos. Quien abrió la sala lleva las reglas (nucleo/pvp.js) y
// manda cómo va todo; el invitado manda sus trazos y copia lo que recibe. Los dos se usan igual
// que crearDuelo, y en los dos uno mismo es siempre "yo": aquí se voltean los lados.
//
//   const duelo = crearDueloEnLinea({ sala, yo, rival, avisar });
//   duelo.listo();        cuando ya se ve la azotea; al estar los dos llega el aviso "empieza"
//   duelo.actualizar(dt); en cada cuadro, también antes de empezar y mientras el otro no responde
//
// Mientras la sala no esté en 'juntos' el duelo espera: nadie puede lanzar nada.
//
// "yo" y "rival" son { varita, companero, hechizos }, como en crearDuelo, y "ronda" cuenta las
// revanchas de la misma sala: lo que llegue tarde de una anterior no se toma en cuenta.
import { HECHIZOS } from '../datos/hechizos.js';
import { crearDuelo, otro, PVP } from './pvp.js';

export const ENLINEA = {
  cada: 0.15, // segundos entre un estado y el siguiente, si no pasa nada
  memoria: 1, // los avisos se repiten este tiempo, por si un mensaje se pierde
  calla: 1.5, // sin saber nada en este tiempo, el invitado pide que le repitan
  entreEmpujes: 0.22, // en el choque nadie traza más rápido que esto
  trazo: 3, // lo que se supone que tarda un dedo, mientras no se sepa más
  olvida: 6, // un trazo que dura esto ya no cuenta: quizá se perdió el aviso de que lo soltó
  confirma: 1, // lo que tarda el invitado en dejar de creerle a sus propias cuentas
};

const LADOS = ['yo', 'rival'];
const FIJO = ['varita', 'companero', 'hechizos']; // ya lo sabe cada quien
// Avisos que solo le importan a quien lanzó.
const PRIVADOS = ['mareado', 'descansa', 'lleno', 'sinLuz'];
const AVISOS = new Set([...PRIVADOS, 'empieza', 'listo', 'golpe', 'mareo', 'despierta', 'traza', 'falla', 'halo', 'eco', 'lazo', 'vuela', 'choque', 'empuja', 'finChoque', 'bloqueo', 'apaga', 'rompe', 'sinEscudo', 'companero', 'fin']);

const voltearLado = (l) => (LADOS.includes(l) ? otro(l) : l);
const numero = (v, si_no = 0) => (Number.isFinite(v) ? v : si_no);
const corto = (v) => Math.round(v * 1000) / 1000;
const hechizo = (id) => (typeof id === 'string' && Object.hasOwn(HECHIZOS, id) ? id : null);

// Cómo se lee cada dato de un aviso. Lo que no está aquí, o viene mal, no pasa.
const ladoOEmpate = (v) => ([...LADOS, 'empate'].includes(v) ? voltearLado(v) : null);
const LEER = {
  lado: ladoOEmpate, gana: ladoOEmpate, de: ladoOEmpate, a: ladoOEmpate,
  id: hechizo, pide: hechizo, hechizo: (v) => HECHIZOS[hechizo(v) ?? 'chispa'],
  pos: (v) => -numero(v),
  origen: (v) => String(v).slice(0, 12), tipo: (v) => String(v).slice(0, 12),
  ...Object.fromEntries(['n', 't', 'dura', 'dano', 'precision', 'cadena', 'valor', 'cura'].map((k) => [k, (v) => numero(v)])),
  ...Object.fromEntries(['ok', 'final', 'mareado', 'justo', 'total', 'corta', 'empuja'].map((k) => [k, Boolean])),
};

const empacarAviso = (d = {}) => Object.fromEntries(Object.entries(d).filter(([k]) => Object.hasOwn(LEER, k)).map(([k, v]) => [k, k === 'hechizo' ? v.id : typeof v === 'number' ? corto(v) : v]));
const leerAviso = (d) => Object.fromEntries(Object.entries(d && typeof d === 'object' ? d : {}).filter(([k]) => Object.hasOwn(LEER, k)).map(([k, v]) => [k, LEER[k](v)]));

// ---------- El estado, de un teléfono al otro ----------
const redondear = (x) => (typeof x === 'number' ? corto(x) : Array.isArray(x) ? x.map(redondear) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, redondear(v)])) : x);

export function empacarEstado(e) {
  const mago = (m) => Object.fromEntries(Object.entries(m).filter(([k]) => !FIJO.includes(k)));
  return redondear({ tiempo: e.tiempo, terminado: e.terminado, choques: e.choques, choque: e.choque, enCamino: e.enCamino, lados: { yo: mago(e.lados.yo), rival: mago(e.lados.rival) } });
}

// Copia en "e" lo que mandó el otro, visto desde este lado. Los números que falten se quedan
// como estaban.
export function copiarEstado(e, s) {
  if (!s || typeof s !== 'object') return;
  const copiar = (a, b) => { for (const k of Object.keys(a)) if (typeof a[k] === 'number') a[k] = numero(b?.[k], a[k]); };
  copiar(e, s);
  e.terminado = ladoOEmpate(s.terminado);
  for (const lado of LADOS) {
    const m = e.lados[lado];
    const suyo = s.lados?.[otro(lado)] ?? {};
    copiar(m, suyo);
    copiar(m.cuentas, suyo.cuentas);
    m.descanso = Object.fromEntries(Object.entries(suyo.descanso ?? {}).filter(([id]) => hechizo(id)).map(([id, v]) => [id, numero(v)]));
    m.escudo = suyo.escudo ? { t: numero(suyo.escudo.t), dura: numero(suyo.escudo.dura, 1) || 1, edad: numero(suyo.escudo.edad), fuerza: numero(suyo.escudo.fuerza), total: Boolean(suyo.escudo.total) } : null;
    m.trazo = suyo.trazo ? { id: hechizo(suyo.trazo.id), t: numero(suyo.trazo.t), dura: numero(suyo.trazo.dura, 1) || 1 } : null;
  }
  e.enCamino = (Array.isArray(s.enCamino) ? s.enCamino : []).slice(0, 24).filter((x) => hechizo(x?.id) && LADOS.includes(x.de)).map((x) => ({
    n: numero(x.n), id: x.id, de: otro(x.de), a: x.de, t: numero(x.t), dura: numero(x.dura, 1) || 1, dano: numero(x.dano), precision: numero(x.precision),
  }));
  e.choque = s.choque ? {
    pos: -numero(s.choque.pos), t: numero(s.choque.t), dura: numero(s.choque.dura, 1) || 1, final: Boolean(s.choque.final),
    pide: { yo: hechizo(s.choque.pide?.rival) ?? 'chispa', rival: hechizo(s.choque.pide?.yo) ?? 'chispa' },
  } : null;
}

export const crearDueloEnLinea = (opciones) => (opciones.sala.anfitrion ? anfitrion(opciones) : invitado(opciones));

// ---------- Quien lleva las reglas ----------
function anfitrion({ sala, yo, rival, ronda = 1, avisar = () => {}, ...extra }) {
  let pasado = 0; // segundos desde que se abrió, aunque el duelo espere
  let enviado = 0;
  let serie = 0;
  let recientes = []; // { k, tipo, d, en }
  let pendiente = false;
  let atendido = 0; // el último trazo del invitado que ya se contó
  let empuje = -Infinity;
  const listos = { yo: false, rival: false };

  const duelo = crearDuelo({ yo, rival, ...extra, avisar: contar });
  const e = duelo.estado;

  function contar(tipo, d = {}) {
    const privado = PRIVADOS.includes(tipo);
    if (!privado || d.lado === 'rival') {
      recientes.push({ k: ++serie, tipo, d: empacarAviso(d), en: pasado });
      pendiente = true;
    }
    if (!privado || d.lado === 'yo') avisar(tipo, d);
    if (tipo === 'fin') mandar(); // después de esto puede que ya nadie llame a actualizar
  }

  function mandar() {
    pendiente = false;
    enviado = pasado;
    sala.mandar({ r: ronda, t: 'estado', e: empacarEstado(e), va: listos.yo && listos.rival, k: atendido, avisos: recientes.map(({ k, tipo, d }) => [k, tipo, d]) });
    recientes = recientes.filter((x) => pasado - x.en < ENLINEA.memoria);
  }

  function empezar() {
    if (listos.yo && listos.rival) contar('empieza');
  }

  sala.alRecibir((m) => {
    if (!m || typeof m !== 'object' || m.r !== ronda) return;
    if (m.t === 'repite') { mandar(); return; }
    if (m.t === 'listo') { if (!listos.rival) { listos.rival = true; empezar(); } return; }
    if (!Number.isInteger(m.k) || m.k <= atendido || !(listos.yo && listos.rival) || e.terminado) return;
    atendido = m.k;
    if (m.t === 'traza') duelo.trazar('rival', null, ENLINEA.trazo);
    if (m.t === 'suelta') duelo.soltarTrazo('rival');
    if (m.t === 'falla') duelo.fallar('rival');
    if (m.t === 'llama') duelo.llamarCompanero('rival');
    if (m.t === 'lanza' && hechizo(m.id)) {
      if (e.choque) {
        if (pasado - empuje < ENLINEA.entreEmpujes) return;
        empuje = pasado;
      }
      duelo.lanzar('rival', m.id, numero(m.p), { atajo: m.atajo === true });
    }
    pendiente = true;
  });

  const puede = () => listos.yo && listos.rival && sala.estado === 'juntos';
  return {
    ...duelo,
    listo() { if (!listos.yo) { listos.yo = true; empezar(); } },
    trazar: (lado, id, dura = ENLINEA.trazo) => puede() && duelo.trazar(lado, id, dura),
    lanzar: (...datos) => (puede() ? duelo.lanzar(...datos) : { ok: false, motivo: 'espera' }),
    llamarCompanero: (...datos) => puede() && duelo.llamarCompanero(...datos),
    actualizar(dt) {
      pasado += dt;
      if (puede()) duelo.actualizar(dt);
      const { trazo } = e.lados.rival;
      if (trazo && (sala.estado !== 'juntos' || trazo.t > ENLINEA.olvida)) { duelo.soltarTrazo('rival'); pendiente = true; }
      if (pendiente || pasado - enviado >= ENLINEA.cada) mandar();
    },
  };
}

// ---------- Quien entró con el código ----------
function invitado({ sala, yo, rival, ronda = 1, avisar = () => {}, ...extra }) {
  // Las mismas reglas, pero solo para saber qué se puede lanzar: lo que pasa lo decide el otro.
  const duelo = crearDuelo({ yo, rival, ...extra, avisar });
  const e = duelo.estado;
  let pasado = 0;
  let oido = 0;
  let pedido = -Infinity;
  let visto = 0; // el último aviso contado
  let hecho = 0; // lo último que se mandó
  let cuando = -Infinity;
  let va = false;
  let listo = false;
  let acabo = false;

  const mandar = (t, d = {}) => { cuando = pasado; sala.mandar({ r: ronda, t, k: ++hecho, ...d }); };
  const pedir = (t) => { pedido = pasado; sala.mandar({ r: ronda, t }); };

  sala.alRecibir((m) => {
    if (!m || typeof m !== 'object' || m.r !== ronda || m.t !== 'estado' || acabo) return;
    oido = pasado;
    // Mientras el otro no haya contado mi último trazo, le creo a mis cuentas de luz y de
    // descanso: si no, la barra brincaría.
    const { luz, cadena, lazo, descanso } = e.lados.yo;
    copiarEstado(e, m.e);
    const mio = e.lados.yo;
    if (!e.terminado && numero(m.k) < hecho && pasado - cuando < ENLINEA.confirma) Object.assign(mio, { luz: Math.min(luz, mio.luz), cadena, lazo: Math.max(lazo, mio.lazo), descanso: { ...mio.descanso, ...descanso } });
    for (const [k, tipo, d] of Array.isArray(m.avisos) ? m.avisos.filter(Array.isArray) : []) {
      if (!Number.isInteger(k) || k <= visto || !AVISOS.has(tipo)) continue;
      visto = k;
      if (tipo === 'empieza') { if (!va) { va = true; avisar('empieza', {}); } continue; }
      if (tipo === 'fin') continue; // se dice al final, con el estado ya puesto
      avisar(tipo, leerAviso(d));
    }
    if (m.va === true && !va) { va = true; avisar('empieza', {}); } // se perdió el aviso
    terminar();
  });

  function terminar() {
    if (!e.terminado || acabo) return;
    acabo = true;
    avisar('fin', { gana: e.terminado });
  }

  // Entre un mensaje y otro, los relojes siguen corriendo para que todo se vea fluido.
  function adelantar(dt) {
    if (e.choque) { e.choque.t = Math.max(0.01, e.choque.t - dt); return; }
    e.tiempo = Math.min(PVP.limite, e.tiempo + dt);
    for (const m of Object.values(e.lados)) {
      const paso = m.lento > 0 ? dt * 0.5 : dt;
      for (const k of ['lento', 'gratis', 'lazo', 'mareo']) m[k] = Math.max(0, m[k] - dt);
      m.luz = Math.min(PVP.luz, m.luz + PVP.luzPorSegundo * (m.varita.luz ?? 1) * paso);
      for (const id of Object.keys(m.descanso)) m.descanso[id] = Math.max(0, m.descanso[id] - dt);
      if (m.trazo) m.trazo.t += paso;
      if (m.escudo) { m.escudo.t = Math.max(0.01, m.escudo.t - dt); m.escudo.edad += dt; }
    }
    for (const x of e.enCamino) x.t = Math.max(0.01, x.t - (e.lados[x.de].lento > 0 ? dt * 0.5 : dt));
  }

  const puede = () => va && !e.terminado && sala.estado === 'juntos';
  return {
    ...duelo,
    listo() { if (!listo) { listo = true; pedir('listo'); } },
    trazar(lado) {
      if (!puede() || e.choque || e.lados.yo.mareo > 0) return false;
      mandar('traza');
      return true;
    },
    soltarTrazo() { if (puede()) mandar('suelta'); },
    fallar() { if (puede()) mandar('falla'); },
    llamarCompanero() {
      if (!puede() || e.choque || e.lados.yo.carga < PVP.cargaMax) return false;
      e.lados.yo.carga = 0;
      mandar('llama');
      return true;
    },
    lanzar(lado, id, precision, { atajo = false } = {}) {
      if (!puede()) return { ok: false, motivo: 'espera' };
      if (duelo.impide('yo', id, atajo)) return duelo.lanzar('yo', id, precision, { atajo }); // avisa por qué no salió
      const m = e.lados.yo;
      const choca = Boolean(e.choque);
      if (!choca) {
        m.luz -= duelo.costo('yo', id);
        if (id === 'lazo') m.lazo = PVP.lazo.descanso;
      }
      if (atajo) m.descanso[id] = PVP.descanso;
      m.cadena = atajo ? 0 : m.cadena + 1;
      mandar('lanza', { id, p: corto(precision), atajo });
      return { ok: true, lado: 'yo', hechizo: HECHIZOS[id], precision, cadena: m.cadena, ...(choca ? { empuja: true } : {}) };
    },
    abandonar(lado) {
      if (e.terminado) return;
      e.terminado = otro(lado);
      terminar();
    },
    actualizar(dt) {
      pasado += dt;
      if (puede()) adelantar(dt);
      if (acabo || pasado - pedido < 0.5) return;
      if (listo && !va) pedir('listo'); else if (pasado - oido > ENLINEA.calla) pedir('repite');
    },
  };
}
