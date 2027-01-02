// El día según el reloj del teléfono. Los sobres, las ofertas y las misiones cambian con él.
export const diaDe = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// Número de día, siempre de uno en uno aunque cambie el horario de verano.
export const numeroDeDia = (d = new Date()) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5;
export const faltaParaManana = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d;
