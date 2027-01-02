"""Partes que comparten los magos: cara con huesos, manos, botas y cinturones."""
from kit import *

def esqueleto(m, cadera=.65, hombro=(.62, .30), cuello=1.0, pierna=.26, codo=.36, abre=.10):
    "hombro=(x, z sobre la cadera); todo cuelga recto hacia abajo cuando los angulos son cero"
    m.hueso('cadera', (0, 0, cadera), 'raiz'); m.hueso('torso', (0, 0, .04), 'cadera'); m.hueso('cabeza', (0, -.03, cuello), 'torso')
    for s, l in ((1, 'I'), (-1, 'D')):   # mira hacia -Y: su izquierda queda en +X
        m.hueso('brazo'+l, (s*hombro[0], 0, hombro[1]), 'torso'); m.hueso('mano'+l, (s*abre, 0, -codo), 'brazo'+l); m.hueso('pierna'+l, (s*pierna, 0, -.02), 'cadera')
def auxiliar(m, h, p=(0, 0, 0), rot=(0, 0, 0), k=1):
    v = enlazar(bpy.data.objects.new('aux', None)); v.location = p; v.rotation_euler = rot; v.scale = (k,)*3; v.parent = m.H(h); return v

class Cara:
    """Centro de la cabeza a 'alto' sobre el cuello y 'k' de tamano. Medidas internas: craneo de .49."""
    def __init__(s, m, alto=.45, k=1.1, adelante=-.02):
        s.m = m; s.k = k; s.o = V3((0, adelante, alto)); s.c = auxiliar(m, 'cabeza', s.o, k=k)
    def hueso(s, n, p, padre='cabeza'):
        q = s.o+V3(p)*s.k if padre == 'cabeza' else V3(p)*s.k; s.m.hueso(n, q, padre); return auxiliar(s.m, n, k=s.k)
    def craneo(s, piel='piel', partes=None, orejas=True, ox=.53):
        b = partes or [('e', (0, 0, .07), (.49, .45, .45)), ('e', (0, -.04, -.20), (.41, .37, .31)), ('e', (.23, -.25, -.13), (.19, .16, .16)), ('e', (-.23, -.25, -.13), (.19, .16, .16))]
        if orejas: b = b+[('e', (q*ox, .01, -.03), (.085, .07, .14)) for q in (-1, 1)]
        s.m.masa(b, piel, s.c, .018, 6, imp=.8)
    def nariz(s, piel='piel', r=.08, y=-.46, z=-.06, ancha=True):
        p = [('e', (0, y-.045, z), (r*1.25, r*1.2, r)), ('c', [(0, y+.05, z+.13), (0, y-.02, z+.03)], [r*.55, r*.85])]
        if ancha: p += [('e', (q*r*.95, y-.01, z-.02), (r*.75, r*.75, r*.62)) for q in (-1, 1)]
        s.m.masa(p, piel, s.c, .012, 4, imp=.8)
    def ojos(s, x=.195, y=-.375, z=.045, r=.155, alto=1.12, iris='iris', pupila=1, mira=(0, 0), parpado='parpado', pestana=None, grande=1):
        m = s.m; ir = s.hueso('iris', (0, 0, 0))
        for q, l in ((1, 'I'), (-1, 'D')):
            cx = q*x; m.bola((cx, y, z), (r, r*.55, r*alto), 'blanco', s.c, imp=1.2); dx, dz = mira[0]*r, mira[1]*r; f = y-r*.55*math.sqrt(max(0, 1-(dx/r)**2-(dz/(r*alto))**2))
            m.bola((cx+dx, f+r*.03, z+dz), (r*.64*grande, r*.13, r*.72*grande), iris, ir, imp=.9); m.bola((cx+dx, f-r*.055, z+dz), (r*.37*pupila*grande, r*.10, r*.44*pupila*grande), 'negro', ir, imp=.7)
            m.bola((cx+dx-r*.24, f-r*.15, z+dz+r*.30), (r*.18, r*.05, r*.20), 'destello', ir, sub=2, imp=.5); m.bola((cx+dx+r*.22, f-r*.14, z+dz-r*.26), (r*.08, r*.04, r*.08), 'destello', ir, sub=2, imp=.4)
            h = s.hueso('parp'+l, (cx, y, z+r*alto*1.07)); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=28, v_segments=20, radius=1); bmesh.ops.bisect_plane(bm, geom=bm.verts[:]+bm.edges[:]+bm.faces[:], plane_co=(0, .12, 0), plane_no=(0, 1, 0), clear_outer=True)
            me = bpy.data.meshes.new('parp'); bm.to_mesh(me); bm.free(); lisa(me); o = enlazar(bpy.data.objects.new('parp', me)); me.materials.append(m.M[parpado]); w = o.modifiers.new('s', 'SOLIDIFY'); w.thickness = .12; w.offset = 1; o.scale = (r*1.05, r*.66, r*alto*1.05); o.location = (0, 0, -r*alto*1.07); o['imp'] = .8; junto(o, h)
            if pestana: m.tubo([(r*1.08*S(a), -r*.60*C(a)-.004, -r*alto*1.07-r*alto*1.07*C(0)*1.0+.0) for a in [-1.35+i*.27 for i in range(11)]], [r*(.05+.09*S(PI*i/10)**.6) for i in range(11)], pestana, h, lados=8, imp=.5)
    def cejas(s, mat='ceja', forma=((.065, -.50, .0), (.20, -.505, .035), (.36, -.40, -.005)), g=(.050, .060, .030), z=.235):
        for q, l in ((1, 'I'), (-1, 'D')):
            c = (q*forma[1][0], forma[1][1], z); h = s.hueso('ceja'+l, c); s.m.mechon([(q*a-c[0], b-c[1], d) for a, b, d in forma], list(g), mat, h, .011, imp=.7)
    def bocas(s, z=-.30, y=-.42, w=.17, lengua=True, sonrisa=.03, mat='boca', dientes=True, lado=0):
        "bocaA: cerrada, bocaB: risa abierta, bocaC: queja. El juego deja visible solo una."
        m = s.m; f = lambda x: y-.02+.55*x*x
        a = s.hueso('bocaA', (0, y, z)); n = 13; m.tubo([(x, f(x)-y-.012, sonrisa*(x/w)**2*1.6-sonrisa*.6+lado*x) for x in [-w*.72+w*1.44*i/(n-1) for i in range(n)]], [.010+.011*S(PI*i/(n-1)) for i in range(n)], mat, a, lados=8, imp=.5)
        b = s.hueso('bocaB', (0, y, z)); pts = lambda g: [('c', [(-w*.72, .020, .035), (0, -.005, -.02), (w*.72, .020, .035)], [(.035*g, .045, .030*g), (w*.58*g, .050, .085*g), (.035*g, .045, .030*g)])]
        m.masa(pts(1), mat, b, .010, 3, imp=.8)
        if dientes: m.bloque((0, -.040, .034), (w*1.18, .034, .050), 'diente', b, .014, imp=.6)
        if lengua: m.bola((0, -.030, -.060), (w*.42, .030, .035), 'lengua', b, sub=2, imp=.5)
        c = s.hueso('bocaC', (0, y, z)); m.masa([('c', [(-w*.5, .01, -.01), (w*.5, .01, .01)], [.045, .045])], mat, c, .010, 2, imp=.5); m.bloque((0, -.026, 0), (w*1.0, .034, .046), 'diente', c, .012, imp=.5)
        return a, b, c
    def pecas(s, mat='peca', y=-.395, z=-.105, x=.27):
        for q in (-1, 1): [s.m.bola((q*(x+dx), y+abs(dx)*.4, z+dz), (.015, .008, .015), mat, s.c, sub=2, imp=.3) for dx, dz in ((-.055, .012), (0, -.022), (.055, .014))]

def puno(m, l, k, mat='guante', mat2='guante2', z=-.30, dedos=3):
    "puno cerrado sobre un eje que va de atras hacia adelante; deja el hueso de la vara puesto"
    s = 1 if l == 'I' else -1; a = auxiliar(m, 'mano'+l, (0, 0, z), k=k)
    ys = (-.135, 0, .135) if dedos == 3 else (-.16, -.053, .053, .16); g = .078 if dedos == 3 else .063
    m.masa([('e', (0, 0, .015), (.145, .205, .165)), ('c', [(0, 0, .22), (0, 0, .05)], [.115, .15])]+[('c', [(s*.085, y, -.045), (s*.055, y, -.165), (-s*.075, y, -.185), (-s*.150, y, -.085), (-s*.120, y, .01)], [g*1.05, g*1.1, g*1.05, g, g*.9]) for y in ys]
        + [('c', [(-s*.05, -.15, .085), (-s*.155, -.175, .01), (-s*.165, -.095, -.085)], [.075, .078, .066])], mat, a, .0135, 2, imp=1.15)
    if mat2: m.masa([('e', (s*.135, 0, .02), (.045, .135, .10))], mat2, a, .012, 3, imp=.6)
    return a
def palma(m, l, k, mat='guante', z=-.30):
    "mano abierta y relajada, con los dedos hacia abajo"
    s = 1 if l == 'I' else -1; a = auxiliar(m, 'mano'+l, (0, 0, z), k=k)
    m.masa([('e', (0, 0, 0), (.095, .165, .155)), ('c', [(0, 0, .22), (0, 0, .05)], [.10, .125])]+[('c', [(0, y, -.10), (s*.015, y*1.45, -.235), (-s*.03, y*1.6, -.335)], [.066, .064, .052]) for y in (-.105, .0, .105)]
        + [('c', [(-s*.02, -.13, .02), (-s*.05, -.235, -.065), (-s*.08, -.255, -.15)], [.062, .060, .048])], mat, a, .0135, 2, imp=1.1)
    return a
def bota(m, l, k=1, cana=.30, mat='cuero', suela='suela', vuelta='crema', pantalon='pantalon', largo=.34, rp=.17, punta=0, z0=-.02):
    "pierna y bota colgando de la cadera; el piso queda en -(z de la cadera)"
    h = 'pierna'+l; s = 1 if l == 'I' else -1; piso = -(m.huesos['cadera'].location.z+m.huesos[h].location.z); a = auxiliar(m, h, (s*.02, 0, piso), (0, 0, s*.16), k)
    m.masa([('c', [(0, 0, 0), (s*.02, 0, piso+cana*k)], [rp*1.15, rp])], pantalon, h, .02, 4, imp=.6)
    m.masa([('c', [(0, .01, cana), (0, .0, .15)], [.165, .17]), ('c', [(0, .03, .12), (0, -.14, .115), (0, -.14-largo*.42, .10+punta)], [(.17, .17, .12), (.19, .19, .125), (.135 if punta else .165, .14, .07 if punta else .105)])], mat, a, .018, 5, imp=.9)
    m.masa([('c', [(0, .05, .035), (0, -.15-largo*.40, .035+punta*.6)], [(.185, .17, .038), (.17 if not punta else .12, .16, .036)])], suela, a, .015, 2, imp=.5)
    if vuelta: m.aro((0, .01, cana+.02), .172, .062, vuelta, a, alto=1.0, n=20, imp=.6)
    return a
