// Los pisos del faro, de abajo hacia arriba. Para agregar uno nuevo:
// 1) descríbelo aquí, 2) dibuja su fondo y su enemigo en src/arte,
// 3) cambia "listo" a true.
export const PISOS = [
  {
    id: 'salon',
    nombre: 'Salón de trazos',
    detalle: 'Practica los hechizos',
    listo: true,
    tipo: 'practica',
  },
  {
    id: 'biblioteca',
    nombre: 'Biblioteca',
    detalle: 'Polilla tragaluz',
    listo: true,
    tipo: 'duelo',
    enemigo: 'polilla',
  },
  {
    id: 'campanas',
    nombre: 'Sala de campanas',
    detalle: 'Sigue a oscuras',
    listo: false,
    tipo: 'duelo',
  },
  {
    id: 'lampara',
    nombre: 'La gran lámpara',
    detalle: 'Sigue a oscuras',
    listo: false,
    tipo: 'duelo',
  },
];

// Ataques: "aviso" son los segundos que tarda en prepararse; "respuesta" es el
// hechizo que lo contrarresta.
export const ENEMIGOS = {
  polilla: {
    id: 'polilla',
    nombre: 'Polilla tragaluz',
    vida: 300,
    espera: [1.25, 2.1],
    furia: 0.45, // con esta parte de la vida o menos, se traga la luz de la sala
    ataques: {
      polvo: { nombre: 'Polvo de alas', aviso: 2.3, vuelo: 0.42, golpe: 12, respuesta: 'halo' },
      zumbido: { nombre: 'Zumbido', aviso: 3.1, vuelo: 0.25, golpe: 22, respuesta: 'eco', atraviesa: 0.5 },
    },
    // Los primeros ataques siempre salen en este orden, para aprender a responderlos.
    apertura: ['polvo', 'polvo', 'zumbido', 'polvo', 'zumbido'],
    pesos: { polvo: 3, zumbido: 2 },
  },
};
