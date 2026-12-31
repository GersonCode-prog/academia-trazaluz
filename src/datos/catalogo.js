// Todo lo que se vende en el mercado, con una sola clave por artículo. Lo comprado se
// guarda en partida.armario con esas claves: 'vitral.prenda', 'varita.coral',
// 'accesorio.alas', 'animal.lana'.
import { ACCESORIOS, ORDEN_ACCESORIOS } from './accesorios.js';
import { COMPANEROS, ORDEN_COMPANEROS } from './companeros.js';
import { CLAVES_ROPA, CONJUNTOS } from './ropa.js';
import { ORDEN_VARITAS, VARITAS } from './varitas.js';

export const claveVarita = (id) => `varita.${id}`;
export const claveAccesorio = (id) => `accesorio.${id}`;
export const claveAnimal = (id) => `animal.${id}`;

export const CLAVES = [
  ...CLAVES_ROPA,
  ...ORDEN_VARITAS.filter((id) => VARITAS[id].precio).map(claveVarita),
  ...ORDEN_ACCESORIOS.map(claveAccesorio),
  ...ORDEN_COMPANEROS.filter((id) => COMPANEROS[id].precio).map(claveAnimal),
];

// Qué es un artículo: { clave, tipo, id, precio, nombre } (la ropa trae además su ranura).
export function articulo(clave) {
  if (!CLAVES.includes(clave)) return null;
  const [a, b] = clave.split('.');
  if (a === 'varita') return { clave, tipo: 'varita', id: b, precio: VARITAS[b].precio, nombre: `Varita de ${VARITAS[b].nombre}` };
  if (a === 'accesorio') return { clave, tipo: 'accesorio', id: b, precio: ACCESORIOS[b].precio, nombre: ACCESORIOS[b].nombre };
  if (a === 'animal') return { clave, tipo: 'animal', id: b, precio: COMPANEROS[b].precio, nombre: COMPANEROS[b].nombre };
  return { clave, tipo: 'ropa', id: a, ranura: b, precio: CONJUNTOS[a].precios[b], nombre: CONJUNTOS[a].piezas[b] };
}
