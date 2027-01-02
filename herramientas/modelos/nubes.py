"""Las nubes del fondo: se modelan como algodon, se fotografian y quedan en una sola hoja de dibujos.
Dos columnas por cuatro filas: las dos filas de arriba son vistas desde arriba (batalla), las de abajo vistas de lado (inicio).
El gris dice cuanta luz recibe cada punto; el juego lo pinta con los colores de cada mapa."""
from kit import *
from PIL import Image
def nube(semilla, largo, alto, plano=True):
    R = random.Random(semilla); bm = bmesh.new(); n = 6
    for i in range(n):
        u = (i+.5)/n*2-1; x = u*largo*.74+R.uniform(-.08, .08); r = alto*(.34+.52*(1-abs(u)**1.7))*R.uniform(.84, 1.12); y = R.uniform(-.16, .16); z = r*.62; esfera_bm(bm, (x, y, z), (r*1.14, r, r*.95), None, 3)
        for k in range(15):
            d = V3((R.gauss(0, 1), R.gauss(0, 1), abs(R.gauss(0, .9))-.15)).normalized(); q = r*R.uniform(.30, .52); esfera_bm(bm, (x+d.x*r*1.0, y+d.y*r*.9, max(q*.4, z+d.z*r*.86)), q, None, 2)
        for k in range(20):
            d = V3((R.gauss(0, 1), R.gauss(0, 1), abs(R.gauss(0, 1)))).normalized(); q = r*R.uniform(.20, .30); esfera_bm(bm, (x+d.x*r*1.14, y+d.y*r*1.0, max(q*.5, z+d.z*r*1.02)), q, None, 2)
    me = bpy.data.meshes.new('nube'); bm.to_mesh(me); bm.free(); o = enlazar(bpy.data.objects.new('nube', me)); a = o.modifiers.new('r', 'REMESH'); a.mode = 'VOXEL'; a.voxel_size = .035; a.use_smooth_shade = True; b = o.modifiers.new('s', 'SMOOTH'); b.factor = .5; b.iterations = 4
    m = bpy.data.materials.new('n'); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = (.86, .86, .86, 1); p.inputs['Roughness'].default_value = 1; p.inputs['Specular IOR Level'].default_value = 0; p.inputs['Subsurface Weight'].default_value = .5; p.inputs['Subsurface Radius'].default_value = (.35, .35, .35); p.inputs['Subsurface Scale'].default_value = .4; me.materials.append(m); return o
W, H = 1024, 512; hoja = Image.new('RGBA', (1024, 1024)); aqui = os.path.dirname(os.path.abspath(__file__)); tmp = '/tmp/nube.png'
for k in range(8):
    limpiar(); arriba = k < 4; semilla = (3, 12, 27, 41, 7, 19, 33, 58)[k]; largo, alto = ((1.5, .92), (1.25, 1.0), (1.55, .74), (1.1, .84), (1.65, 1.0), (1.3, .92), (1.7, .62), (1.05, .78))[k]; nube(semilla, largo, alto)
    s = bpy.data.lights.new('s', 'SUN'); s.energy = 2.5; s.angle = .5; l = enlazar(bpy.data.objects.new('s', s)); l.rotation_euler = (V3((0, 0, 0))-V3((-4.5, -3.6, 8 if arriba else 6.4))).to_track_quat('-Z', 'Y').to_euler()
    g = rad(51 if arriba else 6); d = 12; cam = (0, -d*C(g), d*S(g)+.45); foto(tmp, cam, (0, 0, .5 if not arriba else .32), 76, W, H, 40, ((1, 1, 1), .40))
    im = Image.open(tmp).convert('RGBA'); a = np.asarray(im).astype(float); L = a[..., :3].mean(-1); q = a[..., 3] > 200; lo, hi = np.percentile(L[q], [2, 97]); L = np.clip((L-lo)/(hi-lo), 0, 1); yy, xx = np.nonzero(a[..., 3] > 8); print(k, 'ocupa', xx.min(), xx.max(), yy.min(), yy.max(), 'luz', lo, hi)
    al = a[..., 3]; r = Image.fromarray(np.dstack([L*255]*3+[al]).round().astype(np.uint8)).crop((int(xx.min())-4, int(yy.min())-4, int(xx.max())+5, int(yy.max())+5)); e = min(500/r.width, 246/r.height); r = r.resize((int(r.width*e), int(r.height*e)), Image.LANCZOS); hoja.paste(r, ((k % 2)*512+(512-r.width)//2, (k//2)*256+252-r.height))
hoja.save(os.path.join(aqui, '../../public/imagenes/nubes.webp'), quality=84, alpha_quality=88, method=6); print(os.path.getsize(os.path.join(aqui, '../../public/imagenes/nubes.webp'))//1024, 'KB')
