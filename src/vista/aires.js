// Lo que anda en el aire de cada lugar: pétalos, nieve, ascuas, burbujas... n es cuántos salen por segundo.
import { CELDA } from './efectos.js';
const rnd = (a, b) => a + Math.random() * (b - a);
export const AIRES = {
  petalos: { n: 5, hace: { y: [0.5, 4], vx: [0.3, 1.1], vy: [-0.3, 0.2], vz: [-0.2, 0.4], tam: [0.1, 0.2], dura: 4, color: ['#fff0c8', '#ffd6c0'], alfa: 0.7, cel: CELDA.petalo, suma: 0, vr: 1.5 } },
  hojas: { n: 5, hace: { y: [1, 4.5], vx: [0.4, 1.3], vy: [-0.5, -0.1], vz: [-0.2, 0.5], tam: [0.13, 0.24], dura: 4, color: ['#c9ea72', '#8fce5c', '#f4ffb0'], alfa: 0.85, cel: CELDA.hoja, suma: 0, vr: 2.2 } },
  brillos: { n: 6, hace: { y: [0.3, 3.5], vx: [0.2, 0.8], vy: [0, 0.3], vz: [-0.2, 0.2], tam: [0.08, 0.18], dura: 3.4, color: ['#fff0c8', '#ffd08a'], alfa: 0.8, cel: CELDA.suave, suma: 0.8, vr: 0 } },
  luciernagas: { n: 6, hace: { y: [0.3, 3], vx: [-0.4, 0.4], vy: [-0.1, 0.3], vz: [-0.4, 0.4], tam: [0.12, 0.24], dura: 3.6, color: ['#cfe0ff', '#fff0a8', '#b8ffe0'], alfa: 0.9, cel: CELDA.suave, suma: 1, vr: 0 } },
  nevada: { n: 26, hace: { y: [3, 6.5], vx: [0.2, 0.9], vy: [-1.5, -0.9], vz: [-0.1, 0.4], tam: [0.07, 0.17], dura: 4.2, color: ['#ffffff', '#eef8ff'], alfa: 0.92, cel: CELDA.punto, suma: 0, vr: 0 } },
  ascuas: { n: 15, hace: { y: [-0.5, 1.5], vx: [-0.2, 0.6], vy: [0.5, 1.5], vz: [-0.4, 0.2], tam: [0.07, 0.17], dura: 3, color: ['#ffb04a', '#ff7a2c', '#ffe08a'], alfa: 1, cel: CELDA.punto, suma: 0.85, vr: 0 } },
  burbujas: { n: 6, hace: { y: [-0.4, 1.5], vx: [-0.2, 0.3], vy: [0.5, 1.1], vz: [-0.2, 0.1], tam: [0.26, 0.5], dura: 3.4, color: ['#ffffff', '#d4fff6'], alfa: 0.62, cel: CELDA.aro, suma: 0.3, vr: 0 } },
  arenisca: { n: 9, hace: { y: [0.2, 2.4], vx: [1.4, 2.8], vy: [-0.1, 0.2], vz: [0.1, 0.5], tam: [0.06, 0.13], dura: 3, color: ['#ffe6b0', '#f0c67e'], alfa: 0.75, cel: CELDA.punto, suma: 0, vr: 0 } },
};
/** zona: de dónde salen. y y tam se pueden cambiar para el inicio, que se ve de cerca. */
export function sopla(fx, a, dt, zona) {
  for (let n = a.n * dt; n > 0; n--) { if (n < 1 && Math.random() > n) break; const { y, vx, vy, vz, tam, color, ...o } = a.hace; fx.chispa({ x: rnd(...zona.x), z: rnd(...zona.z), y: rnd(...(zona.y || y)), vx: rnd(...vx), vy: rnd(...vy), vz: rnd(...vz), tam: rnd(...tam) * (zona.tam || 1), color: color[Math.floor(Math.random() * color.length)], freno: 0, entra: 0.2, ...o }); }
}
