import { alTocar, contar, dibujoMeta, metaHtml, MONEDA, monedas, montar, quitar } from './capa.js';
import { imagenAccesorio, imagenHechicero, imagenPieza, imagenSvg, imagenVarita } from '../arte/cargar.js';
import { ACCESORIOS, LUGARES, ORDEN_ACCESORIOS, ORDEN_LUGARES } from '../datos/accesorios.js';
import { articulo, claveAccesorio, claveAnimal, claveVarita } from '../datos/catalogo.js';
import { COMPANEROS, ORDEN_COMPANEROS } from '../datos/companeros.js';
import { PERSONAJES } from '../datos/personajes.js';
import { claveRopa, CONJUNTOS, ORDEN_CONJUNTOS, ORDEN_RANURAS, RANURAS } from '../datos/ropa.js';
import { ORDEN_VARITAS, VARITAS } from '../datos/varitas.js';
import { accesoriosDe, comprarArticulos, comprarRopa, esMia, esMiaVarita, esMio, extrasPuestos, guardarPartida, partida, ponerAccesorios, ponerMeta, ponerRopa, ropaPuesta, tengo, varitaPuesta, verMeta } from '../nucleo/guardado.js';
import { suena, vibrar } from '../nucleo/sonido.js';

// Al comprar, el botón pasa a decir "Listo": que el segundo toque de un doble toque no lo apriete.
const REPOSO = 450;

// ---------- Qué vende cada tienda ----------
// Todas se arman igual (ver pantallaTienda). Cada una guarda lo que se está probando y dice:
// "lista" de una pestaña, si algo está "puesto", qué "falta" comprar de lo que se prueba,
// la "foto" de la vitrina y la "ficha" con su texto.
function ropa() {
  const id = partida.personaje;
  const prueba = ropaPuesta();
  const enVista = (p) => (p === 'conjunto' ? ORDEN_RANURAS : [p]);
  const sinComprar = (ranuras, deQuien) => ranuras.filter((r) => !esMia(deQuien(r), r)).map((r) => claveRopa(deQuien(r), r));
  const puesto = (p, c) => enVista(p).every((r) => prueba[r] === c);
  const nombre = (p, c) => (p === 'conjunto' ? CONJUNTOS[c].nombre : CONJUNTOS[c].piezas[p]);
  const falta = (p) => sinComprar(enVista(p), (r) => prueba[r]);
  return {
    titulo: 'Ropa',
    pestanas: { conjunto: 'Conjunto', ...RANURAS },
    lista: () => ORDEN_CONJUNTOS,
    imagen: imagenPieza,
    nombre,
    puesto,
    cuesta: (p, c) => sinComprar(enVista(p), () => c),
    falta,
    elegir(p, c) { if (puesto(p, c)) return false; for (const r of enVista(p)) prueba[r] = c; return true; },
    foto: () => imagenHechicero(id, prueba, extrasPuestos()),
    color: () => VARITAS[varitaPuesta()].css,
    ficha(p) {
      const c = ORDEN_CONJUNTOS.find((x) => puesto(p, x));
      if (p === 'conjunto') return { titulo: c ? nombre(p, c) : 'Tu mezcla', texto: c ? CONJUNTOS[c].detalle : 'Piezas de varios conjuntos, a tu manera.' };
      const deOtras = ORDEN_RANURAS.filter((r) => r !== p && !esMia(prueba[r], r));
      if (!falta(p).length && deOtras.length) return { titulo: nombre(p, c), texto: `Solo de prueba: ${deOtras.map((r) => RANURAS[r].toLowerCase()).join(' y ')}.` };
      const suyo = `Del ${CONJUNTOS[c].nombre.replace('Conjunto', 'conjunto')}`;
      return { titulo: nombre(p, c), texto: p === 'botas' ? `${suyo}, con guantes a juego` : suyo };
    },
    comprar: (p) => comprarRopa(prueba, enVista(p)),
    // Lo que solo se estaba probando vuelve a la percha.
    guardar() {
      const antes = ropaPuesta();
      ponerRopa(Object.fromEntries(ORDEN_RANURAS.map((r) => [r, esMia(prueba[r], r) ? prueba[r] : antes[r]])));
    },
    probar(claves) { for (const x of claves.map(articulo)) prueba[x.ranura] = x.id; },
  };
}

function accesorios() {
  const id = partida.personaje;
  const prueba = accesoriosDe();
  let ultimo = Object.values(prueba)[0] ?? null;
  const mio = (a) => tengo(claveAccesorio(a));
  const puesto = (p, a) => prueba[ACCESORIOS[a].lugar] === a;
  return {
    titulo: 'Accesorios',
    pestanas: { todos: 'Todos', ...LUGARES },
    lista: (p) => ORDEN_ACCESORIOS.filter((a) => p === 'todos' || ACCESORIOS[a].lugar === p),
    imagen: (p, a) => imagenAccesorio(a),
    nombre: (p, a) => ACCESORIOS[a].nombre,
    puesto,
    cuesta: (p, a) => (mio(a) ? [] : [claveAccesorio(a)]),
    falta: () => ORDEN_LUGARES.map((l) => prueba[l]).filter((a) => a && !mio(a)).map(claveAccesorio),
    // Tocar uno puesto lo quita: aquí sí se puede no llevar nada.
    elegir(p, a) { const { lugar } = ACCESORIOS[a]; if (puesto(p, a)) { delete prueba[lugar]; ultimo = null; } else { prueba[lugar] = a; ultimo = a; } return true; },
    foto: () => imagenHechicero(id, ropaPuesta(), { varita: varitaPuesta(), accesorios: prueba }),
    color: () => VARITAS[varitaPuesta()].css,
    ficha() {
      const a = ACCESORIOS[ultimo];
      if (!a) return { titulo: 'Sin nada nuevo', texto: 'Toca un accesorio para probártelo. Puedes llevar hasta tres.' };
      return { titulo: a.nombre, texto: a.detalle, mas: a.plus };
    },
    comprar() { return comprarArticulos(this.falta()); },
    guardar() { ponerAccesorios(Object.fromEntries(Object.entries(prueba).filter(([, a]) => mio(a)))); },
    probar(claves) { for (const x of claves.map(articulo)) { prueba[ACCESORIOS[x.id].lugar] = x.id; ultimo = x.id; } },
  };
}

function animales() {
  let elegido = partida.companero;
  return {
    titulo: 'Animales',
    lista: () => ORDEN_COMPANEROS,
    imagen: (p, a) => imagenSvg(a),
    nombre: (p, a) => COMPANEROS[a].nombre,
    puesto: (p, a) => elegido === a,
    cuesta: (p, a) => (esMio(a) ? [] : [claveAnimal(a)]),
    falta: () => (esMio(elegido) ? [] : [claveAnimal(elegido)]),
    elegir(p, a) { if (elegido === a) return false; elegido = a; return true; },
    foto: () => imagenSvg(elegido),
    color: () => `#${COMPANEROS[elegido].color.toString(16).padStart(6, '0')}`,
    ficha() { const c = COMPANEROS[elegido]; return { titulo: c.nombre, especie: c.especie, texto: c.detalle, mas: `Poder: ${c.poder}` }; },
    comprar() { return comprarArticulos(this.falta()); },
    guardar() { if (esMio(elegido)) guardarPartida({ companero: elegido }); },
    probar(claves) { elegido = articulo(claves[0]).id; },
  };
}

function varitas() {
  const id = partida.personaje;
  let elegida = varitaPuesta();
  return {
    titulo: 'Varitas',
    lista: () => ORDEN_VARITAS,
    imagen: (p, v) => imagenVarita(v),
    nombre: (p, v) => `Varita de ${VARITAS[v].nombre}`,
    puesto: (p, v) => elegida === v,
    cuesta: (p, v) => (esMiaVarita(v) ? [] : [claveVarita(v)]),
    falta: () => (esMiaVarita(elegida) ? [] : [claveVarita(elegida)]),
    elegir(p, v) { if (elegida === v) return false; elegida = v; return true; },
    foto: () => imagenHechicero(id, ropaPuesta(), { varita: elegida, accesorios: accesoriosDe() }),
    color: () => VARITAS[elegida].css,
    ficha() { const v = VARITAS[elegida]; return { titulo: `Varita de ${v.nombre}`, texto: v.detalle, mas: v.ventaja, menos: v.costo }; },
    comprar() { return comprarArticulos(this.falta()); },
    guardar() { if (esMiaVarita(elegida)) guardarPartida({ varita: elegida }); },
    probar(claves) { elegida = articulo(claves[0]).id; },
  };
}

const TIENDAS = { ropa, accesorios, animales, varitas };
// En qué tienda se vende cada tipo de artículo del catálogo.
const DONDE = { ropa: 'ropa', accesorio: 'accesorios', animal: 'animales', varita: 'varitas' };

// Una tienda, que también es el guardarropa: todo se puede probar; lo que no es suyo dice
// cuánto cuesta. Lo comprado se guarda y queda puesto; lo demás se guarda al tocar "Listo".
// Si no alcanza, tocar el botón lo deja como meta. "probar" son claves para llegar con algo ya puesto.
export function pantallaTienda({ seccion = 'ropa', probar = null, alListo, alCancelar }) {
  const t = TIENDAS[seccion]();
  if (probar) t.probar(probar);
  let pestana = t.pestanas ? Object.keys(t.pestanas)[0] : null;
  if (probar?.length === 1 && seccion === 'ropa') pestana = articulo(probar[0]).ranura;
  let hecho = false;
  let compro = false;
  let quieto = 0;
  const raiz = montar(`eleccion hechicero tienda de-${seccion}`, `
    <form>
      <header><h2>${t.titulo}</h2><p class="saldo">${MONEDA()}<b>${partida.monedas}</b></p></header>
      <div class="vitrina"><div class="arco"></div><div class="figurin"><i></i><img alt="${seccion === 'animales' ? '' : PERSONAJES[partida.personaje].nombre}"></div><span class="es-meta" hidden>Tu meta</span></div>
      <div class="ficha" aria-live="polite"><h3></h3><p class="texto"></p><p class="mas"></p><p class="menos"></p></div>
      ${t.pestanas ? `<div class="ranuras" role="group" aria-label="Qué ver">${Object.entries(t.pestanas).map(([k, nombre]) => `
        <button type="button" data-ranura="${k}">${nombre}</button>`).join('')}
      </div>` : ''}
      <div class="perchas" role="group" aria-label="${t.titulo}"></div>
      <div class="acciones">
        <button class="boton segundo" type="button" id="cancelar">Volver</button>
        <button class="boton" type="submit" id="listo"></button>
      </div>
    </form>`);
  const $ = (s) => raiz.querySelector(s);
  const precioDe = (claves) => claves.reduce((s, c) => s + articulo(c).precio, 0);
  const total = () => precioDe(t.falta(pestana));
  const esLaMeta = () => { const m = verMeta(); const f = t.falta(pestana); return Boolean(m) && f.length > 0 && m.claves.length === f.length && f.every((c) => m.claves.includes(c)); };
  let botones = [];

  const pintar = () => {
    $('.figurin img').src = t.foto();
    raiz.style.setProperty('--c', t.color());
    for (const b of botones) {
      const c = b.dataset.id;
      const precio = precioDe(t.cuesta(pestana, c));
      b.setAttribute('aria-pressed', String(t.puesto(pestana, c)));
      b.setAttribute('aria-label', `${t.nombre(pestana, c)}, ${precio ? monedas(precio) : 'ya es tuyo'}`);
      b.classList.toggle('ajena', precio > 0);
      b.querySelector('.precio b').textContent = precio;
    }
    const f = t.ficha(pestana);
    $('.ficha h3').innerHTML = '';
    $('.ficha h3').append(f.titulo, ...(f.especie ? [Object.assign(document.createElement('small'), { textContent: f.especie })] : []));
    for (const k of ['texto', 'mas', 'menos']) { $(`.ficha .${k}`).textContent = f[k] ?? ''; $(`.ficha .${k}`).hidden = !f[k]; }
    const debe = total();
    const falta = Math.max(0, debe - partida.monedas);
    const meta = esLaMeta();
    $('.es-meta').hidden = !meta;
    $('#listo').classList.toggle('no-alcanza', falta > 0);
    const teFalta = falta === 1 ? 'Te falta' : 'Te faltan';
    $('#listo').setAttribute('aria-label', !debe ? 'Listo' : falta ? `${teFalta} ${monedas(falta)}. ${meta ? 'Es tu meta' : 'Tocar para ponerlo como meta'}` : `Comprar por ${monedas(debe)}`);
    $('#listo').innerHTML = debe ? `${falta ? teFalta : 'Comprar'}<span>${MONEDA()}${falta || debe}</span>` : 'Listo';
  };
  const salto = () => $('.figurin').animate?.([{ transform: 'scale(.96, 1.03)' }, { transform: 'scale(1.03, .98)', offset: 0.5 }, { transform: 'none' }], { duration: 240, easing: 'ease-out' });
  const abrir = (cual) => {
    pestana = cual;
    raiz.querySelectorAll('[data-ranura]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ranura === cual)));
    const lista = t.lista(cual);
    const caja = $('.perchas');
    caja.innerHTML = lista.map((c) => `<button type="button" class="prenda" data-id="${c}"><img class="pieza" src="${t.imagen(cual, c)}" alt=""><span class="precio">${MONEDA()}<b></b></span></button>`).join('');
    caja.classList.toggle('larga', lista.length > 8);
    botones = [...caja.querySelectorAll('.prenda')];
    botones.forEach((b) => alTocar(b, () => {
      if (!t.elegir(pestana, b.dataset.id)) return;
      pintar();
      salto();
    }, 'pasa'));
    pintar();
    // Que lo puesto quede a la vista si la fila es larga.
    const puesto = botones.find((b) => b.getAttribute('aria-pressed') === 'true');
    if (puesto) caja.scrollLeft = puesto.offsetLeft - caja.clientWidth / 2 + puesto.offsetWidth / 2;
  };
  raiz.querySelectorAll('[data-ranura]').forEach((b) => alTocar(b, () => abrir(b.dataset.ranura), 'pasa'));

  const comprar = () => {
    const antes = partida.monedas;
    const falta = t.falta(pestana);
    if (!t.comprar(pestana).ok) {
      suena.sinLuz();
      $('.saldo').animate?.([{ transform: 'translateX(-4%)' }, { transform: 'translateX(4%)' }, { transform: 'none' }], { duration: 150, iterations: 2 });
      if (!esLaMeta()) {
        ponerMeta(falta);
        pintar();
        $('.es-meta').animate?.([{ transform: 'scale(.4) rotate(-8deg)' }, { transform: 'scale(1.15) rotate(6deg)', offset: 0.6 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
      }
      return;
    }
    compro = true;
    quieto = performance.now() + REPOSO;
    if (!verMeta()) ponerMeta([]); // ya se compró
    suena.compra();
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
    t.guardar();
    cerrar(alListo);
  });
  abrir(pestana);
  return raiz;
}

// ---------- El mercado: las cuatro tiendas juntas ----------
const TOLDO = (color) => `<svg class="toldo" viewBox="0 0 320 84" aria-hidden="true">${Array.from({ length: 8 }, (_, i) => `<path d="M${i * 40} 0h40v58a20 20 0 0 1-40 0z" fill="${i % 2 ? color : '#fff3e1'}"/><path d="M${i * 40} 0h40v58a20 20 0 0 1-40 0z" fill="#5a1424" opacity="${i % 2 ? 0.08 : 0.05}"/>`).join('')}<path d="M0 0H320V14H0Z" fill="#7a451d"/><path d="M0 14H320V19H0Z" fill="#5a1424" opacity=".25"/></svg>`;

export function pantallaMercado({ alTienda, alMeta, alVolver }) {
  const cuantos = (lista, mio) => `${lista.filter(mio).length} de ${lista.length}`;
  const puestos = [
    ['ropa', 'Ropa', '#ee6a43', '#1f6162', cuantos(ORDEN_CONJUNTOS, (c) => ORDEN_RANURAS.every((r) => esMia(c, r))), [[imagenPieza('conjunto', 'farol'), 56], [imagenPieza('conjunto', 'polilla'), 62]]],
    ['accesorios', 'Accesorios', '#d9962f', '#6d2f48', cuantos(ORDEN_ACCESORIOS, (a) => tengo(claveAccesorio(a))), [[imagenAccesorio('sombrero'), 58], [imagenAccesorio('globo'), 40]]],
    ['animales', 'Animales', '#5d9a68', '#2a5a5c', cuantos(ORDEN_COMPANEROS, esMio), [[imagenSvg('lana'), 64], [imagenSvg('lumbre'), 56]]],
    ['varitas', 'Varitas', '#8a5ab8', '#3a2c58', cuantos(ORDEN_VARITAS, esMiaVarita), [[imagenVarita('coral'), 34], [imagenVarita('vidrio'), 34], [imagenVarita('tormenta'), 34]]],
  ];
  const meta = verMeta();
  const raiz = montar('mercado', `
    <header><h2>Mercado</h2><p class="saldo">${MONEDA()}<b>${partida.monedas}</b></p></header>
    <div class="puestos">${puestos.map(([id, nombre, toldo, fondo, tuyos, cosas]) => `
      <button type="button" class="puesto" data-tienda="${id}" style="--f:${fondo}" aria-label="${nombre}. Tienes ${tuyos}">
        <span class="dentro">${cosas.map(([src, w]) => `<img src="${src}" alt="" style="width:${w}%">`).join('')}</span>
        ${TOLDO(toldo)}<span class="letrero"><b>${nombre}</b><small>Tienes ${tuyos}</small></span>
      </button>`).join('')}
    </div>
    ${meta ? `<button type="button" class="meta">${metaHtml(meta)}</button>` : '<p class="pista">¿Algo no te alcanza? Tócalo en su tienda y queda como tu meta.</p>'}
    <button class="boton segundo" type="button" id="volver">Volver</button>`);
  raiz.querySelectorAll('.puesto').forEach((b) => alTocar(b, () => { quitar(raiz); alTienda(b.dataset.tienda); }));
  const boton = raiz.querySelector('.meta');
  if (boton) alTocar(boton, () => { quitar(raiz); alMeta(DONDE[meta.tipo], meta.claves); });
  alTocar(raiz.querySelector('#volver'), () => { quitar(raiz); alVolver(); });
  return raiz;
}

export { dibujoMeta, DONDE };
