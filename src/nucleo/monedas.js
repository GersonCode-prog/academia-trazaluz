// Reglas de las monedas. Aquí no hay dibujos ni guardado: se recibe una cuenta
// { monedas, armario } y se devuelve otra, sin tocar la que llegó. "armario" es la
// lista de claves de lo comprado.
export const PAGO = {
  perder: 15, // también se gana algo al perder
  minimo: 25, // lo menos que da un duelo ganado
  premio: 50, // por ganar un piso la primera vez
};
export const TOPE = 99999;

// Un saldo siempre entero y nunca negativo, aunque lo guardado esté dañado.
export const saldo = (v) => (Number.isFinite(v) && v > 0 ? Math.min(TOPE, Math.floor(v)) : 0);

// Lo que da un duelo terminado: tantas monedas como la nota.
export function pagoDuelo({ gana, nota = 0, primera = false }) {
  const duelo = gana ? Math.max(PAGO.minimo, saldo(nota)) : PAGO.perder;
  const premio = gana && primera ? PAGO.premio : 0;
  return { duelo, premio, total: duelo + premio };
}

export const cobrar = (cuenta, cuanto) => ({ ...cuenta, monedas: saldo(saldo(cuenta.monedas) + saldo(cuanto)) });

// Compra una lista de artículos { clave, precio }: todos o ninguno. Lo que ya se tiene
// no se vuelve a cobrar. Si no se puede, "motivo" dice por qué y la cuenta queda igual.
export function comprar(cuenta, articulos) {
  const tengo = new Set(cuenta.armario);
  const nuevos = [...new Map(articulos.filter((a) => !tengo.has(a.clave)).map((a) => [a.clave, a])).values()];
  if (!nuevos.length) return { ok: false, motivo: 'repetido', cuenta };
  if (nuevos.some((a) => !Number.isInteger(a.precio) || a.precio <= 0)) return { ok: false, motivo: 'precio', cuenta };
  const total = nuevos.reduce((s, a) => s + a.precio, 0);
  const hay = saldo(cuenta.monedas);
  if (total > hay) return { ok: false, motivo: 'saldo', faltan: total - hay, cuenta };
  return { ok: true, total, cuenta: { ...cuenta, monedas: hay - total, armario: [...cuenta.armario, ...nuevos.map((a) => a.clave)] } };
}
