import { Base, NITIDEZ } from './Base.js';
import { cargarArte, cargarPersonaje } from '../arte/cargar.js';
import { usarInvitacion } from '../interfaz/sala.js';
import { extrasPuestos, partida, ropaPuesta } from '../nucleo/guardado.js';

// Prepara dibujos y letras antes de abrir el faro.
export class Carga extends Base {
  constructor() { super('Carga'); }

  async create() {
    const aviso = document.getElementById('avance');
    try {
      await Promise.all([
        cargarArte(this.textures, NITIDEZ, (v) => { if (aviso) aviso.textContent = `Encendiendo el faro ${Math.round(v * 100)}%`; }),
        partida.personaje && cargarPersonaje(this.textures, NITIDEZ, partida.personaje, ropaPuesta(), extrasPuestos()),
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
    // Con el enlace de un amigo se entra directo a su sala. Quien todavía no pasa por el salón
    // va primero ahí: ver "verMapa" en Faro.js.
    const codigo = partida.nombre && partida.practica ? usarInvitacion() : null;
    if (codigo) this.scene.start('Arena', { codigo }); else this.scene.start('Faro', {});
  }
}
