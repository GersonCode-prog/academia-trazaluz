import '@fontsource/dela-gothic-one/latin-400.css';
import '@fontsource/zen-maru-gothic/latin-700.css';
import './estilos/base.css';
import './estilos/menus.css';
import './estilos/temporada.css';
import './estilos/batalla.css';
import { Motor } from './vista/motor.js';
import { Inicio3D } from './vista/inicio3d.js';
import { cargar, guardar, partida } from './nucleo/guardado.js';
import { ganarSobre } from './nucleo/progreso.js';
import { aplicarAjustes, despertar, musica } from './sonido/sonido.js';
import { $, local, medir } from './interfaz/marco.js';
import { avisa, conectar, inicio, mapaActual, nuevo } from './interfaz/menus.js';
import { Juego } from './interfaz/juego.js';
import { MAPAS } from './nucleo/mapas.js';

const app = {
  local, motor: null, inicio3d: null, juego: null,
  mostrarInicio() { app.motor.escala3d = 1; if (app.motor.escena !== app.inicio3d) app.motor.poner(app.inicio3d); },
  ocultarInicio(batalla) { if (!batalla) app.motor.poner(null); },
  irInicio() { app.juego = null; musica('inicio'); inicio(); },
  async jugar(fijo) { if (app.juego) return; const prueba = app.mapas && MAPAS[fijo]; app.juego = new Juego(app, prueba ? fijo : mapaActual(), !prueba && partida.modo === 'liga'); const j = app.juego; app.motor.poner(null); try { await j.correr(); } catch (e) { console.error(e); if (app.juego === j) { j.fuera = true; app.irInicio(); avisa('No se pudo cargar la batalla. Revisa tu conexión e intenta otra vez.'); } } },
  calidad(c) { app.motor.calidad = c; app.motor.escala = 1; app.motor.ajusta(); },
};
async function arranca() {
  cargar(); conectar(app); const mide = () => medir((w, h) => app.motor?.tamano(w, h)); mide(); app.motor = new Motor($('#lienzo'), partida.ajustes.calidad); mide(); let t; window.addEventListener('resize', () => { mide(); clearTimeout(t); t = setTimeout(mide, 250); }); window.addEventListener('orientationchange', () => setTimeout(mide, 300));
  for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(e, despertar, { passive: true, capture: true }); document.addEventListener('gesturestart', (e) => e.preventDefault()); document.addEventListener('dblclick', (e) => e.preventDefault()); aplicarAjustes(partida.ajustes);
  const letras = Promise.all(["20px 'Dela Gothic One'", "700 16px 'Zen Maru Gothic'"].map((f) => document.fonts.load(f))).catch(() => {}); app.inicio3d = new Inicio3D(app.motor); await Promise.all([app.inicio3d.prepara(MAPAS[mapaActual()].tema), letras, partida.mago ? app.inicio3d.poner(partida.mago, partida.magos[partida.mago].skin, true) : null]);
  const aviso = document.createElement('div'); aviso.id = 'aviso'; aviso.setAttribute('role', 'status'); $('#marco').append(aviso); // antes del inicio, que puede avisar al abrir
  if (partida.mago && partida.nombre && ganarSobre(partida, 'entrar')) guardar(); musica('inicio'); if (partida.mago && partida.nombre) inicio(); else nuevo(); const e = $('#espera'); e.style.opacity = 0; setTimeout(() => e.remove(), 420);
  document.addEventListener('visibilitychange', () => { if (document.hidden) app.juego?.h && app.juego.pausar(); });
  // Si cambió el día con el juego abierto, aparece el sobre nuevo al volver.
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !app.juego && partida.mago && ganarSobre(partida, 'entrar')) { guardar(); inicio(); } }); window.addEventListener('partida', () => { if (!app.juego && partida.mago) inicio(); });
  if (import.meta.env.DEV || location.hash === '#prueba') { app.mapas = Object.keys(MAPAS); window.__app = app; } // para las pruebas: __app.jugar('caldera') abre ese mapa
  window.__listo = true;
  if ('serviceWorker' in navigator && import.meta.env.PROD && window.top === window) {
    // Con el juego ya abierto, los modelos y dibujos se guardan de fondo para poder jugar sin internet.
    const sw = navigator.serviceWorker; let g; const guarda = () => { clearTimeout(g); g = setTimeout(() => { if (!navigator.connection?.saveData) sw.controller?.postMessage('guardar'); }, 4000); };
    sw.addEventListener('controllerchange', guarda); sw.register('./sw.js').then((r) => { guarda(); return r.update(); }).catch(() => {});
  }
}
const hay3D = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };
arranca().catch((e) => { console.error(e); const a = $('#avance'); if (!a) return; $('#espera').classList.add('mal'); a.textContent = hay3D() ? 'No se pudo abrir el juego. Revisa tu conexión y recarga la página.' : 'Este navegador no tiene activado el 3D que usa el juego. Actualízalo o prueba con Chrome o Safari.'; });
