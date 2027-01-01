// Guarda el progreso. Hoy usa localStorage; cuando el juego sea app, solo hay
// que cambiar "almacen" por el almacenamiento del teléfono (Capacitor Preferences).
import { ACCESORIOS, ORDEN_LUGARES } from '../datos/accesorios.js';
import { articulo, CLAVES, claveAccesorio, claveAnimal, claveVarita } from '../datos/catalogo.js';
import { COMPANEROS } from '../datos/companeros.js';
import { cuatroHechizos, HECHIZOS_DE_MAGO } from '../datos/hechizos.js';
import { PERSONAJES, PERSONAJE_INICIAL } from '../datos/personajes.js';
import { claveRopa, CONJUNTOS, ORDEN_RANURAS } from '../datos/ropa.js';
import { VARITA_INICIAL, VARITAS } from '../datos/varitas.js';
import { cobrar, comprar, PAGO, pagoDuelo, pagoMago, saldo, sumarExtras } from './monedas.js';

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
  armario: [], // lo comprado, con las claves de datos/catalogo.js: le sirve a cualquier hechicero
  // Además, cuando hacen falta: ropa, accesorios, varita, meta, duelos, diaGanado, hechizos,
  // sabeDuelo y sabeLazo (ver abajo).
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
  p.armario = Array.isArray(p.armario) ? CLAVES.filter((c) => p.armario.includes(c)) : [];
  // Un compañero desconocido, o que se vende y no se compró, vuelve a ser Tizne.
  if (p.companero && (!Object.hasOwn(COMPANEROS, p.companero) || (COMPANEROS[p.companero].precio && !p.armario.includes(claveAnimal(p.companero))))) p.companero = 'tizne';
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

// ---------- Varitas, accesorios y animales ----------
export const tengo = (clave) => partida.armario.includes(clave);
export const esMiaVarita = (id) => Object.hasOwn(VARITAS, id) && (!VARITAS[id].precio || tengo(claveVarita(id)));
export const esMio = (id) => Object.hasOwn(COMPANEROS, id) && (!COMPANEROS[id].precio || tengo(claveAnimal(id)));

export const varitaPuesta = () => (esMiaVarita(partida.varita) ? partida.varita : VARITA_INICIAL);

// Lo que lleva un hechicero, uno por lugar: { cabeza, hombros, espalda }. Cada quien
// recuerda lo suyo en partida.accesorios[id]; lo que no exista o no sea suyo no se pone.
export function accesoriosDe(id = partida.personaje) {
  const suyos = partida.accesorios?.[id] ?? {};
  return Object.fromEntries(ORDEN_LUGARES
    .filter((l) => Object.hasOwn(ACCESORIOS, suyos[l]) && ACCESORIOS[suyos[l]].lugar === l && tengo(claveAccesorio(suyos[l])))
    .map((l) => [l, suyos[l]]));
}
export const ponerAccesorios = (puestos, id = partida.personaje) => guardarPartida({ accesorios: { ...partida.accesorios, [id]: { ...puestos } } });

// Compra artículos del catálogo y los deja puestos: todos o ninguno.
export function comprarArticulos(claves) {
  const lista = claves.map(articulo).filter(Boolean);
  const compra = comprar(partida, lista);
  if (!compra.ok) return compra;
  const { monedas, armario } = compra.cuenta;
  guardarPartida({ monedas, armario });
  const puestos = accesoriosDe();
  for (const x of lista) {
    if (x.tipo === 'varita') partida.varita = x.id;
    if (x.tipo === 'animal') partida.companero = x.id;
    if (x.tipo === 'accesorio') puestos[ACCESORIOS[x.id].lugar] = x.id;
    if (x.tipo === 'ropa') ponerRopa({ ...ropaPuesta(), [x.ranura]: x.id });
  }
  if (lista.some((x) => x.tipo === 'accesorio')) ponerAccesorios(puestos);
  guardarPartida();
  return compra;
}

// ---------- Los cuatro hechizos que se llevan al duelo de magos ----------
// Lazo se aprende en el salón ("sabeLazo"): antes de eso no se puede llevar.
export const sabeHechizo = (id) => id !== 'lazo' || partida.sabeLazo === true;
export const misHechizos = () => cuatroHechizos(Array.isArray(partida.hechizos) ? partida.hechizos.filter(sabeHechizo) : null);
// Lo que se queda en casa.
export const hechizosFuera = () => HECHIZOS_DE_MAGO.filter((id) => !misHechizos().includes(id));
// Cambia uno de los que van por uno de los que se quedaron. Dice si se pudo.
export function cambiarHechizo(sale, entra) {
  const van = misHechizos();
  const nuevos = cuatroHechizos(van.map((id) => (id === sale ? entra : id)));
  if (!van.includes(sale) || van.includes(entra) || !sabeHechizo(entra) || nuevos.includes(sale)) return false;
  guardarPartida({ hechizos: nuevos });
  return true;
}

// Todo lo que cambia el dibujo de un hechicero además de la ropa.
export const extrasPuestos = (id = partida.personaje) => ({ varita: varitaPuesta(), accesorios: accesoriosDe(id) });

// ---------- La meta: algo por lo que se está ahorrando ----------
// Se guarda como lista de claves: así sirve para una pieza o para un conjunto entero.
export function ponerMeta(claves) {
  const lista = [...new Set(claves)].filter((c) => articulo(c) && !tengo(c));
  return guardarPartida({ meta: lista.length ? lista : null });
}
// Lo que falta para la meta, o null si no hay o si ya se compró.
export function verMeta() {
  const claves = Array.isArray(partida.meta) ? partida.meta.filter((c) => articulo(c) && !tengo(c) && !esPropia(c)) : [];
  if (!claves.length) return null;
  const lista = claves.map(articulo);
  const precio = lista.reduce((s, x) => s + x.precio, 0);
  const deUno = lista.every((x) => x.tipo === 'ropa' && x.id === lista[0].id);
  return {
    claves,
    precio,
    falta: Math.max(0, precio - partida.monedas),
    tipo: lista[0].tipo,
    nombre: lista.length > 1 && deUno ? CONJUNTOS[lista[0].id].nombre : lista[0].nombre,
    conjunto: lista.length > 1 && deUno ? lista[0].id : null,
  };
}
const esPropia = (clave) => { const x = articulo(clave); return x.tipo === 'ropa' && x.id === partida.personaje; };

// ---------- Monedas de cada duelo ----------
export const hoy = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function pagar(pago, resumen, dia) {
  const extras = Object.values(accesoriosDe()).map((id) => ACCESORIOS[id].extra).filter(Boolean);
  const final = extras.length ? sumarExtras(pago, extras, { ...resumen, primeraDelDia: partida.diaGanado !== dia }) : pago;
  guardarPartida({ monedas: cobrar(partida, final.total).monedas, ...(resumen.gana ? { diaGanado: dia } : {}) });
  return final;
}

// Da las monedas de un duelo terminado y dice cuántas fueron.
export function cobrarDuelo(resumen, primera = false, dia = hoy()) {
  return pagar(pagoDuelo({ gana: resumen.gana, nota: resumen.nota, primera }), resumen, dia);
}

export const misDuelos = () => Object.fromEntries(['jugados', 'ganados', 'racha', 'mejorRacha'].map((k) => [k, saldo(partida.duelos?.[k])]));

// Duelo contra otro mago: anota la racha y paga. "pago" es lo que da ese rival.
export function cobrarMago(resumen, { pago, sorpresa = false }, dia = hoy()) {
  const d = misDuelos();
  d.jugados++;
  if (resumen.gana) { d.ganados++; d.racha++; } else d.racha = 0;
  d.mejorRacha = Math.max(d.mejorRacha, d.racha);
  guardarPartida({ duelos: d });
  return pagar(pagoMago({ gana: resumen.gana, pago, racha: d.racha, sorpresa }), resumen, dia);
}

// Salirse de un duelo de magos ya empezado: cuenta como perdido y no paga.
export function abandonarMago() {
  const d = misDuelos();
  return guardarPartida({ duelos: { ...d, jugados: d.jugados + 1, racha: 0 } });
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
