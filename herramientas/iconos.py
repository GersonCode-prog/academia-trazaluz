# Genera los iconos PNG a partir del faro y el trazo en Z.
# Uso: python3 herramientas/iconos.py   (necesita Playwright con Chrome)
import base64, pathlib
from playwright.sync_api import sync_playwright

RAIZ = pathlib.Path(__file__).resolve().parent.parent
faro = base64.b64encode((RAIZ / 'src/arte/faro.svg').read_bytes()).decode()
mar = base64.b64encode((RAIZ / 'src/arte/mar-cerca.svg').read_bytes()).decode()

def pagina(margen):
    e = 1 - margen * 2
    return f'''<style>body{{margin:0;width:512px;height:512px;overflow:hidden;background:linear-gradient(#c93f3a,#ee6a43 45%,#ffc588)}}
    .c{{position:absolute;inset:0;transform:scale({e})}}</style>
    <div style="position:absolute;left:150px;top:250px;width:260px;height:260px;border-radius:50%;background:#fff3c9;opacity:.85;filter:blur(6px)"></div>
    <img src="data:image/svg+xml;base64,{faro}" style="position:absolute;left:206px;top:64px;width:262px">
    <img src="data:image/svg+xml;base64,{mar}" style="position:absolute;left:-120px;top:392px;width:760px">
    <div class="c"><svg viewBox="0 0 512 512" style="position:absolute;inset:0"><g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="M70 128H290L78 372H300" stroke="#7a1f2c" stroke-width="104"/><path d="M70 128H290L78 372H300" stroke="#ffe45c" stroke-width="62"/><path d="M70 128H290L78 372H300" stroke="#fffef0" stroke-width="20"/></g></svg></div>'''

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome')
    for nombre, lado, margen in [('icono-512', 512, 0), ('icono-192', 192, 0), ('apple-touch-icon', 180, 0), ('icono-maskable-512', 512, 0.11)]:
        p = b.new_page(viewport={'width': 512, 'height': 512}, device_scale_factor=lado / 512)
        p.set_content(pagina(margen))
        p.wait_for_timeout(200)
        p.screenshot(path=str(RAIZ / 'public' / f'{nombre}.png'))
        p.close()
    b.close()
print('Iconos listos.')
