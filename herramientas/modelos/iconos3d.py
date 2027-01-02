"""Iconos y retratos con la misma arcilla del juego. python3 iconos3d.py [nombres...]"""
import sys
from objetos import *
import poses
SAL = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../public/imagenes'))
TONOS.update(cobre=tono('#f0a24a', '#b4602a', '#ffd694', '#6c3012', brillo=.8, filo=.8), plata=tono('#dfe6f5', '#9aa6cc', '#ffffff', '#5a6494', brillo=.9, filo=.7), morado=tono('#8a5ae0', '#5a34a8', '#c0a0ff', '#301a66', brillo=.5), verde=tono('#57c45a', '#258a4c', '#b4f070', '#0f4c38', brillo=.4), mar=tono('#2fc0c0', '#137a8c', '#90f4e0', '#08404f', brillo=.5), cielo=tono('#6ac8f8', '#2f86d0', '#c8f2ff', '#164a86', brillo=.5), coral=tono('#ff7a62', '#d8444c', '#ffb496', '#861f34', brillo=.5), rosa=tono('#ff8ab4', '#d84f88', '#ffc4d4', '#84245c', brillo=.4), tinta=tono('#3a2450', '#241636', '#5a3c78', '#140a20'))
Zr = lambda a: (0, 0, rad(a))
def disco(m, r, g, mat, h='raiz', p=(0, 0, 0)): q = auxiliar(m, h, p, (rad(90), 0, 0)); m.torno([(.0, -g), (r*.94, -g), (r, -g*.6), (r, g*.6), (r*.94, g), (.0, g)], mat, q, n=48); return q
def i_moneda(m): disco(m, 1, .16, 'laton'); q = auxiliar(m, 'raiz', (0, -.17, 0), (rad(90), 0, 0)); m.aro((0, 0, 0), .80, .055, 'laton', q, n=48); estrella(m, (0, -.16, 0), .56, .14, 'luz', 'raiz')
def i_ficha(m):
    q = auxiliar(m, 'raiz', (0, 0, 0), (rad(90), 0, 0)); m.torno([(.0, -.16), (.93, -.16), (1.0, -.09), (1.0, .09), (.93, .16), (.0, .16)], 'morado', q, n=6, rot=(0, 0, rad(30))); m.torno([(.0, .13), (.74, .13), (.78, .19), (.70, .22), (.0, .22)], 'laton', q, n=6, rot=(0, 0, rad(30))); rayo(m, (.0, -.24, .0), .46, 'luz', 'raiz')
def i_comodin(m):
    q = auxiliar(m, 'raiz', (0, 0, 0), (rad(90), 0, 0)); m.torno([(.0, -.16), (.93, -.16), (1.0, -.09), (1.0, .09), (.93, .16), (.0, .16)], 'laton', q, n=6, rot=(0, 0, rad(30))); m.torno([(.0, .13), (.74, .13), (.78, .19), (.70, .22), (.0, .22)], 'coral', q, n=6, rot=(0, 0, rad(30))); estrella(m, (0, -.22, 0), .52, .14, 'luz', 'raiz', puntas=4, hondo=.40)
def i_copa(m):
    m.torno([(.0, -1.0), (.52, -1.0), (.56, -.92), (.46, -.82), (.20, -.74), (.13, -.50), (.15, -.38), (.34, -.30), (.62, -.02), (.74, .42), (.78, .66), (.70, .66), (.64, .40), (.50, .02), (.0, -.16)], 'laton', 'raiz', n=40); m.aro((0, 0, .66), .74, .060, 'laton', 'raiz', n=40); m.bola((0, 0, .36), (.58, .58, .46), 'luz', 'raiz'); m.torno([(.0, -1.08), (.66, -1.08), (.68, -.98), (.0, -.96)], 'madera2', 'raiz', n=32)
    for s in (-1, 1): m.tubo(curva([(s*.66, 0, .44), (s*1.05, 0, .46), (s*1.06, 0, .04), (s*.52, 0, -.12)], 12), .070, 'laton', 'raiz')
    estrella(m, (0, -.70, .12), .25, .09, 'coral', 'raiz')
def sobre_base(m, abierto=False):
    m.bloque((0, .05, 0), (2.1, .14, 1.5), 'sobre2', 'raiz', .06); m.bloque((0, -.03, -.02), (2.1, .12, 1.46), 'sobre', 'raiz', .06)
    for s in (-1, 1): m.lamina(lambda u, v, s=s: (s*(1.0-.98*u*(1-abs(v*2-1))), -.10-.02*u, -.70+1.40*v), 8, 10, 'sobre2', 'raiz', .035)
    m.lamina(lambda u, v: ((-1.0+2.0*u)*(1-v), -.125-.02*v, -.72+.86*v), 12, 8, 'sobre', 'raiz', .04)
    if not abierto: m.lamina(lambda u, v: ((-1.03+2.06*u)*(1-v*.96), -.14-.03*S(v*PI*.5), .73-.92*v), 14, 10, 'sobre', 'raiz', .05); m.masa([('e', (0, -.22, -.10), (.34, .09, .34))]+[('e', (.27*C(a), -.21, -.10+.27*S(a)), (.11, .06, .11)) for a in [i*.9 for i in range(7)]], 'sello', 'raiz', .02, 3); estrella(m, (0, -.29, -.10), .22, .07, 'luz', 'raiz')
    else: m.lamina(lambda u, v: ((-1.03+2.06*u)*(1-v*.96), .04+.10*v, .72+.86*v), 14, 10, 'sobre2', 'raiz', .05); m.bola((0, -.02, .74), (.85, .10, .16), 'luz', 'raiz')
def i_sobre(m): sobre_base(m)
def i_sobreabierto(m): sobre_base(m, True)
def i_faro(m): pass
def i_niebla(m):
    m.masa([('e', (0, 0, -.35), (.95, .5, .36)), ('e', (-.55, 0, -.05), (.46, .40, .42)), ('e', (.10, 0, .18), (.62, .46, .60)), ('e', (.62, 0, -.05), (.42, .38, .40))], 'morado', 'raiz', .035, 4)
    for s in (-1, 1): m.bola((s*.20+.06, -.46, .16), (.10, .05, .17), 'luz', 'raiz')
    m.tubo(curva([(-.10, -.46, -.18), (.06, -.49, -.25), (.24, -.46, -.18)], 9), .035, 'tinta', 'raiz')
def i_pluma(m):
    m.hoja((-.35, 0, -.95), (.42, 0, 1), (0, -1, 0), 2.1, .92, 'cielo', 'raiz', .0, .18, .09, 'plata'); m.tubo([(-.46, 0, -1.2), (-.30, 0, -.85)], [.03, .055], 'plata', 'raiz'); [m.hoja((-.05+.30*i, -.06, -.25+.55*i), (1, 0, .35), (0, -1, 0), .30, .12, 'plata', 'raiz', 0, .1, .03) for i in (0, 1)]
def i_roble(m):
    for a in (0, PI/2): m.aro((0, .02*S(a), 0), .62, .17, 'madera', 'raiz', (rad(90), a*.5+.5, 0), ry=.40, n=36)
    m.aro((0, -.05, 0), .46, .15, 'madera2', 'raiz', (rad(90), -.8, 0), ry=.66, n=36); m.hoja((.30, -.25, .55), (.6, -.2, .8), (0, -1, .2), .75, .42, 'hoja2', 'raiz', .2, .25, .05, 'luz'); m.hoja((.18, -.25, .60), (-.5, -.2, .8), (0, -1, .2), .60, .36, 'verde', 'raiz', .2, .25, .05, 'luz')
def i_foco(m): q = disco(m, .0001, .01, 'laton'); q = auxiliar(m, 'raiz', (-.14, 0, .18), (rad(90), 0, 0)); m.aro((0, 0, 0), .70, .13, 'laton', q, n=48); m.bola((0, 0, 0), (.66, .66, .16), 'cielo', q); m.bola((-.22, .24, .13), (.14, .10, .04), 'plata', q); m.tubo([(.36, 0, -.34), (.62, 0, -.62), (.92, 0, -.94)], [.10, .14, .13], 'madera', 'raiz')
def i_aliento(m): m.masa([('c', [(0, 0, -.35), (0, 0, .25), (0, 0, .98)], [.64, .44, .03])], 'cielo', 'raiz', .03, 6); m.bola((-.22, -.46, -.20), (.10, .06, .17), 'plata', 'raiz', (0, .4, 0)); m.hoja((.05, -.05, .80), (.7, -.1, .5), (0, -1, .4), .50, .30, 'hoja2', 'raiz', .2, .2, .05)
def i_candado(m): m.bloque((0, 0, -.28), (1.25, .55, 1.0), 'laton', 'raiz', .14); m.tubo(curva([(-.38, 0, .18), (-.38, 0, .62), (0, 0, .96), (.38, 0, .62), (.38, 0, .18)], 16), .12, 'plata', 'raiz'); m.bola((0, -.28, -.20), (.15, .06, .15), 'tinta', 'raiz'); m.bloque((0, -.28, -.42), (.11, .08, .30), 'tinta', 'raiz', .03)
def i_mapa(m): m.lamina(lambda u, v: (-1.05+2.1*u, -.10*S(u*PI*3), -.68+1.36*v+.05*S(u*6)), 30, 8, 'papel', 'raiz', .06); m.tubo([(-.75+.25*i, -.16-.0*i, -.30+.16*(i % 3)) for i in range(6)], .035, 'coral', 'raiz'); estrella(m, (.66, -.20, .26), .26, .08, 'coral', 'raiz')
def i_mision(m): # un pergamino con las orillas enrolladas, cinta coral y estrella de latón
    m.lamina(lambda u, v: (-.70+1.40*u, .07*S(v*PI)+.04*S(u*PI), -.74+1.48*v), 12, 16, 'papel', 'raiz', .07)
    for z, r in ((.80, .21), (-.80, .19)): m.tubo([(-.84, -.10, z), (.84, -.10, z)], r, 'sobre', 'raiz', lados=24); [(m.tubo([(s*.84, -.10, z), (s*.99, -.10, z)], r*.62, 'laton', 'raiz', lados=20), m.bola((s*1.04, -.10, z), r*.52, 'laton', 'raiz')) for s in (-1, 1)]
    m.lamina(lambda u, v: (-.17+.34*u, -.045+.07*S(v*PI), -.66+1.34*v), 4, 14, 'coral', 'raiz', .05); [m.lamina(lambda u, v, s=s: (s*(.03+.13*v)-.13+.26*u, -.32-.03*S(v*PI), -.72-.50*v-.10*abs(u*2-1)*v), 6, 6, 'coral', 'raiz', .05) for s in (-1, 1)]
    estrella(m, (0, -.16, .10), .58, .17, 'laton', 'raiz'); estrella(m, (0, -.27, .10), .30, .08, 'luz', 'raiz')
def i_ropa(m):
    m.masa([('c', [(0, 0, -.72), (0, 0, .30)], [(.52, .22, .22), (.46, .20, .22)]), ('c', [(-.40, 0, .42), (-.92, 0, -.06)], [(.24, .17, .24), (.22, .16, .18)]), ('c', [(.40, 0, .42), (.92, 0, -.06)], [(.24, .17, .24), (.22, .16, .18)])], 'mar', 'raiz', .03, 4); m.aro((0, 0, .56), .22, .07, 'laton', 'raiz', ry=.16, n=28); estrella(m, (0, -.26, .05), .26, .07, 'luz', 'raiz'); [m.aro((s*.95, 0, -.10), .20, .05, 'laton', 'raiz', (0, s*.8, 0), ry=.15, n=24) for s in (-1, 1)]
def i_flor(m): pass
IC = {k[2:]: f for k, f in globals().items() if k.startswith('i_')}
def luces(): luz('k', (-3.2, -4.6, 5.0), (0, 0, 0), 2.0, 560, (1, .95, .86)); luz('r', (3.4, 3.0, 2.6), (0, 0, .2), 1.4, 520, (1, .62, .70)); luz('r2', (-3.4, 3.0, 2.2), (0, 0, 0), 1.4, 360, (.45, .85, 1)); luz('f', (3, -4.5, -.5), (0, 0, 0), 3, 110, (.72, .78, 1))
def webp(a, b, w, q=86):
    from PIL import Image
    i = Image.open(a).convert('RGBA'); i.thumbnail((w, w*2), Image.LANCZOS); i.save(b, 'WEBP', quality=q, method=6); os.remove(a)
def icono(n):
    limpiar(); m = nuevo(); ex = {}
    if n in ('estrellas', 'faro'):
        if n == 'faro': m = faro(); m.huesos['raiz'].scale = (.95,)*3; m.huesos['raiz'].location.z = -1.05
        else: estrella(m, (0, 0, 0), 1.05, .42, 'estrella', 'raiz', hondo=.52); m.huesos['raiz'].rotation_euler = (0, .18, 0)
    else: IC[n](m)
    r = m.huesos['raiz']; r.rotation_euler = (rad(-6), r.rotation_euler.y, rad(-24 if n not in ('pluma', 'mapa', 'ropa', 'mision') else -12)); luces(); foto('/tmp/ic.png', (0, -12, 1.2), (0, 0, 0), 36*12/2.75, 256, 256, 40); webp('/tmp/ic.png', f'{SAL}/i-{n}.webp', 192)
RET = dict(bruno=('seguro', 'pillo'), tadeo=({'raiz': (0, -.34, 0), 'brazoD': (-.55, -.1, -.9), 'manoD': (-.95, -.1, .35), 'brazoI': (.35, .2, .5), 'manoI': (-1.5, 0, -1.35), 'cadera': (0, 0, .05), 'torso': (-.06, .12, -.05), 'cabeza': (.05, .2, .1), 'piernaI': (-.12, .4, .16), 'piernaD': (.05, -.1, -.06), 'vara': (0, -.45, 0)}, dict(parp=(.44, .50), ceja=((.02, -.1), (.05, -.05)), boca='A')),
    nima=({'raiz': (0, -.28, 0), 'brazoD': (-2.3, 0, .05), 'manoD': (-.2, 0, .1), 'vara': (-.9, 0, 0), 'brazoI': (.25, .2, .75), 'manoI': (-1.5, 0, -1.3), 'cabeza': (-.06, .12, .12), 'piernaI': (-.35, .3, .12), 'piernaD': (.1, -.1, -.08)}, 'abierto'), coralia=({'raiz': (0, -.30, 0), 'brazoD': (-.7, -.1, -.85), 'manoD': (-.85, 0, .3), 'vara': (0, -.55, 0), 'brazoI': (.1, .2, .62), 'manoI': (-1.35, 0, -1.2), 'cadera': (0, 0, -.07), 'torso': (0, .1, .1), 'cabeza': (.02, .16, -.1), 'piernaI': (0, .3, .1), 'piernaD': (0, -.2, -.02)}, dict(parp=(.22, .26), ceja=((.03, 0), (.01, .1)), boca='B')),
    fanal=({'raiz': (0, -.30, 0), 'brazoD': (-1.15, -.1, -.55), 'manoD': (-.1, 0, .1), 'brazoI': (.1, .2, .55), 'manoI': (-1.1, 0, -.9), 'cabeza': (0, .14, .05), 'piernaI': (0, .3, .1), 'piernaD': (0, -.2, -.1)}, dict(parp=(.15, .15), ceja=((.02, 0), (.02, 0)), boca='A')), lua=({'raiz': (0, -.30, 0), 'brazoD': (-.6, -.2, -.95), 'manoD': (-.95, -.1, .3), 'vara': (0, -.6, 0), 'brazoI': (.15, .1, .45), 'manoI': (-1.2, 0, -1.0), 'cadera': (0, 0, .06), 'torso': (.02, .14, -.04), 'cabeza': (.06, .2, -.08), 'piernaI': (-.1, .35, .14), 'piernaD': (.06, -.1, -.06)}, dict(parp=(.44, .48), ceja=((0, .12), (.03, -.05)), boca='A')))
def retrato(n, maestra, cambios=None, nombre=None, tam=(620, 760), muestras=56, ancho=560):
    limpiar(); m = MAGOS[n](maestra)
    if cambios:
        for k, c in cambios.items(): t = m.tonos[k]; n2 = tono(c) if isinstance(c, str) else dict(zip(('bajo', 'medio', 'alto', 'hueco'), c)); t.update({q: n2[q] for q in ('bajo', 'medio', 'alto', 'hueco')}); [setattr(s, 'material', x) for x in [material(k, t)] for o in bpy.data.objects if o.type in ('MESH', 'CURVE') for s in o.material_slots if s.material and s.material.name.split('.')[0] == k]
    poses.posar(m, *RET[n]); luz('k', (-3.2, -4.6, 5.2), (0, 0, 1.6), 2.0, 660, (1, .95, .86)); luz('r', (3.4, 3.0, 3.6), (0, 0, 1.8), 1.4, 660, (1, .62, .70)); luz('r2', (-3.4, 3.0, 2.8), (0, 0, 1.6), 1.4, 440, (.45, .85, 1)); luz('f', (3, -4.5, 1.2), (0, 0, 1.4), 3, 120, (.72, .78, 1))
    y = {'bruno': 1.72, 'tadeo': 1.95, 'nima': 1.42, 'coralia': 1.60, 'fanal': 1.60, 'lua': 1.62}[n]+(.25 if maestra and n in ('bruno', 'coralia') else 0); a = {'bruno': 4.0, 'tadeo': 4.1, 'nima': 3.3, 'coralia': 3.5, 'fanal': 4.3, 'lua': 3.5}[n]*(1.14 if maestra else 1); foto('/tmp/re.png', (0, -14, y+.9), (0, 0, y), 36*14/a*(tam[0]/max(tam)), *tam, muestras); webp('/tmp/re.png', f'{SAL}/{nombre or n}.webp', ancho, 84)
if __name__ == '__main__':
    os.makedirs(SAL, exist_ok=True); a = sys.argv[1:]
    if a and a[0] == 'retratos':
        for n in a[1:] or MAGOS:
            for x in (False, True): retrato(n, x, nombre=n+('-maestra' if x else '')); print(n, x, flush=True)
    else:
        for n in a or list(IC)+['estrellas', 'faro']:
            if n not in ('flor',): icono(n); print(n, flush=True)
# Las fotos de la ropa salen de src/datos/skins.js: node pasa la lista en un JSON y aqui se pintan.
#   python3 -c "import iconos3d as i, json; [i.retrato(a, False, c, f'{a}-{b}', (440, 540), 40, 360) for a, b, c in json.load(open('/tmp/skins.json'))]"
