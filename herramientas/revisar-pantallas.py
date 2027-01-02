#!/usr/bin/env python3
"""Recorre todas las pantallas en tamaños reales de teléfono y avisa si algo queda encimado o se sale.

  npm run build
  python3 herramientas/revisar-pantallas.py             todos los tamaños
  python3 herramientas/revisar-pantallas.py iphone      solo los que empiezan así
  (las capturas quedan en /tmp/pantallas: hay que mirarlas)

Un teléfono de verdad le quita alto a la página con las barras del navegador y avisa los márgenes de la
muesca; probar solo en 390x844 no basta. Cada tamaño se revisa con una partida nueva y con el peor caso:
nombre larguísimo, nivel 10, muchas monedas, varios magos y la hora en que tocan los mapas de nombre más largo.
La partida nueva juega en el competitivo y sube de liga; la otra gana «Último mago en pie». Necesita Playwright y Google Chrome.
"""
import functools
import http.server
import multiprocessing
import os
import subprocess
import sys
import threading

from playwright.sync_api import sync_playwright

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SALIDA = '/tmp/pantallas'
# página (ancho, alto), pantalla del teléfono (corto, largo) y márgenes que avisa: izquierda, derecha, arriba, abajo
TAMANOS = {
    'iphone-chrome': (725, 331, 393, 852, 59, 0, 0, 21), 'iphone-safari': (852, 340, 393, 852, 59, 59, 0, 21), 'iphone-app': (852, 393, 393, 852, 59, 59, 0, 21), 'iphone-parado': (393, 664, 393, 852, 0, 0, 0, 0),
    'se-acostado': (667, 325, 375, 667, 0, 0, 0, 0), 'se-parado': (375, 553, 375, 667, 0, 0, 0, 0), 'android-acostado': (800, 312, 360, 800, 0, 0, 0, 0), 'android-parado': (360, 672, 360, 800, 0, 0, 0, 0),
    'tableta': (1024, 704, 768, 1024, 0, 0, 0, 0), 'compu': (1366, 650, 768, 1366, 0, 0, 0, 0),
}
PARTIDA = """(peor) => { const k = 'trazaluz.arena.v1', p = JSON.parse(localStorage[k]), c = p.magos.coralia; p.sobres.hechos = ['entrar', 'jugar']; p.sobres.guardados = peor ? 12 : 0; c.skins.push('noche'); c.skin = 'noche'; c.n = peor ? 10 : 4; c.c = c.max = peor ? 1204 : 64; p.modo = 'liga'; Object.assign(p.vistos, { liga: 1, pase: 1 });
  const mes = p.pase.mes, cada = (k, va) => ({ k, va, con: [], cobrada: false }); p.pase = { mes, puntos: peor ? 29 * 35 + 30 : 100, cobrados: peor ? [1, 2, 3, 4, 5] : [1] }; p.liga = { mes, l: peor ? 173 : 26, mejor: peor ? 173 : 26, racha: 0, jugadas: 12, ganadas: 8, record: 173 }; p.semana.lista = peor ? [cada('danos', 241000), cada('destaca', 3), cada('cumple', 9)] : [cada('vencen', 41), cada('tresmodos', 1), cada('poderes', 22)];
  if (peor) { p.nombre = 'WWWWWWMMMMMM'; p.modo = 'ultimo'; p.monedas = 123450; p.comodin = 1220; for (const i of ['bruno', 'lua', 'nima']) p.magos[i] = { ...structuredClone(c), skin: 'base', skins: ['base'], p: [] }; p.mago = 'lua'; p.magos.lua.skins = ['base', 'menta']; p.magos.lua.skin = 'menta'; } const m = (k, va, mago = null) => ({ k, mago, va, cobrada: false });
  p.misiones.lista = peor ? [m('dano', 24500), m('llamas', 5), m('conmago', 1, 'lua')] : [m('vence', 6), m('faro', 30), m('conmago', 1, 'coralia')]; localStorage[k] = JSON.stringify(p); }"""
CHOQUES = """() => {
  const se_ve = (e) => { const q = e.getBoundingClientRect(), c = getComputedStyle(e); return q.width > 2 && q.height > 2 && c.visibility !== 'hidden' && +c.opacity > 0.05; }, velo = document.querySelector('.velo');
  const piezas = [...document.querySelectorAll('#marco button, #marco h1, #marco h2, #marco .bolsa > *, #marco .donde, #marco .ficha-v > div, #marco .vs, #marco .marcador, #marco .palanca, #marco .ensena, #marco .veredicto, #marco .cuentas, #marco .plazo, #marco .final-p > :not(img), #marco .avance-p > *, #marco .tareas h2 > *, #marco .tarea > *, #marco .tarea .que > b, #marco .carta-mago .niv, #marco .carta-mago .cop, #marco .mi-puesto > :not(img), #marco .grada > span, #marco .reglas li, #marco .bote, #marco .etiquetas, #marco .cuales span, #marco .centro > *, #marco .cuadro-r > div > *, #marco .tira .caja > *, #marco .lograda, #marco .desde, #marco .reloj, #marco .cambian, #marco .modo-g .lugar b, #marco .modo-g .cual > span, #marco .modo-g p, #marco .modo-g .sitios')].filter((e) => se_ve(e) && !e.matches('.toca, .contorno:not(.veredicto)') && (!velo || velo.contains(e)) && !e.closest('.fila-p'));
  const nombre = (e) => (typeof e.className === 'string' && e.className ? '.' + e.className.split(' ').slice(0, 2).join('.') : e.tagName) + ' «' + e.textContent.trim().replace(/\\s+/g, ' ').slice(0, 20) + '»', fallas = [];
  piezas.forEach((e, i) => {
    const a = e.getBoundingClientRect(); if ((a.left < -1 || a.top < -1 || a.right > innerWidth + 1 || a.bottom > innerHeight + 1) && !e.closest('.estantes, .via, .hoja-c, .cuadro, .tabla')) fallas.push('se sale: ' + nombre(e));
    if (e.scrollWidth > e.clientWidth + 3 && getComputedStyle(e).overflowX === 'hidden' && e.clientWidth && !e.querySelector('img')) fallas.push('texto cortado: ' + nombre(e));
    for (const o of piezas.slice(i + 1)) { if (e.contains(o) || o.contains(e)) continue; const b = o.getBoundingClientRect(), x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (x > 3 && y > 3) fallas.push(`encimados ${Math.round(x)}x${Math.round(y)}: ${nombre(e)} con ${nombre(o)}`); }
  });
  for (const e of document.querySelectorAll('.cuadro.ajustes, .hoja-c.cuatro, .hoja-c.cinco, .tabla, .modo-g, .caja-p, .paso, .bote, .prob')) if (e.scrollHeight > e.clientHeight + 6) fallas.push(`no cabe: ${nombre(e)} pide ${e.scrollHeight} de alto y tiene ${e.clientHeight}`);
  for (const e of document.querySelectorAll('.escalera')) if (Math.max(e.offsetWidth, e.offsetHeight) < 0.2 * Math.max(innerWidth, innerHeight)) fallas.push('aplastada: ' + nombre(e));
  return fallas; }"""


def hora_larga():
    """Una hora en la que los mapas de los tres modos tienen nombres largos y falta mucho para el cambio."""
    js = "const T = await import('./src/nucleo/turnos.js'), { MAPAS } = await import('./src/nucleo/mapas.js'), t0 = Date.UTC(2027, 0, 2); let m = [0]; for (let i = 0; i < 2000; i++) { const t = t0 + i * T.HORAS * 36e5 + 31e3, n = ['faro', 'estrellas', 'ultimo'].reduce((a, k) => a + MAPAS[T.mapaDe(k, t)].nombre.length + MAPAS[T.mapaQueSigue(k, t)].nombre.length, 0); if (n > m[0]) m = [n, t]; } console.log(m[1]);"
    return int(subprocess.run(['node', '--input-type=module', '-e', js], cwd=RAIZ, capture_output=True, text=True, check=True).stdout)


class Servidor(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.gz': 'application/gzip', '.js': 'application/javascript'}

    def log_message(self, *a):
        pass


def revisa(tarea):
    """Un tamaño completo, en su propio navegador."""
    nom, url, hora = tarea
    (w, h, corto, largo, izq, der, arr, aba), fallas, avisos = TAMANOS[nom], 0, []
    with sync_playwright() as p:
        nav = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for peor in (False, True):
            cx = nav.new_context(viewport={'width': w, 'height': h}, screen={'width': largo if w > h else corto, 'height': corto if w > h else largo}, has_touch=True, is_mobile=nom != 'compu', device_scale_factor=2 if nom.startswith('iphone') else 1)
            pg, errores, caso = cx.new_page(), [], f'{nom}-{"peor" if peor else "normal"}'
            pg.on('pageerror', lambda e: errores.append(str(e)[:200]))
            cx.new_cdp_session(pg).send('Emulation.setSafeAreaInsetsOverride', {'insets': {'left': izq, 'right': der, 'top': arr, 'bottom': aba}})
            pg.add_init_script("localStorage['trazaluz.v1'] ??= JSON.stringify({ version: 1, nombre: 'Nova', personaje: 'coralia', monedas: 61, ajustes: { musica: false, efectos: false, vibracion: false } })")

            if peor:
                pg.add_init_script('(() => { const R = Date; window.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(%d); } static now() { return %d; } }; })()' % (hora, hora))

            def abre():
                pg.goto(url) if pg.url == 'about:blank' else pg.reload()
                pg.wait_for_function('window.__listo', timeout=90000)
                pg.wait_for_timeout(450)

            def mira(x):
                nonlocal fallas
                pg.screenshot(path=f'{SALIDA}/{caso}-{x}.png')
                c = pg.evaluate(CHOQUES)
                fallas += len(c)
                for f in c[:6]:
                    avisos.append(f'  {caso} {x}: {f}')

            abre()
            pg.evaluate(PARTIDA, peor)
            abre()
            mira('inicio')
            for x in ('magos', 'ficha', 'mercado', 'camino', 'modos', 'liga', 'sobres', 'pase', 'ajustes'):
                pg.evaluate('(x) => document.querySelector(`[data-ir="${x}"]`).click()', x)
                pg.wait_for_timeout(450)
                mira(x)
                for _ in range(3):  # atrás, como el jugador: la ficha vuelve a Magos y de ahí al inicio
                    if pg.evaluate("() => { const b = document.querySelector('.velo [data-cierra], .volver'); b?.click(); return !b; }"):
                        break
                    pg.wait_for_timeout(350)
                if not pg.evaluate("!!document.querySelector('.inicio') && !document.querySelector('.velo')"):
                    fallas += 1
                    avisos.append(f'  {caso} {x}: el botón de atrás no volvió al inicio')
                    abre()
            # de qué va una misión sin terminar, y la ropa exclusiva desde el pase
            for x, q in (('pase', '[data-ir=pase]'), ('mision', '.tarea:not(.lista, .hecha)'), ('exclusiva', '.final-p')):
                pg.evaluate("(q) => { document.querySelector('[data-cierra]')?.click(); document.querySelector(q).click(); }", q)
                pg.wait_for_timeout(450)
                if x != 'pase':
                    mira(x)
            for _ in range(2):
                pg.evaluate("document.querySelector('.volver').click()")
                pg.wait_for_timeout(350)
            # un mago que todavía no es tuyo, con sus tres hojas; se sale tocando atrás dos veces
            for x, q in (('falta-lista', '[data-ir=magos]'), ('falta', '.carta-mago.falta'), ('falta-ropa', '[data-hoja=ropa]'), ('falta-amuleto', '[data-hoja=amuleto]')):
                pg.evaluate('(q) => document.querySelector(q).click()', q)
                pg.wait_for_timeout(450)
                if x != 'falta-lista':
                    mira(x)
            for _ in range(2):
                pg.evaluate("document.querySelector('.volver').click()")
                pg.wait_for_timeout(350)
            pg.evaluate("document.querySelector('#b-jugar').click()")
            pg.wait_for_selector('.versus', timeout=30000)
            pg.wait_for_timeout(1200)
            mira('versus')
            pg.wait_for_selector('.hud', timeout=60000)
            pg.wait_for_timeout(4500)
            pg.evaluate("() => { const c = __app.juego.yo.cuenta; c.derrotas += 2; c.dano += 5600; }")  # cumple una misión: sale su aviso
            try:
                pg.wait_for_selector('.lograda', timeout=8000)
            except Exception:
                fallas += 1
                avisos.append(f'  {caso}: no salió el aviso de la misión')
            pg.wait_for_timeout(400)
            mira('batalla')
            for _ in range(90):  # termina la batalla y espera los resultados; sin tarjeta gráfica puede tardar
                pg.evaluate("() => { const w = __app.juego?.w; if (!w || w.fin) return; if (w.modo.id !== 'ultimo') { w.modo.puntos[0] = w.modo.id === 'faro' ? 44.9 : 11; w.modo.duenio = 0; w.modo.quedan = 0.3; } else if (w.magos[0].vivo) { w.magos[0].cuenta.dano += 21000; w.magos.slice(1).filter((m) => m.vivo).forEach((m, i, l) => { m.vivo = false; m.lugar = l.length + 1 - i; }); w.magos[0].lugar = 1; w.modo.termina(w.magos[0].eq); } }")
                pg.wait_for_timeout(1000)
                if pg.query_selector('.cuentas'):
                    pg.wait_for_timeout(1500)
                    if not peor:  # en el competitivo sube de liga: primero se ve el anuncio
                        mira('sube')
                        pg.evaluate("document.querySelector('.sube-l')?.click()")
                        pg.wait_for_timeout(300)
                    mira('final')
                    if not pg.query_selector('.veredicto.si'):
                        fallas += 1
                        avisos.append(f'  {caso}: la batalla no acabó en victoria, así que no se revisó ese título')
                    if len(pg.query_selector_all('.tira .lista')) != 2:
                        fallas += 1
                        avisos.append(f'  {caso}: la tira de misiones no mostró las dos cumplidas')
                    break
            else:
                fallas += 1
                avisos.append(f'  {caso}: no se llegó a los resultados')
            # el mes que termina, la ropa ganada y la primera vez del competitivo
            pg.evaluate("(peor) => { const k = 'trazaluz.arena.v1', p = JSON.parse(localStorage[k]), mes = '2026-09'; Object.assign(p.pase, { mes, puntos: 1060, cobrados: peor ? [] : [...Array(29).keys()].map((i) => i + 1) }); p.liga.mes = mes; localStorage[k] = JSON.stringify(p); }", peor)
            abre()
            mira('cierre')
            pg.evaluate("document.querySelector('.cierre [data-si]').click()")
            pg.wait_for_timeout(450)
            mira('ropa-nueva')
            pg.evaluate("() => { const k = 'trazaluz.arena.v1', p = JSON.parse(localStorage[k]); delete p.vistos.liga; p.cierre = null; localStorage[k] = JSON.stringify(p); }")
            abre()
            mira('se-abrio')
            if errores:
                fallas += len(errores)
                avisos.append(f'  {caso} ERRORES: {errores[:3]}')
            cx.close()
        nav.close()
    return nom, fallas, avisos


def main():
    filtro, total = (sys.argv[1] if len(sys.argv) > 1 else ''), 0
    os.makedirs(SALIDA, exist_ok=True)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Servidor, directory=os.path.join(RAIZ, 'dist')))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url, hora = f'http://127.0.0.1:{srv.server_port}/#prueba', hora_larga()
    with multiprocessing.get_context('spawn').Pool(max(1, min(4, (os.cpu_count() or 2) // 2))) as grupo:
        for nom, n, avisos in grupo.imap_unordered(revisa, [(n, url, hora) for n in TAMANOS if n.startswith(filtro)]):
            total += n
            print(f'{nom}: ' + ('bien' if not n else f'{n} por revisar'), *avisos, sep='\n', flush=True)
    print(f'\n{total} cosas por revisar. Capturas en {SALIDA}')
    sys.exit(1 if total else 0)


if __name__ == '__main__':
    main()
