// Guarda la partida en el teléfono. Si dos ventanas están abiertas, manda lo último que se guardó.
import { desdeLaAnterior, partidaNueva, revisar } from './progreso.js';
const CLAVE = 'trazaluz.arena.v1', VIEJA = 'trazaluz.v1';
const leer = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
export const partida = partidaNueva();
const poner = (p) => { for (const k of Object.keys(partida)) delete partida[k]; Object.assign(partida, p); };
export function cargar() { const g = leer(CLAVE); poner(g ? revisar(g) : desdeLaAnterior(leer(VIEJA))); return partida; }
export function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(partida)); } catch { /* sin permiso o sin espacio: se juega igual */ } }
export function borrar() { try { localStorage.removeItem(CLAVE); } catch { /* nada */ } poner(partidaNueva()); }
// Otra ventana guardó: esta toma esos datos para no borrar lo que ganó la otra.
if (typeof window !== 'undefined') window.addEventListener('storage', (e) => { if (e.key === CLAVE && e.newValue) { const g = leer(CLAVE); if (g) { poner(revisar(g)); window.dispatchEvent(new CustomEvent('partida')); } } });
