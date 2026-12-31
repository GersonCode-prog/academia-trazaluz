import { alTocar, contar, MONEDA, monedas, montar, quitar } from './capa.js';
import { imagenHechicero, imagenPieza } from '../arte/cargar.js';
import { PERSONAJES } from '../datos/personajes.js';
import { CONJUNTOS, ORDEN_CONJUNTOS, ORDEN_RANURAS, RANURAS } from '../datos/ropa.js';
import { comprarRopa, esMia, partida, ponerRopa, ropaPuesta } from '../nucleo/guardado.js';
import { suena, vibrar } from '../nucleo/sonido.js';

// Al comprar, el botón pasa a decir "Listo": que el segundo toque de un doble toque no lo apriete.
const REPOSO = 450;

// Tienda y guardarropa del hechicero elegido. Todo se puede probar; lo que no es suyo dice
// cuánto cuesta. En "Conjunto" se pone todo de una vez y en las otras ranuras se mezclan
// las piezas. Lo comprado se guarda y queda puesto; lo demás se guarda al tocar "Listo".
export function pantallaTienda({ alListo, alCancelar }) {
  const id = partida.personaje;
  const ropa = ropaPuesta(); // lo que se está probando
  let ranura = 'conjunto';
  let hecho = false;
  let compro = false;
  let quieto = 0;
  const raiz = montar('eleccion hechicero tienda', `
    <form>
      <header><h2>Tienda</h2><p class="saldo">${MONEDA()}<b>${partida.monedas}</b></p></header>
      <div class="vitrina"><div class="arco"></div><div class="figurin"><i></i><img alt="${PERSONAJES[id].nombre}"></div></div>
      <div class="ficha" aria-live="polite"><h3></h3><p></p></div>
      <div class="ranuras" role="group" aria-label="Qué cambiar">${Object.entries({ conjunto: 'Conjunto', ...RANURAS }).map(([k, nombre]) => `
        <button type="button" data-ranura="${k}">${nombre}</button>`).join('')}
      </div>
      <div class="perchas" role="group" aria-label="Ropa">${ORDEN_CONJUNTOS.map((c) => `
        <button type="button" class="prenda" data-conjunto="${c}"><img class="pieza" alt=""><span class="precio">${MONEDA()}<b></b></span></button>`).join('')}
      </div>
      <div class="acciones">
        <button class="boton segundo" type="button" id="cancelar">Volver</button>
        <button class="boton" type="submit" id="listo"></button>
      </div>
    </form>`);
  const $ = (s) => raiz.querySelector(s);
  const botones = [...raiz.querySelectorAll('.prenda')];
  const enVista = () => (ranura === 'conjunto' ? ORDEN_RANURAS : [ranura]);
  const puesta = (c) => enVista().every((r) => ropa[r] === c);
  const nombreDe = (c) => (ranura === 'conjunto' ? CONJUNTOS[c].nombre : CONJUNTOS[c].piezas[ranura]);
  // Lo que cuestan, de estas ranuras, las piezas que todavía no son suyas.
  const cuesta = (ranuras, deQuien) => ranuras.filter((r) => !esMia(deQuien(r), r)).reduce((s, r) => s + CONJUNTOS[deQuien(r)].precios[r], 0);
  const total = () => cuesta(enVista(), (r) => ropa[r]);

  const detalle = (c) => {
    if (ranura === 'conjunto') return c ? CONJUNTOS[c].detalle : 'Piezas de varios conjuntos, a tu manera.';
    const deOtras = ORDEN_RANURAS.filter((r) => r !== ranura && !esMia(ropa[r], r));
    if (!total() && deOtras.length) return `Solo de prueba: ${deOtras.map((r) => RANURAS[r].toLowerCase()).join(' y ')}.`;
    const suyo = `Del ${CONJUNTOS[c].nombre.replace('Conjunto', 'conjunto')}`;
    return ranura === 'botas' ? `${suyo}, con guantes a juego` : suyo;
  };
  const pintar = () => {
    $('.figurin img').src = imagenHechicero(id, ropa);
    for (const b of botones) {
      const c = b.dataset.conjunto;
      const precio = cuesta(enVista(), () => c);
      b.setAttribute('aria-pressed', String(puesta(c)));
      b.setAttribute('aria-label', `${nombreDe(c)}, ${precio ? monedas(precio) : 'ya está en tu ropa'}`);
      b.classList.toggle('ajena', precio > 0);
      b.querySelector('.precio b').textContent = precio;
    }
    const c = ORDEN_CONJUNTOS.find(puesta);
    $('.ficha h3').textContent = c ? nombreDe(c) : 'Tu mezcla';
    $('.ficha p').textContent = detalle(c);
    const debe = total();
    const falta = Math.max(0, debe - partida.monedas);
    $('#listo').classList.toggle('no-alcanza', falta > 0);
    $('#listo').setAttribute('aria-label', debe ? `${falta ? 'Te faltan' : 'Comprar por'} ${monedas(falta || debe)}` : 'Listo');
    $('#listo').innerHTML = debe ? `${falta ? 'Te faltan' : 'Comprar'}<span>${MONEDA()}${falta || debe}</span>` : 'Listo';
  };
  const abrir = (cual) => {
    ranura = cual;
    raiz.querySelectorAll('[data-ranura]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ranura === cual)));
    botones.forEach((b) => { b.querySelector('.pieza').src = imagenPieza(cual, b.dataset.conjunto); });
    pintar();
  };
  const salto = () => $('.figurin').animate?.([{ transform: 'scale(.96, 1.03)' }, { transform: 'scale(1.03, .98)', offset: 0.5 }, { transform: 'none' }], { duration: 240, easing: 'ease-out' });

  raiz.querySelectorAll('[data-ranura]').forEach((b) => alTocar(b, () => abrir(b.dataset.ranura), 'pasa'));
  botones.forEach((b) => alTocar(b, () => {
    const c = b.dataset.conjunto;
    if (puesta(c)) return;
    for (const r of enVista()) ropa[r] = c;
    pintar();
    salto();
  }, 'pasa'));

  const comprar = () => {
    const antes = partida.monedas;
    if (!comprarRopa(ropa, enVista()).ok) {
      suena.sinLuz();
      $('.saldo').animate?.([{ transform: 'translateX(-4%)' }, { transform: 'translateX(4%)' }, { transform: 'none' }], { duration: 150, iterations: 2 });
      return;
    }
    compro = true;
    quieto = performance.now() + REPOSO;
    suena.listo();
    vibrar([20, 40, 40]);
    contar($('.saldo b'), antes, partida.monedas, { dura: 700, cada: 5 });
    pintar();
    salto();
  };
  const cerrar = (accion) => { if (hecho) return; hecho = true; quitar(raiz); accion(); };
  alTocar($('#cancelar'), () => cerrar(compro ? alListo : alCancelar)); // lo comprado ya quedó puesto
  $('form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    if (hecho || performance.now() < quieto) return;
    if (total()) { comprar(); return; }
    suena.boton();
    // Lo que solo se estaba probando vuelve a la percha.
    const antes = ropaPuesta();
    ponerRopa(Object.fromEntries(ORDEN_RANURAS.map((r) => [r, esMia(ropa[r], r) ? ropa[r] : antes[r]])));
    cerrar(alListo);
  });
  abrir('conjunto');
  return raiz;
}
