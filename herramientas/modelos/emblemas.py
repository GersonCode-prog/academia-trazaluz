"""Emblemas de las ligas del competitivo y los iconos del pase, el Top y los amigos. python3 emblemas.py [nombres...]"""
import sys
from iconos3d import *
def placa(m, pts, g, mat, y=0, bis=.05, h='raiz', imp=1):   # un poligono visto de frente (x, z) con grosor g, centrado en y
    bm = bmesh.new(); a = [bm.verts.new((x, y-g/2, z)) for x, z in pts]; b = [bm.verts.new((x, y+g/2, z)) for x, z in pts]; bm.faces.new(a); bm.faces.new(b[::-1]); n = len(pts); [bm.faces.new((a[(i+1) % n], a[i], b[i], b[(i+1) % n])) for i in range(n)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('placa'); bm.to_mesh(me); bm.free(); lisa(me); o = enlazar(bpy.data.objects.new('placa', me)); me.materials.append(m.M[mat]); q = o.modifiers.new('b', 'BEVEL'); q.width = bis; q.segments = 3; q.limit_method = 'ANGLE'; q.angle_limit = rad(20); o.modifiers.new('w', 'WEIGHTED_NORMAL'); o['imp'] = imp; return junto(o, m.H(h))
def escudo(e=1, z=0): return [(x*e, y*e+z) for x, y in ((-.74, .80), (-.30, .88), (0, .80), (.30, .88), (.74, .80), (.78, .10), (.62, -.42), (0, -1.02), (-.62, -.42), (-.78, .10))]
def base(m, marco, campo, filete=None): placa(m, escudo(1.0), .26, marco, 0, .07); placa(m, escudo(.80, .0), .12, campo, -.13, .04); filete and placa(m, escudo(.86, .0), .08, filete, -.11, .03)
def alas(m, n, mats, largo=.95, abre=1, z0=-.30):   # plumas a los lados: entre mas alta la liga, mas plumas
    for s in (-1, 1):
        for i in range(n): a = rad(18+i*(74/max(1, n-.4))*abre); l = largo*(.62+.38*i/max(1, n-1)) if n > 1 else largo*.7; m.hoja((s*.60, .10+.03*i, z0+.17*i), (s*C(a), 0, S(a)), (0, -1, .1), l, .34, mats[i % len(mats)], 'raiz', -.10*s*0+.04, .18, .05)
def e_chispa(m): base(m, 'hierro', 'tinta'); estrella(m, (0, -.24, -.04), .50, .16, 'luz', 'raiz', puntas=4, hondo=.30)
def e_vela(m):
    alas(m, 1, ['cobre'], 1.0, 1, .0); base(m, 'cobre', 'rojo'); m.torno([(0, -.56), (.21, -.56), (.21, .06), (.17, .11), (0, .08)], 'papel', 'raiz', (0, -.26, 0), n=24); m.torno([(0, -.66), (.36, -.66), (.38, -.60), (.32, -.55), (0, -.55)], 'laton', 'raiz', (0, -.26, 0), n=24); m.masa([('c', [(0, -.26, .24), (0, -.26, .36), (.02, -.26, .62)], [.13, .11, .02])], 'luz', 'raiz', .02, 4)
def e_farol(m):
    alas(m, 2, ['plata', 'mar'], 1.0); base(m, 'plata', 'mar'); q = (0, -.28, 0); m.torno([(0, -.56), (.34, -.56), (.36, -.48), (.28, -.42), (0, -.42)], 'laton', 'raiz', q, n=24); m.torno([(0, -.42), (.24, -.42), (.31, -.16), (.24, .12), (0, .12)], 'luz', 'raiz', q, n=24); m.torno([(0, .10), (.34, .10), (.36, .16), (.16, .36), (.06, .42), (0, .42)], 'laton', 'raiz', q, n=24); m.aro((0, -.28, .52), .11, .035, 'laton', 'raiz', (rad(90), 0, 0), n=24)
    for a in (-2.4, -1.57, -.74): m.tubo([(.27*C(a), -.28+.27*S(a), -.42), (.34*C(a), -.28+.34*S(a), -.16), (.27*C(a), -.28+.27*S(a), .12)], .03, 'laton', 'raiz', lados=8)
def e_faro(m):
    alas(m, 3, ['laton', 'plata'], 1.12); base(m, 'laton', 'cielo', 'plata'); q = (0, -.30, -.06)
    m.torno([(0, -.56), (.32, -.56), (.33, -.48), (0, -.46)], 'zocalo', 'raiz', q, n=28)
    for i, (a, b) in enumerate(((-.48, -.24), (-.24, 0), (0, .22))): r = lambda z: .26-.10*(z+.48); m.torno([(0, a), (r(a), a), (r(b), b), (0, b)], ('blanco', 'rojo')[i % 2], 'raiz', q, n=28)
    m.torno([(0, .22), (.25, .22), (.25, .28), (0, .28)], 'laton', 'raiz', q, n=28); m.torno([(0, .28), (.15, .28), (.15, .48), (0, .48)], 'luz', 'raiz', q, n=24); m.torno([(0, .47), (.22, .47), (.12, .62), (0, .70)], 'teja', 'raiz', q, n=24)
    for s in (-1, 1): placa(m, [(s*.16, .30), (s*.60, .48), (s*.62, .14)], .03, 'luz', -.22, .01)
def e_estrella(m):
    alas(m, 4, ['plata', 'laton'], 1.22); base(m, 'laton', 'morado', 'plata'); [placa(m, [(.10*C(a+1.57), -.02+.10*S(a+1.57)), (.66*C(a), -.02+.66*S(a)), (.10*C(a-1.57), -.02+.10*S(a-1.57))], .03, 'estrella', -.20, .01) for a in [i*PI/4+PI/8 for i in range(8)] if S(a) > -.95]; estrella(m, (0, -.30, -.02), .58, .22, 'estrella', 'raiz', hondo=.50); estrella(m, (0, -.44, -.02), .28, .08, 'luz', 'raiz', hondo=.50); [estrella(m, (x, -.10, z), r, .10, 'luz', 'raiz') for x, z, r in ((-.40, 1.02, .15), (0, 1.10, .20), (.40, 1.02, .15))]
def e_aurora(m):
    for s in (-1, 1):   # las cortinas de luz: hojas largas detras de las alas
        for i, mat in enumerate(('mar', 'cielo', 'morado', 'rosa')): a = rad(14+21*i); m.hoja((s*.34, .26+.03*i, -.12+.16*i), (s*C(a), 0, S(a)), (0, -1, .08), 1.34-.05*i, .50, mat, 'raiz', .05, .14, .05)
    alas(m, 3, ['laton', 'plata'], .92); base(m, 'laton', 'mar', 'plata'); q = auxiliar(m, 'raiz', (0, -.30, -.04), (0, 0, 0)); m.torno([(0, -.56), (.30, -.10), (.34, .10), (.18, .40), (0, .52)], 'cielo', q, n=6, suave=False); m.torno([(0, -.40), (.16, -.06), (.18, .08), (.09, .26), (0, .34)], 'luz', q, (-.34, .06, -.16), (0, rad(-16), .4), 6, suave=False); m.torno([(0, -.40), (.16, -.06), (.18, .08), (.09, .26), (0, .34)], 'rosa', q, (.34, .06, -.16), (0, rad(16), .4), 6, suave=False)
    for i, a in enumerate([-44, -22, 0, 22, 44]): m.tubo([(.86*S(rad(a))*.86, -.02, .86+.02*C(rad(a))), (1.0*S(rad(a))*.86, -.02, 1.10+(.16 if i == 2 else .06 if i % 2 else 0))], [.075, .03], 'laton', 'raiz', lados=10); m.bola((1.0*S(rad(a))*.86, -.02, 1.14+(.16 if i == 2 else .06 if i % 2 else 0)), .075, ('rosa', 'cielo', 'luz', 'cielo', 'rosa')[i], 'raiz')
    m.tubo([(-.60, -.02, .84), (0, -.06, .90), (.60, -.02, .84)], .07, 'laton', 'raiz')
def e_pase(m):
    def boleto(e, z=0): n = 7; r = .20*e; L, A = 1.02*e, .62*e; iz = [(-L+r*S(PI*i/n), z-r*C(PI*i/n)) for i in range(n+1)]; de = [(L-r*S(PI*i/n), z+r*C(PI*i/n)) for i in range(n+1)]; return [(-L, -A+z)]+iz+[(-L, A+z), (L, A+z)]+de+[(L, -A+z)]
    placa(m, boleto(1), .20, 'laton', 0, .05); placa(m, boleto(.86), .12, 'coral', -.09, .03); estrella(m, (0, -.22, 0), .42, .14, 'luz', 'raiz'); [m.bola((x, -.16, z), .05, 'luz', 'raiz') for x in (-.60, .60) for z in (-.34, .34)]
def e_top(m):
    for x, h, mat in ((-.72, .62, 'plata'), (0, 1.0, 'laton'), (.72, .42, 'cobre')): m.bloque((x, 0, -.95+h/2), (.70, .62, h), mat, 'raiz', .05)
    for x, h, n in ((-.72, .62, 2), (0, 1.0, 1), (.72, .42, 3)): [m.bola((x+(i-(n-1)/2)*.17, -.33, -.95+h*.52), .065, 'luz', 'raiz') for i in range(n)]
    estrella(m, (0, -.02, .50), .48, .18, 'estrella', 'raiz')
def e_amigos(m):
    for x, y, e, sombrero, bufanda, piel in ((-.44, .10, .92, 'morado', 'coral', 'sobre'), (.44, -.14, 1.0, 'mar', 'laton', 'sobre2')):
        m.masa([('e', (x, y, -.80*e), (.50*e, .34*e, .30*e))], sombrero, 'raiz', .03, 4); m.bola((x, y-.02, -.26*e), (.40*e, .38*e, .39*e), piel, 'raiz'); m.aro((x, y, -.58*e), .27*e, .10*e, bufanda, 'raiz', n=28); m.torno([(0, 0), (.62*e, -.02), (.64*e, .04), (.40*e, .10), (.30*e, .34), (.13*e, .68), (0, .80)], sombrero, 'raiz', (x, y, -.06*e), (rad(-8), rad(-7 if x < 0 else 8), 0), 28); m.torno([(.405*e, .085), (.42*e, .12), (.355*e, .24), (.33*e, .22)], bufanda, 'raiz', (x, y, -.06*e), (rad(-8), rad(-7 if x < 0 else 8), 0), 28)
        for s in (-1, 1): m.bola((x+s*.14*e+.02, y-.385*e, -.24*e), (.052*e, .03*e, .075*e), 'tinta', 'raiz')
        m.tubo(curva([(x-.10*e+.02, y-.37*e, -.40*e), (x+.02, y-.39*e, -.45*e), (x+.12*e+.02, y-.37*e, -.40*e)], 7), .026, 'tinta', 'raiz')
def e_competir(m):
    estrella(m, (0, .16, .04), .98, .20, 'laton', 'raiz', puntas=8, hondo=.66)
    for s, punta, cuerpo in ((-1, 'coral', 'madera'), (1, 'cielo', 'madera2')):
        a = V3((-s*.80, -.10-.12*(s > 0), -.84)); b = V3((s*.62, -.10-.12*(s > 0), .66)); m.tubo([tuple(a), tuple(a.lerp(b, .5)), tuple(b)], [.125, .10, .085], cuerpo, 'raiz', lados=16); [m.tubo([tuple(a.lerp(b, t)), tuple(a.lerp(b, t+.05))], .14, 'laton', 'raiz', lados=16) for t in (.16, .30, .92)]; m.bola(tuple(b.lerp(a, -.07)), .25, punta, 'raiz'); m.bola(tuple(a), .15, 'laton', 'raiz')
E = {k[2:]: f for k, f in globals().items() if k.startswith('e_')}
LIGAS = ('chispa', 'vela', 'farol', 'faro', 'estrella', 'aurora')
def emblema(n):
    limpiar(); m = nuevo(); E[n](m); r = m.huesos['raiz']; liga = n in LIGAS; px = 512 if liga else 224; r.rotation_euler = (rad(-5), 0, rad(-13 if liga else -20)); luces(); foto('/tmp/em.png', (0, -12, 1.1), (0, 0, .06 if liga else 0), 36*12/(3.5 if liga else 2.75), px, px, 40); webp('/tmp/em.png', f'{SAL}/{"l" if liga else "i"}-{n}.webp', px)
if __name__ == '__main__':
    for n in sys.argv[1:] or E: emblema(n); print(n, flush=True)
