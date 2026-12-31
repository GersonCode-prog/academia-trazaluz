// Guarda el progreso. Hoy usa localStorage; cuando el juego sea app, solo hay
// que cambiar "almacen" por el almacenamiento del teléfono (Capacitor Preferences).
import { PERSONAJES, PERSONAJE_INICIAL } from '../datos/personajes.js';
import { CONJUNTOS, ORDEN_RANURAS } from '../datos/ropa.js';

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
  ajustes: { musica: true, efectos: true, vibracion: true, ritmo: 'normal' },
});

export const partida = inicial();

// Completa lo que les falta a las partidas guardadas por versiones anteriores.
export function ponerAlDia(p) {
  if (!Object.hasOwn(PERSONAJES, p.personaje)) p.personaje = p.nombre ? PERSONAJE_INICIAL : null;
  return p;
}

export async function cargarPartida() {
  try {
    const leido = JSON.parse(await almacen.leer());
    if (leido && leido.version === 1) {
      ponerAlDia(Object.assign(partida, leido, { ajustes: { ...partida.ajustes, ...leido.ajustes } }));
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
