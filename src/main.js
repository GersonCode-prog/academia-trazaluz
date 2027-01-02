import '@fontsource/dela-gothic-one/latin-400.css';
import '@fontsource/zen-maru-gothic/latin-700.css';
import './estilos/base.css';
import './estilos/menus.css';
import './estilos/batalla.css';
import { Motor } from './vista/motor.js';
import { Inicio3D } from './vista/inicio3d.js';
import { cargar, guardar, partida } from './nucleo/guardado.js';
import { ganarSobre } from './nucleo/progreso.js';
import { aplicarAjustes, despertar, musica } from './sonido/sonido.js';
import { $, local, medir } from './interfaz/marco.js';
import { avisa, conectar, inicio, mapaActual, nuevo } from './interfaz/menus.js';
import { Juego } from './interfaz/juego.js';

const app = {
  local, motor: null, inicio3d: null, juego: null,
  mostrarInicio() { app.motor.escala3d = 1; if (app.motor.escena !== app.inicio3d) app.motor.poner(app.inicio3d); },
  ocultarInicio(batalla) { if (!batalla) app.motor.poner(null); },
  irInicio() { app.juego = null; musica('inicio'); inicio(); },
  async jugar() { if (app.juego) return; app.juego = new Juego(app, mapaActual()); const j = app.juego; app.motor.poner(null); try { await j.correr(); } catch (e) { console.error(e); if (app.juego === j) { j.fuera = true; app.irInicio(); avisa('No se pudo cargar la batalla. Revisa tu conexión e intenta otra vez.'); } } },
  calidad(c) { app.motor.calidad = c; app.motor.escala = 1; app.motor.ajusta(); },
};
async function arranca() {
  cargar(); conectar(app); app.motor = new Motor($('#lienzo'), partida.ajustes.calidad); const mide = () => medir((w, h) => app.motor.tamano(w, h)); mide(); let t; window.addEventListener('resize', () => { mide(); clearTimeout(t); t = setTimeout(mide, 250); }); window.addEventListener('orientationchange', () => setTimeout(mide, 300));
  for (const e of ['pointerdown', 'pointerup', 'click', 'keydown']) window.addEventListener(e, despertar, { passive: true }); document.addEventListener('gesturestart', (e) => e.preventDefault()); document.addEventListener('dblclick', (e) => e.preventDefault()); aplicarAjustes(partida.ajustes);
  const letras = Promise.all(["20px 'Dela Gothic One'", "700 16px 'Zen Maru Gothic'"].map((f) => document.fonts.load(f))).catch(() => {}); app.inicio3d = new Inicio3D(app.motor); await Promise.all([app.inicio3d.prepara(), letras, partida.mago ? app.inicio3d.poner(partida.mago, partida.magos[partida.mago].skin, true) : null]);
  if (partida.mago && partida.nombre && ganarSobre(partida, 'entrar')) guardar(); musica('inicio'); if (partida.mago && partida.nombre) inicio(); else nuevo(); const e = $('#espera'); e.style.opacity = 0; setTimeout(() => e.remove(), 420);
  document.addEventListener('visibilitychange', () => { if (document.hidden) app.juego?.h && app.juego.pausar(); });
  // Si cambió el día con el juego abierto, aparece el sobre nuevo al volver.
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !app.juego && partida.mago && ganarSobre(partida, 'entrar')) { guardar(); inicio(); } }); window.addEventListener('partida', () => { if (!app.juego && partida.mago) inicio(); });
  const aviso = document.createElement('div'); aviso.id = 'aviso'; aviso.setAttribute('role', 'status'); $('#marco').append(aviso); if (import.meta.env.DEV || location.hash === '#prueba') window.__app = app; window.__listo = true;
  if ('serviceWorker' in navigator && import.meta.env.PROD && window.top === window) navigator.serviceWorker.register('./sw.js').catch(() => {});
}
arranca().catch((e) => { console.error(e); const a = $('#avance'); if (a) a.textContent = 'No se pudo abrir el juego. Recarga la página.'; });
