import test from 'node:test';
import assert from 'node:assert/strict';
import { COMPANEROS } from '../src/datos/companeros.js';
import { GESTOS } from '../src/datos/gestos.js';
import { HECHIZOS, HECHIZOS_DE_MAGO } from '../src/datos/hechizos.js';
import { reglasDe } from '../src/datos/varitas.js';
import { copiarEstado, crearDueloEnLinea, empacarEstado, ENLINEA } from '../src/nucleo/enlinea.js';
import { calificarDuelo, crearDuelo, otro, PVP } from '../src/nucleo/pvp.js';
import { abrirSala, canalLocal, crearCodigo, enlaceSala, LETRAS, limpiarCodigo, limpiarFicha, RED, salaDelEnlace } from '../src/nucleo/red.js';

const conSemilla = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

// Un mundo de mentira: un reloj que se mueve a mano y una sala donde los mensajes tardan y a
// veces se pierden. Van y vienen como texto, igual que por internet.
function mundo({ tarda = 0, pierde = 0, azar = conSemilla(5) } = {}) {
  let ahora = 0;
  const citas = [];
  const correo = [];
  const gente = new Map();
  const reloj = {
    ahora: () => ahora,
    cada: (s, fn) => { const c = { s, fn, toca: ahora + s, de: [...gente.keys()].at(-1) }; citas.push(c); return () => citas.splice(citas.indexOf(c), 1); },
  };
  const m = {
    reloj,
    sinSenal: new Set(), // los nombres que se quedaron sin internet
    canal(nombre) {
      gente.set(nombre, null);
      return {
        mandar: (x) => { if (!m.sinSenal.has(nombre) && azar() >= pierde) correo.push({ de: nombre, texto: JSON.stringify(x), llega: ahora + tarda * (0.7 + azar() * 0.6) }); },
        alRecibir: (fn) => gente.set(nombre, fn),
        cerrar: () => gente.delete(nombre),
      };
    },
    // La página de alguien se queda dormida: ni sus relojes ni sus mensajes corren.
    dormir(quien, segundos) {
      const suyas = citas.filter((c) => c.de === quien);
      for (const c of suyas) c.toca = ahora + segundos;
      m.sinSenal.add(quien);
      m.avanzar(segundos - 0.1);
      m.sinSenal.delete(quien);
    },
    avanzar(segundos, cuadro = () => {}) {
      for (let i = 0; i < Math.round(segundos * 30); i++) {
        ahora += 1 / 30;
        for (const c of [...citas]) if (ahora >= c.toca) { c.toca += c.s; c.fn(); }
        for (const x of correo.filter((y) => y.llega <= ahora)) {
          correo.splice(correo.indexOf(x), 1);
          for (const [nombre, fn] of [...gente]) if (nombre !== x.de && !m.sinSenal.has(nombre)) fn?.(JSON.parse(x.texto));
        }
        cuadro(1 / 30);
      }
    },
  };
  return m;
}
const FICHAS = {
  ana: { id: 'coralia', nombre: 'Ana', varita: 'coral', companero: 'tizne', hechizos: ['chispa', 'halo', 'eco', 'prisma'] },
  beto: { id: 'bruno', nombre: 'Beto', varita: 'nube', companero: 'gota', hechizos: ['chispa', 'halo', 'eco', 'lazo'] },
};
function entrar(m, quien, anfitrion, ficha = FICHAS[quien] ?? { nombre: quien }) {
  const avisos = [];
  const sala = abrirSala({ codigo: 'BCDFG', anfitrion, ficha, canal: m.canal(quien), reloj: m.reloj, avisar: (tipo, d) => avisos.push({ tipo, ...d }) });
  return { sala, avisos, hubo: (t) => avisos.some((a) => a.tipo === t) };
}
function juntos(opciones) {
  const m = mundo(opciones);
  const ana = entrar(m, 'ana', true);
  const beto = entrar(m, 'beto', false);
  m.avanzar(4);
  assert.deepEqual([ana.sala.estado, beto.sala.estado], ['juntos', 'juntos']);
  return { m, ana, beto };
}

// ---------- Códigos y fichas ----------
test('Los códigos son de cinco letras que no se confunden, y se aceptan escritos de cualquier forma', () => {
  const azar = conSemilla(3);
  for (let i = 0; i < 300; i++) { const c = crearCodigo(azar); assert.equal(limpiarCodigo(c), c); assert.doesNotMatch(c, /[AEIOULÑ]/); }
  assert.equal(crearCodigo(() => 0.999999).length, 5);
  assert.equal(limpiarCodigo(' bcd-fg '), 'BCDFG');
  for (const malo of ['', null, undefined, 'BCDF', 'BCDFGH', 'BCDFA', '12345', {}]) assert.equal(limpiarCodigo(malo), null, String(malo));
  assert.equal(new Set(LETRAS).size, LETRAS.length);
});

test('El enlace lleva a la misma página con el código, y de vuelta', () => {
  const enlace = enlaceSala('BCDFG', 'https://ejemplo.com/juego/?sala=ZZZZZ&x=1#algo');
  assert.equal(enlace, 'https://ejemplo.com/juego/?sala=BCDFG');
  assert.equal(salaDelEnlace(enlace), 'BCDFG');
  for (const otra of ['https://ejemplo.com/', 'https://ejemplo.com/?sala=hola', 'nada']) assert.equal(salaDelEnlace(otra), null);
});

test('De la ficha del otro solo pasa lo que existe en el juego', () => {
  const f = limpiarFicha(FICHAS.beto);
  assert.deepEqual([f.id, f.nombre, f.varita, f.companero, f.hechizos], ['bruno', 'Beto', 'nube', 'gota', FICHAS.beto.hechizos]);
  assert.equal(limpiarFicha({ nombre: '<img src=x onerror="alert(1)">' }).nombre.match(/[<>"&=]/), null);
  assert.equal(limpiarFicha({ nombre: 'María José Ñandú' }).nombre, 'María José Ñ');
  for (const malo of [null, 7, 'x', [], { id: 'toString', varita: '__proto__', companero: 'constructor', ropa: 9, accesorios: { cabeza: 'alas', espalda: 4 }, hechizos: 'todos', nombre: {} }]) {
    const x = limpiarFicha(malo);
    assert.deepEqual([x.id, x.nombre, x.varita, x.companero, x.accesorios], ['nima', 'Nima', 'laton', 'tizne', {}]);
    assert.deepEqual(x.ropa, { prenda: 'nima', tunica: 'nima', botas: 'nima' });
    assert.equal(x.hechizos.length, 4);
  }
});

// ---------- Salas ----------
test('Con el código se encuentran los dos y cada uno sabe quién es el otro', () => {
  const { ana, beto } = juntos({ tarda: 0.1 });
  assert.equal(ana.sala.otro.nombre, 'Beto');
  assert.equal(beto.sala.otro.nombre, 'Ana');
  assert.equal(ana.avisos.filter((a) => a.tipo === 'juntos').length, 1);
  assert.equal(beto.avisos.filter((a) => a.tipo === 'juntos').length, 1);
});

test('Se encuentran aunque el invitado llegue antes o se pierdan mensajes', () => {
  const m = mundo({ tarda: 0.2, pierde: 0.4 });
  const beto = entrar(m, 'beto', false);
  m.avanzar(2);
  const ana = entrar(m, 'ana', true);
  m.avanzar(9);
  assert.deepEqual([ana.sala.estado, beto.sala.estado], ['juntos', 'juntos']);
});

test('Si no hay nadie en la sala se avisa, y quien la abrió puede esperar todo lo que quiera', () => {
  const m = mundo();
  const beto = entrar(m, 'beto', false);
  m.avanzar(RED.buscando + 1.5);
  assert.deepEqual(beto.avisos, [{ tipo: 'cerrada', motivo: 'noHay' }]);
  const ana = entrar(m, 'ana', true);
  m.avanzar(300);
  assert.equal(ana.sala.estado, 'esperando');
  assert.deepEqual(ana.avisos, []);
});

test('En una sala caben dos: al tercero se le dice y no molesta a los demás', () => {
  const { m, ana, beto } = juntos();
  const caro = entrar(m, 'caro', false);
  m.avanzar(3);
  assert.deepEqual(caro.avisos, [{ tipo: 'cerrada', motivo: 'llena' }]);
  assert.deepEqual([ana.sala.estado, beto.sala.estado, ana.sala.otro.nombre], ['juntos', 'juntos', 'Beto']);
});

test('Dos versiones distintas del juego no juegan juntas: se avisa', () => {
  const m = mundo();
  const ana = entrar(m, 'ana', true);
  const viejo = m.canal('viejo');
  const oido = [];
  viejo.alRecibir((x) => oido.push(x));
  viejo.mandar({ v: 0, de: 'viejo', t: 'hola', ficha: {} });
  m.avanzar(0.2);
  assert.equal(ana.sala.estado, 'esperando');
  assert.deepEqual(oido.map((x) => [x.t, x.para]), [['version', 'viejo']]);
  const beto = entrar(mundoCon(m, 9), 'beto', false);
  m.avanzar(0.3);
  assert.deepEqual(beto.avisos.at(-1), { tipo: 'cerrada', motivo: 'version' });
});
// El mismo mundo, pero lo que se escucha viene de otra versión.
const mundoCon = (m, v) => ({ ...m, canal: (n) => { const c = m.canal(n); return { ...c, alRecibir: (fn) => c.alRecibir((x) => fn({ ...x, v, t: 'version' })) }; }, reloj: m.reloj });

test('Un silencio corto pone el duelo en espera y vuelve solo; uno largo lo cierra', () => {
  const { m, ana, beto } = juntos();
  m.sinSenal.add('beto');
  m.avanzar(RED.inquieto + 1.5);
  assert.deepEqual([ana.sala.estado, beto.sala.estado], ['inquieto', 'inquieto']);
  m.sinSenal.clear();
  m.avanzar(1.5);
  assert.deepEqual([ana.sala.estado, beto.sala.estado], ['juntos', 'juntos']);
  assert.ok(ana.hubo('vuelve') && beto.hubo('vuelve'));
  m.sinSenal.add('beto');
  m.avanzar(RED.ido + 1.5);
  assert.deepEqual(ana.avisos.at(-1), { tipo: 'cerrada', motivo: 'seFue' });
});

test('Si alguien cambia de aplicación el otro espera; si tarda, se acaba', () => {
  for (const [quien, otra] of [['ana', 'beto'], ['beto', 'ana']]) {
    const x = juntos({ tarda: 0.1 });
    x[quien].sala.ausente(true);
    x.m.avanzar(0.3);
    assert.equal(x[otra].sala.estado, 'inquieto');
    x[quien].sala.mandar({ hola: 1 }); // su página todavía contesta, pero no cuenta como volver
    x.m.avanzar(5);
    assert.equal(x[otra].sala.estado, 'inquieto');
    x[quien].sala.ausente(false);
    x.m.avanzar(0.3);
    assert.equal(x[otra].sala.estado, 'juntos');
    assert.ok(x[otra].hubo('vuelve'));
    x[quien].sala.ausente(true);
    x.m.avanzar(RED.ido + 2);
    assert.deepEqual(x[otra].avisos.at(-1), { tipo: 'cerrada', motivo: 'seFue' });
    assert.deepEqual(x[quien].avisos.at(-1), { tipo: 'cerrada', motivo: 'tardaste' }, 'quien se fue lo sabe');
  }
});

test('Si el teléfono duerme la página demasiado tiempo, quien se durmió es quien se fue', () => {
  for (const [quien, otra] of [['ana', 'beto'], ['beto', 'ana']]) for (const avisa of [true, false]) {
    const x = juntos({ tarda: 0.05 });
    if (avisa) x[quien].sala.ausente(true);
    x.m.avanzar(0.2);
    x.m.dormir(quien, RED.ido + 3);
    if (avisa) x[quien].sala.ausente(false);
    x.m.avanzar(2);
    assert.deepEqual(x[quien].avisos.at(-1), { tipo: 'cerrada', motivo: 'tardaste' }, `${quien} ${avisa}`);
    assert.deepEqual(x[otra].avisos.at(-1), { tipo: 'cerrada', motivo: 'seFue' });
  }
});

test('Quien abrió la sala puede irse a mandar el enlace: cuenta desde que llega el otro', () => {
  const m = mundo();
  const ana = entrar(m, 'ana', true);
  ana.sala.ausente(true);
  m.avanzar(60);
  const beto = entrar(m, 'beto', false);
  m.avanzar(2);
  assert.deepEqual([ana.sala.estado, beto.sala.estado], ['juntos', 'inquieto'], 'llegó, pero Ana está en otra aplicación');
  m.avanzar(5);
  ana.sala.ausente(false);
  m.avanzar(0.3);
  assert.deepEqual([ana.sala.estado, beto.sala.estado], ['juntos', 'juntos']);
  m.avanzar(20);
  assert.deepEqual([ana.sala.estado, beto.sala.estado], ['juntos', 'juntos']);
});

test('La revancha empieza solo si los dos piden la misma ronda, aunque se pierdan mensajes', () => {
  const { m, ana, beto } = juntos({ pierde: 0.4, tarda: 0.1 });
  const va = (q, otro) => q.sala.suRevancha === otro;
  ana.sala.pedirRevancha(2);
  m.avanzar(8);
  assert.ok(va(beto, 2) && !va(ana, 2));
  assert.deepEqual(beto.avisos.filter((a) => a.tipo === 'revancha'), [{ tipo: 'revancha', ronda: 2 }], 'se avisa una vez');
  beto.sala.pedirRevancha(2);
  m.avanzar(8);
  assert.ok(va(ana, 2));
});

test('Al salirse uno, el otro lo sabe enseguida', () => {
  const { m, ana, beto } = juntos({ tarda: 0.1 });
  beto.sala.salir();
  m.avanzar(0.3);
  assert.deepEqual(ana.avisos.at(-1), { tipo: 'cerrada', motivo: 'seFue' });
  assert.deepEqual(beto.avisos.at(-1), { tipo: 'cerrada', motivo: 'salir' });
  beto.sala.salir();
  assert.equal(beto.avisos.filter((a) => a.tipo === 'cerrada').length, 1);
});

test('Solo hay cuatro gestos, y no se pueden mandar sin parar', () => {
  const { m, ana, beto } = juntos();
  assert.equal(Object.keys(GESTOS).length, 4);
  assert.equal(beto.sala.gesto('hola'), true);
  assert.equal(beto.sala.gesto('bonito'), false, 'muy seguido');
  assert.equal(beto.sala.gesto('<b>groseria</b>'), false);
  m.avanzar(2);
  assert.equal(beto.sala.gesto('otra'), true);
  m.avanzar(0.2);
  assert.deepEqual(ana.avisos.filter((a) => a.tipo === 'gesto').map((a) => a.gesto), ['hola', 'otra']);
});

test('Lo que no se entiende no rompe la sala', () => {
  const { m, ana } = juntos();
  const raro = m.canal('raro');
  for (const x of [null, 4, 'hola', [], {}, { v: 1 }, { v: 1, de: 'x', t: 'duelo', m: {} }, { v: 1, de: 'x', t: 'adios' }, { v: 1, de: 7, t: 'hola' }]) raro.mandar(x);
  m.avanzar(1);
  assert.equal(ana.sala.estado, 'juntos');
});

test('Dos ventanas del mismo navegador se encuentran de verdad', async () => {
  const espera = (ms) => new Promise((r) => { setTimeout(r, ms); });
  const cierra = [];
  const ana = abrirSala({ codigo: 'BCDFH', anfitrion: true, ficha: FICHAS.ana, canal: canalLocal('BCDFH'), avisar: (t, d) => t === 'cerrada' && cierra.push(d.motivo) });
  const beto = abrirSala({ codigo: 'BCDFH', anfitrion: false, ficha: FICHAS.beto });
  for (let i = 0; i < 60 && beto.estado !== 'juntos'; i++) await espera(20);
  assert.deepEqual([ana.estado, beto.estado], ['juntos', 'juntos']);
  beto.salir();
  for (let i = 0; i < 60 && !cierra.length; i++) await espera(20);
  assert.deepEqual(cierra, ['seFue']);
});

// ---------- El duelo por la conexión ----------
const mago = (f) => ({ varita: reglasDe(f.varita), companero: COMPANEROS[f.companero], hechizos: f.hechizos });
function duelo(opciones, { ronda = 1, limite } = {}) {
  const { m, ana, beto } = opciones?.m ? opciones : juntos(opciones);
  const azar = conSemilla(11);
  const lado = (quien, suya, otra) => {
    const avisos = [];
    const d = crearDueloEnLinea({ sala: quien.sala, yo: mago(suya), rival: mago(otra), ronda, limite, azar, avisar: (tipo, x) => avisos.push({ tipo, ...x }) });
    return { d, avisos, hubo: (t, l) => avisos.some((a) => a.tipo === t && (!l || a.lado === l)) };
  };
  const a = lado(ana, FICHAS.ana, FICHAS.beto);
  const b = lado(beto, FICHAS.beto, FICHAS.ana);
  const avanzar = (s, cuadro) => m.avanzar(s, (dt) => { a.d.actualizar(dt); b.d.actualizar(dt); cuadro?.(dt); });
  return { m, ana, beto, a, b, avanzar };
}
function empezado(opciones, extra) {
  const x = duelo(opciones, extra);
  x.a.d.listo();
  x.b.d.listo();
  x.avanzar(1.5);
  assert.ok(x.a.hubo('empieza') && x.b.hubo('empieza'));
  return x;
}
// Lo que se ve en los dos teléfonos, con los lados volteados.
const iguales = ({ a, b }) => {
  const [x, y] = [a.d.estado, b.d.estado];
  for (const l of ['yo', 'rival']) for (const k of ['vida', 'cadena', 'carga']) assert.ok(Math.abs(x.lados[l][k] - y.lados[otro(l)][k]) < 0.01, `${l}.${k}: ${x.lados[l][k]} y ${y.lados[otro(l)][k]}`);
  assert.equal(x.terminado, y.terminado && otro(y.terminado));
};

test('El duelo empieza cuando los dos están listos, no antes', () => {
  const x = duelo({ tarda: 0.1 });
  x.a.d.listo();
  x.avanzar(3);
  assert.ok(!x.a.hubo('empieza') && !x.b.hubo('empieza'));
  assert.equal(x.a.d.estado.tiempo, 0);
  assert.equal(x.b.d.lanzar('yo', 'chispa', 1).ok, false);
  x.b.d.listo();
  x.avanzar(1);
  for (const q of [x.a, x.b]) assert.equal(q.avisos.filter((v) => v.tipo === 'empieza').length, 1);
  assert.ok(x.a.d.estado.tiempo > 0);
});

test('Lo que lanza cada quien le llega al otro, con los lados volteados', () => {
  const x = empezado({ tarda: 0.08 });
  const r = x.b.d.lanzar('yo', 'chispa', 0.9);
  assert.deepEqual([r.ok, r.hechizo.id, r.cadena], [true, 'chispa', 1]);
  x.avanzar(0.4);
  assert.ok(x.a.avisos.some((v) => v.tipo === 'vuela' && v.de === 'rival' && v.a === 'yo'));
  assert.ok(x.b.avisos.some((v) => v.tipo === 'vuela' && v.de === 'yo' && v.a === 'rival'));
  assert.equal(x.b.d.estado.enCamino[0].de, 'yo');
  x.avanzar(1.5);
  assert.ok(x.a.hubo('golpe', 'yo') && x.b.hubo('golpe', 'rival'));
  assert.ok(x.a.d.estado.lados.yo.vida < PVP.vida);
  iguales(x);
  // Y al revés.
  x.a.d.lanzar('yo', 'halo', 0.8);
  x.avanzar(0.4);
  assert.ok(x.b.hubo('halo', 'rival'));
  assert.ok(x.b.d.estado.lados.rival.escudo);
});

test('Eco le corta el trazo a quien tiene el dedo en la pantalla, en los dos sentidos', () => {
  for (const [quien, otroLado] of [['a', 'b'], ['b', 'a']]) {
    const x = empezado({ tarda: 0.05 });
    assert.equal(x[quien].d.trazar('yo', null, 3), true);
    x.avanzar(0.3);
    assert.ok(x[otroLado].hubo('traza', 'rival'));
    assert.ok(x[otroLado].d.estado.lados.rival.trazo);
    x[otroLado].d.lanzar('yo', 'eco', 0.9);
    x.avanzar(0.3);
    assert.ok(x[quien].hubo('mareo', 'yo'), quien);
    assert.equal(x[quien].d.estado.lados.yo.trazo, null);
    assert.equal(x[quien].d.lanzar('yo', 'chispa', 1).motivo, 'mareo');
    assert.ok(x[quien].hubo('mareado') && !x[otroLado].hubo('mareado'), 'ese aviso es solo para quien lo intentó');
  }
});

test('El choque se ve igual en los dos teléfonos y nadie empuja más rápido de lo que se puede trazar', () => {
  const x = empezado({ tarda: 0.05 });
  x.a.d.lanzar('yo', 'chispa', 0.8);
  x.avanzar(0.3);
  x.b.d.lanzar('yo', 'chispa', 0.8);
  x.avanzar(0.3);
  assert.ok(x.a.d.estado.choque && x.b.d.estado.choque);
  const antes = x.b.d.estado.choque.pos;
  assert.equal(x.b.d.lanzar('yo', x.b.d.estado.choque.pide.yo, 1).empuja, true);
  x.avanzar(0.3);
  assert.ok(x.b.d.estado.choque.pos > antes);
  assert.ok(Math.abs(x.b.d.estado.choque.pos + x.a.d.estado.choque.pos) < 0.01);
  assert.equal(x.b.d.estado.choque.pide.yo, x.a.d.estado.choque.pide.rival);
  // Un teléfono trucado que manda muchos empujes de golpe solo cuenta una vez.
  const { pos } = x.a.d.estado.choque;
  for (let i = 0; i < 6; i++) x.beto.sala.mandar({ r: 1, t: 'lanza', k: 100 + i, id: x.a.d.estado.choque.pide.rival, p: 50 });
  x.avanzar(0.2);
  const maximo = PVP.choque.base + PVP.choque.extra;
  assert.ok(pos - x.a.d.estado.choque.pos <= maximo + 0.001);
});

test('Duelos completos entre dos personas terminan igual en los dos lados, aun con mala señal', () => {
  const finales = new Set();
  for (let semilla = 1; semilla <= 8; semilla++) {
    const azar = conSemilla(semilla * 97);
    const x = empezado({ tarda: 0.12, pierde: semilla % 2 ? 0 : 0.12, azar: conSemilla(semilla) });
    const juega = (q, pulso) => {
      let espera = 1 + azar();
      return (dt) => {
        espera -= dt;
        const { estado: e } = q.d;
        if (espera > 0 || e.terminado) return;
        espera = 1 + azar() * 0.6;
        const p = Math.min(1, pulso + (azar() - 0.5) * 0.3);
        if (e.choque) { q.d.lanzar('yo', e.choque.pide.yo, p); return; }
        if (e.lados.yo.carga >= 100) q.d.llamarCompanero('yo');
        const viene = e.enCamino.some((h) => h.a === 'yo' && h.id === 'chispa');
        const id = viene && !e.lados.yo.escudo ? 'halo' : e.lados.yo.vida < 120 && e.lados.yo.hechizos.includes('lazo') && !e.lados.yo.lazo ? 'lazo' : azar() < 0.2 ? 'eco' : 'chispa';
        q.d.lanzar('yo', id, p);
      };
    };
    const [ja, jb] = [juega(x.a, semilla % 3 ? 0.8 : 0.6), juega(x.b, 0.7)];
    x.avanzar(150, (dt) => { ja(dt); jb(dt); });
    assert.ok(x.a.d.estado.terminado, `duelo ${semilla} termina`);
    iguales(x);
    for (const q of [x.a, x.b]) assert.equal(q.avisos.filter((v) => v.tipo === 'fin').length, 1);
    assert.equal(x.a.avisos.at(-1).tipo, 'fin');
    assert.equal(x.b.avisos.at(-1).tipo, 'fin');
    const [ra, rb] = [calificarDuelo(x.a.d.estado), calificarDuelo(x.b.d.estado)];
    assert.equal(ra.gana, !rb.gana);
    assert.ok(Number.isInteger(ra.nota) && Number.isInteger(rb.nota));
    assert.ok(rb.trazos > 5 && rb.precision > 30, 'el invitado también tiene sus números');
    finales.add(x.a.d.estado.terminado);
  }
  assert.ok(finales.size > 1, 'unas veces gana uno y otras el otro');
});

test('Mientras el otro no responde el duelo espera, y si se va gana quien se quedó', () => {
  const x = empezado();
  x.m.sinSenal.add('beto');
  x.avanzar(RED.inquieto + 1.5);
  const { tiempo } = x.a.d.estado;
  for (const q of [x.a, x.b]) assert.equal(q.d.lanzar('yo', 'chispa', 1).motivo, 'espera');
  x.avanzar(2);
  assert.equal(x.a.d.estado.tiempo, tiempo);
  x.m.sinSenal.clear();
  x.avanzar(3);
  assert.ok(x.a.d.estado.tiempo > tiempo);
  assert.ok(Math.abs(x.a.d.estado.tiempo - x.b.d.estado.tiempo) < 0.3);
  x.a.d.abandonar('rival');
  assert.equal(x.a.d.estado.terminado, 'yo');
  // Lo mismo si quien se va es quien llevaba las reglas.
  const y = empezado();
  y.b.d.abandonar('rival');
  assert.equal(y.b.d.estado.terminado, 'yo');
  assert.deepEqual(y.b.avisos.at(-1), { tipo: 'fin', gana: 'yo' });
});

test('El trazo del invitado se olvida si cambia de aplicación o si dura demasiado', () => {
  const x = empezado({ tarda: 0.05 });
  const suTrazo = () => x.a.d.estado.lados.rival.trazo;
  x.b.d.trazar('yo', null);
  x.avanzar(0.3);
  assert.ok(suTrazo());
  x.beto.sala.ausente(true); // y el aviso de que soltó el dedo nunca sale
  x.avanzar(0.3);
  assert.equal(suTrazo(), null);
  x.beto.sala.ausente(false);
  x.avanzar(0.5);
  x.a.d.lanzar('yo', 'eco', 0.9);
  x.avanzar(0.3);
  assert.ok(!x.b.hubo('mareo', 'yo'), 'sin trazo no hay nada que cortar');
  x.b.d.trazar('yo', null);
  x.avanzar(ENLINEA.olvida - 0.5);
  assert.ok(suTrazo());
  x.avanzar(1);
  assert.equal(suTrazo(), null);
  assert.equal(x.b.d.lanzar('yo', 'chispa', 0.9).ok, true, 'si sí seguía dibujando, su hechizo sale igual');
  x.avanzar(0.3);
  assert.ok(x.a.hubo('vuela'));
});

test('El duelo de quien se quedó fuera demasiado tiempo cuenta como perdido para él y ganado para el otro', () => {
  for (const quien of ['ana', 'beto']) {
    const x = empezado({ tarda: 0.05 });
    const lado = { ana: x.a, beto: x.b };
    x[quien].sala.ausente(true);
    x.avanzar(RED.ido + 2);
    for (const q of ['ana', 'beto']) lado[q].d.abandonar(x[q].avisos.at(-1).motivo === 'tardaste' ? 'yo' : 'rival');
    const otra = quien === 'ana' ? 'beto' : 'ana';
    assert.deepEqual([lado[quien].d.estado.terminado, lado[otra].d.estado.terminado], ['rival', 'yo']);
  }
});

test('Contra una persona el consejo no habla de cámara lenta ni de rivales más difíciles', () => {
  const d = crearDuelo({ yo: mago(FICHAS.ana), rival: mago(FICHAS.beto) });
  const c = d.estado.lados.yo.cuentas;
  d.abandonar('rival');
  Object.assign(c, { trazos: 10, precision: 5, choques: 2, cortes: 2, rotos: 1, bloqueos: 3 });
  assert.match(calificarDuelo(d.estado).consejo, /más lento/);
  assert.doesNotMatch(calificarDuelo(d.estado, { persona: true }).consejo, /lento/);
  c.precision = 9;
  assert.doesNotMatch(calificarDuelo(d.estado, { persona: true }).consejo, /difícil/);
});

test('En la revancha no se cuela nada del duelo anterior', () => {
  const x = empezado({ tarda: 0.1 });
  x.b.d.lanzar('yo', 'chispa', 1);
  const y = duelo(x, { ronda: 2 });
  x.beto.sala.mandar({ r: 1, t: 'lanza', k: 99, id: 'chispa', p: 1 });
  y.a.d.listo();
  y.b.d.listo();
  y.avanzar(3);
  assert.ok(y.a.hubo('empieza') && y.b.hubo('empieza'));
  assert.ok(!y.a.hubo('vuela'));
  assert.equal(y.a.d.estado.lados.yo.vida, PVP.vida);
});

test('Un estado o un trazo dañado no rompe nada', () => {
  const d = crearDuelo({ yo: mago(FICHAS.ana), rival: mago(FICHAS.beto) });
  for (const malo of [null, 7, 'x', {}, { lados: 4 }, { lados: { yo: { vida: 'mucha', luz: null, escudo: 3, trazo: 'x', descanso: { nada: 1, chispa: 'x' } } }, enCamino: [null, 3, { id: 'nada', de: 'yo' }, { id: 'chispa', de: 'yo', t: 'x' }], choque: { pide: 5 } }]) {
    copiarEstado(d.estado, malo);
    for (const m of Object.values(d.estado.lados)) for (const k of ['vida', 'luz', 'mareo', 'carga']) assert.ok(Number.isFinite(m[k]), k);
    for (const h of d.estado.enCamino) assert.ok(HECHIZOS[h.id] && Number.isFinite(h.t));
  }
  const x = empezado();
  for (const m of [null, 5, { r: 1 }, { r: 1, t: 'lanza', k: 50, id: 'toString', p: 1 }, { r: 1, t: 'lanza', k: 51, id: 'chispa', p: 'x' }, { r: 1, t: 'lanza', k: 'x', id: 'chispa', p: 1 }]) x.beto.sala.mandar(m);
  for (const m of [null, 5, { r: 1, t: 'estado' }, { r: 1, t: 'estado', avisos: [null] }, { r: 1, t: 'estado', e: {}, avisos: [[900, 'constructor', {}]] }]) x.ana.sala.mandar(m);
  x.avanzar(3);
  iguales(x);
});

test('Lo que viaja es chico y se entiende de ida y vuelta', () => {
  const d = crearDuelo({ yo: mago(FICHAS.ana), rival: mago(FICHAS.beto) });
  d.lanzar('yo', 'halo', 0.77);
  d.lanzar('rival', 'chispa', 0.5);
  d.actualizar(0.3);
  const texto = JSON.stringify(empacarEstado(d.estado));
  assert.ok(texto.length < 1600, String(texto.length));
  const copia = crearDuelo({ yo: mago(FICHAS.beto), rival: mago(FICHAS.ana) });
  copiarEstado(copia.estado, JSON.parse(texto));
  assert.equal(copia.estado.lados.rival.escudo.fuerza.toFixed(2), d.estado.lados.yo.escudo.fuerza.toFixed(2));
  assert.equal(copia.estado.enCamino[0].de, 'yo');
  assert.deepEqual(copia.estado.lados.yo.hechizos, FICHAS.beto.hechizos, 'lo fijo no viaja ni cambia');
  assert.ok(HECHIZOS_DE_MAGO.includes(copia.estado.enCamino[0].id));
});

// ---------- Mala señal y mensajes raros ----------
test('Con muy mala señal, dibujando y tocando fichas, los dos ven el mismo final y una sola vez', () => {
  for (let semilla = 1; semilla <= 10; semilla++) {
    const azar = conSemilla(semilla * 77);
    const x = empezadoComoSea({ tarda: 0.4, pierde: 0.2, azar: conSemilla(semilla) });
    const juega = (q) => {
      let espera = 1;
      return (dt) => {
        espera -= dt;
        const { estado: e } = q.d;
        if (espera > 0 || e.terminado) return;
        espera = 0.8 + azar() * 0.6;
        if (e.choque) { q.d.lanzar('yo', e.choque.pide.yo, 0.7); return; }
        q.d.llamarCompanero('yo');
        const { hechizos } = e.lados.yo;
        q.d.lanzar('yo', hechizos[Math.floor(azar() * hechizos.length)], 0.5 + azar() * 0.5, { atajo: azar() < 0.2 });
      };
    };
    const [ja, jb] = [juega(x.a), juega(x.b)];
    x.avanzar(170, (dt) => {
      ja(dt);
      jb(dt);
      for (const q of [x.a, x.b]) for (const m of Object.values(q.d.estado.lados)) assert.ok(m.vida >= 0 && m.vida <= PVP.vida && m.luz > -0.01 && m.luz <= PVP.luz + 0.01);
    });
    assert.ok(x.a.d.estado.terminado, `duelo ${semilla} termina`);
    iguales(x);
    for (const q of [x.a, x.b]) assert.equal(q.avisos.filter((v) => v.tipo === 'fin').length, 1);
  }
});
// Como "empezado", pero dando tiempo a que la mala señal deje entrar a los dos.
function empezadoComoSea(opciones) {
  const m = mundo(opciones);
  const [ana, beto] = [entrar(m, 'ana', true), entrar(m, 'beto', false)];
  m.avanzar(10);
  assert.deepEqual([ana.sala.estado, beto.sala.estado], ['juntos', 'juntos']);
  const x = duelo({ m, ana, beto });
  x.a.d.listo();
  x.b.d.listo();
  return x;
}

test('Si el final se pierde en el camino, el invitado lo pide y le llega aunque el otro ya no actualice', () => {
  const x = empezado({ tarda: 0.05 });
  x.m.sinSenal.add('beto');
  x.a.d.abandonar('yo');
  x.m.avanzar(1, (dt) => x.b.d.actualizar(dt));
  assert.equal(x.b.d.estado.terminado, null);
  x.m.sinSenal.clear();
  x.m.avanzar(3, (dt) => x.b.d.actualizar(dt)); // la azotea de quien llevaba las reglas ya se cerró
  assert.equal(x.b.d.estado.terminado, 'yo');
  assert.equal(x.b.avisos.filter((v) => v.tipo === 'fin').length, 1);
});

test('La luz y el descanso de Lazo del invitado no brincan mientras su trazo va en camino', () => {
  const x = empezado({ tarda: 0.3 });
  x.a.d.estado.lados.rival.vida = 100;
  x.avanzar(1);
  const { yo } = x.b.d.estado.lados;
  assert.equal(x.b.d.lanzar('yo', 'lazo', 0.9).ok, true);
  let antes = yo.luz;
  x.avanzar(2, (dt) => {
    assert.ok(yo.luz - antes <= PVP.luzPorSegundo * 1.5 * dt + 2, `de ${antes} a ${yo.luz}`);
    assert.ok(yo.lazo > PVP.lazo.descanso - 3, String(yo.lazo));
    antes = yo.luz;
  });
  assert.ok(yo.vida > 100);
  assert.equal(x.b.d.lanzar('yo', 'lazo', 0.9).motivo, 'descansa');
});

test('Muchos mensajes revueltos no tiran el duelo de ninguno de los dos', () => {
  const azar = conSemilla(9);
  const cosas = [null, 1e99, -5, 'x', {}, [], 'chispa', 'yo', '__proto__', true, { id: 'chispa' }, [['golpe']], ['yo']];
  const algo = () => cosas[Math.floor(azar() * cosas.length)];
  const x = empezado();
  for (let i = 0; i < 1500; i++) {
    const m = {
      r: 1, t: ['estado', 'lanza', 'traza', 'suelta', 'falla', 'llama', 'repite', 'listo'][i % 8], k: azar() < 0.5 ? i : algo(), id: algo(), p: algo(), va: algo(),
      e: { tiempo: algo(), choque: algo(), enCamino: algo(), lados: { yo: { vida: algo(), escudo: algo(), trazo: algo(), descanso: algo(), cuentas: algo() }, rival: algo() } },
      avisos: azar() < 0.5 ? algo() : [[i, ['golpe', 'vuela', 'lazo', 'choque', 'empuja'][i % 5], algo()]],
    };
    (azar() < 0.5 ? x.ana : x.beto).sala.mandar(m);
    x.avanzar(0.034);
    for (const q of [x.a, x.b]) for (const l of Object.values(q.d.estado.lados)) assert.ok(Number.isFinite(l.vida) && Number.isFinite(l.luz));
  }
  assert.equal({}.vida, undefined);
});

test('El choque también espera a quien cambia de aplicación, y sigue donde iba', () => {
  for (const quien of ['ana', 'beto']) {
    const x = empezado({ tarda: 0.05 });
    x.a.d.lanzar('yo', 'chispa', 0.9);
    x.b.d.lanzar('yo', 'chispa', 0.9);
    x.avanzar(0.4);
    assert.ok(x.a.d.estado.choque && x.b.d.estado.choque);
    // Su página deja de dibujar cuadros; la del otro sigue.
    const deja = quien === 'ana' ? x.b.d : x.a.d;
    x[quien].sala.ausente(true);
    x.m.avanzar(0.3, (dt) => deja.actualizar(dt));
    const antes = [x.a, x.b].map((q) => q.d.estado.choque.t);
    x.m.avanzar(10, (dt) => deja.actualizar(dt));
    assert.deepEqual([x.a, x.b].map((q) => q.d.estado.choque?.t), antes, 'el reloj del choque no corre');
    assert.equal(deja.lanzar('yo', 'chispa', 1).ok, false, 'ni se puede empujar a solas');
    x[quien].sala.ausente(false);
    x.avanzar(0.5);
    assert.ok(x.a.d.lanzar('yo', x.a.d.estado.choque.pide.yo, 0.9).ok);
    assert.ok(x.b.d.lanzar('yo', x.b.d.estado.choque.pide.yo, 0.9).ok);
    x.avanzar(PVP.choque.dura + 1);
    assert.ok(x.a.hubo('finChoque') && x.b.hubo('finChoque'));
    iguales(x);
  }
});

test('Si alguien se va justo antes de empezar, el duelo arranca para los dos cuando vuelve', () => {
  for (const quien of ['ana', 'beto']) {
    const x = duelo({ tarda: 0.05 });
    const [suyo, otra] = quien === 'ana' ? [x.a, x.b] : [x.b, x.a];
    suyo.d.listo();
    x.avanzar(0.3);
    x[quien].sala.ausente(true);
    x.m.avanzar(0.3, (dt) => otra.d.actualizar(dt));
    otra.d.listo();
    x.m.avanzar(5, (dt) => otra.d.actualizar(dt));
    assert.equal(otra.d.estado.tiempo, 0, 'el tiempo no corre para quien espera');
    x[quien].sala.ausente(false);
    x.avanzar(2);
    for (const q of [x.a, x.b]) assert.equal(q.avisos.filter((v) => v.tipo === 'empieza').length, 1, quien);
    assert.ok(Math.abs(x.a.d.estado.tiempo - x.b.d.estado.tiempo) < 0.3);
    iguales(x);
  }
});

test('Varias revanchas seguidas: da igual quién la pide primero o quién tarda en llegar a la azotea', () => {
  let x = duelo({ tarda: 0.08 });
  for (let ronda = 1; ronda <= 5; ronda++) {
    const [pronto, tarde] = ronda % 2 ? [x.a, x.b] : [x.b, x.a];
    pronto.d.listo();
    x.avanzar(2);
    tarde.d.listo();
    x.avanzar(1.5);
    for (const q of [x.a, x.b]) {
      assert.equal(q.avisos.filter((v) => v.tipo === 'empieza').length, 1, `ronda ${ronda}`);
      assert.equal(q.d.estado.lados.yo.vida, PVP.vida);
    }
    x.a.d.estado.lados.rival.vida = 1; // quien abrió la sala lleva las reglas
    x.a.d.lanzar('yo', 'eco', 0.9);
    x.avanzar(1.5);
    for (const q of [x.a, x.b]) assert.equal(q.avisos.filter((v) => v.tipo === 'fin').length, 1, `ronda ${ronda}`);
    iguales(x);
    const [uno, dos] = ronda % 2 ? [x.ana, x.beto] : [x.beto, x.ana];
    uno.sala.pedirRevancha(ronda + 1);
    x.m.avanzar(0.5);
    assert.deepEqual([dos.sala.suRevancha, uno.sala.suRevancha], [ronda + 1, ronda === 1 ? 0 : ronda], 'todavía falta uno');
    dos.sala.pedirRevancha(ronda + 1);
    x.m.avanzar(0.5);
    assert.equal(uno.sala.suRevancha, ronda + 1);
    x = duelo(x, { ronda: ronda + 1 });
  }
});

test('El enlace sirve aunque llegue en minúsculas, y quien pierde por irse no recibe nota', () => {
  assert.equal(salaDelEnlace('https://ejemplo.com/juego/?sala=bcdfg'), 'BCDFG');
  const x = empezado();
  x.b.d.lanzar('yo', 'chispa', 1);
  x.avanzar(0.3);
  x.b.d.abandonar('yo');
  const r = calificarDuelo(x.b.d.estado, { persona: true });
  assert.deepEqual([r.gana, r.empate, r.nota], [false, false, 0]);
});
