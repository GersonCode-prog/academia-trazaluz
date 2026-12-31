// Las varitas. Cada una tiene una ventaja y un costo de tamaño parecido: cambian tu
// manera de pelear, no qué tan fuerte eres. Los dibujos están en src/arte/varitas.
//
// "reglas" son multiplicadores (1 = igual que siempre), menos "halo", que se suma a lo
// que cubre el escudo. "fino" es para trazos de 85% o más y "tosco", para los de menos de 60%.
export const VARITAS = {
  laton: {
    id: 'laton',
    nombre: 'Latón',
    detalle: 'La primera de todos. Pareja y confiable.',
    ventaja: 'Sin debilidades',
    costo: 'Sin truco especial',
    precio: 0,
    color: 0xffe45c,
    css: '#ffe45c',
    reglas: {},
  },
  coral: {
    id: 'coral',
    nombre: 'Coral',
    detalle: 'Creció en un arrecife de nube. Le gusta atacar.',
    ventaja: 'Chispa pega 12% más',
    costo: 'Halo cubre menos',
    precio: 650,
    color: 0xff8f8a,
    css: '#ff9a94',
    reglas: { chispa: 1.12, halo: -0.16 },
  },
  vidrio: {
    id: 'vidrio',
    nombre: 'Vidrio',
    detalle: 'Hecha con las ventanas viejas del faro.',
    ventaja: 'Trazos de 85% o más pegan 18% más',
    costo: 'Los de menos de 60% pegan 20% menos',
    precio: 650,
    color: 0x9ff0e6,
    css: '#9ff0e6',
    reglas: { fino: 1.18, tosco: 0.8 },
  },
  nube: {
    id: 'nube',
    nombre: 'Nube',
    detalle: 'Siempre está a punto de llover luz.',
    ventaja: 'Recuperas luz 22% más rápido',
    costo: 'Todo pega 10% menos',
    precio: 650,
    color: 0xcfeaff,
    css: '#cfeaff',
    reglas: { luz: 1.22, golpe: 0.9 },
  },
  tormenta: {
    id: 'tormenta',
    nombre: 'Tormenta',
    detalle: 'Guarda un trueno que nunca terminó de sonar.',
    ventaja: 'Eco marea 40% más tiempo',
    costo: 'Los hechizos gastan 6% más luz',
    precio: 800,
    color: 0xb9a5ff,
    css: '#c4b4ff',
    reglas: { eco: 1.4, gasto: 1.06 },
  },
};
export const ORDEN_VARITAS = Object.keys(VARITAS);
export const VARITA_INICIAL = 'laton';

export const reglasDe = (id) => (Object.hasOwn(VARITAS, id) ? VARITAS[id].reglas : {});

// Cuánto cambia la varita el daño de un hechizo, según qué tan limpio salió.
export function fuerzaVarita(reglas, hechizo, precision) {
  const pulso = precision >= 0.85 ? reglas.fino ?? 1 : precision < 0.6 ? reglas.tosco ?? 1 : 1;
  return (reglas.golpe ?? 1) * pulso * (hechizo === 'chispa' ? reglas.chispa ?? 1 : 1);
}
