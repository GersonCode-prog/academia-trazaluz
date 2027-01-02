"""Los magos de la Academia Trazaluz. Cada funcion arma un mago completo; 'maestra' es su ropa de nivel 10."""
import sys
from cuerpo import *
COMUN = dict(blanco=tono('#fffdf6', '#e9dff0', '#ffffff', '#b9a5c9', brillo=.8, filo=0), negro=tono('#22101c', '#160a14', '#2e1828', '#100610', brillo=1, filo=0), destello=tono('#ffffff', '#ffffff', '#ffffff', '#ffffff', emite=.9, filo=0),
    diente=tono('#fff8ea', '#efe0cf', '#ffffff', '#c9a99a', brillo=.5, filo=.2), boca=tono('#5a1226', '#4a0e22', '#6a1830', '#2c0614', filo=0), lengua=tono('#f0605e', '#d8484f', '#ff8078', '#a02c3a'),
    oro=tono('#f2b02e', '#bd6a1c', '#ffe27c', '#74350f', brillo=.95, filo=.8), crema=tono('#fff0d2', '#e6c398', '#fffaf0', '#b27a56', filo=.3), suela=tono('#3a2430', '#26161f', '#5a3a49', '#1a0d15'), luz=tono('#ffdf6e', '#ffb93a', '#fff6c2', '#ff9a2a', emite=1, filo=0))

def bruno(maestra=False):
    T = dict(COMUN, piel=tono('#f4ab7c', '#dc7d55', '#ffcba0', '#a8442f', filo=.25), parpado=tono('#e2935f', '#d07c4e', '#f0a878', '#a8442f', filo=.3), pelo=tono('#68306f', '#411d4d', '#99509a', '#250d30', brillo=.35), barba=tono('#743878', '#45204f', '#9a529b', '#250d30', brillo=.3), barba2=tono('#522558', '#33143c', '#753d7a', '#200a29'),
        ceja=tono('#3f1b4a', '#2f1139', '#5f3069', '#1c0824'), hoja=tono('#46a94c', '#1f7a45', '#9edb52', '#0f4434', brillo=.35), hoja2=tono('#86d14b', '#45a048', '#dcf573', '#1a5a36', brillo=.35), hoja3=tono('#23804c', '#12563f', '#57bb5a', '#0a3330', brillo=.3), nervio=tono('#dcf28e', '#b9e066', '#f4ffb8', '#6fae48', filo=0),
        tela=tono('#f4b94f', '#cc7a30', '#ffe08c', '#8a4722', filo=.4), guante=tono('#c2602a', '#86381b', '#ef9244', '#521d10', brillo=.3), guante2=tono('#f0a63c', '#cf7424', '#ffd06a', '#8a3f14', brillo=.3), cuero=tono('#8f4a2e', '#5d2b1f', '#c87a45', '#35140f', brillo=.35), cuero2=tono('#5f3123', '#3d1b17', '#8f5233', '#240d0d', brillo=.3),
        pantalon=tono('#37566f', '#22344f', '#557d93', '#151f36'), madera=tono('#a9643a', '#6c351e', '#e09a58', '#42200f', filo=.6), iris=tono('#9a5526', '#5f2c15', '#e0954a', '#3a160c', brillo=.9, filo=0), peca=tono('#c9683f', filo=0), bulbo=tono('#ffe27a', '#ffae3c', '#fffbd0', '#ff8f2a', emite=1, filo=0), petalo=tono('#ff8f6b', '#e2545a', '#ffc79a', '#a32e44'), corteza=tono('#7a4a33', '#4c2a22', '#b57a4b', '#2d1513', filo=.7))
    if maestra: T.update(pelo=tono('#3f8f5a', '#1f5c48', '#8fd66a', '#0f3a34', brillo=.35), barba=tono('#57ab5e', '#27704c', '#b4e874', '#0f3a34', brillo=.3), barba2=tono('#2c7a50', '#175042', '#5cb466', '#0b2f2c'), ceja=tono('#1d5a42', '#123f34', '#3c8a58', '#0a2824'), tela=tono('#f7e7c0', '#d3a871', '#fffbe6', '#96683f', filo=.4), guante=tono('#6a4a8f', '#3f2a66', '#9c7cc4', '#221340', brillo=.3), guante2=tono('#c99af0', '#9366cf', '#ecd0ff', '#56348f'), bulbo=tono('#ffb7e2', '#ff6fb7', '#fff0fb', '#e0489a', emite=1, filo=0), iris=tono('#6fbf3a', '#2f7a35', '#c9f56a', '#1a4a2a', brillo=.9, filo=0))
    m = Modelo('bruno', T); esqueleto(m, .60, (.80, .84), 1.02, .30, .40, .10); R = random.Random(4)
    for l in 'ID': bota(m, l, 1.18, .28, rp=.21)
    # tronco: barril ancho arriba, faldon corto y cinturon de herramientas
    m.masa([('e', (0, .02, .30), (.60, .48, .36)), ('e', (0, .03, .66), (.76, .50, .38)), ('e', (0, .03, .90), (.58, .40, .24))], 'tela', 'torso', .026, 6, imp=.8)
    m.torno([(.60, -.20), (.655, -.205), (.665, -.17), (.60, .02), (.57, .16), (.50, .16), (.50, -.10)], 'tela', 'torso', esc=(1, .84, 1), imp=.7)
    for i in range(18): a = 2*PI*i/18; m.bloque((.650*C(a), .650*.84*S(a), -.15), (.15, .035, .15), 'crema', 'torso', .012, (0, PI/4, a+PI/2), 2, imp=.35)
    m.torno([(.60, .05), (.635, .06), (.635, .205), (.60, .215)], 'cuero2', 'torso', esc=(1, .85, 1), imp=.6); m.bloque((0, -.545, .13), (.25, .05, .21), 'oro', 'torso', .035, imp=.7); m.hoja((0, -.58, .05), (0, 0, 1), (0, -1, 0), .17, .13, 'hoja3', 'torso', .0, .1, .02, imp=.5)
    for x, mat in ((.40, 'bulbo'), (-.42, 'hoja2')): m.masa([('e', (x, -.47, -.03), (.105, .095, .12))], mat, 'torso', .014, 3, imp=.6); m.torno([(.052, .0), (.060, .02), (.052, .08), (.02, .085)], 'cuero', 'torso', (x, -.47, .075), imp=.4)
    # manto de hojas: dos vueltas que salen del cuello y tapan los hombros
    for fila, (n, lar, an, r, z, mats) in enumerate(((10, .84, .60, .30, 1.10, ('hoja3', 'hoja')), (8, .60, .46, .24, 1.20, ('hoja', 'hoja2')))):
        for i in range(n):
            a = 2*PI*(i+.5*(fila == 0))/n; lado = abs(C(a))**1.3; d = V3((C(a), S(a), 0)); cae = -1.05+.34*lado
            m.hoja((d.x*r*1.25, d.y*r, z-.10*(1-lado)), (d.x*(.55+.40*lado), d.y*.62, cae), (d.x*.95, d.y*.75, .75), lar*(1-.16*(1-lado)), an, mats[i % 2], 'torso', .26, .20, .05, 'nervio', imp=.9)
    for x in (-.13, .13): m.bola((x, -.56, .84), .088, 'crema', 'torso', imp=.6)
    m.tubo([(-.13, -.57, .84), (0, -.60, .81), (.13, -.57, .84)], .026, 'crema', 'torso', lados=8, imp=.4)
    # brazos: manga abombada, hombrera de hojas, guantes de jardin enormes
    for s, l in ((1, 'I'), (-1, 'D')):
        b = 'brazo'+l; h = 'mano'+l
        m.masa([('c', [(0, 0, .02), (s*.07, 0, -.20), (s*.10, 0, -.40)], [.23, .25, .20])], 'tela', b, .022, 5, imp=.7)
        m.torno([(.20, -.20), (.235, -.17), (.285, .03), (.335, .07), (.345, .105), (.30, .115), (.22, .06)], 'guante', h, imp=.7); m.aro((0, 0, .085), .315, .030, 'guante2', h, n=24, imp=.5); m.torno([(.225, -.155), (.245, -.15), (.245, -.085), (.225, -.08)], 'cuero2', h, imp=.5); m.bloque((s*.0, -.245, -.118), (.09, .03, .09), 'oro', h, .014, imp=.4)
        puno(m, l, 1.52, z=-.36)
    vara_bruno(m, maestra); cabeza_bruno(m, maestra, R); return m
def vara_bruno(m, maestra):
    m.hueso('vara', (0, 0, -.50), 'manoD'); v = auxiliar(m, 'vara', (.05, 0, 0), (rad(90), 0, 0))
    eje = lambda z: (.035*S(z*3.1), .035*C(z*2.6), z)
    m.masa([('c', [eje(-1.05+i*.17) for i in range(13)], [.055+.030*(i/12)+.018*(i % 3 == 0) for i in range(13)])], 'corteza', v, .017, 2, imp=1)
    for k in range(4):   # raices que abrazan el bulbo
        a = 2*PI*k/4+.5; m.mechon([(.05*C(a), .05*S(a), .92), (.20*C(a+.3), .20*S(a+.3), 1.10), (.25*C(a+.7), .25*S(a+.7), 1.34), (.13*C(a+1.1), .13*S(a+1.1), 1.58)], [.075, .060, .045, .018], 'corteza', v, .015, imp=.8)
    m.bola((0, 0, 1.30), (.175, .175, .215), 'bulbo', v, imp=1); m.hoja((.05, 0, .80), (.8, -.2, .5), (-.3, -.6, .6), .32, .20, 'hoja2', v, .25, .25, .03, 'nervio', imp=.7); m.hoja((-.04, .02, .62), (-.8, -.2, .35), (.3, -.6, .6), .26, .17, 'hoja', v, .25, .25, .03, 'nervio', imp=.6)
    if maestra:
        for k in range(5): a = 2*PI*k/5; m.hoja((.10*C(a), .10*S(a), 1.06), (C(a), S(a), .55), (-.4*C(a), -.4*S(a), 1), .36, .24, 'petalo', v, .30, .2, .03, imp=.8)
def cabeza_bruno(m, maestra, R):
    f = Cara(m, .52, 1.20, -.06); f.craneo(partes=[('e', (0, 0, .07), (.49, .45, .45)), ('e', (0, -.04, -.20), (.41, .37, .31)), ('e', (.23, -.25, -.13), (.19, .16, .16)), ('e', (-.23, -.25, -.13), (.19, .16, .16)), ('c', [(-.30, -.33, .19), (0, -.40, .17), (.30, -.33, .19)], [.07, .085, .07])])
    f.nariz(r=.085); f.ojos(mira=(.06, -.02)); f.cejas('ceja', ((.06, -.505, -.035), (.20, -.515, .030), (.37, -.41, .0)), (.055, .066, .030), .225); f.pecas(); c = f.c
    for s in (-1, 1): m.bola((s*.545, -.045, -.03), (.035, .03, .075), 'parpado', c, sub=2, imp=.4)
    f.bocas(-.315, -.455, .17, sonrisa=.035, lado=.05)
    # barba: base y dos capas de mechones gruesos
    pt = []
    for s in (-1, 1): pt += [('c', [(s*.475, -.06, .10), (s*.46, -.13, -.10), (s*.37, -.23, -.28)], [.055, .095, .13]), ('e', (s*.20, -.31, -.44), (.18, .14, .12))]
    m.masa(pt+[('e', (0, -.20, -.40), (.38, .22, .18)), ('e', (0, -.35, -.47), (.17, .11, .10))], 'barba', c, .018, 4)
    def mec(x, y, z, l, t, r, mat, sale): m.mechon([(x, y, z), (x+t*.25, y-sale, z-l*.38), (x+t*.95, y-sale*1.05, z-l*.74), (x+t*1.9, y-sale*.35, z-l)], [r*.92, r, r*.62, r*.12], mat, c, .016, imp=.8)
    for x, l, t, r in ((-.43, .34, -.07, .10), (-.25, .52, -.07, .13), (.0, .60, .03, .14), (.25, .50, .08, .13), (.43, .33, .08, .10)): mec(x, -.12-.12*(1-abs(x)*2), -.31+abs(x)*.25, l, t, r, 'barba2', .06)
    for x, l, t, r in ((-.37, .30, -.09, .115), (-.145, .44, -.05, .135), (.12, .50, .06, .140), (.36, .30, .10, .115)): mec(x, -.27+.22*abs(x), -.33+abs(x)*.22, l, t, r, 'barba', .10)
    for s in (-1, 1): m.mechon([(s*.035, -.505, -.155), (s*.15, -.515, -.190), (s*.28, -.445, -.155), (s*.37, -.36, -.060)], [.062, .074, .052, .014], 'barba', c, .012, imp=.8)
    # copa de rizos y banda con hojas
    L = [(-.41, -.18, .45, .17), (-.22, -.33, .50, .18), (.02, -.37, .53, .19), (.25, -.30, .50, .18), (.43, -.15, .43, .165), (-.49, .03, .20, .17), (.49, .04, .20, .17), (-.35, .00, .58, .21), (-.10, -.13, .69, .23), (.18, -.10, .68, .22), (.38, .03, .56, .20), (-.20, .18, .68, .22), (.10, .16, .74, .23), (.30, .24, .58, .21), (-.42, .24, .36, .21), (.44, .26, .32, .20), (-.25, .42, .38, .22), (.05, .46, .42, .23), (.28, .44, .26, .21), (-.44, .26, .06, .17), (.45, .27, .02, .17), (0, .46, .08, .24), (-.25, .40, .0, .20), (.25, .40, -.02, .20)]
    for i, (x, y, z, r) in enumerate(L): m.rizo((x, y, z), r, 'pelo', c, (x*1.3, y-.50, z*.55-.05) if y < .1 else (x, y, z*.6), i*1.7, 1 if i % 2 else -1, .17, imp=.95)
    m.bola((0, .06, .14), (.49, .44, .47), 'pelo', c, imp=.3); q = rad(-9)
    m.aro((0, -.01, .275), .515, .066, 'hoja3', c, (q, 0, 0), .49, 40, imp=.7)
    for i in range(15): t = -1.5+i*.2143; m.bola((.583*S(t), -.012-.556*C(t)*C(q), .275-.556*C(t)*S(q)), (.032, .013, .014), 'nervio', c, (0, 0, t), 2, imp=.3)
    for d, n, l, w, mat in (((.45, -.25, .85), (.5, -.85, .1), .40, .23, 'hoja2'), ((.95, -.25, .25), (.3, -.9, .2), .34, .20, 'hoja')): m.hoja((.47, -.30, .30), d, n, l, w, mat, c, .25, .3, .03, 'nervio')
    if maestra:   # astas de rama, flores en la barba
        for s in (-1, 1):
            m.mechon([(s*.30, .02, .62), (s*.52, .03, .90), (s*.62, .0, 1.18), (s*.52, -.06, 1.42)], [.075, .062, .050, .016], 'corteza', c, .016); m.mechon([(s*.55, .03, .96), (s*.78, -.02, 1.08), (s*.90, -.06, 1.26)], [.052, .042, .014], 'corteza', c, .015); m.mechon([(s*.60, .0, 1.15), (s*.44, -.04, 1.24)], [.040, .013], 'corteza', c, .014)
            for p, d in (((s*.86, -.06, 1.20), (s*.8, -.3, .5)), ((s*.52, -.06, 1.40), (s*.1, -.4, .9)), ((s*.70, .0, 1.04), (s*.5, -.6, .4))): m.hoja(p, d, (0, -.9, .4), .24, .17, 'hoja2', c, .2, .2, .03, 'nervio', imp=.6)
        for x, y, z, r in ((-.30, -.44, -.47, .085), (.14, -.50, -.60, .10), (.36, -.38, -.42, .07), (-.10, -.47, -.78, .07)):
            for k in range(5): a = 2*PI*k/5+x*9; m.bola((x+r*.85*C(a), y-.01, z+r*.85*S(a)), (r*.60, r*.28, r*.60), 'petalo' if x < .2 else 'crema', c, sub=2, imp=.45)
            m.bola((x, y-.035, z), r*.42, 'oro', c, sub=2, imp=.4)

# ---------- Adornos ----------
def estrella(m, p, r, g, mat, h, rot=(0, 0, 0), puntas=5, hondo=.48, imp=1):
    V = [(0, -g, 0), (0, g, 0)]+[((r if i % 2 == 0 else r*hondo)*S(PI*i/puntas), 0, (r if i % 2 == 0 else r*hondo)*C(PI*i/puntas)) for i in range(puntas*2)]; n = puntas*2
    me = bpy.data.meshes.new('estrella'); me.from_pydata(V, [], [(0, 2+i, 2+(i+1) % n) for i in range(n)]+[(1, 2+(i+1) % n, 2+i) for i in range(n)]); lisa(me, False); o = enlazar(bpy.data.objects.new('estrella', me)); me.materials.append(m.M[mat]); o.location = p; o.rotation_euler = rot; o['imp'] = imp; o['duro'] = 1
    b = o.modifiers.new('b', 'BEVEL'); b.width = r*.07; b.segments = 2; return junto(o, m.H(h))
def rayo(m, p, t, mat, h, rot=(0, 0, 0), imp=1):
    P = [(.10, 1), (.52, 1), (.22, .30), (.55, .30), (-.25, -1), (-.02, -.06), (-.38, -.06)]; n = len(P); V = [(x*t, y*t*.10, z*t) for y in (-1, 1) for x, z in P]; F = [tuple(range(n))[::-1], tuple(range(n, 2*n))]+[(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]
    me = bpy.data.meshes.new('rayo'); me.from_pydata(V, [], F); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); lisa(me, False); o = enlazar(bpy.data.objects.new('rayo', me)); me.materials.append(m.M[mat]); o.location = p; o.rotation_euler = rot; o['imp'] = imp; o['duro'] = 1; b = o.modifiers.new('b', 'BEVEL'); b.width = t*.05; b.segments = 2; return junto(o, m.H(h))
def luna(m, p, r, g, mat, h, rot=(0, 0, 0), abre=2.35, imp=1, plano=.5):
    v = auxiliar(m, h, p, rot); n = 15; A = [-abre+2*abre*i/(n-1) for i in range(n)]; return m.masa([('c', [(r*S(a), 0, -r*C(a)) for a in A], [(g*(.10+.95*C(a/abre*PI/2)**.8), g*plano*(.15+.9*C(a/abre*PI/2)), g*(.10+.95*C(a/abre*PI/2)**.8)) for a in A])], mat, v, .016, 3, imp=imp)
def lazo(m, p, k, mat, h, rot=(0, 0, 0), imp=1):
    v = auxiliar(m, h, p, rot, k); m.masa([('c', [(0, 0, 0), (s*.20, -.01, .07), (s*.34, 0, .09)], [.05, .11, .15]) for s in (-1, 1)]+[('c', [(0, 0, 0), (s*.10, 0, -.17), (s*.17, 0, -.30)], [.04, .06, .075]) for s in (-1, 1)], mat, v, .017, 3, imp=imp); m.bola((0, -.05, 0), (.075, .065, .08), mat, v, sub=2, imp=.5)
def concha(m, p, k, mat, h, rot=(0, 0, 0), n=7, imp=1):
    v = auxiliar(m, h, p, rot, k); m.masa([('c', [(0, 0, 0), (.17*S(a), -.05, .17*C(a)), (.34*S(a), -.01, .34*C(a))], [.05, .055, .062]) for a in [-1.15+2.3*i/(n-1) for i in range(n)]]+[('e', (0, 0, -.02), (.12, .05, .06))], mat, v, .0125, 1, imp=imp)

# ---------- Tadeo: alto, flaco, todo sopla hacia un lado ----------
def tadeo(maestra=False):
    T = dict(COMUN, piel=tono('#f6bd95', '#dd8a68', '#ffdcb8', '#a84c3c', filo=.25), parpado=tono('#e8a27c', '#d48663', '#f6ba94', '#a84c3c', filo=.3), pelo=tono('#2b7fd4', '#1b4a9a', '#5cc6f2', '#102c66', brillo=.4), pelo2=tono('#1f63b6', '#153c82', '#3f9fe2', '#0d2456', brillo=.35), ceja=tono('#1d4f97', '#163a73', '#2d6fbd', '#0c2149'),
        capa=tono('#8fa6bd', '#56698c', '#cfe0ea', '#2c3858', filo=.5), forro=tono('#f2c14e', '#cf8730', '#ffe493', '#8a4f1c'), tunica=tono('#6b3b6e', '#42244e', '#955a93', '#241231'), pantalon=tono('#3b3357', '#272140', '#564b7a', '#151129'), cuero=tono('#33456b', '#1f2b49', '#5270a0', '#101830', brillo=.4), guante=tono('#f5efe2', '#c9bfc4', '#ffffff', '#8a7f97'), viento=tono('#d8f3ff', '#9fdcf5', '#ffffff', '#5aa9d6', emite=.35, filo=0), iris=tono('#3f9fb0', '#1d5f7d', '#8fe3dc', '#0f3550', brillo=.9, filo=0), madera=tono('#4a5a80', '#2f3b5c', '#7089b5', '#1a2340', filo=.6))
    if maestra: T.update(pelo=tono('#eef3ff', '#a9b6e8', '#ffffff', '#5d68ab', brillo=.4), pelo2=tono('#c3cdf5', '#8793d2', '#eaf0ff', '#4a5596'), ceja=tono('#8c98d6', '#6a76ba', '#b4bef0', '#3f4888'), capa=tono('#2b2f66', '#181a42', '#4d57a6', '#0b0c26', filo=.6), forro=tono('#ffd23f', '#f09a1e', '#fff39a', '#a8600f', emite=.25), tunica=tono('#3f4796', '#272c66', '#6670cc', '#14173c'), viento=tono('#ffe85a', '#ffc22e', '#fffbc4', '#f09a1e', emite=.9, filo=0), iris=tono('#ffcf3a', '#f08a1c', '#fff3a0', '#a8500f', emite=.5, brillo=.9, filo=0))
    m = Modelo('tadeo', T); esqueleto(m, .98, (.36, .60), .76, .15, .42, .05)
    for l in 'ID': bota(m, l, .80, .50, vuelta='capa', rp=.105, punta=.13, largo=.46)
    m.masa([('c', [(0, 0, .0), (0, 0, .22), (0, .0, .56)], [(.23, .18, .16), (.20, .165, .16), (.30, .21, .15)])], 'tunica', 'torso', .02, 5); m.torno([(.235, -.26), (.27, -.265), (.275, -.24), (.225, .02), (.20, .06), (.17, .05)], 'tunica', 'torso', esc=(1, .84, 1), imp=.6); m.aro((0, 0, .07), .222, .034, 'cuero', 'torso', (0, rad(7), 0), .185, 28, 1.5, imp=.5); m.bloque((.03, -.20, .07), (.11, .04, .11), 'oro', 'torso', .02, (0, rad(7), 0), imp=.4)
    # cuello de embudo, abierto hacia el viento
    m.lamina(lambda u, v: ((.20+.24*v**1.4)*C(2*PI*u), .02+(.18+.20*v**1.4)*S(2*PI*u), .60+.30*v+.16*v*C(2*PI*u)+.05*v*S(6*PI*u)), 32, 6, 'forro', 'torso', .05, True, imp=.9)
    # capa: corta a su derecha, larga y en punta a su izquierda
    m.hueso('capa', (0, .06, .66), 'torso')
    def capa(u, v):
        a = -PI*.5-PI*.86+PI*1.72*u+PI; lado = .5+.5*C(a); largo = .46+.86*lado**1.6; r = .27+(.20+.30*lado)*v**.8+.035*v*S(u*PI*9); return (r*1.08*C(a)+.10*v*v*lado, -.06+r*S(a), .02-largo*v+.06*(1-v))
    m.lamina(capa, 56, 18, 'capa', 'capa', .045, imp=1.3); m.tubo([tuple(V3(capa(u, 1))+V3((0, 0, .0))) for u in [i/44 for i in range(45)]], .030, 'forro', 'capa', lados=8, imp=.7)
    def sobre(u, v, e=.034): p = V3(capa(u, v)); q = p-V3((0, -.06, p.z)); q.normalize(); return tuple(p+q*e)
    for cu, cv, t in ((.50, .62, 1), (.77, .55, .85), (.24, .52, .62)): m.tubo([sobre(cu+.085*t*(1-i/20)*C(i*.50), cv+.19*t*(1-i/20)*S(i*.50)) for i in range(19)]+[sobre(cu+.06*t, cv+.24*t), sobre(cu+.13*t, cv+.25*t)][:0], .017, 'viento', 'capa', lados=8, imp=.5)
    for s, l in ((1, 'I'), (-1, 'D')):
        b = 'brazo'+l; h = 'mano'+l; m.masa([('c', [(0, 0, .0), (s*.03, 0, -.22), (s*.05, 0, -.42)], [.135, .110, .105])], 'tunica', b, .016, 4, imp=.7); m.torno([(.095, .02), (.20, -.24), (.215, -.245), (.215, -.215), (.125, .04)], 'tunica', h, imp=.6); m.aro((0, 0, -.235), .207, .024, 'forro', h, n=22, imp=.5); m.masa([('c', [(0, 0, -.05), (0, 0, -.34)], [.085, .075])], 'guante', h, .014, 3, imp=.5); puno(m, l, .98, 'guante', None, -.44)
    # vara: veleta con copas que giran
    m.hueso('vara', (0, 0, -.50), 'manoD'); v = auxiliar(m, 'vara', (.03, 0, 0), (rad(90), 0, 0)); m.torno([(.0, -1.15), (.045, -1.12), (.034, -1.0), (.034, 1.18), (.0, 1.19)], 'madera', v, n=14, imp=.8); [m.torno([(.036, z-.04), (.062, z-.03), (.062, z+.03), (.036, z+.04)], 'oro', v, n=18, imp=.4) for z in (-.34, .34, 1.02)]
    m.bloque((.04, 0, .84), (.56, .035, .05), 'oro', v, .012, imp=.4); m.bloque((.36, 0, .84), (.20, .05, .20), 'oro', v, .012, (0, PI/4, 0), imp=.4); [m.bloque((-.28-.07*i, 0, .84), (.05, .035, .26-.05*i), 'viento', v, .010, (0, -.5, 0), imp=.4) for i in range(3)]
    m.hueso('gira', (0, -1.20, 0), 'vara'); g = auxiliar(m, 'gira', (.03, 0, 0), (rad(90), 0, 0)); m.bola((0, 0, .05), (.085, .085, .10), 'oro', g, imp=.5)
    for k in range(3):
        a = 2*PI*k/3; q = auxiliar(m, g, (0, 0, .03), (0, 0, a)); m.tubo([(0, 0, 0), (.15, 0, 0), (.32, 0, 0)], .020, 'oro', q, lados=8, imp=.3); m.torno([(.0, -.14), (.09, -.12), (.145, -.05), (.155, .03), (.135, .035), (.12, -.04), (.07, -.095), (.0, -.11)], 'viento' if maestra else ('pelo' if k else 'forro'), q, (.36, 0, 0), (rad(90), 0, 0), 20, imp=.6)
    # cabeza
    f = Cara(m, .50, 1.08, -.04); c = f.c; f.craneo(partes=[('e', (0, 0, .07), (.45, .43, .44)), ('e', (0, -.06, -.20), (.34, .33, .29)), ('c', [(0, -.12, -.30), (0, -.17, -.43)], [.20, .105]), ('e', (.19, -.25, -.11), (.15, .14, .14)), ('e', (-.19, -.25, -.11), (.15, .14, .14))], ox=.475)
    m.masa([('c', [(0, -.42, .07), (0, -.49, -.05), (.0, -.535, -.075)], [.038, .050, .046])], 'piel', c, .011, 3, imp=.6); f.ojos(x=.18, y=-.365, z=.055, r=.135, alto=1.10, mira=(.10, .0)); f.cejas('ceja', ((.055, -.475, -.02), (.18, -.49, .035), (.34, -.39, .03)), (.026, .036, .014), .235); f.bocas(-.265, -.415, .135, sonrisa=.03, lado=.12)
    m.aro((.485, -.02, -.22), .062, .020, 'oro', c, (0, rad(90), 0), n=18, imp=.5)
    m.bola((0, .07, .15), (.475, .43, .43), 'pelo2', c, imp=.5); m.hueso('pelo', f.o+V3((0, .05, .30))*f.k, 'cabeza'); p = auxiliar(m, 'pelo', (0, 0, 0), k=f.k); b0 = V3((0, .05, .30))
    def me(pts, rs, mat='pelo', imp=1): m.mechon([tuple(V3(q)-b0) for q in curva(pts, 9)], [lerpl(rs, i/8) for i in range(9)], mat, p, .017, imp=imp)
    # de atras hacia adelante: todo peinado por el viento hacia su izquierda y arriba
    me([(-.30, .25, .05), (.05, .46, .20), (.45, .40, .40), (.86, .28, .52)], [.14, .20, .16, .02], 'pelo2'); me([(-.20, .32, -.14), (.12, .46, -.02), (.50, .36, .08), (.80, .22, .12)], [.12, .16, .12, .02], 'pelo2'); me([(-.42, .10, .22), (-.15, .25, .62), (.35, .25, .86), (.92, .10, .98)], [.14, .24, .20, .02]); me([(-.44, -.06, .30), (-.22, -.06, .70), (.28, -.05, .98), (.88, -.12, 1.22)], [.13, .25, .22, .02]); me([(-.44, -.16, .22), (-.30, -.36, .52), (.12, -.44, .78), (.66, -.38, .96)], [.10, .20, .20, .02])
    me([(-.36, -.30, .30), (-.10, -.47, .44), (.24, -.46, .58), (.62, -.34, .62)], [.07, .125, .13, .015], 'pelo', .8); me([(-.455, -.10, .22), (-.48, -.16, .02), (-.45, -.20, -.16)], [.10, .065, .012], 'pelo2', .5); me([(.40, -.16, .34), (.50, -.12, .12), (.53, -.16, -.10)], [.12, .075, .012], 'pelo2', .5)
    if maestra:
        for s in (-1, 1): rayo(m, (s*.46, .02, .74), .30, 'viento', 'torso', (0, s*.55, 0), .8)
        rayo(m, tuple(V3((-.20, -.42, .74))-b0), .24, 'viento', p, (0, -.35, .2), .8); rayo(m, tuple(V3((-.44, -.12, .78))-b0), .28, 'viento', p, (0, -.75, .4), .8)
    return m
def lerpl(v, t):
    x = t*(len(v)-1); i = min(int(x), len(v)-2); return v[i]+(v[i+1]-v[i])*(x-i)

# ---------- Coralia: redonda como ola y espuma ----------
def coralia(maestra=False):
    T = dict(COMUN, piel=tono('#a5623f', '#7b3f2e', '#cf8a5c', '#4a1f1c', filo=.3), parpado=tono('#8d4f35', '#733b2a', '#ab6a48', '#4a1f1c', filo=.3), pelo=tono('#f2679a', '#b93a7e', '#ffa9b8', '#74205a', brillo=.35), ceja=tono('#8e2c5e', '#6a1f49', '#b04478', '#42102e'), abrigo=tono('#1fa39a', '#0f6672', '#5ee0c2', '#083a48', filo=.5), coral=tono('#ff7f5c', '#db4a4c', '#ffb48a', '#8f2438', filo=.5), blusa=tono('#fff3dc', '#e3c6a8', '#fffdf4', '#a97f66'), guante=tono('#fff3dc', '#dcc0b4', '#ffffff', '#9a7a7e'), pantalon=tono('#14596a', '#0c3a4c', '#22808c', '#06222f'), cuero=tono('#c9583f', '#8c3030', '#f08a5c', '#4f161c', brillo=.4), perla=tono('#fdf0f6', '#d9bfe0', '#ffffff', '#a088b8', brillo=1, filo=0), iris=tono('#2fc2b4', '#0f7f88', '#9af5dc', '#084a58', brillo=.9, filo=0), madera=tono('#2f8f8c', '#1a5c66', '#63ccb8', '#0c3540', filo=.6), agua=tono('#8ff2e8', '#4fd0e0', '#e0fffa', '#2f9cc8', emite=.7, filo=0), labio=tono('#c2405a', '#98284a', '#e8687a', '#5f1230'))
    if maestra: T.update(pelo=tono('#3fc8d8', '#1f7fb4', '#a4f7ea', '#124a80', brillo=.4), ceja=tono('#1f6f96', '#154e70', '#3a97ba', '#0a2f48'), abrigo=tono('#fbeef4', '#d3b2d4', '#ffffff', '#8f6a9c', filo=.4), coral=tono('#f4b63e', '#cc7a24', '#ffe590', '#7e430f', brillo=.8), blusa=tono('#ff8a9c', '#d8507a', '#ffc0c0', '#8a2450'), pantalon=tono('#7a5aa8', '#503a7c', '#a684d0', '#2c1d4a'), madera=tono('#f4b63e', '#b8691c', '#ffe590', '#74400f', brillo=.8), agua=tono('#ffb3d9', '#ff7cb8', '#fff0f8', '#d84a94', emite=.8, filo=0), iris=tono('#ff8fb0', '#d04a86', '#ffd0dc', '#7a1f50', brillo=.9, filo=0))
    m = Modelo('coralia', T); esqueleto(m, .66, (.37, .60), .74, .17, .35, .07)
    for l in 'ID': bota(m, l, .92, .34, rp=.125, largo=.36)
    m.hueso('falda', (0, 0, .06), 'cadera')
    def campana(r0, r1, z0, z1, ondas, g): return lambda u, v: ((r0+(r1-r0)*v**.75)*(1+.05*v*C(2*PI*u*ondas))*C(2*PI*u), .92*(r0+(r1-r0)*v**.75)*(1+.05*v*C(2*PI*u*ondas))*S(2*PI*u), z0+(z1-z0)*v**1.25+g*v*v*C(2*PI*u*ondas))
    e1 = campana(.24, .66, .02, -.40, 9, .035); e2 = campana(.25, .55, .07, -.20, 9, .030); m.lamina(e1, 72, 10, 'coral', 'falda', .05, True, imp=1); m.lamina(e2, 72, 10, 'abrigo', 'falda', .05, True, imp=1)
    for i in range(18): u = (i+.0)/18; p = e2(u, 1); m.bola((p[0]*1.02, p[1]*1.02, p[2]-.02), .040, 'perla', 'falda', sub=2, imp=.35)
    m.masa([('c', [(0, 0, .08), (0, 0, .28), (0, -.01, .52)], [(.235, .19, .14), (.25, .20, .15), (.31, .225, .15)])], 'abrigo', 'torso', .019, 5); m.masa([('c', [(0, -.15, .22), (0, -.175, .50)], [(.10, .09, .10), (.17, .09, .10)])], 'blusa', 'torso', .016, 3, imp=.5); m.aro((0, 0, .09), .250, .038, 'cuero', 'torso', ry=.205, n=28, alto=1.3, imp=.5)
    m.masa([('c', [(s*.06, -.14, .66), (s*.24, -.19, .55), (s*.17, -.235, .40)], [(.06, .05, .06), (.085, .045, .10), (.03, .03, .05)]) for s in (-1, 1)], 'coral', 'torso', .014, 3, imp=.7); concha(m, (0, -.285, .47), .42, 'oro', 'torso', (0, 0, 0), imp=.7)
    for s, l in ((1, 'I'), (-1, 'D')):
        b = 'brazo'+l; h = 'mano'+l; m.masa([('e', (s*.05, 0, -.02), (.20, .19, .18)), ('c', [(s*.03, 0, -.1), (s*.07, 0, -.35)], [.13, .095])], 'abrigo', b, .017, 4, imp=.8); m.aro((s*.055, 0, -.155), .125, .034, 'coral', b, n=20, imp=.5); m.torno([(.095, .03), (.12, -.10), (.185, -.20), (.20, -.20), (.19, -.16), (.13, .04)], 'coral', h, imp=.6); m.masa([('c', [(0, 0, -.06), (0, 0, -.28)], [.080, .078])], 'guante', h, .014, 3, imp=.5)
        puno(m, l, .98, 'guante', None, -.38) if l == 'D' else palma(m, l, .98, 'guante', -.38)
    # vara: cresta de ola con una perla encendida
    m.hueso('vara', (0, 0, -.44), 'manoD'); v = auxiliar(m, 'vara', (.03, 0, 0), (rad(90), 0, 0)); m.masa([('c', [(.03*S(z*4), 0, z) for z in [-.95+.16*i for i in range(12)]], [.042+.016*(i/11) for i in range(12)])], 'madera', v, .014, 2, imp=.8); m.torno([(.05, .70), (.095, .72), (.095, .80), (.05, .82)], 'oro', v, n=18, imp=.4)
    m.mechon(curva([(0, 0, .78), (-.24, 0, 1.02), (-.20, 0, 1.40), (.12, 0, 1.56), (.34, 0, 1.36), (.24, 0, 1.20)], 14), [lerpl([.085, .115, .105, .085, .055, .018], i/13) for i in range(14)], 'madera', v, .015); m.mechon(curva([(.02, 0, .80), (.22, 0, .92), (.34, 0, 1.06)], 7), [.06, .07, .065, .055, .04, .028, .012], 'madera', v, .014, imp=.7); m.bola((.03, 0, 1.20), .155, 'agua', v, imp=1); [m.bola(p, r, 'perla', v, sub=2, imp=.4) for p, r in (((-.33, 0, 1.22), .05), ((-.10, 0, 1.64), .045), ((.28, 0, 1.56), .038))]
    # cabeza
    f = Cara(m, .47, 1.08, -.04); c = f.c; f.craneo(); m.masa([('e', (0, -.50, -.055), (.075, .065, .055)), ('e', (.055, -.465, -.07), (.045, .045, .038)), ('e', (-.055, -.465, -.07), (.045, .045, .038))], 'piel', c, .011, 3, imp=.6); f.ojos(x=.20, y=-.37, z=.045, r=.158, alto=1.14, pestana='ceja', mira=(.0, .03)); f.cejas('ceja', ((.08, -.50, .0), (.21, -.505, .045), (.35, -.40, .015)), (.026, .036, .016), .26); f.bocas(-.265, -.44, .16, sonrisa=.05, mat='labio')
    for s in (-1, 1): m.bola((s*.53, -.03, -.19), .05, 'perla', c, sub=2, imp=.4)
    m.hueso('pelo', f.o+V3((0, .10, .20))*f.k, 'cabeza'); p = auxiliar(m, 'pelo', (0, 0, 0), k=f.k); b0 = V3((0, .10, .20)); R = random.Random(8); m.bola(tuple(V3((0, .10, .14))-b0), (.52, .46, .48), 'pelo', p, imp=.3)
    L = [(-.34, -.30, .44, .20), (-.08, -.40, .50, .20), (.20, -.37, .48, .20), (.43, -.22, .38, .20), (-.52, -.10, .26, .22), (.56, -.06, .18, .22), (-.58, .02, -.06, .23), (.60, .04, -.12, .24), (-.60, .10, -.38, .22), (.60, .12, -.46, .23), (-.46, .02, .58, .25), (-.14, -.14, .74, .27), (.24, -.12, .72, .27), (.54, .06, .52, .25), (-.28, .22, .80, .27), (.12, .22, .88, .28), (.42, .30, .68, .26), (-.62, .28, .22, .26), (.64, .32, .14, .26), (-.44, .48, .46, .28), (.02, .56, .56, .30), (.44, .54, .34, .28), (-.50, .46, -.06, .28), (.48, .52, -.10, .28), (0, .62, .12, .32), (-.24, .58, -.30, .28), (.26, .58, -.34, .28), (0, .52, -.58, .24)]
    for i, (x, y, z, r) in enumerate(L): m.rizo(tuple(V3((x, y, z))-b0), r, 'pelo', p, (x*1.2, y-.55, z*.5) if y < .15 else (x, y, z*.5), i*2.3, 1 if i % 2 else -1, .18, 1.45, imp=.9)
    concha(m, tuple(V3((.50, -.36, .46))-b0), .78, 'crema' if not maestra else 'perla', p, (rad(10), rad(18), rad(32))); m.bola(tuple(V3((.50, -.42, .40))-b0), .055, 'perla', p, sub=2, imp=.4)
    if maestra:
        for i in range(7):
            a = -1.05+2.1*i/6; q = V3((.40*S(a), -.18-.14*C(a), .78-.10*abs(a))); up = V3((S(a)*.55, -.15, 1)); h1 = .36+.16*C(a*1.3); t = q+up*h1; m.mechon([tuple(q-b0), tuple(q+up*h1*.5+V3((.03, 0, 0))-b0), tuple(t-b0)], [.060, .050, .026], 'coral', p, .015, imp=.8); m.mechon([tuple(q+up*h1*.45-b0), tuple(q+up*h1*.75+V3((.12 if i % 2 else -.12, 0, 0))-b0)], [.040, .022], 'coral', p, .014, imp=.5); m.bola(tuple(t-b0), .050, 'perla', p, sub=2, imp=.4)
    return m

# ---------- Nima: chiquita, redonda, puro chispazo ----------
def nima(maestra=False):
    T = dict(COMUN, piel=tono('#ffcfa6', '#ec9a78', '#ffe9cc', '#b85a50', filo=.2), parpado=tono('#f2b088', '#e09672', '#fccaa4', '#b85a50', filo=.3), rubor=tono('#ff9c86', '#f58576', '#ffb49a', '#e06a66', filo=0), pelo=tono('#5fd6ae', '#2a9a8e', '#b8f7cf', '#155a60', brillo=.35), ceja=tono('#1f8078', '#17625f', '#37a396', '#0c3e42'), capa=tono('#ff8a2a', '#dd5222', '#ffc254', '#8f2a18', filo=.5), ribete=tono('#ffd94a', '#f2a52a', '#fff3a0', '#b0661a'), mono=tono('#43356e', '#2b2150', '#66539c', '#171030'), media=tono('#fff1d8', '#e2c6b0', '#ffffff', '#a88478'), raya=tono('#ff6f61', '#d84858', '#ffa086', '#8f2440'), cuero=tono('#f2b233', '#c47422', '#ffe07a', '#7e430f', brillo=.35), guante=tono('#5a4490', '#3a2b66', '#8068bc', '#1f1540'), iris=tono('#ff6a4a', '#d03a4a', '#ffc27a', '#7e1a34', brillo=.9, filo=0), chispa=tono('#fff07a', '#ffc53a', '#fffde0', '#ff9a2a', emite=1, filo=0), lente=tono('#7ff0e6', '#3fb8d0', '#e4fff8', '#1f6a8c', brillo=1, filo=0), correa=tono('#7a3f2a', '#4f251b', '#a8603c', '#2c110d'))
    if maestra: T.update(pelo=tono('#ff5fb0', '#b834a8', '#ffb38a', '#5f1a78', brillo=.4), ceja=tono('#8f2a8a', '#6a1d6c', '#b44aa8', '#401044'), capa=tono('#2c2f78', '#1a1a4e', '#5560bc', '#0d0c2c', filo=.5), ribete=tono('#ffcf4a', '#f0962a', '#fff3a0', '#a85c14', brillo=.7), mono=tono('#f4ecff', '#c4b0e0', '#ffffff', '#806aa4'), cuero=tono('#ff8a5c', '#d8504c', '#ffc08a', '#8a2438', brillo=.35), guante=tono('#ffd76a', '#e8a034', '#fff4b4', '#9a5f18'), iris=tono('#8a5cff', '#5a2fd0', '#d4b4ff', '#2f147a', brillo=.9, filo=0), chispa=tono('#a8f4ff', '#5cc8ff', '#f0ffff', '#4a8cff', emite=1, filo=0))
    m = Modelo('nima', T); esqueleto(m, .44, (.34, .42), .58, .155, .28, .08)
    for s, l in ((1, 'I'), (-1, 'D')):
        a = bota(m, l, 1.0, .17, rp=.11, pantalon='media', largo=.32); [m.aro((0, .005, .17+.065+i*.068), .118, .022, 'raya', a, n=18, imp=.4) for i in range(2)]; estrella(m, (0, -.345, .165), .085, .035, 'ribete', a, (rad(-38), 0, 0), imp=.4)
    m.masa([('e', (0, 0, .04), (.27, .23, .20)), ('c', [(0, 0, .12), (0, 0, .40)], [.25, .22])], 'mono', 'torso', .018, 5, imp=.7)
    m.hueso('capa', (0, 0, .50), 'torso')
    def capa(u, v): a = 2*PI*u; r = .17+.48*v**.72; fr = max(0, -S(a))**14; o = C(a*6)*.028*v; return (r*(1+o)*C(a)*1.04, r*(1+o)*S(a)*.95, .06-.50*v**1.35+.11*fr*v*v+.02*v*C(a*6))
    m.lamina(capa, 72, 14, 'capa', 'capa', .055, True, imp=1.3); m.tubo([tuple(V3(capa(i/48, 1))*1) for i in range(48)], .040, 'ribete', 'capa', True, 8, imp=.8)
    for a, v, t in ((-.95, .66, .115), (-2.15, .70, .125), (.1, .68, .12), (1.1, .66, .12), (2.1, .68, .115), (3.2, .67, .12)):
        u = (a % (2*PI))/(2*PI); p = V3(capa(u, v)); n = (V3(capa(u+.01, v))-V3(capa(u-.01, v))).cross(V3(capa(u, v+.02))-V3(capa(u, v-.02))); n = n if n.dot(V3((p.x, p.y, .2))) > 0 else -n; n.normalize(); e = n.to_track_quat('-Y', 'Z').to_euler(); estrella(m, tuple(p+n*.022), t, .026, 'ribete', 'capa', e, imp=.5)
    m.aro((0, 0, .08), .20, .065, 'ribete', 'capa', n=24, imp=.6); lazo(m, (0, -.25, .045), .62, 'ribete', 'capa', (rad(-18), 0, 0), .9); m.bola((0, -.315, .035), .050, 'chispa', 'capa', sub=2, imp=.5)
    for s, l in ((1, 'I'), (-1, 'D')):
        b = 'brazo'+l; h = 'mano'+l; m.masa([('c', [(0, 0, 0), (s*.07, 0, -.28)], [.115, .115])], 'mono', b, .016, 4, imp=.6); m.torno([(.10, .02), (.150, -.10), (.165, -.10), (.160, -.06), (.12, .035)], 'ribete', h, imp=.5); m.masa([('c', [(0, 0, -.02), (0, 0, -.20)], [.090, .085])], 'guante', h, .014, 3, imp=.5)
        puno(m, l, 1.0, 'guante', None, -.28) if l == 'D' else palma(m, l, 1.05, 'guante', -.27)
    m.hueso('vara', (0, 0, -.34), 'manoD'); v = auxiliar(m, 'vara', (.03, 0, 0), (rad(90), 0, 0)); m.torno([(.0, -.42), (.065, -.40), (.075, -.33), (.045, -.28), (.050, .36), (.085, .42), (.085, .50), (.05, .54), (.0, .55)], 'cuero', v, n=18, imp=.8); [m.aro((0, 0, z), .052, .016, 'raya', v, n=16, imp=.3) for z in (-.16, .0, .16)]
    estrella(m, (0, 0, .88), .32, .12, 'chispa', v, imp=1.1); m.aro((0, 0, .88), .40, .032, 'oro', v, (rad(90), 0, 0), n=32, imp=.7); [m.bola((.40*S(a), 0, .88+.40*C(a)), .052, 'ribete', v, sub=2, imp=.3) for a in (0, 2.09, 4.19)]
    # cabeza grande
    f = Cara(m, .48, 1.20, -.03); c = f.c; f.craneo(partes=[('e', (0, 0, .05), (.50, .46, .46)), ('e', (0, -.05, -.17), (.44, .39, .31)), ('e', (.25, -.25, -.15), (.18, .15, .15)), ('e', (-.25, -.25, -.15), (.18, .15, .15))]); m.bola((0, -.475, -.075), (.055, .05, .045), 'piel', c, sub=2, imp=.5); [m.bola((s*.315, -.355, -.13), (.085, .035, .055), 'rubor', c, (0, 0, s*.62), 2, imp=.4) for s in (-1, 1)]
    f.ojos(x=.205, y=-.375, z=.035, r=.172, alto=1.16, pupila=1.05, grande=1.06, mira=(.0, .02)); f.cejas('ceja', ((.10, -.50, .0), (.21, -.505, .035), (.33, -.42, .01)), (.026, .034, .016), .275); f.bocas(-.27, -.435, .18, sonrisa=.05)
    m.bola((0, .07, .13), (.515, .465, .465), 'pelo', c, imp=.5)
    def me(pts, rs, mat='pelo', imp=.8): m.mechon(curva(pts, 7), [lerpl(rs, i/6) for i in range(7)], mat, c, .017, imp=imp)
    for x0, x1, z1, y1 in ((-.30, -.40, .17, -.38), (-.14, -.22, .20, -.48), (.02, -.02, .215, -.50), (.18, .17, .19, -.48), (.32, .37, .15, -.38)): me([(x0*.5, -.20, .55), (x0, -.38, .43), (x1, y1, z1)], [.15, .135, .030])
    for s in (-1, 1): me([(s*.40, -.06, .40), (s*.53, -.10, .08), (s*.53, -.16, -.18), (s*.62, -.20, -.36)], [.16, .15, .12, .02]); me([(s*.42, .16, .34), (s*.56, .16, .0), (s*.55, .12, -.26), (s*.66, .10, -.44)], [.18, .18, .14, .02]); me([(s*.24, .36, .30), (s*.34, .44, -.02), (s*.33, .42, -.28), (s*.42, .44, -.46)], [.20, .20, .15, .02])
    me([(0, .40, .30), (0, .50, 0), (0, .48, -.28), (0, .52, -.46)], [.20, .20, .15, .02])
    m.hueso('pelo', f.o+V3((0, .06, .54))*f.k, 'cabeza'); p = auxiliar(m, 'pelo', (0, 0, 0), k=f.k); m.rizo((0, .02, .22), .275, 'pelo', p, (.1, -1, .25), .6, 1, .17, 1.7, imp=1.4); m.aro((0, 0, .02), .15, .050, 'ribete', p, n=20, imp=.5); lazo(m, (.02, -.17, .05), .66, 'ribete', p, (rad(-12), rad(-8), 0), 1); me2 = lambda P, r: m.mechon(P, r, 'pelo', p, .016, imp=.6); me2([(.10, .02, .42), (.20, .0, .54), (.16, -.04, .66)], [.06, .045, .010]); me2([(-.08, .04, .44), (-.16, .02, .56), (-.28, .0, .60)], [.055, .040, .010])
    # lentes de taller sobre el fleco
    for s in (-1, 1): q = auxiliar(m, c, (s*.185, -.475, .375), (rad(68), 0, s*.28)); m.torno([(.085, -.05), (.155, -.045), (.165, .03), (.135, .055), (.115, .03)], 'oro', q, n=26, imp=.6); m.bola((0, 0, .015), (.122, .122, .045), 'lente', q, imp=.5); m.bola((-.04, .05, .055), (.030, .020, .012), 'destello', q, sub=2, imp=.3)
    m.tubo([(-.06, -.52, .40), (0, -.535, .40), (.06, -.52, .40)], .030, 'oro', c, lados=8, imp=.3); m.aro((0, .03, .34), .535, .040, 'correa', c, (rad(-5), 0, 0), .50, 40, 1.3, imp=.5)
    if maestra:
        a0 = auxiliar(m, c, (0, .30, .42), (rad(78), 0, 0)); m.aro((0, 0, 0), .86, .035, 'oro', a0, n=48, imp=.9)
        for i in range(8): a = 2*PI*i/8; estrella(m, (.86*C(a), .30-.02, .42+.18+.84*S(a)-.18), .13 if i % 2 else .18, .05, 'chispa', c, (0, -a, 0), 4, .36, .5)
    return m

# ---------- Fanal: un farol gigante que camina ----------
def fanal(maestra=False):
    T = dict(COMUN, laton=tono('#e0a13a', '#9a5a22', '#ffdc84', '#55290f', brillo=.95, filo=.9), esmalte=tono('#1f7f86', '#124c5c', '#4fc0b4', '#082c3a', brillo=.55, filo=.6), esmalte2=tono('#e8dcc4', '#b79f90', '#fffaf0', '#7a6262', brillo=.5), goma=tono('#3a3550', '#242036', '#5a5478', '#120f20', brillo=.3), hierro=tono('#5a5f80', '#383c58', '#8a92b4', '#1d2036', brillo=.6, filo=.8), vidrio=tono('#ffe27e', '#ffb43c', '#fff9d2', '#ff9a30', emite=.72, brillo=1, filo=0), llama=tono('#fffbe0', '#ffe48a', '#ffffff', '#ffd05a', emite=1, filo=0), iris=tono('#5a2a1a', '#3a1510', '#8a4a2c', '#200a08', brillo=.9, filo=0), parpado=tono('#c9862e', '#8f5220', '#f0bf64', '#55290f', brillo=.8, filo=.6), ceja=tono('#8f5220', '#64361a', '#c9862e', '#3a1c0c', brillo=.8))
    if maestra: T.update(esmalte=tono('#e2463c', '#a3262e', '#ff8564', '#5f1020', brillo=.6, filo=.6), esmalte2=tono('#fff6ea', '#d8c2bc', '#ffffff', '#94767c', brillo=.6), goma=tono('#2b3566', '#1a2146', '#4c5aa0', '#0d1128'), vidrio=tono('#a6f3ff', '#58c8f8', '#f0ffff', '#3a9cf0', emite=.75, brillo=1, filo=0), llama=tono('#f4ffff', '#b8f4ff', '#ffffff', '#7ad8ff', emite=1, filo=0))
    m = Modelo('fanal', T); esqueleto(m, .58, (.80, .70), .96, .30, .40, .10)
    for s, l in ((1, 'I'), (-1, 'D')):
        h = 'pierna'+l; piso = -(.58-.02); m.masa([('c', [(0, 0, 0), (s*.03, 0, -.30)], [.17, .16])], 'goma', h, .02, 3, imp=.5); [m.aro((s*.02, 0, -.06-.08*i), .168, .032, 'goma', h, n=20, imp=.4) for i in range(3)]
        a = auxiliar(m, h, (s*.03, 0, piso), (0, 0, s*.14)); m.torno([(.0, .36), (.17, .36), (.215, .31), (.235, .18), (.26, .10), (.26, .02), (.25, .0), (.0, .0)], 'hierro', a, (0, .0, 0), esc=(1, 1.1, 1), imp=.7); m.masa([('c', [(0, -.10, .12), (0, -.34, .10)], [(.24, .20, .12), (.22, .16, .10)])], 'laton', a, .018, 3, imp=.8); [m.bola((x, -.44, .12), .028, 'hierro', a, sub=2, imp=.25) for x in (-.12, 0, .12)]
    # cuerpo: campana de buzo a franjas
    pr = [(.46, -.14), (.60, -.12), (.70, .02), (.74, .22)]; m.torno([(.0, -.15)]+pr+[(.72, .24), (.0, .24)], 'esmalte', 'torso', esc=(1, .82, 1)); m.torno([(.70, .23), (.755, .24), (.77, .40), (.755, .50), (.70, .51)], 'esmalte2', 'torso', esc=(1, .82, 1), imp=.9); m.torno([(.70, .50), (.75, .51), (.70, .72), (.56, .86), (.40, .93), (.0, .94)], 'esmalte', 'torso', esc=(1, .82, 1)); [m.aro((0, 0, z), r, g, 'laton', 'torso', ry=r*.82, n=44, imp=.7) for z, r, g in ((-.11, .60, .050), (.235, .755, .038), (.505, .755, .038))]
    for i in range(14): a = 2*PI*i/14; m.bola((.765*C(a), .63*S(a), .37), .030, 'laton', 'torso', sub=2, imp=.25)
    q = auxiliar(m, 'torso', (0, -.60, .37), (rad(90), 0, 0)); m.torno([(.0, -.06), (.235, -.06), (.25, .02), (.235, .075), (.185, .085), (.170, .04), (.0, .04)], 'laton', q, n=32, imp=.8); m.bola((0, 0, .03), (.175, .175, .055), 'vidrio', q, imp=.6); [m.bloque((0, 0, .085), (.37, .032, .035), 'laton', q, .01, (0, 0, a), imp=.3) for a in (0, PI/2)]
    for s, l in ((1, 'I'), (-1, 'D')):
        b = 'brazo'+l; h = 'mano'+l; m.bola((s*.02, 0, .04), (.30, .29, .29), 'esmalte', b, imp=.9); m.aro((s*.03, 0, -.07), .275, .045, 'laton', b, (0, s*.16, 0), n=32, imp=.6); m.bola((s*.02, 0, .31), (.10, .10, .06), 'laton', b, sub=2, imp=.4); m.masa([('c', [(s*.03, 0, -.12), (s*.10, 0, -.40)], [.15, .15])], 'goma', b, .02, 3, imp=.5); [m.aro((s*(.05+.02*i), 0, -.17-.075*i), .150, .032, 'goma', b, n=20, imp=.4) for i in range(3)]
        m.torno([(.17, .10), (.25, .08), (.30, -.02), (.285, -.20), (.235, -.24), (.17, -.24)], 'laton', h, imp=.8); m.aro((0, 0, -.06), .300, .034, 'esmalte', h, n=28, imp=.5); puno(m, l, 1.50, 'hierro', 'laton', -.44)
    m.hueso('vara', (0, 0, -.58), 'manoD'); v = auxiliar(m, 'vara', (.03, 0, 0), (rad(90), 0, 0))   # reflector de mano
    m.torno([(.0, -.42), (.07, -.41), (.08, -.34), (.055, -.30), (.055, .30), (.0, .31)], 'goma', v, n=16, imp=.6); m.torno([(.0, .26), (.14, .27), (.20, .36), (.21, .56), (.33, .80), (.36, .82), (.36, .90), (.31, .91), (.29, .86), (.0, .84)], 'laton', v, n=32, imp=1); m.torno([(.215, .40), (.235, .41), (.235, .52), (.215, .53)], 'esmalte', v, n=28, imp=.4); m.bola((0, 0, .87), (.285, .285, .07), 'vidrio', v, imp=.7); m.tubo(curva([(-.20, 0, .40), (-.40, 0, .44), (-.42, 0, .66), (-.31, 0, .76)], 9), .032, 'laton', v, lados=8, imp=.4)
    # cabeza: la linterna del faro, con la cara en el vidrio
    f = Cara(m, .46, 1.12, -.02); c = f.c; m.torno([(.0, -.46), (.34, -.46), (.50, -.42), (.53, -.34), (.50, -.28), (.42, -.27), (.0, -.27)], 'laton', c, n=40, imp=.8); m.torno([(.0, -.28), (.405, -.28), (.435, -.10), (.44, .10), (.41, .30), (.0, .30)], 'vidrio', c, n=40, imp=.9)
    for i in range(6): a = 2*PI*i/6+PI/6+PI/6*0; a = PI/2+[-1.15, -.55, 0, .55, 1.15, 0][i]; m.tubo([(.455*C(a), .455*S(a), -.30), (.475*C(a), .475*S(a), 0), (.43*C(a), .43*S(a), .32)], .030, 'laton', c, lados=8, imp=.35)
    for s in (-1, 1): m.tubo([(s*.452, -.05, -.30), (s*.478, -.05, 0), (s*.44, -.05, .32)], .034, 'laton', c, lados=8, imp=.4)
    m.torno([(.0, .28), (.50, .28), (.56, .31), (.55, .37), (.46, .44), (.30, .60), (.14, .70), (.10, .74), (.0, .74)], 'esmalte', c, n=40, imp=1); m.aro((0, 0, .325), .545, .040, 'laton', c, n=40, imp=.6); m.torno([(.0, .72), (.12, .72), (.13, .78), (.07, .82), (.06, .88), (.0, .89)], 'laton', c, n=24, imp=.5); m.aro((0, 0, 1.0), .12, .034, 'laton', c, (rad(90), 0, 0), n=24, imp=.5); [m.bola((.50*C(a), .50*S(a), .405), .028, 'laton', c, sub=2, imp=.2) for a in [2*PI*i/10 for i in range(10)]]
    f.ojos(x=.165, y=-.395, z=.045, r=.125, alto=1.30, pupila=1.1, parpado='parpado', mira=(0, 0)); f.cejas('laton', ((.05, -.475, -.005), (.165, -.485, .012), (.29, -.42, .0)), (.034, .040, .030), .265); f.bocas(-.175, -.425, .13, sonrisa=.035, dientes=False, lengua=False)
    if maestra:
        for s in (-1, 1): [m.hoja((s*.48, .05, .36-.02*i), (s*(.7+.1*i), .25, .85-.42*i), (0, -.9, .2), .56-.06*i, .22, 'esmalte2' if i % 2 else 'esmalte', c, .15, .15, .04, 'laton', imp=.8) for i in range(3)]
    return m

# ---------- Lua: buho de noche ----------
def lua(maestra=False):
    T = dict(COMUN, piel=tono('#c98a62', '#9c5c46', '#eab488', '#5f2c2c', filo=.25), parpado=tono('#8a5a9a', '#6c4480', '#b07fc0', '#3f2450', filo=.3), pelo=tono('#dfe4fb', '#9fa6dc', '#ffffff', '#5c5f9c', brillo=.4), ceja=tono('#8d92cc', '#6c70aa', '#b4b9ec', '#3f4278'), manto=tono('#4a3a9c', '#2c2268', '#7c68d4', '#171040', filo=.5), pluma=tono('#3a2d80', '#221a56', '#6252b8', '#120c34', filo=.5), pluma2=tono('#8a74e0', '#5845ac', '#beaefa', '#2d2068', filo=.5), forro=tono('#ffd560', '#eb9a34', '#fff2a8', '#9a5a18'), traje=tono('#2a2550', '#191536', '#474080', '#0c0920'), pantalon=tono('#2a2550', '#191536', '#474080', '#0c0920'), cuero=tono('#5c4bb0', '#3a2d7c', '#8a78de', '#1e1548', brillo=.4), guante=tono('#c9bdf7', '#9182d4', '#efeaff', '#5a4a9c'), iris=tono('#ffd23a', '#f0921e', '#fff6a8', '#9a4c10', emite=.45, brillo=.9, filo=0), lunar=tono('#fff6c8', '#ffd97a', '#ffffff', '#f0a83a', emite=.85, filo=0), pico=tono('#f2a53a', '#c86c22', '#ffd57c', '#7e3a10'))
    if maestra: T.update(manto=tono('#fdf4e4', '#d6bfae', '#ffffff', '#947a78', filo=.4), pluma=tono('#f0dfc4', '#c6a286', '#fffaf0', '#80604e', filo=.4), pluma2=tono('#ffcf5c', '#e0943a', '#fff0a8', '#94581a', brillo=.6), forro=tono('#5a4bc0', '#3a2d8a', '#8c7ae8', '#1e1550'), traje=tono('#8a3f6e', '#5c264c', '#b85f92', '#33122a'), pelo=tono('#5a4bb0', '#372c7c', '#8f80e0', '#1d1548', brillo=.4), ceja=tono('#3a2d80', '#2a2062', '#5848a8', '#150f38'), lunar=tono('#e4f2ff', '#a8ccff', '#ffffff', '#7a9cf0', emite=.9, filo=0), guante=tono('#ffcf5c', '#e0943a', '#fff0a8', '#94581a'), parpado=tono('#d8788a', '#b85a74', '#f0a0a8', '#7a3048'))
    m = Modelo('lua', T); esqueleto(m, .78, (.33, .56), .70, .14, .37, .05)
    for l in 'ID': bota(m, l, .80, .46, vuelta='pluma2', rp=.105, largo=.34)
    m.masa([('c', [(0, 0, .0), (0, 0, .24), (0, 0, .52)], [(.215, .17, .14), (.19, .155, .14), (.265, .195, .14)])], 'traje', 'torso', .018, 5, imp=.8); m.aro((0, 0, .06), .215, .034, 'forro', 'torso', ry=.175, n=26, alto=1.3, imp=.5); luna(m, (0, -.205, .08), .062, .030, 'lunar', 'torso', imp=.4)
    # manto de plumas en tres vueltas
    m.hueso('capa', (0, .03, .60), 'torso'); m.torno([(.17, .10), (.30, .04), (.42, -.16), (.40, -.18), (.26, .0), (.15, .05)], 'manto', 'capa', esc=(1, .9, 1), imp=.7)
    for fila, (n, r, z, lar, an, mat) in enumerate(((13, .36, -.16, .50, .25, 'pluma'), (12, .30, -.05, .40, .25, 'manto'), (10, .22, .05, .32, .25, 'pluma2'))):
        for i in range(n):
            a = -PI/2+.42+(2*PI-.84)*(i+.5*(fila % 2)*.0)/(n-1); d = (C(a), S(a)); m.hoja((d[0]*r, d[1]*r*.9, z), (d[0]*.42, d[1]*.42, -1), (d[0], d[1], .35), lar*(1+.25*max(0, S(a))), an, mat, 'capa', .10, .16, .035, imp=.75)
    for s, l in ((1, 'I'), (-1, 'D')):
        b = 'brazo'+l; h = 'mano'+l; m.masa([('c', [(0, 0, 0), (s*.05, 0, -.37)], [.115, .092])], 'traje', b, .016, 4, imp=.6); m.torno([(.088, .05), (.125, .02), (.118, -.22), (.088, -.25)], 'cuero', h, imp=.5); [m.hoja((s*.09, .02, .03-.08*i), (s*.75, .45, .55), (s*.5, -.8, 0), .24, .12, 'pluma2', h, .1, .15, .025, imp=.4) for i in range(2)]; puno(m, l, .95, 'guante', None, -.36)
    m.hueso('vara', (0, 0, -.42), 'manoD'); v = auxiliar(m, 'vara', (.03, 0, 0), (rad(90), 0, 0)); m.torno([(.0, -.80), (.05, -.78), (.034, -.68), (.034, .62), (.06, .66), (.06, .74), (.0, .75)], 'cuero', v, n=16, imp=.7); luna(m, (.0, 0, 1.06), .36, .15, 'lunar', v, (0, rad(-35), 0), 2.2, 1.2, .42); m.bola((.08, 0, 1.16), .07, 'forro', v, sub=2, imp=.4)
    # cabeza con capucha de buho
    f = Cara(m, .47, 1.10, -.04); c = f.c; f.craneo(partes=[('e', (0, 0, .07), (.45, .43, .44)), ('e', (0, -.05, -.19), (.37, .36, .30)), ('c', [(0, -.12, -.28), (0, -.16, -.39)], [.22, .125]), ('e', (.21, -.25, -.12), (.16, .14, .15)), ('e', (-.21, -.25, -.12), (.16, .14, .15))], orejas=False)
    m.masa([('c', [(0, -.44, .03), (0, -.49, -.055)], [.032, .045])], 'piel', c, .011, 3, imp=.5); f.ojos(x=.195, y=-.365, z=.045, r=.160, alto=1.12, pestana='traje', pupila=.9, mira=(.0, .0)); f.cejas('ceja', ((.07, -.485, -.02), (.20, -.50, .03), (.35, -.40, .045)), (.028, .038, .014), .255); f.bocas(-.265, -.425, .135, sonrisa=.04, lado=-.10)
    def capu(u, v): a = -PI*.5-PI*.80+PI*1.60*u+PI; z = -.40+1.10*v; r = .60*math.sqrt(max(.0, 1-((z-.10)/.66)**2))**.9+.02; return (r*C(a)*1.02, .04+r*S(a)*(1 if S(a) > 0 else .88), z+.06*(1-abs(C(a)))*0)
    m.lamina(capu, 48, 20, 'manto', c, .07, imp=1.2); borde = [capu(0, i/20) for i in range(19)]+[capu(1, 1-i/20) for i in range(2, 21)]; m.tubo(borde, .050, 'forro', c, lados=10, imp=.8)
    for s in (-1, 1):   # penachos
        m.mechon(curva([(s*.34, -.02, .52), (s*.50, -.02, .78), (s*.66, .04, 1.02)], 7), [.17, .165, .15, .12, .085, .05, .012], 'manto', c, .018); m.hoja((s*.36, -.14, .56), (s*.5, .02, .85), (-s*.2, -1, .2), .44, .22, 'pluma2', c, .05, .1, .03, imp=.6)
    m.mechon([(0, -.50, .62), (0, -.60, .52), (0, -.615, .42)], [.075, .055, .012], 'pico', c, .013, imp=.6)
    def me(pts, rs, imp=.8): m.mechon(curva(pts, 7), [lerpl(rs, i/6) for i in range(7)], 'pelo', c, .016, imp=imp)
    me([(.18, -.28, .50), (-.10, -.44, .42), (-.34, -.42, .20), (-.43, -.33, .02)], [.11, .135, .10, .015]); me([(.16, -.30, .48), (.30, -.42, .32), (.41, -.36, .12)], [.10, .10, .015]); me([(-.40, -.26, .26), (-.47, -.30, -.05), (-.44, -.34, -.38), (-.36, -.40, -.66)], [.11, .105, .085, .012]); me([(.41, -.26, .26), (.47, -.30, -.05), (.45, -.34, -.34), (.39, -.40, -.56)], [.11, .10, .08, .012])
    if maestra: luna(m, (0, .42, .34), .92, .20, 'lunar', c, (0, rad(180), 0), 1.9, 1.3, .3)
    return m
MAGOS = dict(bruno=bruno, tadeo=tadeo, coralia=coralia, nima=nima, fanal=fanal, lua=lua)
if __name__ == '__main__':
    import poses
    poses.cli(MAGOS)
