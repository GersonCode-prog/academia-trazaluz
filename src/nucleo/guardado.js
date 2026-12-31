// Guarda el progreso. Hoy usa localStorage; cuando el juego sea app, solo hay
// que cambiar "almacen" por el almacenamiento del teléfono (Capacitor Preferences).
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
  companero: null,
  practica: false,
  pisos: {}, // { biblioteca: { nota, rango, precision, tiempo } }
  ajustes: { musica: true, efectos: true, vibracion: true, ritmo: 'normal' },
});

export const partida = inicial();

export async function cargarPartida() {
  try {
    const leido = JSON.parse(await almacen.leer());
    if (leido && leido.version === 1) {
      Object.assign(partida, leido, { ajustes: { ...partida.ajustes, ...leido.ajustes } });
    }
  } catch { /* datos dañados: se empieza de cero */ }
  return partida;
}

export function guardarPartida(cambios = {}) {
  Object.assign(partida, cambios);
  return almacen.escribir(JSON.stringify(partida));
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
