import Phaser from 'phaser';
import '@fontsource/dela-gothic-one/latin-400.css';
import '@fontsource/zen-maru-gothic/latin-500.css';
import '@fontsource/zen-maru-gothic/latin-700.css';
import '@fontsource/zen-maru-gothic/latin-900.css';
import './estilos/base.css';
import './estilos/pantallas.css';
import './estilos/mercado.css';
import './estilos/arena.css';
import './estilos/sala.css';
import { ANCHO, ALTO_MIN, NITIDEZ } from './config.js';
import { cargarPartida } from './nucleo/guardado.js';
import { despertarSonido } from './nucleo/sonido.js';
import { Carga } from './escenas/Carga.js';
import { Faro } from './escenas/Faro.js';
import { Salon } from './escenas/Salon.js';
import { Duelo } from './escenas/Duelo.js';
import { Arena } from './escenas/Arena.js';

await cargarPartida();

// Los navegadores solo dejan sonar después del primer toque.
for (const tipo of ['pointerdown', 'pointerup', 'keydown']) {
  window.addEventListener(tipo, despertarSonido, { passive: true });
}

const juego = new Phaser.Game({
  type: Phaser.AUTO,
  backgroundColor: '#0b2a2e',
  banner: false,
  disableContextMenu: true,
  audio: { noAudio: true }, // el sonido lo lleva nucleo/sonido.js
  scale: {
    parent: 'lienzo',
    expandParent: false,
    mode: Phaser.Scale.EXPAND,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: ANCHO * NITIDEZ,
    height: ALTO_MIN * NITIDEZ,
  },
  render: { antialias: true, powerPreference: 'high-performance' },
  scene: [Carga, Faro, Salon, Duelo, Arena],
});

// Solo en desarrollo (npm run dev): permite revisar el juego desde la consola.
if (import.meta.env.DEV) window.juego = juego;

// Para abrir sin conexión. Dentro de otra página (iframe) no se instala.
if (import.meta.env.PROD && 'serviceWorker' in navigator && window.top === window.self) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
