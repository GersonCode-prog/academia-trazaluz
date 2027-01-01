// Reconoce los trazos de luz y mide qué tan limpios salieron.
// No depende de Phaser ni del navegador, así que se prueba solo con Node.
//
// Idea: el trazo se convierte en una nube de puntos y se compara con la nube de
// cada figura. Por eso no importa por dónde empieces ni hacia qué lado dibujes.

const PUNTOS = 40;

const lineas = (vertices) => vertices;
const circulo = () => {
  const p = [];
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2 - Math.PI / 2;
    p.push([0.5 + Math.cos(a) * 0.5, 0.5 + Math.sin(a) * 0.5]);
  }
  return p;
};

// Un ocho acostado. "gordo" infla las asas: nadie las dibuja iguales.
const infinito = (gordo = 0) => {
  const p = [];
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const y = Math.sin(a * 2);
    p.push([0.5 + Math.cos(a) * 0.5, 0.5 + 0.5 * Math.sign(y) * Math.abs(y) ** (1 - gordo)]);
  }
  return p;
};

// Cada figura vive en un cuadro de 1 x 1. "aspecto" es ancho / alto permitido. "estira" es
// para las curvas anchas: reparte los puntos del modelo como caen en un dibujo de ese ancho.
export const FIGURAS = {
  triangulo: {
    ideal: lineas([[0.5, 0], [1, 1], [0, 1], [0.5, 0]]),
    variantes: [lineas([[0.5, 0], [1, 1], [0, 1], [0.5, 0]]), lineas([[0, 0], [1, 0], [0.5, 1], [0, 0]])],
    aspecto: [0.6, 1.9],
    dibujo: 1.12,
  },
  circulo: {
    ideal: circulo(),
    variantes: [circulo()],
    aspecto: [0.62, 1.6],
    dibujo: 1,
  },
  onda: {
    ideal: lineas([[0, 0], [0.25, 1], [0.5, 0], [0.75, 1], [1, 0]]),
    variantes: [
      lineas([[0, 0], [0.25, 1], [0.5, 0], [0.75, 1], [1, 0]]),
      lineas([[0, 0], [0.25, 1], [0.5, 0.35], [0.75, 1], [1, 0]]),
      lineas([[0, 1], [0.25, 0], [0.5, 1], [0.75, 0], [1, 1]]),
      lineas([[0, 1], [0.25, 0], [0.5, 0.65], [0.75, 0], [1, 1]]),
    ],
    aspecto: [0.85, 4.2],
    dibujo: 1.7,
  },
  cuadro: {
    ideal: lineas([[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]]),
    variantes: [lineas([[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]])],
    aspecto: [0.62, 1.6],
    dibujo: 1,
  },
  infinito: {
    ideal: infinito(),
    variantes: [infinito(), infinito(0.3)],
    aspecto: [1.1, 3.6],
    dibujo: 2,
    estira: 1.8,
  },
};

const lejos = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function largo(puntos) {
  let d = 0;
  for (let i = 1; i < puntos.length; i++) d += lejos(puntos[i - 1], puntos[i]);
  return d;
}

// Reparte n puntos a la misma distancia a lo largo del trazo.
export function repartir(puntos, n = PUNTOS) {
  const total = largo(puntos);
  if (total === 0) return Array.from({ length: n }, () => [...puntos[0]]);
  const paso = total / (n - 1);
  const salida = [[...puntos[0]]];
  let falta = paso;
  for (let i = 1; i < puntos.length; i++) {
    let a = puntos[i - 1];
    const b = puntos[i];
    let d = lejos(a, b);
    while (d >= falta && salida.length < n) {
      const t = falta / d;
      a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      salida.push(a);
      d = lejos(a, b);
      falta = paso;
    }
    falta -= d;
  }
  while (salida.length < n) salida.push([...puntos[puntos.length - 1]]);
  return salida;
}

export function caja(puntos) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of puntos) {
    if (x < x0) x0 = x;
    if (y < y0) y0 = y;
    if (x > x1) x1 = x;
    if (y > y1) y1 = y;
  }
  return { x: x0, y: y0, ancho: x1 - x0, alto: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
}

// Lleva el trazo al cuadro de 1 x 1. Si es demasiado flaco o ancho para la
// figura, no se estira del todo: esa diferencia le quita precisión.
function encajar(puntos, aspecto) {
  const c = caja(puntos);
  const w = Math.max(c.ancho, 1e-6);
  const h = Math.max(c.alto, 1e-6);
  const real = w / h;
  let sx = 1 / w;
  let sy = 1 / h;
  if (real < aspecto[0]) sx = 1 / (h * aspecto[0]);
  if (real > aspecto[1]) sy = 1 / (w / aspecto[1]);
  return centrar(puntos.map(([x, y]) => [(x - c.cx) * sx, (y - c.cy) * sy]));
}

function centrar(puntos) {
  let mx = 0, my = 0;
  for (const [x, y] of puntos) { mx += x; my += y; }
  mx /= puntos.length;
  my /= puntos.length;
  return puntos.map(([x, y]) => [x - mx, y - my]);
}

// Empareja cada punto con el más cercano que siga libre.
function emparejar(a, b, inicio) {
  const n = a.length;
  const libre = new Array(n).fill(true);
  let suma = 0;
  let pesos = 0;
  let i = inicio;
  do {
    let mejor = Infinity;
    let cual = -1;
    for (let j = 0; j < n; j++) {
      if (!libre[j]) continue;
      const d = lejos(a[i], b[j]);
      if (d < mejor) { mejor = d; cual = j; }
    }
    libre[cual] = false;
    const peso = 1 - ((i - inicio + n) % n) / n;
    suma += peso * mejor;
    pesos += peso;
    i = (i + 1) % n;
  } while (i !== inicio);
  return suma / pesos;
}

function distancia(a, b) {
  let mejor = Infinity;
  const salto = Math.max(1, Math.floor(Math.sqrt(a.length)));
  for (let i = 0; i < a.length; i += salto) {
    mejor = Math.min(mejor, emparejar(a, b, i), emparejar(b, a, i));
  }
  return mejor;
}

// Cuántas veces el trazo sube y baja de verdad (ignora los temblores).
function vaivenes(puntos, umbral = 0.3) {
  let extremo = puntos[0][1];
  let sentido = 0;
  let cuenta = 0;
  for (const [, y] of puntos) {
    if (sentido >= 0 && y > extremo) extremo = y;
    else if (sentido <= 0 && y < extremo) extremo = y;
    if (Math.abs(y - extremo) > umbral) {
      const nuevo = Math.sign(y - extremo);
      if (sentido !== 0 && nuevo !== sentido) cuenta++;
      sentido = nuevo;
      extremo = y;
    } else if (sentido === 0 && Math.abs(y - puntos[0][1]) > umbral) {
      sentido = Math.sign(y - puntos[0][1]);
    }
  }
  return cuenta;
}

// Vueltas que da el trazo alrededor de un punto (1 = una vuelta). El signo es el sentido.
function giro(puntos, cx = 0) {
  let suma = 0;
  for (let i = 1; i < puntos.length; i++) {
    const a = Math.atan2(puntos[i - 1][1], puntos[i - 1][0] - cx);
    const b = Math.atan2(puntos[i][1], puntos[i][0] - cx);
    let d = b - a;
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    suma += d;
  }
  return suma / (Math.PI * 2);
}
// Las que da alrededor de su centro, sin importar el sentido.
const vueltas = (puntos) => Math.abs(giro(puntos));

// Un infinito rodea sus dos asas, una en cada sentido. Ninguna otra figura hace eso.
const ASA = 0.27;
function cruzado(puntos) {
  const a = giro(puntos, -ASA);
  const b = giro(puntos, ASA);
  return a * b < 0 && Math.min(Math.abs(a), Math.abs(b)) > 0.66 && Math.max(Math.abs(a), Math.abs(b)) < 1.35;
}

// Qué tan lejos quedan las esquinas comparadas con el medio de los lados:
// cerca de 1 en un círculo y de 1.4 en un cuadrado.
function esquinas(puntos) {
  const suma = [0, 0];
  const cuantos = [0, 0];
  for (const [x, y] of puntos) {
    const a = Math.abs(((Math.atan2(y, x) * 180) / Math.PI + 360) % 90 - 45); // 0 en la diagonal, 45 en los ejes
    const cual = a < 16 ? 0 : a > 29 ? 1 : -1;
    if (cual < 0) continue;
    suma[cual] += Math.hypot(x, y);
    cuantos[cual]++;
  }
  if (!cuantos[0] || !cuantos[1]) return 1;
  return (suma[0] / cuantos[0]) / (suma[1] / cuantos[1]);
}
const ESQUINA = 1.1;

// Reglas de forma: evitan que un garabato pase por hechizo.
const parece = {
  triangulo: (t) => { const v = vueltas(t); return v > 0.72 && v < 1.35; },
  circulo: (t) => { const v = vueltas(t); return v > 0.72 && v < 1.4; },
  onda: (t) => vaivenes(t) === 3 && vueltas(t) < 0.75,
  cuadro: (t) => { const v = vueltas(t); return v > 0.76 && v < 1.35 && esquinas(t) > ESQUINA; },
  infinito: cruzado,
};

const plantillas = Object.entries(FIGURAS).flatMap(([figura, { aspecto, variantes, estira = 1 }]) =>
  variantes.map((v) => {
    const puntos = repartir(v.map(([x, y]) => [x * estira, y])).map(([x, y]) => [x / estira, y]);
    return { figura, aspecto, nube: centrar(puntos), largo: largo(puntos) };
  }));

// Con esta distancia o menos el trazo es perfecto; con la otra ya no se reconoce.
const PERFECTO = 0.028;
const LIMITE = 0.15;
// Un garabato recorre mucho más camino que la figura limpia. Fuera de este
// rango (camino dibujado / camino ideal) el trazo no cuenta.
const CAMINO = [0.72, 1.3];

/**
 * @param {number[][]} puntos lista de [x, y] tal como se dibujó
 * @param {string[]} [permitidas] figuras que se aceptan
 * @returns {{figura: string|null, precision: number, motivo?: string}}
 */
export function reconocer(puntos, permitidas = Object.keys(FIGURAS), minimo = 90) {
  if (!puntos || puntos.length < 5 || largo(puntos) < minimo) {
    return { figura: null, precision: 0, motivo: 'corto' };
  }
  const base = repartir(puntos);
  let mejor = { figura: null, d: Infinity };
  const hayCuadro = permitidas.includes('cuadro');
  for (const p of plantillas) {
    if (!permitidas.includes(p.figura)) continue;
    const trazo = encajar(base, p.aspecto);
    const camino = largo(trazo) / p.largo;
    if (camino < CAMINO[0] || camino > CAMINO[1] || !parece[p.figura](trazo)) continue;
    // Un infinito nunca vale por otra cosa, aunque aquí no se acepte.
    if (p.figura !== 'infinito' && cruzado(trazo)) continue;
    // Si también se puede dibujar un cuadrado, lo que tiene esquinas ya no es un círculo.
    if (hayCuadro && p.figura === 'circulo' && esquinas(trazo) > ESQUINA) continue;
    const d = distancia(trazo, p.nube);
    if (d < mejor.d) mejor = { figura: p.figura, d };
  }
  if (mejor.d > LIMITE) return { figura: null, precision: 0, motivo: 'confuso' };
  const k = 1 - (mejor.d - PERFECTO) / (LIMITE - PERFECTO);
  return { figura: mejor.figura, precision: Math.min(1, Math.max(0.05, k)) };
}

// Puntos de la figura ideal, centrada y con la altura pedida.
export function figuraIdeal(figura, cx, cy, alto, n = 64) {
  const f = FIGURAS[figura];
  const ancho = alto * f.dibujo;
  return repartir(f.ideal, n).map(([x, y]) => [cx + (x - 0.5) * ancho, cy + (y - 0.5) * alto]);
}

// La misma figura como atributo "d" de un <path> de SVG.
export function figuraSvg(figura, w = 100, h = 100, margen = 14) {
  const f = FIGURAS[figura];
  let ancho = w - margen * 2;
  let alto = ancho / f.dibujo;
  if (alto > h - margen * 2) { alto = h - margen * 2; ancho = alto * f.dibujo; }
  const x0 = (w - ancho) / 2;
  const y0 = (h - alto) / 2;
  const d = f.ideal.map(([x, y], i) => `${i ? 'L' : 'M'}${(x0 + x * ancho).toFixed(1)} ${(y0 + y * alto).toFixed(1)}`).join('');
  return figura === 'onda' ? d : `${d}Z`;
}
