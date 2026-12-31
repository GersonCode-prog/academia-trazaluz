import test from 'node:test';
import assert from 'node:assert/strict';
import { crearCombate, REGLAS } from '../src/nucleo/combate.js';
import { calificar } from '../src/nucleo/calificacion.js';
import { ENEMIGOS } from '../src/datos/pisos.js';
import { COMPANEROS } from '../src/datos/companeros.js';
import { reglasDe } from '../src/datos/varitas.js';
import { RITMOS } from '../src/nucleo/guardado.js';

function nuevo(extra = {}) {
  const avisos = [];
  const c = crearCombate({
    enemigo: ENEMIGOS.polilla,
    companero: COMPANEROS.tizne,
    azar: () => 0.5,
    avisar: (tipo, datos) => avisos.push({ tipo, ...datos }),
    ...extra,
  });
  const avanzar = (s) => { for (let i = 0; i < s * 60; i++) c.actualizar(1 / 60); };
  const hasta = (tipo, tope = 30) => {
    for (let i = 0; i < tope * 60; i++) {
      if (avisos.some((a) => a.tipo === tipo)) return true;
      c.actualizar(1 / 60);
    }
    return false;
  };
  return { ...c, avisos, avanzar, hasta };
}

test('Chispa gasta luz y daña más con mejor trazo', () => {
  const a = nuevo();
  const b = nuevo();
  a.lanzar('chispa', 1);
  b.lanzar('chispa', 0.3);
  assert.equal(a.estado.jugador.luz, REGLAS.luz - 22);
  assert.ok(a.estado.rival.vida < b.estado.rival.vida);
});

test('sin luz no hay hechizo', () => {
  const c = nuevo();
  c.estado.jugador.luz = 5;
  assert.equal(c.lanzar('chispa', 1).ok, false);
  assert.ok(c.avisos.some((a) => a.tipo === 'sinLuz'));
});

test('el primer ataque es polvo y duele si no te cubres', () => {
  const c = nuevo();
  assert.ok(c.hasta('herida'));
  assert.equal(c.avisos.find((a) => a.tipo === 'prepara').ataque.clave, 'polvo');
  assert.equal(c.estado.jugador.vida, 100 - ENEMIGOS.polilla.ataques.polvo.golpe);
});

test('Halo bien hecho bloquea todo el polvo', () => {
  const c = nuevo();
  c.hasta('prepara');
  c.avanzar(1);
  c.lanzar('halo', 1);
  assert.ok(c.hasta('bloqueo'));
  assert.equal(c.estado.jugador.vida, 100);
});

test('Eco corta el zumbido y la deja mareada', () => {
  const c = nuevo();
  for (let i = 0; i < 60 * 40 && c.estado.rival.ataque?.clave !== 'zumbido'; i++) c.actualizar(1 / 60);
  assert.equal(c.estado.rival.fase, 'prepara');
  const r = c.lanzar('eco', 0.9);
  assert.equal(r.corta, true);
  assert.equal(c.estado.rival.fase, 'mareado');
  assert.ok(c.lanzar('chispa', 1).mareado);
});

test('Eco no corta el polvo', () => {
  const c = nuevo();
  c.hasta('prepara');
  assert.equal(c.lanzar('eco', 1).corta, false);
  assert.equal(c.estado.rival.fase, 'prepara');
});

test('la furia llega una sola vez y el duelo termina en victoria', () => {
  const c = nuevo();
  for (let i = 0; i < 90 && !c.estado.terminado; i++) {
    c.estado.jugador.luz = 100;
    c.lanzar('chispa', 1);
  }
  assert.equal(c.estado.terminado, 'gana');
  assert.equal(c.avisos.filter((a) => a.tipo === 'furia').length, 1);
  assert.equal(c.avisos.filter((a) => a.tipo === 'fin').length, 1);
});

test('tocar la ficha no arma cadena, dibujar sí', () => {
  const c = nuevo();
  c.lanzar('chispa', 0.8);
  c.lanzar('chispa', 0.8);
  assert.equal(c.estado.jugador.cadena, 2);
  c.lanzar('halo', 0.3, { atajo: true });
  assert.equal(c.estado.jugador.cadena, 0);
});

test('cada compañero hace lo suyo', () => {
  const golpe = nuevo();
  golpe.estado.jugador.carga = 100;
  assert.ok(golpe.llamarCompanero());
  assert.equal(golpe.estado.rival.vida, ENEMIGOS.polilla.vida - 34);
  assert.equal(golpe.llamarCompanero(), false);

  const cura = nuevo({ companero: COMPANEROS.gota });
  Object.assign(cura.estado.jugador, { carga: 100, vida: 30, luz: 0 });
  cura.llamarCompanero();
  assert.equal(cura.estado.jugador.vida, 66);
  assert.equal(cura.estado.jugador.luz, 100);

  const coraza = nuevo({ companero: COMPANEROS.roco });
  coraza.estado.jugador.carga = 100;
  coraza.hasta('prepara');
  coraza.llamarCompanero();
  coraza.avanzar(5);
  assert.equal(coraza.estado.jugador.vida, 100);
});

test('la nota va de 0 a 100 y perder da 0', () => {
  const c = nuevo();
  for (let i = 0; i < 90 && !c.estado.terminado; i++) {
    c.estado.jugador.luz = 100;
    c.lanzar('chispa', 1);
  }
  const buena = calificar(c.estado);
  assert.equal(buena.nota, 100);
  assert.equal(buena.rango, 'Sobresaliente');

  const d = nuevo();
  d.avanzar(120);
  assert.equal(d.estado.terminado, 'pierde');
  assert.equal(calificar(d.estado).nota, 0);
});

test('Halo lanzado apenas sale el aviso cubre hasta el golpe en los tres ritmos', () => {
  for (const [nombre, { valor }] of Object.entries(RITMOS)) {
    for (const espera of [0, 0.3, 0.9]) {
      const c = nuevo({ ritmo: valor });
      c.hasta('prepara');
      c.avanzar(espera);
      c.lanzar('halo', 1);
      assert.ok(c.hasta('bloqueo', 6), `${nombre}, ${espera} s después del aviso`);
      assert.equal(c.estado.jugador.vida, 100, `${nombre}, ${espera} s después del aviso`);
    }
  }
});

test('el ritmo se puede cambiar a medio duelo y el Halo puesto sigue cubriendo', () => {
  const tarda = (cambios) => {
    const c = nuevo({ ritmo: 1.2 });
    cambios(c);
    c.hasta('prepara');
    return c.estado.tiempo;
  };
  assert.ok(tarda((c) => c.ponerRitmo(0.7)) > tarda(() => {}) * 1.5);

  for (const [de, a] of [[1.2, 0.7], [0.7, 1.2]]) {
    const c = nuevo({ ritmo: de });
    c.hasta('prepara');
    c.lanzar('halo', 1);
    c.avanzar(0.5);
    c.ponerRitmo(a);
    assert.ok(c.hasta('bloqueo', 6), `de ${de} a ${a}`);
    assert.equal(c.estado.jugador.vida, 100);
  }
});

test('en la furia, Halo lanzado apenas sale el aviso también cubre en los tres ritmos', () => {
  for (const [nombre, { valor }] of Object.entries(RITMOS)) {
    const c = nuevo({ ritmo: valor });
    c.estado.rival.vida = ENEMIGOS.polilla.vida * ENEMIGOS.polilla.furia + 1;
    c.lanzar('chispa', 1);
    assert.equal(c.estado.rival.furioso, true, nombre);
    c.hasta('prepara');
    c.lanzar('halo', 1);
    assert.ok(c.hasta('bloqueo', 6), nombre);
    assert.equal(c.estado.jugador.vida, 100, nombre);
  }
});

test('cambiar de ritmo ida y vuelta no regala Halo, y no toca la coraza de Roco', () => {
  const c = nuevo({ ritmo: RITMOS.normal.valor, companero: COMPANEROS.roco });
  c.lanzar('halo', 1);
  const antes = { ...c.estado.jugador.escudo };
  for (const r of ['tranquilo', 'dificil', 'tranquilo', 'normal']) c.ponerRitmo(RITMOS[r].valor);
  assert.ok(Math.abs(c.estado.jugador.escudo.t - antes.t) < 1e-9);
  assert.ok(Math.abs(c.estado.jugador.escudo.dura - antes.dura) < 1e-9);

  c.estado.jugador.carga = 100;
  c.llamarCompanero();
  c.ponerRitmo(RITMOS.dificil.valor);
  assert.equal(c.estado.jugador.escudo.total, true);
  assert.equal(c.estado.jugador.escudo.t, COMPANEROS.roco.efecto.valor);
});

test('la Coraza de Roco cubre hasta el golpe del ataque que frena, en los tres ritmos', () => {
  for (const [nombre, { valor }] of Object.entries(RITMOS)) {
    for (const clave of ['polvo', 'zumbido']) {
      const enemigo = { ...ENEMIGOS.polilla, apertura: [clave, clave, clave] };
      for (const espera of [0, 0.3, 1]) {
        const cual = `${nombre}, ${clave}, ${espera} s después del aviso`;
        const c = nuevo({ ritmo: valor, enemigo, companero: COMPANEROS.roco });
        c.hasta('prepara');
        c.avanzar(espera);
        c.estado.jugador.carga = 100;
        assert.ok(c.llamarCompanero());
        assert.ok(c.hasta('bloqueo', 12), cual);
        assert.equal(c.estado.jugador.vida, 100, cual);
      }
    }
    // También si se llama antes del aviso y el ataque empieza con el enemigo frenado.
    const c = nuevo({ ritmo: valor, companero: COMPANEROS.roco });
    c.estado.rival.t = 1.5;
    c.estado.jugador.carga = 100;
    c.llamarCompanero();
    assert.ok(c.hasta('bloqueo', 14), `${nombre}, antes del aviso`);
    assert.equal(c.estado.jugador.vida, 100, `${nombre}, antes del aviso`);
  }
});

test('lanzar Halo con la Coraza puesta no la quita, y el Halo queda debajo', () => {
  for (const [nombre, { valor }] of Object.entries(RITMOS)) {
    const c = nuevo({ ritmo: valor, companero: COMPANEROS.roco });
    c.hasta('prepara');
    c.estado.jugador.carga = 100;
    c.llamarCompanero();
    c.lanzar('halo', 0.3); // un Halo flojo solo no lo pararía todo
    assert.equal(c.estado.jugador.escudo.total, true, nombre);
    assert.ok(c.hasta('bloqueo', 12), nombre);
    assert.equal(c.estado.jugador.vida, 100, nombre);
  }
  const c = nuevo({ companero: COMPANEROS.roco });
  c.lanzar('halo', 1);
  c.estado.jugador.carga = 100;
  c.llamarCompanero();
  c.estado.jugador.reserva.t = 60;
  c.estado.jugador.escudo.t = 0.01;
  c.actualizar(1 / 60);
  assert.equal(c.estado.jugador.escudo.total, false, 'al acabarse la Coraza sigue el Halo');
  assert.equal(c.estado.jugador.reserva, null);
  assert.equal(c.avisos.some((a) => a.tipo === 'sinEscudo'), false);
});

test('la Coraza dura lo de siempre si no hay ningún ataque en camino', () => {
  const c = nuevo({ companero: COMPANEROS.roco });
  c.estado.rival.t = 60;
  c.estado.jugador.carga = 100;
  c.llamarCompanero();
  c.avanzar(COMPANEROS.roco.efecto.valor - 0.1);
  assert.ok(c.estado.jugador.escudo);
  c.avanzar(0.2);
  assert.equal(c.estado.jugador.escudo, null);
});

test('la Coraza también cubre en la furia, en teléfonos lentos y al cambiar de ritmo en la pausa', () => {
  const ritmos = Object.values(RITMOS).map((r) => r.valor);
  for (const de of ritmos) {
    for (const a of ritmos) {
      for (const clave of ['polvo', 'zumbido']) {
        for (const llama of [0, 0.5, 1.5]) {
          for (const pausa of [0.2, 1, 2.5]) {
            const cual = `de ${de} a ${a}, ${clave}, Roco a los ${llama} s y pausa ${pausa} s después`;
            const enemigo = { ...ENEMIGOS.polilla, apertura: [clave, clave, clave] };
            const c = nuevo({ ritmo: de, enemigo, companero: COMPANEROS.roco });
            const lento = (s) => { for (let t = 0; t < s; t += 0.05) c.actualizar(0.05); }; // 20 cuadros por segundo
            c.estado.rival.furioso = true;
            c.hasta('prepara');
            lento(llama);
            c.estado.jugador.carga = 100;
            assert.ok(c.llamarCompanero(), cual);
            lento(pausa);
            c.ponerRitmo(a);
            for (let i = 0; i < 400 && !c.avisos.some((x) => x.tipo === 'bloqueo' || x.tipo === 'herida'); i++) c.actualizar(0.05);
            assert.ok(c.avisos.some((x) => x.tipo === 'bloqueo'), cual);
            assert.equal(c.estado.jugador.vida, 100, cual);
          }
        }
      }
    }
  }
});

test('una ficha tocada descansa cinco segundos; dibujar ese hechizo no espera', () => {
  const c = nuevo();
  assert.equal(c.lanzar('chispa', 0.3, { atajo: true }).ok, true);
  assert.equal(c.lanzar('chispa', 0.3, { atajo: true }).motivo, 'descansa');
  assert.ok(c.avisos.some((a) => a.tipo === 'descansa'));
  assert.equal(c.estado.jugador.luz, REGLAS.luz - 22, 'intentarlo no gasta luz');
  assert.equal(c.lanzar('halo', 0.3, { atajo: true }).ok, true, 'las otras fichas siguen listas');
  assert.equal(c.lanzar('chispa', 0.9).ok, true);
  c.avanzar(REGLAS.descanso + 0.1);
  assert.equal(c.lanzar('chispa', 0.3, { atajo: true }).ok, true);
});

test('tocar solo la ficha de Chispa ya no gana, y dibujar respondiendo sí', () => {
  const jugar = (turno) => {
    let ganados = 0;
    for (let i = 0; i < 40; i++) {
      let s = 31 * (i + 1);
      const azar = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
      const c = nuevo({ azar, ritmo: RITMOS.normal.valor });
      for (let k = 0; k < 60 * 240 && !c.estado.terminado; k++) { c.actualizar(1 / 60); if (k % 54 === 0) turno(c); }
      if (c.estado.terminado === 'gana') ganados++;
    }
    return ganados / 40;
  };
  const responde = (c) => (c.estado.rival.fase === 'prepara' && !c.estado.jugador.escudo ? c.estado.rival.ataque.respuesta : 'chispa');
  assert.ok(jugar((c) => c.lanzar('chispa', 0.3, { atajo: true })) < 0.2, 'solo Chispa a toques');
  assert.ok(jugar((c) => c.lanzar(responde(c), 0.8)) > 0.9, 'dibujando y respondiendo');
});

test('los compañeros del mercado hacen lo suyo contra la polilla', () => {
  const lana = nuevo({ companero: COMPANEROS.lana });
  lana.estado.jugador.carga = 100;
  assert.ok(lana.llamarCompanero());
  assert.ok(lana.hasta('herida'));
  const { golpe } = ENEMIGOS.polilla.ataques.polvo;
  assert.equal(lana.estado.jugador.vida, 100 - Math.round(golpe * REGLAS.suave));
  assert.equal(lana.estado.jugador.suave, COMPANEROS.lana.efecto.valor - 1);

  const lumbre = nuevo({ companero: COMPANEROS.lumbre });
  Object.assign(lumbre.estado.jugador, { carga: 100, luz: 0 });
  lumbre.llamarCompanero();
  assert.equal(lumbre.estado.jugador.luz, REGLAS.luz);
  assert.equal(lumbre.costo('chispa'), 0);
  const con = lumbre.lanzar('chispa', 0.8).dano;
  assert.equal(lumbre.estado.jugador.luz, REGLAS.luz, 'no gasta luz');
  assert.ok(Math.abs(con / nuevo().lanzar('chispa', 0.8).dano - REGLAS.fogata) < 1e-9);
  lumbre.avanzar(COMPANEROS.lumbre.efecto.valor + 0.1);
  assert.equal(lumbre.costo('chispa'), 22, 'la Fogata se apaga');

  const llega = (companero) => { const c = nuevo({ companero }); c.estado.jugador.carga = 100; c.llamarCompanero(); c.hasta('herida'); return c.estado.tiempo; };
  assert.ok(llega(COMPANEROS.vela) > llega(COMPANEROS.gota) + 1.5, 'Vela atrasa el ataque');
});

test('cada varita cambia lo que dice también contra la polilla', () => {
  const con = (id) => nuevo({ varita: reglasDe(id) });
  const base = con('laton').lanzar('chispa', 0.7).dano;
  assert.ok(con('coral').lanzar('chispa', 0.7).dano > base);
  assert.ok(con('nube').lanzar('chispa', 0.7).dano < base);
  assert.ok(con('vidrio').lanzar('chispa', 0.9).dano > con('laton').lanzar('chispa', 0.9).dano);
  assert.ok(con('vidrio').lanzar('chispa', 0.5).dano < con('laton').lanzar('chispa', 0.5).dano);
  assert.ok(con('tormenta').costo('eco') > con('laton').costo('eco'));
  // Con Coral, un Halo perfecto deja pasar un poco; con las demás, nada.
  for (const [id, entra] of [['laton', false], ['coral', true], ['nube', false]]) {
    const c = con(id);
    c.hasta('prepara');
    c.lanzar('halo', 1);
    c.hasta('bloqueo');
    assert.equal(c.estado.jugador.vida < 100, entra, id);
  }
});
