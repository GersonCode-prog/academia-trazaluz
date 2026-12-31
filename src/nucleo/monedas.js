// Reglas de las monedas. Aquí no hay dibujos ni guardado: se recibe una cuenta
// { monedas, armario } y se devuelve otra, sin tocar la que llegó. "armario" es la
// lista de claves de lo comprado.
export const PAGO = {
  perder: 15, // también se gana algo al perder
  minimo: 25, // lo menos que da un duelo ganado
  premio: 50, // por ganar un piso la primera vez
  racha: 5, // más, por cada victoria seguida contra otros magos
  rachaTope: 5, // desde aquí la racha ya no paga más
  sorpresa: 20, // por ganarle al rival sorpresa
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

// Duelo contra otro mago. "pago" es lo que da ese rival y "racha", las victorias seguidas
// contando esta.
export function pagoMago({ gana, pago = 0, racha = 0, sorpresa = false }) {
  const duelo = gana ? saldo(pago) : PAGO.perder;
  const premio = gana ? Math.min(PAGO.rachaTope, Math.max(0, racha - 1)) * PAGO.racha + (sorpresa ? PAGO.sorpresa : 0) : 0;
  return { duelo, premio, total: duelo + premio };
}

// Monedas de más por los accesorios puestos ("lista" son sus "extra", ver datos/accesorios.js).
export function sumarExtras(pago, lista, { gana, perfectos = 0, cadena = 0, choques = 0, primeraDelDia = false }) {
  const cuanto = {
    parte: (x) => Math.round(pago.total * x.valor),
    ganar: (x) => (gana ? x.valor : 0),
    perder: (x) => (gana ? 0 : x.valor),
    perfectos: (x) => Math.min(x.tope, saldo(perfectos) * x.valor),
    cadena: (x) => (cadena >= x.desde ? x.valor : 0),
    choques: (x) => saldo(choques) * x.valor,
    diaria: () => (gana && primeraDelDia ? pago.duelo : 0),
  };
  const extra = lista.reduce((s, x) => s + (cuanto[x?.tipo]?.(x) ?? 0), 0);
  return { ...pago, extra, total: pago.total + extra };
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
