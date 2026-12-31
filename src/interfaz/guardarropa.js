import { alTocar, montar, quitar } from './capa.js';
import { imagenHechicero, imagenPieza } from '../arte/cargar.js';
import { PERSONAJES } from '../datos/personajes.js';
import { CONJUNTOS, ORDEN_CONJUNTOS, ORDEN_RANURAS, RANURAS } from '../datos/ropa.js';
import { partida, ponerRopa, ropaPuesta } from '../nucleo/guardado.js';
import { suena } from '../nucleo/sonido.js';

// La ropa del hechicero elegido. En "Conjunto" se pone todo de una vez; en las otras
// ranuras se mezclan las piezas. Nada se guarda hasta tocar "Listo".
export function pantallaGuardarropa({ alListo, alCancelar }) {
  const id = partida.personaje;
  const ropa = ropaPuesta();
  let ranura = 'conjunto';
  let hecho = false;
  const raiz = montar('eleccion hechicero guardarropa', `
    <form>
      <h2>Guardarropa</h2>
      <div class="vitrina"><div class="arco"></div><div class="figurin"><i></i><img alt="${PERSONAJES[id].nombre}"></div></div>
      <div class="ficha" aria-live="polite"><h3></h3><p></p></div>
      <div class="ranuras" role="group" aria-label="Qué cambiar">${Object.entries({ conjunto: 'Conjunto', ...RANURAS }).map(([k, nombre]) => `
        <button type="button" data-ranura="${k}">${nombre}</button>`).join('')}
      </div>
      <div class="perchas" role="group" aria-label="Ropa">${ORDEN_CONJUNTOS.map((c) => `
        <button type="button" class="prenda" data-conjunto="${c}"><img alt=""></button>`).join('')}
      </div>
      <div class="acciones">
        <button class="boton segundo" type="button" id="cancelar">Volver</button>
        <button class="boton" type="submit" id="listo">Listo</button>
      </div>
    </form>`);
  const $ = (s) => raiz.querySelector(s);
  const botones = [...raiz.querySelectorAll('.prenda')];
  const puesta = (c) => (ranura === 'conjunto' ? ORDEN_RANURAS.every((r) => ropa[r] === c) : ropa[ranura] === c);
  const nombreDe = (c) => (ranura === 'conjunto' ? CONJUNTOS[c].nombre : CONJUNTOS[c].piezas[ranura]);

  const pintar = () => {
    $('.figurin img').src = imagenHechicero(id, ropa);
    botones.forEach((b) => b.setAttribute('aria-pressed', String(puesta(b.dataset.conjunto))));
    const c = ORDEN_CONJUNTOS.find(puesta);
    $('.ficha h3').textContent = c ? nombreDe(c) : 'Tu mezcla';
    $('.ficha p').textContent = !c ? 'Piezas de varios conjuntos, a tu manera.'
      : ranura === 'conjunto' ? CONJUNTOS[c].detalle : `Del ${CONJUNTOS[c].nombre.replace('Conjunto', 'conjunto')}`;
  };
  const abrir = (cual) => {
    ranura = cual;
    raiz.querySelectorAll('[data-ranura]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ranura === cual)));
    botones.forEach((b) => {
      b.querySelector('img').src = imagenPieza(cual, b.dataset.conjunto);
      b.setAttribute('aria-label', nombreDe(b.dataset.conjunto));
    });
    pintar();
  };

  raiz.querySelectorAll('[data-ranura]').forEach((b) => alTocar(b, () => abrir(b.dataset.ranura), 'pasa'));
  botones.forEach((b) => alTocar(b, () => {
    const c = b.dataset.conjunto;
    if (puesta(c)) return;
    for (const r of ranura === 'conjunto' ? ORDEN_RANURAS : [ranura]) ropa[r] = c;
    pintar();
    $('.figurin').animate?.([{ transform: 'scale(.96, 1.03)' }, { transform: 'scale(1.03, .98)', offset: 0.5 }, { transform: 'none' }], { duration: 240, easing: 'ease-out' });
  }, 'pasa'));
  const cerrar = (accion) => { if (hecho) return; hecho = true; quitar(raiz); accion(); };
  alTocar($('#cancelar'), () => cerrar(alCancelar));
  $('form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    if (hecho) return;
    suena.boton();
    ponerRopa(ropa);
    cerrar(alListo);
  });
  abrir('conjunto');
  return raiz;
}
