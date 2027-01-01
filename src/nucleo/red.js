// Salas para dos magos. Aquí no hay reglas del duelo ni dibujos: solo quién está, qué se
// mandan y si alguien se fue. Cómo se juega por esta conexión está en enlinea.js.
//
// Un canal es cualquier cosa con { mandar(mensaje), alRecibir(fn), cerrar() } que le lleve los
// mensajes a los demás de la sala. Hoy es canalLocal (dos ventanas del mismo navegador); el de
// internet solo tiene que cumplir lo mismo.
import { ACCESORIOS, ORDEN_LUGARES } from '../datos/accesorios.js';
import { COMPANEROS } from '../datos/companeros.js';
import { GESTOS } from '../datos/gestos.js';
import { cuatroHechizos } from '../datos/hechizos.js';
import { PERSONAJE_INICIAL, PERSONAJES } from '../datos/personajes.js';
import { CONJUNTOS, ORDEN_RANURAS } from '../datos/ropa.js';
import { VARITA_INICIAL, VARITAS } from '../datos/varitas.js';

export const RED = {
  version: 1, // sube cuando cambian los mensajes: dos versiones distintas no juegan juntas
  late: 1, // cada cuántos segundos se avisa "aquí sigo"
  inquieto: 4, // sin saber del otro en este tiempo, el duelo espera
  ido: 15, // y en este, se da por perdido
  buscando: 12, // lo que se espera a que conteste una sala
  entreGestos: 1.5,
};

// ---------- Códigos ----------
// Cinco letras, sin las que se confunden y sin vocales, para que nunca salga una palabra.
export const LETRAS = 'BCDFGHJKMNPQRSTVWXYZ';
export const LARGO_CODIGO = 5;
export const crearCodigo = (azar = Math.random) => Array.from({ length: LARGO_CODIGO }, () => LETRAS[Math.min(LETRAS.length - 1, Math.floor(azar() * LETRAS.length))]).join('');

// Lo que alguien escribe o pega, como código; null si no es uno.
export function limpiarCodigo(texto) {
  const c = String(texto ?? '').toUpperCase().replace(/[^A-Z]/g, '');
  return c.length === LARGO_CODIGO && [...c].every((l) => LETRAS.includes(l)) ? c : null;
}
export function enlaceSala(codigo, pagina) {
  const url = new URL(pagina);
  url.search = '';
  url.hash = '';
  url.searchParams.set('sala', codigo);
  return url.href;
}
export function salaDelEnlace(pagina) {
  try { return limpiarCodigo(new URL(pagina).searchParams.get('sala')); } catch { return null; }
}

// ---------- Quién es el otro ----------
// Lo que llega de afuera nunca se usa tal cual: lo que no exista se cambia por lo inicial.
const conocido = (lista, id, si_no) => (typeof id === 'string' && Object.hasOwn(lista, id) ? id : si_no);

export function limpiarFicha(f) {
  const d = f && typeof f === 'object' ? f : {};
  const id = conocido(PERSONAJES, d.id, PERSONAJE_INICIAL);
  const nombre = (typeof d.nombre === 'string' ? d.nombre : '').replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 12);
  return {
    id,
    nombre: nombre || PERSONAJES[id].nombre,
    ropa: Object.fromEntries(ORDEN_RANURAS.map((r) => [r, conocido(CONJUNTOS, d.ropa?.[r], id)])),
    varita: conocido(VARITAS, d.varita, VARITA_INICIAL),
    companero: conocido(COMPANEROS, d.companero, 'tizne'),
    accesorios: Object.fromEntries(ORDEN_LUGARES
      .filter((l) => conocido(ACCESORIOS, d.accesorios?.[l], null) && ACCESORIOS[d.accesorios[l]].lugar === l)
      .map((l) => [l, d.accesorios[l]])),
    hechizos: cuatroHechizos(d.hechizos),
  };
}

// ---------- Canales ----------
// Entre ventanas del mismo navegador: sirve para probar sin internet.
export function canalLocal(codigo) {
  const c = new BroadcastChannel(`trazaluz-sala-${codigo}`);
  return {
    mandar: (m) => c.postMessage(m),
    alRecibir: (fn) => { c.onmessage = (ev) => fn(ev.data); },
    cerrar: () => c.close(),
  };
}

const relojReal = {
  ahora: () => performance.now() / 1000,
  cada: (segundos, fn) => { const r = setInterval(fn, segundos * 1000); return () => clearInterval(r); },
};

// ---------- Salas ----------
// Quien abre la sala ("anfitrion") lleva las reglas; quien entra con el código es el invitado.
// "estado" pasa de 'esperando' a 'juntos'; si el otro se calla, a 'inquieto' (y regresa solo a
// 'juntos' si vuelve); y termina en 'cerrada'. "avisar" cuenta lo que pasa:
//   juntos { otro }, inquieto, vuelve, gesto { gesto }, revancha { ronda } (la que quiere el otro)
//   cerrada { motivo }: 'noHay', 'llena', 'version', 'seFue' (el otro), 'tardaste' (uno mismo
//   dejó el juego demasiado tiempo) o 'salir' (uno mismo, a propósito)
export function abrirSala({ codigo, anfitrion, ficha, canal = canalLocal(codigo), reloj = relojReal, avisar = () => {}, azar = Math.random }) {
  const yo = `${anfitrion ? 'a' : 'i'}${Math.floor(azar() * 1e9).toString(36)}${Math.floor(azar() * 1e9).toString(36)}`;
  const mia = limpiarFicha(ficha);
  const desde = reloj.ahora();
  let visto = desde; // la última vez que se supo del otro
  let suyo = null; // su identificador
  let escucha = null;
  let fuera = false; // quien juega aquí dejó la pantalla un momento
  let fueraDesde = 0;
  let latido = desde; // la última vez que esta página hizo algo: si pasó mucho, estuvo dormida
  let quiere = 0; // la ronda de revancha que se pidió aquí
  let ultimoGesto = -Infinity;
  let gestoRecibido = -Infinity;

  const mandar = (t, datos = {}) => canal.mandar({ v: RED.version, de: yo, para: suyo, t, ...datos });

  const sala = {
    codigo,
    anfitrion,
    estado: 'esperando',
    otro: null, // la ficha del otro mago
    suRevancha: 0, // la ronda que pidió el otro
    motivo: null, // por qué se cerró
    // Lo del duelo va aparte, para que no se mezcle con lo de la sala.
    mandar: (m) => { if (suyo && !fuera && sala.estado !== 'cerrada') mandar('duelo', { m }); },
    alRecibir: (fn) => { escucha = fn; },
    // Al cambiar de aplicación el juego se detiene: el otro tiene que esperar, aunque esta
    // página todavía conteste. Se llama con true al irse y con false al volver, también
    // mientras se espera a que alguien llegue.
    ausente(si) {
      if (fuera === si || sala.estado === 'cerrada') return;
      if (suyo && demasiado()) { irse(); return; }
      fuera = si;
      fueraDesde = reloj.ahora();
      if (suyo) estoy();
    },
    // La revancha empieza cuando los dos pidieron la misma ronda.
    pedirRevancha(ronda) {
      quiere = ronda;
      if (suyo && sala.estado !== 'cerrada') estoy();
    },
    gesto(cual) {
      if (sala.estado !== 'juntos' || !Object.hasOwn(GESTOS, cual) || reloj.ahora() - ultimoGesto < RED.entreGestos) return false;
      ultimoGesto = reloj.ahora();
      mandar('gesto', { gesto: cual });
      return true;
    },
    salir() {
      if (sala.estado === 'cerrada') return;
      if (suyo) mandar('adios');
      cerrar('salir');
    },
  };

  // "Aquí sigo", o "salí un momento". Repite lo de la revancha, por si se perdió en el camino.
  const estoy = () => mandar(fuera ? 'ausente' : 'late', { quiere });
  // Quien estuvo fuera demasiado tiempo es quien se fue, aunque al volver no haya visto el aviso.
  const demasiado = () => (fuera && reloj.ahora() - fueraDesde >= RED.ido) || reloj.ahora() - latido >= RED.ido;
  const irse = () => { mandar('adios'); cerrar('tardaste'); };

  function cerrar(motivo) {
    if (sala.estado === 'cerrada') return;
    sala.estado = 'cerrada';
    sala.motivo = motivo;
    parar();
    canal.cerrar();
    avisar('cerrada', { motivo });
  }

  function inquietar() {
    if (sala.estado !== 'juntos') return;
    sala.estado = 'inquieto';
    avisar('inquieto', {});
  }

  function juntar(m) {
    suyo = m.de;
    sala.otro = limpiarFicha(m.ficha);
    sala.estado = 'juntos';
    latido = fueraDesde = reloj.ahora(); // lo que se esperó antes no cuenta
    avisar('juntos', { otro: sala.otro });
  }

  canal.alRecibir((m) => {
    if (sala.estado === 'cerrada' || !m || typeof m !== 'object' || typeof m.de !== 'string' || m.de === yo) return;
    if (m.para && m.para !== yo) return; // es para otro
    // Cada versión entiende al menos "hola" y "version" de las demás.
    if (m.v !== RED.version) {
      if (suyo) return;
      if (anfitrion) { if (m.t === 'hola') canal.mandar({ v: RED.version, de: yo, para: m.de, t: 'version' }); } else if (m.para === yo) cerrar('version');
      return;
    }
    if (anfitrion && m.t === 'hola') {
      if (suyo && suyo !== m.de) { canal.mandar({ v: RED.version, de: yo, para: m.de, t: 'llena' }); return; }
      if (!suyo) juntar(m);
      visto = reloj.ahora();
      mandar('pasa', { ficha: mia }); // otra vez si ya había entrado: quizá no le llegó
      if (fuera) estoy();
      return;
    }
    if (!suyo) {
      if (anfitrion || m.para !== yo) return;
      if (m.t === 'llena' || m.t === 'version') cerrar(m.t);
      if (m.t === 'pasa') { visto = reloj.ahora(); juntar(m); }
      return;
    }
    if (m.de !== suyo) return;
    if (m.t === 'ausente') { inquietar(); return; }
    visto = reloj.ahora();
    if (sala.estado === 'inquieto') { sala.estado = 'juntos'; avisar('vuelve', {}); }
    if (m.t === 'adios') cerrar(m.ido === true ? 'tardaste' : 'seFue'); // "ido": se cansó de esperar
    if (m.t === 'late' && Number.isInteger(m.quiere) && m.quiere !== sala.suRevancha) {
      sala.suRevancha = m.quiere;
      avisar('revancha', { ronda: m.quiere });
    }
    if (m.t === 'duelo') escucha?.(m.m);
    if (m.t === 'gesto' && typeof m.gesto === 'string' && Object.hasOwn(GESTOS, m.gesto) && visto - gestoRecibido >= RED.entreGestos * 0.6) {
      gestoRecibido = visto;
      avisar('gesto', { gesto: m.gesto });
    }
  });

  const latir = () => {
    const ahora = reloj.ahora();
    if (!suyo) {
      if (anfitrion) return; // espera sin prisa a que alguien llegue
      if (ahora - desde >= RED.buscando) cerrar('noHay'); else mandar('hola', { ficha: mia });
      return;
    }
    if (demasiado()) { irse(); return; }
    latido = ahora;
    estoy();
    if (ahora - visto >= RED.ido) { mandar('adios', { ido: true }); cerrar('seFue'); } else if (ahora - visto >= RED.inquieto) inquietar();
  };
  const parar = reloj.cada(RED.late, latir);
  latir();
  return sala;
}
