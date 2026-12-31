// Menús del duelo de magos: elegir rival, presentación y resultado.
import { alTocar, contar, ICONO, montar, quitar } from './capa.js';
import { gananciaHtml, moverGanancia } from './duelo.js';
import { imagenHechicero } from '../arte/cargar.js';
import { PERSONAJES } from '../datos/personajes.js';
import { VARITAS } from '../datos/varitas.js';
import { NIVELES } from '../nucleo/bot.js';
import { extrasPuestos, misDuelos, partida, ropaPuesta } from '../nucleo/guardado.js';

export const foto = (m) => imagenHechicero(m.id, m.ropa, { varita: m.varita, accesorios: m.accesorios });
export const yoMago = () => ({ id: partida.personaje, ropa: ropaPuesta(), ...extrasPuestos() });

// Los tres rivales y uno sorpresa. "elegido" es la posición marcada al abrir.
export function pantallaRivales({ rivales, elegido = 0, alElegir, alVolver }) {
  let cual = elegido;
  const { ganados, racha, mejorRacha } = misDuelos();
  const cuenta = racha > 1 ? `Llevas ${racha} victorias seguidas` : ganados ? `${ganados} ${ganados === 1 ? 'duelo ganado' : 'duelos ganados'}${mejorRacha > 1 ? `, mejor racha: ${mejorRacha}` : ''}` : 'Elige a tu rival';
  const tarjetas = [
    ...rivales.map((r) => ({ html: `<img src="${foto(r)}" alt="">`, nombre: PERSONAJES[r.id].nombre, texto: `${NIVELES[r.nivel].nombre}, ${NIVELES[r.nivel].pago} monedas`, clase: r.nivel })),
    { html: '<span class="duda" aria-hidden="true">?</span>', nombre: 'Sorpresa', texto: 'Al azar, paga 20 más', clase: 'sorpresa' },
  ];
  const raiz = montar('rivales', `
    <button class="redondo" id="volver" type="button" aria-label="Volver al faro">${ICONO.atras}</button>
    <header><h2>Duelo de magos</h2><p>${cuenta}</p></header>
    <div class="retadores" role="group" aria-label="Rivales">${tarjetas.map((t, i) => `
      <button type="button" class="retador ${t.clase}" data-i="${i}" aria-pressed="false">
        <span class="pose">${t.html}</span><b>${t.nombre}</b><small>${t.texto}</small>
      </button>`).join('')}
    </div>
    <button class="boton" type="button" id="listo">¡A duelo!</button>`);
  const botones = [...raiz.querySelectorAll('.retador')];
  const marcar = () => botones.forEach((b, i) => b.setAttribute('aria-pressed', String(i === cual)));
  botones.forEach((b, i) => alTocar(b, () => { cual = i; marcar(); }, 'pasa'));
  let hecho = false;
  const una = (accion) => () => { if (hecho) return; hecho = true; quitar(raiz); accion(); };
  alTocar(raiz.querySelector('#listo'), una(() => alElegir(cual < rivales.length ? rivales[cual] : null, cual)));
  alTocar(raiz.querySelector('#volver'), una(alVolver));
  marcar();
  return raiz;
}

// Los dos magos frente a frente. Se quita sola; tocar la salta. Se resuelve al terminar.
export function presentar(rival, yo, ms = 2300) {
  return new Promise((resolver) => {
    const raiz = montar('frente-a-frente', `
      <div class="lado de-rival" style="--v:${VARITAS[rival.varita].css}"><img src="${foto(rival)}" alt=""><p><b>${PERSONAJES[rival.id].nombre}</b><small>Varita de ${VARITAS[rival.varita].nombre}</small><em>${rival.saludo}</em></p></div>
      <div class="lado de-yo" style="--v:${VARITAS[yo.varita].css}"><img src="${foto(yo)}" alt=""><p><b></b><small>Varita de ${VARITAS[yo.varita].nombre}</small></p></div>
      <i class="raya" aria-hidden="true"></i><span class="versus" aria-hidden="true">VS</span>`, { reposo: 500 });
    const nombre = raiz.querySelector('.de-yo b');
    nombre.textContent = partida.nombre;
    nombre.style.setProperty('--letras', String(Math.max(6, partida.nombre.length))); // los nombres largos, más chicos
    let hecho = false;
    const salir = () => { if (hecho) return; hecho = true; clearTimeout(reloj); quitar(raiz); resolver(); };
    const reloj = setTimeout(salir, ms);
    raiz.addEventListener('click', salir);
  });
}

// Resultado: quién ganó, los números del duelo y las monedas.
export function pantallaResultado({ r, rival, yo, pago, tienes, alRevancha, alOtro, alFaro, alMeta }) {
  const nombre = PERSONAJES[rival.id].nombre;
  const quien = r.gana ? yo : rival;
  const titulo = r.gana ? '¡Ganaste!' : r.empate ? 'Empate' : `Ganó ${nombre}`;
  const rango = r.nota >= 90 ? 'Sobresaliente' : r.nota >= 76 ? 'Notable' : r.nota >= 60 ? 'Bien' : 'Aprobado';
  const raiz = montar(`resultado ${r.gana ? 'gana' : 'pierde'}`, `
    <header><h2>${titulo}</h2><p>${r.gana ? `${rango}, <b class="nota-mago">0</b>` : 'Se apagó tu luz'}</p></header>
    <div class="campeon"><img src="${foto(quien)}" alt=""><q>${r.gana ? rival.pierde : rival.gana}<cite>${nombre}</cite></q></div>
    <div class="panel" role="dialog" aria-label="Resultado">
      <dl>
        <div><dt>Precisión</dt><dd>${r.precision}%</dd></div>
        <div><dt>Choques</dt><dd>${r.choques} de ${r.deChoques}</dd></div>
        <div><dt>Vida final</dt><dd>${r.vida}%</dd></div>
        <div><dt>Mejor cadena</dt><dd>${r.cadena}</dd></div>
      </dl>
      ${gananciaHtml(pago, tienes, (n) => (rival.sorpresa ? `Con ${n} de premio sorpresa y racha` : `Con ${n} por tu racha`))}
      <p class="consejo"></p>
      <div class="acciones">
        <button class="boton segundo" type="button" id="otro">Otro rival</button>
        <button class="boton" type="button" id="revancha">Revancha</button>
      </div>
      <button class="enlace" type="button" id="al-faro">Volver al faro</button>
    </div>`);
  raiz.querySelector('.consejo').textContent = r.consejo;
  let hecho = false;
  const una = (accion) => () => { if (hecho) return; hecho = true; quitar(raiz); accion(); };
  alTocar(raiz.querySelector('#revancha'), una(alRevancha));
  alTocar(raiz.querySelector('#otro'), una(alOtro));
  alTocar(raiz.querySelector('#al-faro'), una(alFaro));
  const nota = raiz.querySelector('.nota-mago');
  if (nota) contar(nota, 0, r.nota, { espera: 350, dura: 800 });
  moverGanancia(raiz, pago, tienes, { espera: nota ? 1150 : 350, alMeta });
  return raiz;
}
