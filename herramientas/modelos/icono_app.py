"""Icono de la aplicacion: la cara de Bruno sobre una bandera de senales."""
from iconos3d import *
from PIL import Image, ImageDraw
limpiar(); m = MAGOS['bruno'](False); poses.posar(m, dict(raiz=(0, -.20, 0), cabeza=(-.04, .10, -.07), brazoD=(-.1, 0, -.3), brazoI=(0, 0, .3)), dict(parp=(.16, .16), ceja=((.0, .10), (.05, -.12)), boca='B'))
luz('k', (-3.2, -4.6, 5.2), (0, 0, 2.0), 2.0, 700, (1, .95, .86)); luz('r', (3.4, 3.0, 3.6), (0, 0, 2.2), 1.4, 800, (1, .62, .70)); luz('r2', (-3.4, 3.0, 2.8), (0, 0, 2.0), 1.4, 520, (.45, .85, 1)); luz('f', (3, -4.5, 1.2), (0, 0, 1.8), 3, 130, (.72, .78, 1)); foto('/tmp/app.png', (0, -14, 2.55), (0, 0, 2.18), 36*14/2.55, 1024, 1024, 72)
f = Image.open('/tmp/app.png').convert('RGBA'); pub = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../public'))
def hacer(t, arch, k=1.0):
    g = Image.new('RGB', (1024, 1024), '#ffe14a'); d = ImageDraw.Draw(g); d.polygon([(0, 0), (1024, 0), (0, 1024)], fill='#19b5b0'); d.polygon([(1024, 0), (1024, 250), (250, 1024), (0, 1024), (0, 1000)], fill='#ff5a4c'); d.polygon([(1024, 250), (1024, 1024), (250, 1024)], fill='#ffe14a'); q = f.resize((int(1024*k),)*2, Image.LANCZOS); g.paste(q, ((1024-q.width)//2, 1024-q.height+int(20*k)), q); g.resize((t, t), Image.LANCZOS).save(f'{pub}/{arch}', optimize=True)
hacer(512, 'icono-512.png'); hacer(192, 'icono-192.png'); hacer(180, 'apple-touch-icon.png'); hacer(512, 'icono-maskable-512.png', .80)
