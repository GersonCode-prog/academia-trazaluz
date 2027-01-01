// Dónde poner un letrero para que no tape a otro que todavía se lee. Sin dibujos: recibe y
// devuelve medidas.

// Un letrero sube mientras se desvanece. Su caja es todo lo que ocupa en el camino.
export const cajaLetrero = ({ x, y, ancho, alto, sube = 0 }) => ({ x0: x - ancho / 2, x1: x + ancho / 2, y0: y - sube - alto / 2, y1: y + alto / 2 });

const AIRE = 8;
const chocan = (a, b) => a.x0 < b.x1 + AIRE && a.x1 > b.x0 - AIRE && a.y0 < b.y1 + AIRE && a.y1 > b.y0 - AIRE;
const mover = (c, dx, dy) => ({ x0: c.x0 + dx, x1: c.x1 + dx, y0: c.y0 + dy, y1: c.y1 + dy });

// Lo menos que hay que correr "caja" para que quepa entre las cajas "ocupadas" sin salirse de
// "limites" ({ x0, x1, y0, y1 }). Prefiere hacerse a un lado. Si no hay lugar, la deja igual.
export function buscarSitio(caja, ocupadas, limites) {
  const quieta = { dx: 0, dy: 0 };
  const libre = ({ dx, dy }) => { const c = mover(caja, dx, dy); return !ocupadas.some((o) => chocan(c, o)); };
  if (libre(quieta)) return quieta;
  const lados = [0, ...ocupadas.flatMap((o) => [o.x1 + AIRE - caja.x0, o.x0 - AIRE - caja.x1])];
  const alturas = [0, ...ocupadas.flatMap((o) => [o.y1 + AIRE - caja.y0, o.y0 - AIRE - caja.y1])];
  const dentro = ({ dx, dy }) => {
    const c = mover(caja, dx, dy);
    return (!dx || (c.x0 >= limites.x0 && c.x1 <= limites.x1)) && (!dy || (c.y0 >= limites.y0 && c.y1 <= limites.y1));
  };
  const largo = ({ dx, dy }) => Math.hypot(dx, dy * 1.5);
  return lados.flatMap((dx) => alturas.map((dy) => ({ dx, dy })))
    .filter((p) => dentro(p) && libre(p))
    .sort((a, b) => largo(a) - largo(b))[0] ?? quieta;
}
