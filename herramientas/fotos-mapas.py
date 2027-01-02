"""Toma la foto de cada mapa que sale en «¿Qué jugamos?» y la deja en public/imagenes/m-<mapa>.webp.
Uso, después de «npm run build»: python3 herramientas/fotos-mapas.py [mapas]   (necesita Chrome y el paquete playwright)"""
import base64, functools, http.server, io, os, sys, threading
from PIL import Image
from playwright.sync_api import sync_playwright
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); SALE = os.path.join(RAIZ, 'public/imagenes')
class Sirve(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.gz': 'application/gzip', '.js': 'application/javascript'}
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Sirve, directory=os.path.join(RAIZ, 'dist'))); threading.Thread(target=s.serve_forever, daemon=True).start()
FOTO = """([mapa, lado]) => { const a = __app, j = a.juego, b = j.b, m = a.motor, { W, H } = j.w.mapa; b.bots = []; j.w.quieto = 99; for (const [q, e] of b.magos) { q.x = e.x = e.px = -60; q.z = e.z = e.pz = -60; } for (let i = 0; i < 50; i++) b.paso(1 / 30);
  const x = lado > 0 ? 6.6 : W - 6.6, z = 4.2, c = b.camara; b.mira.x = x; b.mira.z = z; b.mueveCamara(0.001); for (const h of b.faro?.haces || []) h.visible = false; m.r.shadowMap.autoUpdate = true; m.r.setPixelRatio(1); m.r.setSize(1280, 720); c.aspect = 16 / 9; c.fov = 27; c.up.set(0, 1, 0); c.position.set(x + lado * 5.6, 12.4, z + 12.2); c.lookAt(x - lado * 0.3, -0.5, z - 0.9); c.updateProjectionMatrix(); m.r.render(b.escena, c); return m.r.domElement.toDataURL('image/png'); }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': 725, 'height': 331})
    pg.add_init_script("localStorage['trazaluz.v1'] ??= JSON.stringify({ version: 1, nombre: 'Foto', personaje: 'bruno', monedas: 0, ajustes: { musica: false, efectos: false, vibracion: false } })"); pg.goto(f'http://127.0.0.1:{s.server_port}/#prueba'); pg.wait_for_function('window.__listo', timeout=90000)
    todos = pg.evaluate('__app.mapas'); total = 0
    for mapa in sys.argv[1:] or todos:
        pg.evaluate('(m) => { __app.jugar(m); }', mapa); pg.wait_for_selector('.hud', timeout=90000); pg.wait_for_timeout(300); d = pg.evaluate(FOTO, [mapa, -1 if mapa in ('biblioteca', 'faroles', 'hundido') else 1]); f = os.path.join(SALE, f'm-{mapa}.webp')
        Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB').resize((448, 252), Image.LANCZOS).save(f, quality=76, method=6); total += os.path.getsize(f); print(mapa, os.path.getsize(f) // 1024, 'KB'); pg.evaluate('__app.juego.salir()'); pg.wait_for_selector('#b-jugar'); pg.wait_for_timeout(200)
    print('total', total // 1024, 'KB'); b.close()
