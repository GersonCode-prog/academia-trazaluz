// Lo que cambia con la fecha, en orden: primero se paga lo de ayer y lo de la semana, y al final se cierra el mes.
import { renovar } from './misiones.js';
import { renovarPase, renovarSemana } from './pase.js';
import { renovarLiga } from './liga.js';

// Devuelve null si todo estaba al día. 'ayer' es lo que se pagó solo; si terminó un mes, lo que pasó queda en p.cierre hasta que se vea.
export function ponAlDia(p, d = new Date()) {
  const ayer = renovar(p, d), semana = renovarSemana(p, d), pase = renovarPase(p, d), liga = renovarLiga(p, d); if (!ayer && !semana && !pase && !liga) return null;
  if (pase?.mes && (pase.nivel || liga?.jugo)) p.cierre = { mes: pase.mes, nivel: pase.nivel, dados: pase.dados, liga: liga?.jugo ? { mejor: liga.mejor, sobres: liga.sobres, monedas: liga.monedas, empieza: liga.empieza } : null }; return { ayer, semana };
}
