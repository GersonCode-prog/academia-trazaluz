// Los magos que maneja el juego. Piensan, dibujan (se ve lo que trazan) y lanzan con las
// mismas reglas que una persona: no ven más ni pegan más, solo dibujan mejor o peor.
import { HECHIZOS } from '../datos/hechizos.js';
import { otro } from './pvp.js';

// piensa: descanso entre trazos. traza: lo que tarda en dibujar. pulso y varia: qué tan
// limpio dibuja. defiende y choca: qué tan seguido responde a una Chispa. rompe: cuánto
// usa Prisma contra un Halo. empuja: cada cuánto traza en un choque. llama: lo que tarda
// en acordarse de su compañero. Todo en segundos o de 0 a 1.
export const NIVELES = {
  facil: { id: 'facil', nombre: 'Fácil', pago: 40, piensa: [1.2, 2.2], traza: 1.5, pulso: 0.55, varia: 0.17, falla: 0.11, defiende: 0.34, choca: 0.12, rompe: 0.35, empuja: [1.5, 2.1], llama: 3 },
  normal: { id: 'normal', nombre: 'Normal', pago: 70, piensa: [0.8, 1.6], traza: 1.22, pulso: 0.72, varia: 0.14, falla: 0.06, defiende: 0.5, choca: 0.16, rompe: 0.65, empuja: [1.18, 1.72], llama: 1.8 },
  dificil: { id: 'dificil', nombre: 'Difícil', pago: 110, piensa: [0.48, 1.05], traza: 0.98, pulso: 0.85, varia: 0.1, falla: 0.03, defiende: 0.66, choca: 0.18, rompe: 0.9, empuja: [0.98, 1.4], llama: 0.8 },
};
export const ORDEN_NIVELES = ['facil', 'normal', 'dificil'];

const HERIDO = 150; // con esta vida o menos, piensa en curarse

export function crearBot({ duelo, nivel, lado = 'rival', azar = Math.random }) {
  const n = typeof nivel === 'string' ? NIVELES[nivel] : nivel;
  const e = duelo.estado;
  const yo = e.lados[lado];
  const enfrente = e.lados[otro(lado)];
  // Cada duelo amanece distinto: hay días en que un mago anda más rápido y fino que otros.
  const dia = azar() - 0.5;
  const entre = ([a, b]) => (a + azar() * (b - a)) * (1 - dia * 0.4);
  // Dos dados sumados: casi siempre cerca de su pulso, a veces mejor y a veces peor.
  const pulso = () => Math.min(1, Math.max(0.12, n.pulso + dia * 0.14 + (azar() + azar() - 1) * 2 * n.varia));
  let piensa = 1.6 + azar();
  let llama = n.llama;
  let empuja = 0;
  let visto = 0;
  let animo = 1; // en unos choques le sale mejor que en otros
  let choques = 0;

  const alcanza = (id) => yo.hechizos.includes(id) && yo.luz >= duelo.costo(lado, id) && !(id === 'lazo' && yo.lazo > 0);
  const dibujar = (id, rapido = 1) => duelo.trazar(lado, id, n.traza * rapido * (0.85 + azar() * 0.3));

  function elegir() {
    const pesos = {
      chispa: enfrente.escudo ? 1.2 : 5,
      eco: 1.1 + (enfrente.luz < 40 ? 0.8 : 0),
      halo: yo.escudo ? 0 : 0.6 + (yo.vida < enfrente.vida ? 0.5 : 0),
      prisma: enfrente.escudo && !enfrente.escudo.total ? 6 * n.rompe : 0.35,
      // Se cura cuando ya le duele, y más si el otro está ocupado en otra cosa.
      lazo: yo.vida < HERIDO ? 1.4 + (enfrente.escudo || enfrente.mareo > 0 ? 1.4 : 0) : 0,
    };
    const lista = Object.entries(pesos).filter(([id, p]) => p > 0 && alcanza(id));
    let r = azar() * lista.reduce((s, [, p]) => s + p, 0);
    for (const [id, p] of lista) { r -= p; if (r <= 0) return id; }
    return null;
  }

  // ¿Vale la pena llamarlo ahora?
  function conviene() {
    const { tipo } = yo.companero.efecto;
    if (tipo === 'cura') return yo.vida < 170;
    if (tipo === 'coraza') return !yo.escudo;
    return true;
  }

  function actualizar(dt) {
    if (e.terminado) return;
    const paso = yo.lento > 0 ? dt * 0.5 : dt;
    if (e.choque) {
      if (choques !== e.choques) { choques = e.choques; animo = 0.72 + azar() * 0.62; empuja = 0; }
      if (empuja <= 0) empuja = entre(n.empuja) * animo;
      empuja -= dt;
      if (empuja <= 0) {
        if (azar() < n.falla) duelo.fallar(lado);
        else duelo.lanzar(lado, e.choque.pide[lado], pulso());
      }
      piensa = Math.max(piensa, 0.7);
      return;
    }
    empuja = 0;
    if (yo.mareo > 0) { piensa = Math.max(piensa, 0.35); return; }
    if (yo.trazo) {
      if (yo.trazo.t < yo.trazo.dura) return;
      const { id } = yo.trazo;
      if (azar() < n.falla) duelo.fallar(lado);
      else duelo.lanzar(lado, id, pulso());
      piensa = entre(n.piensa);
      return;
    }
    if (yo.carga >= 100) {
      llama -= paso;
      if (llama <= 0 && conviene()) { duelo.llamarCompanero(lado); llama = n.llama; }
    }
    // Algo viene volando: se decide una sola vez por hechizo.
    const viene = e.enCamino.find((x) => x.a === lado && x.n > visto);
    if (viene) {
      visto = viene.n;
      const r = azar();
      if (viene.id === 'chispa' && !yo.escudo) {
        if (r < n.defiende && alcanza('halo')) { dibujar('halo', 0.5); return; }
        if (r > 1 - n.choca && alcanza('chispa')) { dibujar('chispa', 0.5); return; }
      }
    }
    piensa -= paso;
    if (piensa > 0) return;
    const id = elegir();
    if (id && HECHIZOS[id]) dibujar(id); else piensa = 0.35;
  }

  return { nivel: n, actualizar };
}
