// Las categorías, de la más común a la más rara. Solo cambian qué tan difícil es conseguir al mago y cómo se ve
// su carta: nadie pega más fuerte por su categoría. peso: qué tan seguido sale cuando un sobre trae un mago nuevo.
export const CATEGORIAS = { normal: { nombre: 'Normal', peso: 50 }, raro: { nombre: 'Raro', peso: 30 }, epico: { nombre: 'Épico', peso: 14 }, legendario: { nombre: 'Legendario', peso: 6 } };
export const CATS = Object.keys(CATEGORIAS);

// Los magos: cómo pegan, cuánto aguantan y qué poderes pueden llevar. 'cat' es su categoría.
// Distancias en casillas, tiempos en segundos. La vida y el daño son del nivel 1.
export const MAGOS = {
  bruno: {
    nombre: 'Bruno', cat: 'normal', titulo: 'Jardinero del faro', papel: 'Resistente', color: '#46a94c', claro: '#d9f26c', hondo: '#12563f',
    frase: 'Sin prisa. Las plantas tampoco la tienen.', lema: 'Aguanta golpes y manda de cerca.',
    vida: 5800, velocidad: 3.0, recarga: 1.5, radio: 0.47,
    ataque: { nombre: 'Golpe de raíces', tipo: 'abanico', alcance: 3.15, arco: 0.66, dano: 1090, empuja: 0.5, texto: 'Levanta raíces en abanico. Corto alcance, mucho daño.' },
    necesita: 4900, poderes: ['zarzas', 'raices', 'jardin'], maestra: 'Guardián del bosque', distancia: 1.7,
  },
  tadeo: {
    nombre: 'Tadeo', cat: 'normal', titulo: 'Vigía del viento', papel: 'Veloz', color: '#2b7fd4', claro: '#a8ecff', hondo: '#163a73',
    frase: 'Ya pasé por ahí. Dos veces.', lema: 'Corre más que nadie y pega de lejos.',
    vida: 3200, velocidad: 3.55, recarga: 1.5, radio: 0.4,
    ataque: { nombre: 'Ráfagas', tipo: 'rafaga', alcance: 8.4, tiros: 3, cada: 0.1, velocidad: 15, ancho: 0.32, dano: 372, texto: 'Tres cuchillas de aire seguidas, muy lejos y muy rápidas.' },
    necesita: 4600, poderes: ['remolino', 'brisa', 'corriente'], maestra: 'Señor de la tormenta', distancia: 6.6,
  },
  nima: {
    nombre: 'Nima', cat: 'raro', titulo: 'Inventora de chispas', papel: 'Daño', color: '#ff8a2a', claro: '#ffe97a', hondo: '#8f2a18',
    frase: '¿Explotó? ¡Entonces funcionó!', lema: 'Poca vida y mucha chispa.',
    vida: 2950, velocidad: 3.1, recarga: 1.7, radio: 0.4,
    ataque: { nombre: 'Chispas locas', tipo: 'chispas', alcance: 7.4, tiros: 3, abre: 0.17, velocidad: 11.5, ancho: 0.27, rebotes: 2, dano: 430, texto: 'Tres chispas que rebotan en las paredes.' },
    necesita: 5000, poderes: ['lluvia', 'prisma', 'cometa'], maestra: 'Reina cometa', distancia: 5.8,
  },
  coralia: {
    nombre: 'Coralia', cat: 'raro', titulo: 'Voz de la marea', papel: 'Apoyo', color: '#f2679a', claro: '#9af5dc', hondo: '#74205a',
    frase: 'Respira. Ahora empuja.', lema: 'Cura a su equipo con cada ola.',
    vida: 3900, velocidad: 3.1, recarga: 1.55, radio: 0.43,
    ataque: { nombre: 'Ola', tipo: 'ola', alcance: 6.4, velocidad: 9.5, ancho: 0.75, crece: 0.13, dano: 670, cura: 300, empuja: 0.55, texto: 'Una ola ancha que empuja rivales y cura aliados.' },
    necesita: 4700, poderes: ['marea', 'burbujas', 'geiser'], maestra: 'Reina del arrecife', distancia: 4.9,
  },
  fanal: {
    nombre: 'Fanal', cat: 'epico', titulo: 'Farol que camina', papel: 'Control', color: '#1f9f9a', claro: '#ffe27e', hondo: '#124c5c',
    frase: '…(parpadea dos veces)…', lema: 'Su luz quema todo lo que apunta.',
    vida: 5000, velocidad: 2.75, recarga: 1.75, radio: 0.48,
    ataque: { nombre: 'Haz de luz', tipo: 'haz', alcance: 5.5, dura: 0.55, pulsos: 5, ancho: 0.37, dano: 202, texto: 'Un rayo continuo que sigue tu puntería y atraviesa rivales.' },
    necesita: 5000, poderes: ['fogonazo', 'coraza', 'iman'], maestra: 'Gran Faro', distancia: 4.1,
  },
  lua: {
    nombre: 'Lúa', cat: 'legendario', titulo: 'Búho de medianoche', papel: 'Sigilo', color: '#7c5cf0', claro: '#fff2b0', hondo: '#2c2268',
    frase: 'Me viste porque quise.', lema: 'Aparece, pega y desaparece.',
    vida: 3700, velocidad: 3.5, recarga: 1.55, radio: 0.4,
    ataque: { nombre: 'Medialuna', tipo: 'medialuna', alcance: 5.6, velocidad: 12, ancho: 0.48, dano: 660, texto: 'Una luna que va y regresa: puede pegar dos veces.' },
    necesita: 4300, poderes: ['sombra', 'manto', 'lunallena'], maestra: 'Luna llena', distancia: 4.2,
  },
};
export const ORDEN = Object.keys(MAGOS);

// Los poderes especiales. 'figura' es su sello, el dibujo del botón.
// apunta: 'linea' sale hacia donde apuntas, 'punto' cae en un lugar, 'propio' nace en ti.
export const PODERES = {
  zarzas: { mago: 'bruno', nombre: 'Muro de zarzas', figura: 'cuadro', apunta: 'linea', alcance: 2, ancho: 4.8, dura: 4.6, dano: 300, texto: 'Un muro de plantas frena a los rivales y sus ataques. Tu equipo lo cruza.' },
  raices: { mago: 'bruno', nombre: 'Raíces trampa', figura: 'onda', apunta: 'punto', alcance: 6.5, radio: 2.6, dano: 1250, atrapa: 1.9, texto: 'Atrapa a todos los rivales de una zona.' },
  jardin: { mago: 'bruno', nombre: 'Jardín vivo', figura: 'circulo', apunta: 'propio', alcance: 3, radio: 3, dura: 5.5, cura: 600, texto: 'Un jardín que cura a tu equipo mientras florece.' },
  remolino: { mago: 'tadeo', nombre: 'Remolino', figura: 'infinito', apunta: 'linea', alcance: 9, radio: 1.55, velocidad: 4.6, dano: 350, texto: 'Un tornado que avanza y se lleva a los rivales.' },
  brisa: { mago: 'tadeo', nombre: 'Salto de brisa', figura: 'triangulo', apunta: 'linea', alcance: 4.8, dano: 1250, texto: 'Te lanzas como el viento, golpeas al pasar y recargas todo.' },
  corriente: { mago: 'tadeo', nombre: 'Corriente', figura: 'onda', apunta: 'linea', alcance: 9, ancho: 2.5, dura: 5.5, texto: 'Un camino de viento: tu equipo corre más y los rivales menos.' },
  lluvia: { mago: 'nima', nombre: 'Lluvia de luz', figura: 'onda', apunta: 'punto', alcance: 7.6, radio: 2.5, dano: 470, golpes: 11, dura: 2.2, texto: 'Once chispazos caen sobre una zona.' },
  prisma: { mago: 'nima', nombre: 'Prisma', figura: 'triangulo', apunta: 'punto', alcance: 2.6, vida: 2900, dura: 11, dano: 400, cada: 0.55, radio: 6.6, texto: 'Un prisma flotante que dispara solo.' },
  cometa: { mago: 'nima', nombre: 'Cometa', figura: 'circulo', apunta: 'linea', alcance: 13, ancho: 0.95, velocidad: 9.5, dano: 2000, texto: 'Una bola de luz enorme que atraviesa paredes.' },
  marea: { mago: 'coralia', nombre: 'Marea alta', figura: 'circulo', apunta: 'propio', alcance: 4.8, radio: 4.8, dano: 650, cura: 1450, texto: 'Una ola en círculo cura a tu equipo y empuja a los rivales.' },
  burbujas: { mago: 'coralia', nombre: 'Burbujas', figura: 'infinito', apunta: 'propio', alcance: 5.5, radio: 5.5, escudo: 1900, dura: 4.5, texto: 'Una burbuja protege a cada aliado cercano.' },
  geiser: { mago: 'coralia', nombre: 'Géiser', figura: 'triangulo', apunta: 'punto', alcance: 6.8, radio: 1.85, dano: 1650, atrapa: 1.05, espera: 0.7, texto: 'El agua sale del piso y lanza por los aires a los rivales.' },
  fogonazo: { mago: 'fanal', nombre: 'Fogonazo', figura: 'triangulo', apunta: 'linea', alcance: 4.9, arco: 0.8, dano: 800, atrapa: 1.2, texto: 'Un destello que deja mareados a los que miran.' },
  coraza: { mago: 'fanal', nombre: 'Coraza de latón', figura: 'cuadro', apunta: 'propio', alcance: 2.8, radio: 2.8, escudo: 2900, dura: 4.6, texto: 'Un escudo enorme que además hace lentos a los de cerca.' },
  iman: { mago: 'fanal', nombre: 'Imán de luz', figura: 'circulo', apunta: 'propio', alcance: 5.6, radio: 5.6, dano: 850, atrapa: 0.6, texto: 'Jala hacia ti a todos los rivales que te rodean.' },
  sombra: { mago: 'lua', nombre: 'Paso de sombra', figura: 'onda', apunta: 'punto', alcance: 5.4, radio: 2, dano: 1650, texto: 'Desapareces y caes en otro lugar con un estallido.' },
  manto: { mago: 'lua', nombre: 'Manto nocturno', figura: 'infinito', apunta: 'propio', alcance: 1, dura: 5, texto: 'Te vuelves invisible. Tu siguiente ataque pega el doble.' },
  lunallena: { mago: 'lua', nombre: 'Luna llena', figura: 'circulo', apunta: 'linea', alcance: 7.5, radio: 2, velocidad: 3.2, dano: 360, final: 1000, texto: 'Una luna lenta que frena, quema y al final estalla.' },
};

export const AMULETOS = {
  ninguno: { nombre: 'Sin amuleto', texto: 'Aún no llevas nada.' },
  prisa: { nombre: 'Pluma de prisa', texto: 'Te mueves 6% más rápido.' },
  roble: { nombre: 'Nudo de roble', texto: 'Tienes 8% más de vida.' },
  foco: { nombre: 'Lente de foco', texto: 'Tu poder especial se carga 14% más rápido.' },
  aliento: { nombre: 'Gota de aliento', texto: 'Empiezas a recuperarte un segundo antes.' },
};
export const MAXIMO = 10;
export const porNivel = (n) => 1 + 0.04 * (n - 1);
