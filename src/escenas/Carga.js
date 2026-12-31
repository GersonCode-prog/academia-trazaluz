import { Base, NITIDEZ } from './Base.js';
import { cargarArte } from '../arte/cargar.js';

// Prepara dibujos y letras antes de abrir el faro.
export class Carga extends Base {
  constructor() { super('Carga'); }

  async create() {
    const aviso = document.getElementById('avance');
    try {
      await Promise.all([
        cargarArte(this.textures, NITIDEZ, (v) => { if (aviso) aviso.textContent = `Encendiendo el faro ${Math.round(v * 100)}%`; }),
        // Si una letra no carga, se usa la de respaldo.
        Promise.race([
          Promise.all([document.fonts.load('40px "Dela Gothic One"', 'Áé'), document.fonts.load('700 28px "Zen Maru Gothic"', 'Áé')]),
          new Promise((r) => { setTimeout(r, 2500); }),
        ]).catch(() => {}),
      ]);
    } catch (error) {
      console.error(error);
      if (aviso) aviso.textContent = 'No se pudo cargar el juego. Vuelve a abrir la página.';
      return;
    }
    document.getElementById('espera')?.remove();
    this.scene.start('Faro');
  }
}
