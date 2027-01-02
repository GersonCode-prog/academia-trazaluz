// La ropa de cada mago. 'maestra' es otro modelo y solo se gana en el nivel 10;
// las demás cambian los colores. Cada color es [bajo, medio, alto, hueco] o solo el medio.
export const SKINS = {
  bruno: {
    base: { nombre: 'Jardinero' },
    otono: { nombre: 'Hoja de otoño', precio: 320, tonos: { hoja: '#e0702f', hoja2: '#f7b23c', hoja3: '#b8402c', nervio: '#ffe9a8', tela: '#6b4a8c', guante: '#8a3a2c', guante2: '#f0a63c', pelo: '#a8482f', barba: '#c05a36', barba2: '#8c3626', ceja: '#6a2618' } },
    nieve: { nombre: 'Invernal', precio: 520, tonos: { hoja: '#58b8c8', hoja2: '#b8f0ec', hoja3: '#2f7f9c', nervio: '#ffffff', tela: '#e8eef8', guante: '#3f5f96', guante2: '#a8c8f0', pelo: '#dfe8f6', barba: '#f4f8ff', barba2: '#b4c4e0', ceja: '#9ab0d4', cuero: '#4a5a86' } },
  },
  tadeo: {
    base: { nombre: 'Vigía' },
    coral: { nombre: 'Viento de coral', precio: 320, tonos: { pelo: '#ff6f61', pelo2: '#d8434f', ceja: '#a82c3c', capa: '#fff0d8', forro: '#2fa8a0', tunica: '#1f6f78', pantalon: '#124550', cuero: '#8a3a34', viento: '#ffe0b0' } },
    bosque: { nombre: 'Copiloto verde', precio: 520, tonos: { pelo: '#3f9a58', pelo2: '#2a7448', ceja: '#1d5636', capa: '#c8a46a', forro: '#e8583f', tunica: '#5a4630', pantalon: '#3a3024', cuero: '#7a4a2c', viento: '#e8ffc0' } },
  },
  nima: {
    base: { nombre: 'Inventora' },
    chicle: { nombre: 'Chicle', precio: 320, tonos: { capa: '#ff7fb8', ribete: '#fff0f8', pelo: '#8f7cf0', ceja: '#5a48b0', mono: '#4a3a8c', cuero: '#ff9ad0', guante: '#5cd0e8', iris: '#8a5cff', raya: '#8f7cf0' } },
    limon: { nombre: 'Limonada', precio: 520, tonos: { capa: '#ffe04a', ribete: '#4fb85a', pelo: '#ff9a5c', ceja: '#c05a2c', mono: '#2f7a54', cuero: '#fff0c0', guante: '#2f9a68', iris: '#3fa85a', raya: '#4fb85a' } },
  },
  coralia: {
    base: { nombre: 'Marea' },
    noche: { nombre: 'Mar de noche', precio: 320, tonos: { pelo: '#5a6cf0', ceja: '#2c3a9c', abrigo: '#2a2f6c', coral: '#8fd8ff', blusa: '#dfe8ff', cuero: '#4a58c0', pantalon: '#1c2050', madera: '#5a6cf0', agua: '#b8e8ff' } },
    sandia: { nombre: 'Sandía', precio: 520, tonos: { pelo: '#3fae62', ceja: '#1f6a40', abrigo: '#ff5f6c', coral: '#2f9a58', blusa: '#fff6ec', cuero: '#2f7a4c', pantalon: '#a82c44', madera: '#3fae62', agua: '#ffb0b8' } },
  },
  fanal: {
    base: { nombre: 'Latón' },
    cobre: { nombre: 'Cobre viejo', precio: 320, tonos: { esmalte: '#a8502f', esmalte2: '#8fd8c0', laton: '#d87a4a', hierro: '#5a3a3c', vidrio: '#b8ffe0', llama: '#f0fff8' } },
    carbon: { nombre: 'Carbón', precio: 520, tonos: { esmalte: '#33364a', esmalte2: '#ff8a2a', laton: '#8a90ac', hierro: '#22242f', vidrio: '#ffb060', llama: '#fff0d0', goma: '#1a1a24' } },
  },
  lua: {
    base: { nombre: 'Medianoche' },
    rosa: { nombre: 'Búho rosado', precio: 320, tonos: { manto: '#e0709c', pluma: '#c2507f', pluma2: '#ffb0c8', traje: '#5a2848', cuero: '#a83c68', forro: '#fff0c8', guante: '#ffe0ec', pelo: '#fff4f8', ceja: '#c89ab0' } },
    menta: { nombre: 'Lechuza de menta', precio: 520, tonos: { manto: '#2f9a8c', pluma: '#1f766e', pluma2: '#a0f0d0', traje: '#173c44', cuero: '#1f6a6c', forro: '#ffe08a', guante: '#d8fff0', pelo: '#f0fff8', ceja: '#8cc8b4' } },
  },
};
Object.entries(SKINS).forEach(([id, s]) => { s.maestra = { nombre: '', maestra: true, id }; });

const osc = (h, k) => `#${[1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('')}`;
export const cuatro = (c) => (Array.isArray(c) ? c : [osc(c, 0.62), c, osc(c, 1.24), osc(c, 0.36)]);
