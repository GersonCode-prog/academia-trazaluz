import test from 'node:test';
import assert from 'node:assert/strict';
import { COMPANEROS, ORDEN_COMPANEROS } from '../src/datos/companeros.js';
import { CUANTOS_SE_LLEVAN, cuatroHechizos, HECHIZOS, HECHIZOS_DE_MAGO, HECHIZOS_DE_SIEMPRE } from '../src/datos/hechizos.js';
import { ORDEN_PERSONAJES } from '../src/datos/personajes.js';
import { RIVALES, rivalesPara, rivalSorpresa } from '../src/datos/rivales.js';
import { CONJUNTOS, ORDEN_RANURAS } from '../src/datos/ropa.js';
import { ACCESORIOS } from '../src/datos/accesorios.js';
import { ORDEN_VARITAS, reglasDe, VARITAS } from '../src/datos/varitas.js';
import { crearBot, NIVELES, ORDEN_NIVELES } from '../src/nucleo/bot.js';
import { calificarDuelo, crearDuelo, otro, PVP } from '../src/nucleo/pvp.js';

const LADOS = ['yo', 'rival'];
const conSemilla = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

function nuevo({ yo = {}, rival = {}, ...extra } = {}) {
  const avisos = [];
  const d = crearDuelo({
    yo: { companero: COMPANEROS.tizne, ...yo },
    rival: { companero: COMPANEROS.tizne, ...rival },
    azar: () => 0,
    avisar: (tipo, datos) => avisos.push({ tipo, ...datos }),
    ...extra,
  });
  for (const m of Object.values(d.estado.lados)) m.luz = 100;
  const avanzar = (s) => { for (let i = 0; i < Math.round(s * 60); i++) d.actualizar(1 / 60); };
  return { ...d, avisos, avanzar, hubo: (tipo) => avisos.some((a) => a.tipo === tipo) };
}
const CON_LAZO = ['chispa', 'halo', 'eco', 'lazo'];
// Un choque ya empezado.
const chocando = (extra) => { const d = nuevo(extra); d.lanzar('rival', 'chispa', 0.8); d.avanzar(0.3); d.lanzar('yo', 'chispa', 0.8); return d; };

// ---------- Reglas ----------
test('Las reglas son las mismas para los dos lados', () => {
  for (const id of HECHIZOS_DE_MAGO) {
    const [a, b] = LADOS.map((lado) => {
      const hechizos = ['chispa', id];
      const d = nuevo({ yo: { hechizos }, rival: { hechizos } });
      d.estado.lados[lado].vida = 100;
      assert.equal(d.lanzar(lado, id, 0.9).ok, true, id);
      d.avanzar(2);
      const { [lado]: mio, [otro(lado)]: suyo } = d.estado.lados;
      return [mio.vida, mio.luz, mio.carga, suyo.vida, suyo.luz];
    });
    assert.deepEqual(a, b, id);
  }
});

test('Chispa pega más con mejor trazo y con cadena', () => {
  const dano = (precisiones) => {
    const d = nuevo();
    for (const p of precisiones) { d.estado.lados.yo.luz = 100; d.lanzar('yo', 'chispa', p); }
    d.avanzar(2);
    return PVP.vida - d.estado.lados.rival.vida;
  };
  assert.ok(dano([1]) > dano([0.5]) && dano([0.5]) > dano([0.2]));
  assert.ok(dano([1, 1, 1]) > dano([1]) * 3);
});

test('Halo para una Chispa entera, y a tiempo la devuelve', () => {
  const d = nuevo();
  d.lanzar('rival', 'chispa', 1);
  d.avanzar(0.8);
  d.lanzar('yo', 'halo', 1);
  d.avanzar(1);
  assert.equal(d.estado.lados.yo.vida, PVP.vida);
  assert.equal(d.avisos.find((a) => a.tipo === 'bloqueo').justo, true);
  assert.equal(d.estado.lados.rival.vida, PVP.vida - PVP.halo.reflejo);
  assert.equal(d.estado.lados.yo.escudo, null, 'un Halo para un solo golpe');
});

test('Eco corta lo que el otro está dibujando y lo deja mareado', () => {
  const d = nuevo();
  assert.equal(d.trazar('rival', 'chispa', 1.2), true);
  d.avanzar(0.4);
  const r = d.lanzar('yo', 'eco', 0.9);
  assert.equal(r.corta, true);
  const { rival } = d.estado.lados;
  assert.ok(rival.mareo > 1 && rival.trazo === null);
  assert.equal(d.lanzar('rival', 'chispa', 1).motivo, 'mareo');
  d.avanzar(3);
  assert.equal(rival.mareo, 0);
  assert.equal(d.lanzar('rival', 'chispa', 1).ok, true);
});

test('Eco sin nada que cortar viaja y le quita luz, salvo que haya un Halo', () => {
  const d = nuevo();
  assert.equal(d.lanzar('yo', 'eco', 1).corta, false);
  const antes = d.estado.lados.rival.luz;
  d.avanzar(0.6);
  assert.ok(d.hubo('apaga') && d.estado.lados.rival.luz < antes);
  const c = nuevo();
  c.lanzar('rival', 'halo', 1);
  c.lanzar('yo', 'eco', 1);
  c.avanzar(0.6);
  assert.equal(c.hubo('apaga'), false);
  assert.equal(c.estado.lados.rival.vida, PVP.vida);
});

test('Prisma rompe el Halo; sin Halo apenas pega', () => {
  const con = nuevo();
  con.lanzar('rival', 'halo', 1);
  con.lanzar('yo', 'prisma', 1);
  con.avanzar(1.05);
  assert.ok(con.hubo('rompe'));
  assert.equal(con.estado.lados.rival.escudo, null);
  assert.ok(con.estado.lados.rival.mareo > 0);
  const sin = nuevo();
  sin.lanzar('yo', 'prisma', 1);
  sin.avanzar(1.2);
  const chispa = nuevo();
  chispa.lanzar('yo', 'chispa', 1);
  chispa.avanzar(1.4);
  assert.ok(sin.estado.lados.rival.vida > chispa.estado.lados.rival.vida);
  assert.ok(con.estado.lados.rival.vida < chispa.estado.lados.rival.vida);
});

// ---------- Lazo ----------
test('Lazo cura más con mejor trazo, gasta 30 de luz y no pasa de la vida completa', () => {
  const cura = (p, vida = 100) => {
    const d = nuevo({ yo: { hechizos: CON_LAZO } });
    d.estado.lados.yo.vida = vida;
    const r = d.lanzar('yo', 'lazo', p);
    assert.equal(r.ok, true);
    assert.equal(d.estado.lados.yo.luz, 70);
    const ganada = d.estado.lados.yo.vida - vida;
    assert.equal(d.avisos.find((a) => a.tipo === 'lazo').cura, ganada);
    assert.equal(d.estado.lados.yo.cuentas.curado, ganada);
    assert.equal(d.estado.lados.rival.vida, PVP.vida, 'no le hace nada al otro');
    return ganada;
  };
  assert.ok(cura(1) > cura(0.6) && cura(0.6) > cura(0.2) && cura(0.2) > 0);
  assert.equal(cura(1, PVP.vida - 5), 5);
});

test('Sin heridas, Lazo no sale ni gasta luz', () => {
  const d = nuevo({ yo: { hechizos: CON_LAZO } });
  assert.equal(d.lanzar('yo', 'lazo', 1).motivo, 'lleno');
  assert.equal(d.estado.lados.yo.luz, 100);
  assert.ok(d.hubo('lleno'));
  assert.equal(d.estado.lados.yo.cuentas.trazos, 0);
});

test('Eco corta un Lazo a medio dibujar', () => {
  const d = nuevo({ rival: { hechizos: CON_LAZO } });
  d.estado.lados.rival.vida = 100;
  assert.equal(d.trazar('rival', 'lazo', 1.2), true);
  assert.equal(d.lanzar('yo', 'eco', 0.9).corta, true);
  assert.equal(d.lanzar('rival', 'lazo', 1).motivo, 'mareo');
  assert.ok(d.estado.lados.rival.vida < 100);
});

test('Las varitas cambian lo que pega, no lo que cura Lazo', () => {
  const curas = ORDEN_VARITAS.map((id) => {
    const d = nuevo({ yo: { varita: reglasDe(id), hechizos: CON_LAZO } });
    d.estado.lados.yo.vida = 100;
    d.lanzar('yo', 'lazo', 0.9);
    return d.estado.lados.yo.vida;
  });
  assert.equal(new Set(curas).size, 1, String(curas));
});

test('En el choque, un infinito empuja la luz: no cura ni gasta', () => {
  const d = chocando({ yo: { hechizos: CON_LAZO } });
  const { yo } = d.estado.lados;
  yo.vida = 100;
  const { luz } = yo;
  const { pos } = d.estado.choque;
  d.estado.choque.pide.yo = 'lazo';
  assert.equal(d.lanzar('yo', 'lazo', 0.9).empuja, true);
  assert.ok(d.estado.choque.pos > pos);
  assert.deepEqual([yo.vida, yo.luz, yo.cuentas.curado], [100, luz, 0]);
  // También con la vida completa, cuando afuera del choque no saldría.
  yo.vida = PVP.vida;
  d.estado.choque.pide.yo = 'lazo';
  assert.equal(d.lanzar('yo', 'lazo', 0.5).ok, true);
});

test('Tocar la ficha de Lazo cura menos que dibujarlo', () => {
  const cura = (precision, extra) => {
    const d = nuevo({ yo: { hechizos: CON_LAZO } });
    const { yo } = d.estado.lados;
    yo.vida = 100;
    assert.equal(d.lanzar('yo', 'lazo', precision, extra).ok, true);
    return [yo.vida - 100, yo.cadena];
  };
  const [tocado, cadena] = cura(0.3, { atajo: true });
  assert.equal(cadena, 0);
  assert.ok(cura(0.9)[0] > tocado);
});

test('Después de usarlo, Lazo descansa: no sale, no gasta luz y lo demás sigue igual', () => {
  for (const extra of [{}, { atajo: true }]) {
    for (const lado of LADOS) {
      const d = nuevo({ [lado]: { hechizos: CON_LAZO } });
      const m = d.estado.lados[lado];
      m.vida = 100;
      assert.equal(d.lanzar(lado, 'lazo', 0.5, extra).ok, true);
      const { vida } = m;
      m.luz = 100;
      for (const otra of [{}, { atajo: true }]) assert.equal(d.lanzar(lado, 'lazo', 1, otra).motivo, 'descansa');
      assert.ok(d.avisos.some((a) => a.tipo === 'descansa' && a.lado === lado && a.hechizo.id === 'lazo'));
      assert.deepEqual([m.vida, m.luz], [vida, 100]);
      assert.equal(d.lanzar(lado, 'eco', 0.8).ok, true, 'los otros sí salen');
      d.avanzar(PVP.lazo.descanso - 0.2);
      assert.equal(d.impide(lado, 'lazo'), 'descansa');
      d.avanzar(0.3);
      assert.equal(d.lanzar(lado, 'lazo', 1).ok, true);
    }
  }
});

test('En el choque Lazo empuja aunque esté descansando', () => {
  const d = nuevo({ yo: { hechizos: CON_LAZO } });
  const { yo } = d.estado.lados;
  yo.vida = 100;
  d.lanzar('yo', 'lazo', 0.9);
  yo.luz = 100;
  d.lanzar('rival', 'chispa', 0.8);
  d.avanzar(0.3);
  d.lanzar('yo', 'chispa', 0.8);
  d.estado.choque.pide.yo = 'lazo';
  const { lazo } = yo;
  assert.ok(lazo > 0);
  assert.equal(d.lanzar('yo', 'lazo', 0.9).empuja, true);
  assert.equal(yo.lazo, lazo, 'y el choque no lo cansa más');
});

test('Lazo no sale estando mareado ni sin luz, y con la Fogata de Lumbre sale gratis', () => {
  const d = nuevo({ yo: { hechizos: CON_LAZO, companero: COMPANEROS.lumbre } });
  const { yo } = d.estado.lados;
  yo.vida = 100;
  yo.mareo = 1;
  assert.equal(d.lanzar('yo', 'lazo', 1).motivo, 'mareo');
  yo.mareo = 0;
  yo.luz = HECHIZOS.lazo.luz - 1;
  assert.equal(d.lanzar('yo', 'lazo', 1).motivo, 'luz');
  assert.equal(yo.vida, 100);
  yo.carga = PVP.cargaMax;
  assert.equal(d.llamarCompanero('yo'), true);
  const { luz } = yo;
  assert.equal(d.lanzar('yo', 'lazo', 1).ok, true);
  assert.equal(yo.luz, luz);
  assert.equal(yo.vida, 100 + PVP.lazo.base + PVP.lazo.extra, 'la Fogata hace pegar más, no curar más');
});

test('El rival sorpresa puede dejar en casa cualquiera menos Chispa', () => {
  const azar = conSemilla(3);
  const dejados = new Set();
  for (let i = 0; i < 200; i++) {
    const { hechizos } = rivalSorpresa('nima', azar);
    dejados.add(HECHIZOS_DE_MAGO.find((id) => !hechizos.includes(id)));
  }
  assert.deepEqual([...dejados].sort(), HECHIZOS_DE_MAGO.filter((id) => id !== 'chispa').sort());
});

test('Cada mago usa solo los cuatro hechizos que trae, también en el choque', () => {
  const d = nuevo();
  assert.deepEqual(d.estado.lados.yo.hechizos, HECHIZOS_DE_SIEMPRE);
  d.estado.lados.yo.vida = 100;
  assert.equal(d.lanzar('yo', 'lazo', 1).motivo, 'noLleva');
  assert.equal(d.trazar('rival', 'lazo', 1), false);
  assert.equal(d.estado.lados.yo.vida, 100);
  const sinEco = ['chispa', 'halo', 'prisma', 'lazo'];
  const c = chocando({ yo: { hechizos: sinEco }, azar: conSemilla(5) });
  const pedidas = new Set();
  for (let i = 0; i < 40 && c.estado.choque; i++) {
    c.estado.choque.pos = 0;
    pedidas.add(c.estado.choque.pide.yo);
    assert.equal(c.lanzar('yo', c.estado.choque.pide.yo, 0.5).empuja, true);
  }
  assert.deepEqual([...pedidas].sort(), [...sinEco].sort());
});

test('Siempre quedan cuatro hechizos válidos, con Chispa, aunque la lista venga mal', () => {
  for (const lista of [undefined, null, 'lazo', [], ['lazo'], ['lazo', 'lazo', 'nada'], [...HECHIZOS_DE_MAGO], [...HECHIZOS_DE_MAGO].reverse(), ['halo', 'eco', 'prisma', 'lazo']]) {
    const van = cuatroHechizos(lista);
    assert.equal(van.length, CUANTOS_SE_LLEVAN, JSON.stringify(lista));
    assert.equal(new Set(van).size, CUANTOS_SE_LLEVAN);
    assert.ok(van.includes('chispa') && van.every((id) => HECHIZOS[id]));
  }
  assert.ok(cuatroHechizos(['lazo']).includes('lazo'));
  assert.deepEqual(cuatroHechizos(), HECHIZOS_DE_SIEMPRE);
});

test('Sin luz no sale nada, y tocar una ficha la deja descansando', () => {
  const d = nuevo();
  d.estado.lados.yo.luz = 5;
  assert.equal(d.lanzar('yo', 'chispa', 1).motivo, 'luz');
  d.estado.lados.yo.luz = 100;
  assert.equal(d.lanzar('yo', 'chispa', 0.3, { atajo: true }).cadena, 0);
  assert.equal(d.lanzar('yo', 'chispa', 0.3, { atajo: true }).motivo, 'descansa');
  assert.equal(d.lanzar('yo', 'halo', 0.3, { atajo: true }).ok, true, 'cada ficha descansa por su lado');
  assert.equal(d.lanzar('yo', 'chispa', 0.9).ok, true, 'dibujar no espera a la ficha');
  d.avanzar(PVP.descanso + 0.1);
  assert.equal(d.lanzar('yo', 'chispa', 0.3, { atajo: true }).ok, true);
});

// ---------- Choque de luz ----------
test('Dos Chispas en el aire chocan, y todo lo demás espera', () => {
  const d = chocando();
  const { choque } = d.estado;
  assert.ok(choque && !choque.final);
  assert.deepEqual(d.estado.enCamino, []);
  assert.deepEqual(choque.pide, { yo: 'chispa', rival: 'chispa' });
  const { tiempo } = d.estado;
  d.avanzar(1);
  assert.equal(d.estado.tiempo, tiempo, 'el reloj del duelo no corre');
  assert.equal(d.trazar('rival', 'halo', 1), false);
  // Solo vale la figura que se pide, y no gasta luz.
  assert.equal(d.lanzar('yo', 'eco', 1).motivo, 'otra');
  const { luz } = d.estado.lados.yo;
  assert.equal(d.lanzar('yo', 'chispa', 1).empuja, true);
  assert.equal(d.estado.lados.yo.luz, luz);
  assert.notEqual(d.estado.choque.pide.yo, 'chispa', 'la siguiente figura es otra');
});

test('El choque lo gana quien dibuja mejor, y le duele al otro', () => {
  for (const lado of LADOS) {
    const d = chocando();
    for (let i = 0; i < 3; i++) {
      d.lanzar(lado, d.estado.choque.pide[lado], 0.95);
      if (d.estado.choque) d.lanzar(otro(lado), d.estado.choque.pide[otro(lado)], 0.3);
      if (!d.estado.choque) break;
    }
    d.avanzar(PVP.choque.dura + 0.1);
    assert.equal(d.avisos.find((a) => a.tipo === 'finChoque').gana, lado);
    assert.equal(d.estado.lados[lado].vida, PVP.vida);
    assert.ok(d.estado.lados[otro(lado)].vida < PVP.vida - PVP.choque.golpe + 1);
    assert.equal(d.estado.lados[lado].cuentas.choques, 1);
  }
});

test('Empujar hasta el final cierra el choque antes de tiempo, y uno parejo les duele a los dos', () => {
  const d = chocando();
  for (let i = 0; i < 12 && d.estado.choque; i++) d.lanzar('yo', d.estado.choque.pide.yo, 1);
  assert.equal(d.estado.choque, null);
  assert.equal(d.estado.lados.rival.vida, PVP.vida - PVP.choque.golpe - PVP.choque.premio);
  const p = chocando();
  p.avanzar(PVP.choque.dura + 0.1);
  assert.equal(p.avisos.find((a) => a.tipo === 'finChoque').gana, null);
  assert.deepEqual(LADOS.map((l) => p.estado.lados[l].vida), [PVP.vida - PVP.choque.empate, PVP.vida - PVP.choque.empate]);
});

test('Al acabarse el tiempo hay un último choque que decide', () => {
  const llegar = (vidas) => { const d = nuevo({ limite: 1 }); LADOS.forEach((l, i) => { d.estado.lados[l].vida = vidas[i]; }); d.avanzar(1.1); return d; };
  const d = llegar([200, 200]);
  assert.equal(d.estado.choque.final, true);
  d.lanzar('rival', 'chispa', 0.9);
  d.avanzar(PVP.choque.final + 0.1);
  assert.equal(d.estado.terminado, 'rival');
  assert.equal(d.estado.lados.yo.vida, 0);
  // Quien va ganando empieza con ventaja, pero todavía puede perder.
  const v = llegar([240, 60]);
  assert.ok(v.estado.choque.pos > 0.2);
  for (let i = 0; i < 5 && v.estado.choque; i++) v.lanzar('rival', v.estado.choque.pide.rival, 0.95);
  v.avanzar(PVP.choque.final + 0.1);
  assert.equal(v.estado.terminado, 'rival');
  // Si nadie traza y van iguales, es empate: nadie se queda esperando.
  const e = llegar([100, 100]);
  e.avanzar(PVP.choque.final + 0.1);
  assert.equal(e.estado.terminado, 'empate');
});

// ---------- Compañeros ----------
test('Los seis compañeros funcionan contra otro mago', () => {
  for (const id of ORDEN_COMPANEROS) {
    const d = nuevo({ yo: { companero: COMPANEROS[id] } });
    const { yo, rival } = d.estado.lados;
    assert.equal(d.llamarCompanero('yo'), false, `${id}: sin carga no viene`);
    Object.assign(yo, { carga: 100, vida: 120, luz: 10 });
    assert.equal(d.llamarCompanero('yo'), true, id);
    assert.equal(yo.carga, 0);
    const { tipo, valor } = COMPANEROS[id].efecto;
    if (tipo === 'golpe') assert.equal(rival.vida, PVP.vida - valor);
    if (tipo === 'cura') assert.deepEqual([yo.vida, yo.luz], [120 + valor, 100]);
    if (tipo === 'coraza') assert.ok(yo.escudo.total && rival.lento > 0);
    if (tipo === 'freno') assert.equal(rival.lento, valor);
    if (tipo === 'fogata') { assert.equal(d.costo('yo', 'chispa'), 0); assert.equal(yo.luz, 100); }
    if (tipo === 'suave') {
      assert.equal(yo.suave, valor);
      const antes = yo.vida;
      d.lanzar('rival', 'chispa', 1);
      d.avanzar(1.3);
      assert.equal(antes - yo.vida, 11, 'la mitad de 22');
      assert.equal(yo.suave, valor - 1);
    }
  }
});

test('El compañero no puede venir a mitad de un choque', () => {
  const d = chocando();
  d.estado.lados.yo.carga = 100;
  assert.equal(d.llamarCompanero('yo'), false);
  assert.equal(d.estado.lados.yo.carga, 100, 'no se pierde la carga');
});

// ---------- Rivales y bots ----------
test('Siempre hay tres rivales distintos, del más fácil al más difícil, y nunca uno mismo', () => {
  for (const id of ORDEN_PERSONAJES) {
    const lista = rivalesPara(id);
    assert.deepEqual(lista.map((r) => r.nivel), ORDEN_NIVELES);
    assert.equal(new Set(lista.map((r) => r.id)).size, 3);
    assert.ok(lista.every((r) => r.id !== id));
    for (let i = 0; i < 200; i++) {
      const r = rivalSorpresa(id, conSemilla(i + 1));
      assert.notEqual(r.id, id);
      assert.ok(NIVELES[r.nivel] && VARITAS[r.varita] && COMPANEROS[r.companero] && r.sorpresa);
      for (const x of ORDEN_RANURAS) assert.ok(CONJUNTOS[r.ropa[x]]);
      assert.deepEqual(r.hechizos, cuatroHechizos(r.hechizos));
      for (const [lugar, a] of Object.entries(r.accesorios)) assert.equal(ACCESORIOS[a].lugar, lugar);
    }
  }
  for (const r of Object.values(RIVALES)) assert.deepEqual(r.hechizos, cuatroHechizos(r.hechizos));
  for (const id of ORDEN_PERSONAJES) assert.ok(rivalesPara(id).some((r) => r.hechizos.includes('lazo')), `${id} se topa con Lazo`);
  for (const r of Object.values(RIVALES)) assert.ok([r.saludo, r.gana, r.pierde].every((t) => t && t.length <= 52));
});

// Alguien que juega "como persona": dibuja con un pulso y se cubre a veces. Con "aguanta" se
// cubre de cada Chispa, le corta el trazo al rival una de cada tres veces si trae Eco, y usa
// Lazo cada vez que le falta más de esa vida.
function jugar({ nivel, pulso, semilla, yo = {}, rival = {}, aguanta = 0 }) {
  const azar = conSemilla(semilla);
  const d = crearDuelo({ yo: { varita: {}, companero: COMPANEROS.tizne, ...yo }, rival: { varita: {}, companero: COMPANEROS.gota, ...rival }, azar });
  const bot = crearBot({ duelo: d, nivel, azar });
  const e = d.estado;
  const m = e.lados.yo;
  let espera = 1.2;
  const p = () => Math.min(1, Math.max(0.15, pulso + (azar() + azar() - 1) * 0.3));
  for (let i = 0; i < 60 * 200 && !e.terminado; i++) {
    d.actualizar(1 / 30);
    bot.actualizar(1 / 30);
    espera -= 1 / 30;
    for (const x of Object.values(e.lados)) assert.ok(x.vida >= 0 && x.vida <= PVP.vida && x.luz >= -1e-9 && x.luz <= PVP.luz && x.carga <= PVP.cargaMax);
    if (espera > 0 || e.terminado) continue;
    espera = 1.15 + azar() * 0.5;
    if (e.choque) { d.lanzar('yo', e.choque.pide.yo, p()); continue; }
    if (m.carga >= 100) d.llamarCompanero('yo');
    const viene = e.enCamino.some((x) => x.a === 'yo' && x.id === 'chispa');
    const sale = (id, parte) => m.hechizos.includes(id) && azar() < parte;
    if (aguanta) {
      const que = viene && !m.escudo && sale('halo', 1) ? 'halo' : PVP.vida - m.vida > aguanta && !d.impide('yo', 'lazo') ? 'lazo' : e.lados.rival.trazo && sale('eco', 0.33) ? 'eco' : 'chispa';
      d.lanzar('yo', que, p());
      continue;
    }
    const id = viene && !m.escudo && sale('halo', 0.5) ? 'halo' : e.lados.rival.escudo && sale('prisma', 0.4) ? 'prisma' : m.vida < 140 && sale('lazo', 0.5) ? 'lazo' : 'chispa';
    d.lanzar('yo', id, p());
  }
  assert.ok(e.terminado, 'el duelo termina');
  return e;
}

test('Los duelos contra bots terminan, y cada nivel cuesta más que el anterior', () => {
  const gana = Object.fromEntries(ORDEN_NIVELES.map((nivel) => {
    let n = 0;
    for (let i = 1; i <= 60; i++) if (jugar({ nivel, pulso: 0.72, semilla: i * 101 }).terminado === 'yo') n++;
    return [nivel, n / 60];
  }));
  assert.ok(gana.facil > gana.normal && gana.normal > gana.dificil, JSON.stringify(gana));
  assert.ok(gana.facil >= 0.8, `a un rival fácil se le gana casi siempre: ${gana.facil}`);
  assert.ok(gana.dificil <= 0.5, `el difícil exige dibujar mejor: ${gana.dificil}`);
  // Dibujar mejor cambia el resultado contra el mismo rival.
  let fino = 0;
  for (let i = 1; i <= 60; i++) if (jugar({ nivel: 'dificil', pulso: 0.9, semilla: i * 101 }).terminado === 'yo') fino++;
  assert.ok(fino / 60 > gana.dificil + 0.15, `${fino / 60} contra ${gana.dificil}`);
});

test('Un bot juega con lo mismo que una persona: gasta luz, descansa y no lanza mareado', () => {
  for (const nivel of ORDEN_NIVELES) {
    const e = jugar({ nivel, pulso: 0.5, semilla: 77, yo: { varita: reglasDe('coral') }, rival: { varita: reglasDe('tormenta'), companero: COMPANEROS.vela } });
    assert.equal(e.lados.rival.cuentas.toques, 0, 'dibuja, no usa atajos');
    const { trazos, precision } = e.lados.rival.cuentas;
    assert.ok(trazos > 3);
    assert.ok(Math.abs(precision / trazos - NIVELES[nivel].pulso) < 0.2, `${nivel}: dibuja como dice su nivel`);
  }
});

test('Un bot herido no se pone a dibujar Lazo mientras descansa', () => {
  for (const nivel of ORDEN_NIVELES) {
    const d = nuevo({ rival: { hechizos: CON_LAZO }, azar: conSemilla(41) });
    const bot = crearBot({ duelo: d, nivel, azar: conSemilla(43) });
    let curas = 0;
    for (let i = 0; i < 60 * 80; i++) {
      const { rival, yo } = d.estado.lados;
      const { length } = d.avisos;
      if (!d.estado.choque) { rival.vida = 90; yo.vida = PVP.vida; }
      const descansa = rival.lazo > 0;
      d.actualizar(1 / 60);
      bot.actualizar(1 / 60);
      for (const a of d.avisos.slice(length)) {
        if (a.tipo === 'traza' && a.id === 'lazo') assert.equal(descansa, false, nivel);
        if (a.tipo === 'lazo') curas++;
        assert.notEqual(a.tipo, 'descansa', nivel);
      }
    }
    assert.ok(curas >= 1 && curas <= Math.ceil(80 / PVP.lazo.descanso), `${nivel}: ${curas}`);
  }
});

test('Se puede avisar que alguien dibuja sin saber qué, y Eco lo corta igual', () => {
  const d = nuevo();
  assert.equal(d.trazar('rival', null, 3), true);
  assert.equal(d.trazar('yo', 'nada', 1), false);
  assert.equal(d.lanzar('yo', 'eco', 0.9).corta, true);
  assert.equal(d.trazar('rival', null, 3), false, 'mareado no dibuja');
});

test('Si alguien se va a media pelea gana el otro, también en un choque, y solo una vez', () => {
  for (const d of [nuevo(), chocando()]) {
    d.abandonar('yo');
    d.abandonar('rival');
    d.avanzar(1);
    assert.equal(d.estado.terminado, 'rival');
    assert.equal(d.avisos.filter((a) => a.tipo === 'fin').length, 1);
    assert.equal(d.estado.choque, null);
  }
});

test('Ninguna varita ni compañero gana por sí solo', () => {
  const parte = (yo) => { let n = 0; for (let i = 1; i <= 80; i++) if (jugar({ nivel: 'normal', pulso: 0.74, semilla: i * 57, yo }).terminado === 'yo') n++; return n / 80; };
  const varitas = ORDEN_VARITAS.map((id) => parte({ varita: reglasDe(id) }));
  const animales = ORDEN_COMPANEROS.map((id) => parte({ companero: COMPANEROS[id] }));
  for (const lista of [varitas, animales]) assert.ok(Math.max(...lista) - Math.min(...lista) <= 0.4, JSON.stringify(lista));
});

test('Los bots que traen Lazo se curan, y con él no se vuelven más difíciles', () => {
  const gana = (rival) => { let n = 0; for (let i = 1; i <= 120; i++) if (jugar({ nivel: 'dificil', pulso: 0.85, semilla: i * 31, rival }).terminado === 'yo') n++; return n / 120; };
  let curado = 0;
  for (let i = 1; i <= 20; i++) curado += jugar({ nivel: 'normal', pulso: 0.6, semilla: i * 31, rival: { hechizos: CON_LAZO } }).lados.rival.cuentas.curado;
  assert.ok(curado > 0);
  assert.equal(jugar({ nivel: 'normal', pulso: 0.6, semilla: 31 }).lados.rival.cuentas.curado, 0, 'sin traerlo no se cura');
  const [sin, con] = [gana(), gana({ hechizos: CON_LAZO })];
  assert.ok(Math.abs(sin - con) <= 0.15, `${sin} contra ${con}`);
});

test('Llevar Lazo es otra manera de jugar, no una ventaja', () => {
  const gana = (hechizos) => { let n = 0; for (let i = 1; i <= 120; i++) if (jugar({ nivel: 'dificil', pulso: 0.85, semilla: i * 31, yo: { hechizos } }).terminado === 'yo') n++; return n / 120; };
  const [sin, con] = [gana(HECHIZOS_DE_SIEMPRE), gana(CON_LAZO)];
  assert.ok(Math.abs(sin - con) <= 0.15, `${sin} contra ${con}`);
});

test('Curarse sin parar no es la mejor manera de ganar', () => {
  const coralia = { varita: reglasDe('vidrio'), companero: COMPANEROS.lumbre };
  const gana = (varita, hechizos, aguanta) => { let n = 0; for (let i = 1; i <= 150; i++) if (jugar({ nivel: 'dificil', pulso: 0.75, semilla: i * 31, yo: { varita: reglasDe(varita), hechizos }, rival: coralia, aguanta }).terminado === 'yo') n++; return n / 150; };
  for (const varita of ['laton', 'nube']) {
    const sin = gana(varita, HECHIZOS_DE_SIEMPRE, 25);
    for (const aguanta of [25, 60, 100]) {
      const con = gana(varita, ['chispa', 'halo', 'prisma', 'lazo'], aguanta);
      assert.ok(con <= sin + 0.12, `${varita}, desde ${aguanta}: ${con} con Lazo y ${sin} sin él`);
    }
  }
});

// ---------- Nota ----------
test('El consejo no habla de hechizos que no se llevaron', () => {
  for (const fuera of HECHIZOS_DE_MAGO.filter((id) => id !== 'chispa')) {
    const hechizos = HECHIZOS_DE_MAGO.filter((id) => id !== fuera);
    for (let i = 1; i <= 24; i++) {
      const r = calificarDuelo(jugar({ nivel: ORDEN_NIVELES[i % 3], pulso: 0.45 + (i % 6) / 10, semilla: i * 17, yo: { hechizos }, rival: { hechizos } }));
      assert.ok(r.consejo.length <= 90);
      if (r.consejo.includes(HECHIZOS[fuera].nombre)) assert.fail(`sin ${fuera}: ${r.consejo}`);
    }
  }
});


test('La nota va de 0 a 100, y el consejo siempre dice algo útil', () => {
  for (let i = 1; i <= 30; i++) {
    const e = jugar({ nivel: ORDEN_NIVELES[i % 3], pulso: 0.4 + (i % 6) / 10, semilla: i * 13 });
    const r = calificarDuelo(e);
    assert.ok(Number.isInteger(r.nota) && r.nota >= 0 && r.nota <= 100);
    assert.equal(r.gana, e.terminado === 'yo');
    if (!r.gana) assert.equal(r.nota, 0);
    assert.ok(r.precision >= 0 && r.precision <= 100 && r.vida >= 0 && r.vida <= 100 && r.choques <= r.deChoques);
    assert.ok(r.consejo.length > 20 && r.consejo.length <= 90);
  }
  const vacio = calificarDuelo({ ...nuevo().estado, terminado: 'rival' });
  assert.deepEqual([vacio.nota, vacio.precision], [0, 0]);
});

test('Todos los hechizos de mago tienen figura, costo y color', () => {
  for (const id of HECHIZOS_DE_MAGO) {
    const h = HECHIZOS[id];
    assert.ok(h.figura && h.luz > 0 && h.luz <= 30 && h.css && h.trazo, id);
  }
});
