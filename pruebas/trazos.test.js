import test from 'node:test';
import assert from 'node:assert/strict';
import { FIGURAS, figuraIdeal, largo, reconocer, repartir } from '../src/nucleo/trazos.js';

// Un dedo que tiembla: ondas suaves y un poco de giro. La semilla lo hace repetible.
function dedo(figura, { temblor = 1, semilla = 1, variante = 0 } = {}) {
  let s = semilla * 7919;
  const azar = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 - 0.5; };
  const giro = azar() * 0.2 * temblor;
  const fases = Array.from({ length: 4 }, () => [azar() * 6, azar() * 6, azar(), azar()]);
  const ancho = { onda: 1.7, infinito: 2 }[figura] ?? 1;
  return repartir(FIGURAS[figura].variantes[variante], 60).map(([x, y], i) => {
    let px = (x - 0.5) * ancho;
    let py = y - 0.5;
    fases.forEach(([a, b, c, d], k) => {
      px += Math.sin((k + 1) * 0.1 * i + a) * c * 0.06 * temblor;
      py += Math.sin((k + 1) * 0.1 * i + b) * d * 0.06 * temblor;
    });
    return [(px * Math.cos(giro) - py * Math.sin(giro)) * 250 + 360, (px * Math.sin(giro) + py * Math.cos(giro)) * 250 + 500];
  });
}

for (const figura of Object.keys(FIGURAS)) {
  test(`${figura}: el trazo limpio se reconoce casi perfecto`, () => {
    const r = reconocer(figuraIdeal(figura, 300, 300, 220));
    assert.equal(r.figura, figura);
    assert.ok(r.precision > 0.95, `precisión ${r.precision}`);
  });

  test(`${figura}: un dedo que tiembla se reconoce casi siempre`, () => {
    let bien = 0;
    const total = 120;
    for (let i = 1; i <= total; i++) {
      if (reconocer(dedo(figura, { semilla: i })).figura === figura) bien++;
    }
    assert.ok(bien / total >= 0.97, `${bien} de ${total}`);
  });

  test(`${figura}: da igual el sentido y el punto de inicio`, () => {
    const p = dedo(figura, { temblor: 0.5, semilla: 4 });
    assert.equal(reconocer([...p].reverse()).figura, figura);
    if (figura !== 'onda') {
      assert.equal(reconocer([...p.slice(20), ...p.slice(0, 20)]).figura, figura);
    }
  });
}

test('un cuadrado y un círculo no se confunden, se empiece donde se empiece', () => {
  // Con pulso normal, casi nunca; con mucho temblor puede pasar alguna vez.
  for (const [temblor, minimo] of [[0.6, 1], [1, 0.97], [1.6, 0.9]]) {
    for (const [figura, otra] of [['cuadro', 'circulo'], ['circulo', 'cuadro']]) {
      let mal = 0;
      for (let i = 1; i <= 100; i++) {
        const p = dedo(figura, { temblor, semilla: i });
        const desde = (i * 7) % p.length;
        if (reconocer([...p.slice(desde), ...p.slice(0, desde)]).figura === otra) mal++;
      }
      assert.ok(1 - mal / 100 >= minimo, `${figura} con temblor ${temblor}: ${mal} de 100 pasaron por ${otra}`);
    }
  }
});

// Un infinito como lo haría una persona: asas distintas, sin cerrar, pasado o torcido.
function infinito({ desigual = 0, cierre = 1, inicio = 0, giro = 0, alto = 0.5 } = {}) {
  return Array.from({ length: 61 }, (_, i) => {
    const a = inicio + (i / 60) * Math.PI * 2 * cierre;
    const k = 1 + desigual * Math.sign(Math.cos(a));
    const x = Math.cos(a) * k;
    const y = Math.sin(a * 2) * alto * k;
    return [360 + (x * Math.cos(giro) - y * Math.sin(giro)) * 150, 500 + (x * Math.sin(giro) + y * Math.cos(giro)) * 150];
  });
}

test('un infinito se entiende aunque salga disparejo, sin cerrar o torcido', () => {
  for (const o of [{}, { desigual: 0.25 }, { cierre: 0.9 }, { cierre: 0.9, inicio: 1.57 }, { cierre: 1.1 }, { giro: 0.3 }, { alto: 0.3 }, { alto: 0.9 }, { desigual: 0.2, cierre: 0.92, giro: 0.12, inicio: 1.57 }]) {
    const r = reconocer(infinito(o));
    assert.equal(r.figura, 'infinito', JSON.stringify(o));
    assert.ok(r.precision >= 0.35, `${JSON.stringify(o)}: ${r.precision}`);
  }
  assert.ok(reconocer(infinito()).precision > reconocer(infinito({ desigual: 0.25 })).precision);
});

test('un infinito no se confunde con las otras figuras, ni ellas con él', () => {
  const todas = Object.keys(FIGURAS);
  const sinLazo = todas.filter((f) => f !== 'infinito');
  for (const temblor of [0.6, 1, 1.6, 2.4]) {
    for (let i = 1; i <= 80; i++) {
      for (const figura of todas) {
        const p = dedo(figura, { temblor, semilla: i });
        const desde = figura === 'onda' ? 0 : (i * 7) % p.length;
        const trazo = [...p.slice(desde), ...p.slice(0, desde)];
        assert.equal(reconocer(trazo).figura === 'infinito', figura === 'infinito', `${figura}, temblor ${temblor}, ${i}`);
        // Donde Lazo no se usa, un infinito no vale por otro hechizo.
        if (figura === 'infinito') assert.equal(reconocer(trazo, sinLazo).figura, null, `temblor ${temblor}, ${i}`);
      }
    }
  }
});

test('un infinito vale igual chico o grande, hacia los dos lados y se empiece donde se empiece', () => {
  for (let k = 0; k < 16; k++) {
    for (const escala of [0.35, 1, 2]) {
      const p = infinito({ inicio: (k / 16) * Math.PI * 2, desigual: 0.1 }).map(([x, y]) => [360 + (x - 360) * escala, 500 + (y - 500) * escala]);
      for (const trazo of [p, [...p].reverse()]) {
        const r = reconocer(trazo);
        assert.equal(r.figura, 'infinito', `inicio ${k}, escala ${escala}`);
        assert.ok(r.precision > 0.6, `inicio ${k}, escala ${escala}: ${r.precision}`);
      }
    }
  }
});

test('un ocho parado o medio infinito no pasan por Lazo', () => {
  for (const o of [{ giro: Math.PI / 2 }, { cierre: 0.5 }, { cierre: 0.5, inicio: 1.57 }]) assert.notEqual(reconocer(infinito(o)).figura, 'infinito', JSON.stringify(o));
});

test('contra la polilla, un cuadrado redondeado sigue valiendo como Halo', () => {
  // Ahí no existe Prisma: solo se aceptan las tres figuras de siempre.
  const redondeado = Array.from({ length: 60 }, (_, i) => {
    const a = (i / 59) * Math.PI * 2;
    const r = 100 / (Math.abs(Math.cos(a)) ** 3.2 + Math.abs(Math.sin(a)) ** 3.2) ** (1 / 3.2);
    return [300 + Math.cos(a) * r, 300 + Math.sin(a) * r];
  });
  assert.equal(reconocer(redondeado, ['triangulo', 'circulo', 'onda']).figura, 'circulo');
});

test('más temblor da menos precisión', () => {
  const media = (temblor) => {
    let suma = 0;
    for (let i = 1; i <= 40; i++) suma += reconocer(dedo('triangulo', { temblor, semilla: i })).precision;
    return suma / 40;
  };
  assert.ok(media(0.4) > media(1.2));
  assert.ok(media(1.2) > media(2.4));
});

test('un toque o una línea no cuentan como hechizo', () => {
  assert.equal(reconocer([[10, 10], [12, 11]]).motivo, 'corto');
  const linea = Array.from({ length: 40 }, (_, i) => [100 + i * 8, 200 + i * 3]);
  assert.equal(reconocer(linea).figura, null);
});

test('un garabato rara vez pasa por hechizo', () => {
  let s = 99;
  const azar = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  let pasan = 0;
  for (let i = 0; i < 200; i++) {
    let x = 300; let y = 300; let a = azar() * 6.28;
    const p = [];
    for (let k = 0; k < 70; k++) {
      a += (azar() - 0.5) * 2.4;
      x += Math.cos(a) * 14;
      y += Math.sin(a) * 14;
      p.push([x, y]);
    }
    if (reconocer(p).figura) pasan++;
  }
  assert.ok(pasan <= 50, `pasaron ${pasan} de 200`);
});

test('repartir conserva el largo y la cantidad de puntos', () => {
  const p = repartir([[0, 0], [100, 0], [100, 50]], 31);
  assert.equal(p.length, 31);
  assert.ok(Math.abs(largo(p) - 150) < 1.5);
});
