// El día según el reloj del teléfono. Los sobres, las ofertas, las misiones y las temporadas cambian con él.
export const diaDe = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// Número de día, siempre de uno en uno aunque cambie el horario de verano.
export const numeroDeDia = (d = new Date()) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5;
export const faltaParaManana = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d;
// El mes y la semana, que empieza el lunes. Como texto se pueden comparar: el mayor es el más reciente.
export const mesDe = (d = new Date()) => diaDe(d).slice(0, 7);
export const lunesDe = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
export const diasDelMes = (d = new Date()) => new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const nombreMes = (mes) => MESES[+mes.slice(5, 7) - 1];
// Los días que le quedan a la temporada de un mes, contando hoy.
export const quedanDias = (mes, d = new Date()) => { const [a, m] = mes.split('-').map(Number); return Math.max(1, Math.round((Date.UTC(a, m, 1) - Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5)); };
