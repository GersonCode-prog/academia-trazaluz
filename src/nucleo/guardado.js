// Guarda el progreso. Hoy usa localStorage; cuando el juego sea app, solo hay
// que cambiar "almacen" por el almacenamiento del teléfono (Capacitor Preferences).
import { PERSONAJES, PERSONAJE_INICIAL } from '../datos/personajes.js';
import { CLAVES_ROPA, claveRopa, CONJUNTOS, ORDEN_RANURAS } from '../datos/ropa.js';
import { cobrar, comprar, PAGO, pagoDuelo, saldo } from './monedas.js';

const CLAVE = 'trazaluz.v1';

const almacen = {
  async leer() {
    try { return localStorage.getItem(CLAVE); } catch { return null; }
  },
  async escribir(texto) {
    try { localStorage.setItem(CLAVE, texto); } catch { /* sin espacio o sin permiso: se juega igual */ }
  },
};

const inicial = () => ({
  version: 1,
  nombre: '',
  personaje: null,
  companero: null,
  practica: false,
  pisos: {}, // { biblioteca: { nota, rango, precision, tiempo } }
  monedas: 0,
  armario: [], // ropa comprada, como 'vitral.prenda': le queda a cualquier hechicero
  ajustes: { musica: true, efectos: true, vibracion: true, ritmo: 'normal' },
});

export const partida = inicial();

// Completa lo que les falta a las partidas guardadas por versiones anteriores.
export function ponerAlDia(p) {
  if (!Object.hasOwn(PERSONAJES, p.personaje)) p.personaje = p.nombre ? PERSONAJE_INICIAL : null;
  // Antes de las monedas toda la ropa era libre: lo que alguien llevaba puesto se lo queda,
  // y los pisos que ya había ganado dan su premio.
  if (p.monedas === undefined && p.armario === undefined) {
    p.armario = Object.entries(p.ropa ?? {}).flatMap(([id, suya]) => ORDEN_RANURAS
      .filter((r) => suya?.[r] !== id)
      .map((r) => claveRopa(suya?.[r], r)));
    p.monedas = PAGO.premio * Object.keys(p.pisos ?? {}).length;
  }
  p.monedas = saldo(p.monedas);
  p.armario = Array.isArray(p.armario) ? CLAVES_ROPA.filter((c) => p.armario.includes(c)) : [];
  return p;
}

export async function cargarPartida() {
  try {
    const leido = JSON.parse(await almacen.leer());
    if (leido && leido.version === 1) {
      Object.assign(partida, ponerAlDia(leido), { ajustes: { ...partida.ajustes, ...leido.ajustes } });
    }
  } catch { /* datos dañados: se empieza de cero */ }
  return partida;
}

export function guardarPartida(cambios = {}) {
  Object.assign(partida, cambios);
  return almacen.escribir(JSON.stringify(partida));
}

// Cambia de hechicero. Si el nombre era el del anterior, cambia con él.
export function elegirPersonaje(id) {
  return guardarPartida({ personaje: id, ...(partida.nombrePrestado ? { nombre: PERSONAJES[id].nombre } : {}) });
}

// Lo que lleva puesto un hechicero: una pieza por ranura. Cada quien recuerda lo suyo
// en partida.ropa[id]; lo que falte (o ya no exista) es su propia ropa.
export function ropaPuesta(id = partida.personaje) {
  const suya = partida.ropa?.[id] ?? {};
  return Object.fromEntries(ORDEN_RANURAS.map((r) => [r, Object.hasOwn(CONJUNTOS, suya[r]) ? suya[r] : id]));
}

export function ponerRopa(ropa, id = partida.personaje) {
  return guardarPartida({ ropa: { ...partida.ropa, [id]: { ...ropa } } });
}

// Una pieza es de quien juega si es la propia del hechicero o si ya se compró.
export const esMia = (conjunto, ranura, id = partida.personaje) => conjunto === id || partida.armario.includes(claveRopa(conjunto, ranura));

// Compra de una vez estas ranuras de "ropa" y las deja puestas. Lo que ya se tiene no se cobra.
export function comprarRopa(ropa, ranuras) {
  const articulos = ranuras.filter((r) => !esMia(ropa[r], r)).map((r) => ({ clave: claveRopa(ropa[r], r), precio: CONJUNTOS[ropa[r]].precios[r] }));
  const compra = comprar(partida, articulos);
  if (compra.ok) {
    const { monedas, armario } = compra.cuenta;
    guardarPartida({ monedas, armario });
    ponerRopa({ ...ropaPuesta(), ...Object.fromEntries(ranuras.map((r) => [r, ropa[r]])) });
  }
  return compra;
}

// Da las monedas de un duelo terminado y dice cuántas fueron.
export function cobrarDuelo({ gana, nota }, primera = false) {
  const pago = pagoDuelo({ gana, nota, primera });
  guardarPartida({ monedas: cobrar(partida, pago.total).monedas });
  return pago;
}

// Empieza la partida. Quien no escribe nombre usa el de su hechicero ("nombrePrestado").
export function empezarPartida({ nombre, companero }) {
  const escrito = nombre.trim();
  return guardarPartida(escrito ? { nombre: escrito, companero } : { nombre: PERSONAJES[partida.personaje].nombre, nombrePrestado: true, companero });
}

export function guardarNota(piso, resultado) {
  const antes = partida.pisos[piso];
  const mejora = !antes || resultado.nota > antes.nota;
  if (mejora) {
    partida.pisos[piso] = {
      nota: resultado.nota,
      rango: resultado.rango,
      precision: resultado.precision,
      tiempo: resultado.tiempo,
    };
  }
  guardarPartida();
  return mejora;
}

export function borrarPartida() {
  const { ajustes } = partida;
  for (const k of Object.keys(partida)) delete partida[k];
  Object.assign(partida, inicial(), { ajustes });
  return guardarPartida();
}

export const RITMOS = {
  tranquilo: { nombre: 'Tranquilo', valor: 0.7 },
  normal: { nombre: 'Normal', valor: 0.88 },
  dificil: { nombre: 'Difícil', valor: 1.2 },
};
