"""Los estilos de los mapas: bloques y arbustos propios de cada uno, y lo que se ve alrededor (islas, barcos, montañas, peces...).
Uso: python3 herramientas/modelos/paisaje.py [nombres]"""
import sys
from objetos import TONOS, estrella, auxiliar, luna
from kit import *
NUEVOS = dict(nieve=tono('#eef6ff', '#b9d0ee', '#ffffff', '#7f9cca', brillo=.3, filo=.4), hielo=tono('#8fd3f2', '#4f9bd6', '#d8f6ff', '#2c64a8', brillo=.95, filo=.9), hielo2=tono('#bfeaff', '#7cc2ec', '#f2fdff', '#4a86c0', brillo=.95, filo=.9), roca=tono('#8a8fb0', '#5f6488', '#b8bdd6', '#3a3d5e', filo=.6), roca2=tono('#a9aecb', '#7a7fa4', '#d4d8ea', '#4c5074', filo=.6),
    basalto=tono('#4a3f58', '#30273f', '#75668a', '#1a1326', filo=.7), basalto2=tono('#665878', '#453a56', '#9686ac', '#251b34', filo=.7), brasa=tono('#ff8a2c', '#f0501e', '#ffd25a', '#c8300f', emite=1, filo=0), coral1=tono('#ff7f8a', '#d94a72', '#ffc0b4', '#8f2452', filo=.6), coral2=tono('#ffb35a', '#e87a3c', '#ffe09a', '#9a3f2c', filo=.6), coral3=tono('#b78af0', '#7f56cc', '#e2c8ff', '#46298a', filo=.6), perla=tono('#fff2f4', '#f0cfe0', '#ffffff', '#b98ab4', brillo=.9, filo=.3),
    alga=tono('#2fa890', '#15716e', '#8ce8b0', '#0b4250', brillo=.3), arenisca=tono('#e8b873', '#bd8346', '#ffe0a4', '#7c4c2a', filo=.6), arenisca2=tono('#f6d79c', '#d2a262', '#fff2c8', '#8f6236', filo=.6), seta=tono('#8f6cf0', '#5a3cc0', '#c8b0ff', '#301c78', brillo=.5, filo=.6))
T2 = {**{k: TONOS[k] for k in ('madera', 'madera2', 'hoja', 'hoja2', 'hoja3', 'laton', 'teja', 'blanco', 'rojo', 'luz', 'vidrio', 'cuerda', 'zocalo', 'piedra', 'piedra2', 'hierro')}, **NUEVOS}
assert len(T2) <= 32, len(T2)
def nuevo(): return Modelo('objeto', T2)
def circ(n, r=1, a0=0): return [(r*C(a0+2*PI*i/n), r*S(a0+2*PI*i/n)) for i in range(n)]
def cuesta(m, mat, r, h, n, nv, f, p=(0, 0, 0), corte=(0, 1), grosor=0, imp=1):   # cono con relieve: f(angulo, t) dice cuanto se sale
    def s(u, v): t = corte[0]+(corte[1]-corte[0])*v; a = 2*PI*u; k = r*(1-t)**1.15*f(a, t); return (p[0]+k*C(a), p[1]+k*S(a), p[2]+h*t)
    return m.lamina(s, n, nv, mat, 'raiz', grosor, True, imp)

# ---------- Bloques ----------
def hielo():
    m = nuevo(); m.bloque((0, 0, .40), (.96, .96, .82), 'hielo', 'raiz', .10, seg=1); m.bloque((.02, -.01, .80), (.80, .82, .26), 'hielo2', 'raiz', .08, (0, 0, .16), 1, imp=.8)
    m.masa([('e', (0, 0, .93), (.44, .43, .10)), ('e', (.24, .18, .95), (.22, .22, .11)), ('e', (-.30, -.34, .82), (.13, .13, .16)), ('e', (.33, -.34, .84), (.15, .12, .13)), ('e', (.02, -.40, .86), (.17, .10, .14)), ('e', (-.36, .05, .85), (.11, .2, .12))], 'nieve', 'raiz', .03, 4, imp=1.2)
    for a in range(4): v = auxiliar(m, 'raiz', (0, 0, 0), (0, 0, a*PI/2)); [m.torno([(0, 0), (r, .0), (r*.8, h*.55), (0, h)], 'hielo2', v, (x, -.47, .02), (rad(14), 0, a+x), 5, imp=.35, suave=False) for x, r, h in ((-.30+.1*(a % 2), .11, .42), (.16+.12*(a % 3)/2, .14, .58))]
    return m
def basalto():
    m = nuevo(); R = random.Random(4); m.bloque((0, 0, .30), (.84, .84, .56), 'brasa', 'raiz', .04, imp=.4)
    for i, (x, y) in enumerate([(0, 0)]+circ(6, .335, .26)): h = .98+R.uniform(-.14, .14)+(.10 if i == 0 else 0); m.torno([(0, 0), (.195, 0), (.19, h-.04), (.16, h), (0, h)], 'basalto', 'raiz', (x, y, 0), (0, 0, .26+R.uniform(-.1, .1)), 6, suave=False); m.torno([(0, 0), (.15, 0), (.13, .035), (0, .035)], 'basalto2', 'raiz', (x, y, h-.005), (0, 0, .26), 6, imp=.5, suave=False)
    for i, (x, y) in enumerate(circ(5, .44, .9)): m.torno([(0, 0), (.10, 0), (.09, .26+.1*(i % 3)), (0, .30+.1*(i % 3))], 'basalto2', 'raiz', (x, y, 0), (0, 0, i), 6, imp=.5, suave=False)
    return m
def caldero():
    m = nuevo(); m.torno([(0, .10), (.30, .10), (.44, .26), (.49, .48), (.44, .70), (.36, .80), (.36, .84), (.45, .88), (.46, .95), (.38, .96), (.34, .88), (0, .86)], 'basalto', 'raiz', n=24, imp=1.2); m.torno([(0, .86), (.35, .86), (.34, .90), (0, .92)], 'brasa', 'raiz', n=20, imp=.6); m.aro((0, 0, .60), .475, .028, 'laton', 'raiz', n=28, imp=.5); m.aro((0, 0, .945), .42, .04, 'laton', 'raiz', n=28, imp=.6)
    for a in (.52, 2.62, 4.71): m.tubo([(.26*C(a), .26*S(a), .16), (.40*C(a), .40*S(a), .10), (.44*C(a), .44*S(a), .0)], .06, 'hierro', 'raiz', lados=8, imp=.4)
    for x, y, r in ((.12, -.08, .07), (-.14, .06, .09), (.04, .16, .05), (-.05, -.18, .045)): m.bola((x, y, .92), (r, r, r*.8), 'brasa', 'raiz', sub=2, imp=.25)
    for s in (-1, 1): m.aro((s*.50, 0, .60), .10, .024, 'laton', 'raiz', (0, rad(90), 0), n=16, imp=.3)
    return m
def rama(m, mat, p, d, l, r, n, R, h='raiz', vox=.03):
    partes = []
    def crece(p, d, l, r, n):
        q = p+d*l; partes.append(('c', [tuple(p), tuple(q)], [r, r*.82]))
        if n == 0: partes.append(('e', tuple(q), r*1.12)); return
        for s in (-1, 1): e = (d+V3((R.uniform(-.5, .5)+s*.45, R.uniform(-.55, .55), R.uniform(.1, .5)))).normalized(); crece(q, e, l*.74, r*.80, n-1)
    crece(V3(p), V3(d).normalized(), l, r, n); return m.masa(partes, mat, h, vox, 3)
def coral():
    m = nuevo(); R = random.Random(8); m.masa([('e', (0, 0, .24), (.50, .49, .34)), ('e', (.26, -.24, .30), (.24, .24, .30)), ('e', (-.28, .24, .32), (.23, .24, .30)), ('e', (-.26, -.26, .28), (.24, .23, .28)), ('e', (.27, .27, .28), (.23, .23, .28))], 'roca2', 'raiz', .04, 3, imp=.7)
    m.masa([('e', (-.24, -.20, .56), (.25, .24, .20)), ('e', (-.10, -.34, .44), (.16, .15, .14))], 'coral1', 'raiz', .03, 3, imp=.9); [m.tubo([(-.24+.25*S(t)*C(a), -.20+.24*S(t)*S(a), .56+.205*C(t)) for t in [-1.3+.37*j for j in range(8)]], .017, 'coral3', 'raiz', lados=5, imp=.22) for a in (.2, .9, 1.6, 2.4)]
    for x, y, h, d in ((.18, .18, .46, (.12, .1)), (.34, .02, .30, (.3, -.1)), (.02, .34, .34, (-.1, .25)), (.30, .34, .32, (.25, .25))): m.masa([('c', [(x, y, .40), (x+d[0]*.5, y+d[1]*.5, .40+h*.6), (x+d[0], y+d[1], .40+h)], [.10, .085, .10]), ('c', [(x+d[0]*.4, y+d[1]*.4, .40+h*.45), (x-d[0]*.9+.05, y-d[1]*.7, .40+h*.85)], [.07, .08])], 'coral1' if x < .1 else 'coral2', 'raiz', .03, 3, imp=.75)
    for x, y, h, r in ((.30, -.30, .44, .12), (.10, -.38, .30, .095), (.42, -.14, .30, .09)): m.torno([(0, 0), (r*.75, 0), (r, h*.5), (r*1.05, h), (r*.72, h), (r*.55, h*.6), (0, h*.55)], 'coral3', 'raiz', (x, y, .34), (rad(10)*y*-2, rad(14)*x, 0), 12, imp=.5)
    for a, z, r in ((3.3, .26, .24), (2.5, .36, .26)): m.torno([(0, 0), (r*.5, .01), (r, .06), (r*.96, .10), (r*.4, .05), (0, .045)], 'alga', 'raiz', (.40*C(a), .40*S(a), z), (0, 0, 0), 16, imp=.4)
    return m
def columna():
    m = nuevo(); m.bloque((0, 0, .08), (1.0, 1.0, .18), 'arenisca', 'raiz', .035); m.bloque((0, 0, .50), (.90, .90, .74), 'arenisca2', 'raiz', .05); m.bloque((0, 0, .90), (1.0, 1.0, .16), 'arenisca', 'raiz', .04); m.bloque((0, 0, 1.0), (.66, .66, .07), 'arenisca2', 'raiz', .025, imp=.6); m.torno([(0, 0), (.20, 0), (.19, .035), (.10, .05), (0, .055)], 'laton', 'raiz', (0, 0, 1.03), n=20, imp=.5)
    for a in range(4):
        v = auxiliar(m, 'raiz', (0, 0, 0), (0, 0, a*PI/2)); m.torno([(0, 0), (.15, 0), (.14, .03), (.07, .045), (0, .05)], 'laton', v, (0, -.448, .50), (rad(90), 0, 0), 18, imp=.5); [m.bloque((.235*C(q), -.455, .50+.235*S(q)), (.085, .03, .035), 'arenisca', v, .008, (0, -q, 0), 1, imp=.18) for q in [i*PI/4 for i in range(8)]]; [m.bloque((s*.40, -.452, .50), (.07, .03, .64), 'arenisca', v, .012, seg=1, imp=.25) for s in (-1, 1)]
    return m
def vasija():
    m = nuevo(); m.torno([(0, 0), (.22, 0), (.25, .03), (.40, .24), (.475, .48), (.44, .70), (.28, .86), (.24, .92), (.32, 1.0), (.31, 1.04), (.20, 1.03), (.17, .92), (0, .90)], 'coral2', 'raiz', n=28, imp=1.3); [m.torno([(r-.02, z-.03), (r+.012, z-.028), (r+.012, z+.028), (r-.02, z+.03)], 'arenisca2', 'raiz', n=28, imp=.5) for z, r in ((.34, .445), (.62, .458))]
    for i in range(10): a = 2*PI*i/10; m.bola((.475*C(a), .475*S(a), .48), (.045, .045, .06), 'teja', 'raiz', (0, 0, a), 2, imp=.22)
    for s in (-1, 1): m.tubo([(s*.27, 0, .86), (s*.43, 0, .92), (s*.48, 0, .78), (s*.43, 0, .66)], .035, 'coral2', 'raiz', lados=8, imp=.4)
    m.aro((0, 0, .88), .262, .024, 'cuerda', 'raiz', n=20, imp=.4); return m

# ---------- Arbustos: aqui se esconden los magos ----------
def falda(m, mat, x, y, z, r, h, n=7, giro=0, imp=1, cae=.22, cima=0):   # una capa de pino, con picos que cuelgan
    def f(u, v): a = 2*PI*u+giro; p = .5+.5*C(a*n); k = r*(cima+(1-cima)*v)*(1-.16*(1-p)*v); return (x+k*C(a), y+k*S(a), z+h*(1-v)**1.1-cae*h*p*v**3)
    return m.lamina(f, n*4, 5, mat, 'raiz', .02, True, imp)
def pinitos():
    m = nuevo(); R = random.Random(6)
    for i, (x, y, e) in enumerate(((-.20, -.20, .96), (.24, -.16, .82), (.02, .24, 1.0), (-.32, .18, .70), (.34, .22, .72), (.05, -.36, .62))):
        for k, (z, r, h) in enumerate(((.10, .30, .34), (.34, .24, .32), (.57, .16, .34))): falda(m, ('hoja3', 'hoja')[k == 1], x, y, z*e, r*e, h*e, 6, i+k*.5)
        falda(m, 'nieve', x, y, .625*e, .135*e, .32*e, 6, i+1, .8); falda(m, 'nieve', x, y, .46*e, .165*e, .22*e, 6, i+.5, .6, .1, .50)
    m.masa([('e', (0, 0, .03), (.46, .46, .10)), ('e', (.2, .1, .05), (.2, .24, .1))], 'nieve', 'raiz', .05, 3, imp=.4); return m
def algas():
    m = nuevo(); R = random.Random(12)
    for i in range(17): a = i*2.39996; r = .40*math.sqrt((i+.3)/17); x, y = r*C(a), r*S(a); m.hoja((x, y, -.02), (.5*C(a)*r+R.uniform(-.12, .12), .5*S(a)*r+R.uniform(-.12, .12), 1), (-C(a+1), -S(a+1), .3), R.uniform(.74, 1.08)*(1-.2*r), R.uniform(.15, .22), ('alga', 'hoja2', 'alga', 'coral3')[i % 4], 'raiz', (-.30, .30)[i % 2], .1, .035, imp=1)
    [m.bola((.26*C(a), .26*S(a), .72+.1*S(a*3)), .055, 'coral1', 'raiz', sub=2, imp=.25) for a in (.4, 2.2, 3.6, 5.1)]; m.masa([('e', (0, 0, .05), (.42, .42, .13))], 'roca', 'raiz', .05, 3, imp=.3); return m
def juncos():
    m = nuevo(); R = random.Random(21)
    for i in range(22): a = i*2.39996; r = .42*math.sqrt((i+.3)/22); x, y = r*C(a), r*S(a); m.hoja((x, y, -.02), (.55*C(a)*r+R.uniform(-.16, .16), .55*S(a)*r+R.uniform(-.16, .16), 1), (-C(a), -S(a), .5), R.uniform(.66, 1.06), R.uniform(.11, .15), ('hoja', 'hoja2', 'arenisca')[i % 3], 'raiz', -.34, .25, .03, imp=1)
    for x, y, h in ((-.14, .10, 1.02), (.18, -.10, .92), (.05, .28, 1.08), (-.26, -.18, .86)): m.tubo([(x, y, 0), (x*1.15, y*1.15, h*.5), (x*1.3, y*1.3, h)], .016, 'hoja', 'raiz', lados=6, imp=.3); m.masa([('c', [(x*1.3, y*1.3, h), (x*1.33, y*1.33, h+.17)], [.045, .042])], 'madera2', 'raiz', .02, 2, imp=.4)
    m.masa([('e', (0, 0, .02), (.42, .42, .09))], 'arenisca', 'raiz', .05, 3, imp=.3); return m

# ---------- Lo que se ve alrededor ----------
def cerro(m, mat, rx, ry, hondo, tapa, mtapa, semilla=1, imp=1.4):   # la roca de una isla que flota
    R = random.Random(semilla); pi = [('e', (0, 0, -.12), (rx, ry, .30)), ('c', [(0, 0, -.2), (rx*.06, 0, -hondo*.5), (0, 0, -hondo)], [(rx*.82, ry*.82, .42), (rx*.45, ry*.45, .4), .10])]
    for i in range(5): a = i*1.256+R.uniform(-.3, .3); x, y = rx*.66*C(a), ry*.66*S(a); pi.append(('c', [(x, y, -.25), (x*.9, y*.9, -hondo*R.uniform(.35, .62))], [(rx*.30, ry*.30, .28), .07]))
    m.masa(pi, mat, 'raiz', .08, 3, imp=imp); m.masa([('e', (0, 0, .06), (rx*1.02, ry*1.02, tapa))]+[('e', (rx*.9*C(a), ry*.9*S(a), -.04), (rx*.22, ry*.22, tapa*1.2)) for a in [i*.785 for i in range(8)]], mtapa, 'raiz', .07, 4, imp=imp*.8)
def arbol(m, x, y, s, mats=('hoja3', 'hoja2'), z=.14):
    m.tubo([(x, y, z), (x+.03*s, y, z+.3*s), (x, y, z+.6*s)], [.10*s, .075*s, .05*s], 'madera2', 'raiz', lados=6, imp=.3); m.masa([('e', (x, y, z+.86*s), (.44*s, .42*s, .38*s)), ('e', (x+.28*s, y-.10*s, z+.68*s), (.28*s, .28*s, .24*s)), ('e', (x-.27*s, y+.04*s, z+.70*s), (.28*s, .27*s, .25*s))], mats[0], 'raiz', .06, 3, imp=.8); m.masa([('e', (x-.08*s, y-.12*s, z+1.06*s), (.27*s, .25*s, .20*s))], mats[1], 'raiz', .05, 3, imp=.5)
def casaisla():
    m = nuevo(); cerro(m, 'zocalo', 1.5, 1.25, 2.1, .18, 'hoja', 3); m.torno([(0, .1), (.50, .1), (.46, .55), (.42, 1.22), (0, 1.22)], 'blanco', 'raiz', (-.35, .1, 0), n=20); m.torno([(0, 1.16), (.60, 1.16), (.62, 1.22), (.36, 1.66), (.12, 2.02), (0, 2.14)], 'teja', 'raiz', (-.35, .1, 0), n=20, imp=1.1); m.bola((-.35, .1, 2.17), .07, 'laton', 'raiz', sub=2, imp=.3)
    m.bloque((.34, .12, .42), (.72, .66, .62), 'blanco', 'raiz', .04, imp=.8); m.torno([(0, 0), (.56, 0), (.57, .05), (.30, .36), (0, .48)], 'rojo', 'raiz', (.36, .12, .70), (0, 0, PI/4), 4, imp=.8, suave=False); m.bloque((.58, .30, 1.06), (.13, .13, .34), 'zocalo', 'raiz', .02, imp=.3)
    for x, y, z in ((-.35, -.36, .84), (.22, -.225, .46), (.50, -.225, .46)): m.bloque((x, y, z), (.16, .06, .20), 'luz', 'raiz', .03, imp=.25)
    m.bloque((-.35, -.385, .34), (.22, .06, .38), 'madera', 'raiz', .04, imp=.3); arbol(m, 1.02, .30, .62); arbol(m, -1.08, .22, .52, ('hoja2', 'hoja')); m.masa([('e', (.9, -.55, .2), (.20, .18, .14)), ('e', (-1.0, -.50, .2), (.16, .15, .12))], 'hoja2', 'raiz', .05, 3, imp=.3); return m
def globo():
    m = nuevo(); perfil = lambda v: (1.0*S(PI*min(1, .06+v*.94))**.72*(.34+.66*min(1, v*1.5)) if v < 1 else 0)
    for i in range(10):
        def f(u, v, i=i): a = 2*PI*(i+u)/10; k = perfil(v)*(1+.035*S(PI*u)); return (k*C(a), k*S(a), 1.05+2.15*v)
        m.lamina(f, 3, 12, ('rojo', 'blanco')[i % 2], 'raiz', 0, imp=.8)
    m.torno([(.33, 1.0), (.36, 1.0), (.36, 1.10), (.33, 1.10)], 'laton', 'raiz', n=20, imp=.3); m.torno([(0, 3.14), (.16, 3.16), (.13, 3.24), (0, 3.27)], 'laton', 'raiz', n=12, imp=.3); m.torno([(0, 0), (.25, 0), (.30, .34), (.27, .34), (.24, .08), (0, .08)], 'madera', 'raiz', n=14, imp=.7); m.aro((0, 0, .34), .29, .035, 'cuerda', 'raiz', n=18, imp=.4)
    [m.tubo([(.28*C(a), .28*S(a), .34), (.34*C(a), .34*S(a), 1.02)], .014, 'cuerda', 'raiz', lados=4, imp=.15) for a in (.78, 2.35, 3.92, 5.5)]; m.bola((0, 0, .78), (.07, .07, .12), 'luz', 'raiz', sub=2, imp=.2); return m
def ave():
    m = nuevo(); m.masa([('c', [(0, .30, 0), (0, -.05, .01), (0, -.34, .0)], [.03, .085, .06])], 'blanco', 'raiz', .025, 3); m.bola((0, -.40, .02), .075, 'blanco', 'raiz', sub=2, imp=.5); m.torno([(0, 0), (.03, 0), (0, .10)], 'laton', 'raiz', (0, -.45, .015), (rad(90), 0, 0), 6, imp=.2); m.hoja((0, .22, 0), (0, 1, .05), (0, 0, 1), .26, .20, 'blanco', 'raiz', .05, .06, .02, imp=.4)
    for s in (-1, 1): m.lamina(lambda u, v, s=s: (s*(.04+.74*v), -.14+.34*u*(1-.97*v)**.6+.16*v*v, .02+.05*S(PI*v)), 4, 8, 'blanco', 'raiz', .02, imp=1)
    return m
def domo():
    m = nuevo(); cerro(m, 'zocalo', 1.55, 1.45, 1.8, .16, 'hoja', 5); m.torno([(0, .08), (1.05, .08), (1.08, .14), (1.02, .30), (0, .30)], 'piedra2', 'raiz', n=28); m.torno([(.96*C(t), .30+.98*S(t)) for t in [i*PI/2/8 for i in range(9)]], 'vidrio', 'raiz', n=28, imp=1.1)
    for i in range(8): a = i*PI/4; m.tubo([(.985*C(t)*C(a), .985*C(t)*S(a), .30+1.0*S(t)) for t in [j*PI/2/7 for j in range(8)]], .03, 'laton', 'raiz', lados=6, imp=.4)
    for t in (.45, .95): m.aro((0, 0, .30+1.0*S(t)), .985*C(t), .026, 'laton', 'raiz', n=28, imp=.4)
    m.aro((0, 0, .32), 1.0, .045, 'laton', 'raiz', n=28, imp=.5); m.torno([(0, 1.26), (.14, 1.27), (.10, 1.36), (.03, 1.42), (0, 1.56)], 'laton', 'raiz', n=12, imp=.4); m.bloque((0, -1.03, .44), (.40, .14, .52), 'blanco', 'raiz', .06, imp=.5); m.bloque((0, -1.10, .42), (.24, .05, .38), 'madera', 'raiz', .05, imp=.3); arbol(m, 1.22, -.35, .46); arbol(m, -1.20, -.45, .52, ('hoja', 'hoja2')); return m
def arbolon():
    m = nuevo(); R = random.Random(14); m.tubo([(0, 0, -1.6), (.06, 0, -.6), (0, 0, .1)], [.34, .24, .20], 'madera2', 'raiz', lados=8, imp=.5)
    for k, (mat, z, r, n) in enumerate((('hoja3', .05, .78, 7), ('hoja', .42, .50, 5), ('hoja2', .74, .22, 3))): m.masa([('e', (r*C(a), r*S(a), z+R.uniform(-.08, .08)), (.52-.05*k, .52-.05*k, .40)) for a in [i*2*PI/n+k for i in range(n)]]+[('e', (0, 0, z+.05), (r*.9+.1, r*.9+.1, .36))], mat, 'raiz', .08, 3, imp=1.2-.2*k)
    [m.bola((.85*C(a), .85*S(a), .32+.1*S(a*5)), .075, 'rojo', 'raiz', sub=2, imp=.12) for a in (.3, 1.5, 2.5, 3.7, 4.6, 5.6)]; return m
def velero():
    m = nuevo()
    V = lambda u, v: ((.42*(1-abs(2*u-1)**2.4))*(1 if v > .5 else -1)*abs(2*v-1)**.75, (2*u-1)*1.05*(1+.06*abs(2*v-1)), .02+.34*abs(2*v-1)**1.7+.16*abs(2*u-1)**3)
    m.lamina(V, 16, 12, 'madera', 'raiz', .06, imp=1.3); m.lamina(lambda u, v: ((.36*(1-abs(2*u-1)**2.4))*(2*v-1), (2*u-1)*.95, .24+.06*abs(2*u-1)**3), 12, 4, 'madera2', 'raiz', .03, imp=.6); [m.tubo([(s*.43*(1-abs(t)**2.4), t*1.08, .37+.16*abs(t)**3) for t in [i/6-1 for i in range(13)]], .03, 'rojo', 'raiz', lados=6, imp=.5) for s in (-1, 1)]
    m.tubo([(0, -.10, .2), (0, -.10, 2.15)], [.045, .025], 'madera2', 'raiz', lados=8, imp=.4); m.lamina(lambda u, v: (.20*S(PI*u)*(1-v)**.5+.02, -.05+.88*u*(1-v), .62+1.42*v), 8, 8, 'blanco', 'raiz', .02, imp=1); m.lamina(lambda u, v: (.16*S(PI*u)*(1-v)**.5+.02, -.16-.74*u*(1-v), .62+1.16*v), 8, 8, 'rojo', 'raiz', .02, imp=.9); m.tubo([(0, -.10, .60), (.06, .84, .62)], .028, 'madera2', 'raiz', lados=6, imp=.3)
    m.lamina(lambda u, v: (.05*S(u*5), -.10+.34*u, 2.02+.14*v*(1-u)+.03*S(u*4)), 6, 3, 'laton', 'raiz', .015, imp=.25); m.torno([(0, 0), (.07, 0), (.09, .09), (.06, .17), (0, .19)], 'luz', 'raiz', (0, 1.0, .58), n=10, imp=.3); m.tubo([(0, 1.0, .42), (0, 1.0, .60)], .018, 'hierro', 'raiz', lados=6, imp=.15); return m
def hongo(m, x, y, h, r, mat='seta', incl=0):
    v = auxiliar(m, 'raiz', (x, y, 0), (0, incl, 0)); m.torno([(0, 0), (.30*r, 0), (.20*r, h*.35), (.17*r, h*.8), (.24*r, h), (0, h)], 'perla', v, n=14, imp=.6); m.torno([(0, h-.06*r), (.62*r, h-.10*r), (.98*r, h-.12*r), (1.0*r, h-.02*r), (.86*r, h+.28*r), (.52*r, h+.52*r), (0, h+.62*r)], mat, v, n=22, imp=1.2); m.torno([(.20*r, h-.05*r), (.94*r, h-.13*r), (.90*r, h-.16*r), (.20*r, h-.14*r)], 'luz', v, n=22, imp=.5)
    for a, t in ((.3, .35), (1.5, .62), (2.6, .36), (3.9, .58), (5.0, .34), (5.9, .74)): k = r*S(t*PI/2)*.93; m.bola((k*C(a), k*S(a), h-.02*r+.60*r*C(t*PI/2)), (.11*r, .11*r, .05*r), 'perla', v, (0, t*1.25, a), 2, imp=.14)
def setas():
    m = nuevo(); cerro(m, 'roca', 1.35, 1.2, 1.7, .15, 'alga', 6); hongo(m, -.22, .10, 1.15, .84); hongo(m, .72, -.20, .62, .48, 'coral1', .16); hongo(m, -.86, -.38, .42, .34, 'coral1', -.2); hongo(m, .44, .56, .38, .28); return m
def abeto():
    m = nuevo(); m.tubo([(0, 0, -.2), (0, 0, .5)], [.13, .09], 'madera2', 'raiz', lados=6, imp=.3)
    for k, (z, r, h) in enumerate(((.25, .74, .66), (.68, .60, .62), (1.08, .46, .58), (1.45, .31, .60))): falda(m, ('hoja3', 'hoja')[k % 2], 0, 0, z, r, h, 8, k*.4); falda(m, 'nieve', 0, 0, z+.10*h+.03, r*.84, h*.94, 8, k*.4, .8, .16, .30 if k < 3 else 0)
    return m
def monte():
    m = nuevo(); n = lambda a, t: 1+.15*S(3*a+1)+.10*S(7*a+2.2*t*3)+.05*S(13*a+5)*(1-t); cuesta(m, 'roca', 2.3, 2.9, 44, 12, n, (0, 0, -.5), (0, 1)); cuesta(m, 'nieve', 2.42, 2.98, 44, 9, lambda a, t: n(a, t)*(1+.02*S(9*a)), (0, 0, -.5), (.46, 1)); R = random.Random(3)
    for i in range(7): a = R.uniform(0, 6.28); t = R.uniform(.30, .48); k = 2.35*(1-t)**1.15*n(a, t); m.masa([('e', (k*C(a), k*S(a), -.5+2.9*t), (.34, .34, .16))], 'nieve', 'raiz', .07, 3, imp=.3)
    return m
def cabana():
    m = nuevo(); [m.tubo([(-.62, s*.50, z), (.62, s*.50, z)], .075, 'madera', 'raiz', lados=8, imp=.4) for s in (-1, 1) for z in (.08, .22, .36, .50, .64)]; [m.tubo([(s*.60, -.56, z), (s*.60, .56, z)], .075, 'madera2', 'raiz', lados=8, imp=.4) for s in (-1, 1) for z in (.15, .29, .43, .57)]; m.bloque((0, 0, .36), (1.1, .92, .66), 'madera2', 'raiz', .02, imp=.5)
    for s in (-1, 1): m.bloque((0, s*.36, .94), (1.44, .86, .07), 'madera2', 'raiz', .02, (s*rad(-38), 0, 0), imp=.6); m.masa([('c', [(-.62, s*.42, .96), (.62, s*.42, .96)], [(.16, .34, .10), (.16, .34, .10)])], 'nieve', 'raiz', .05, 3, imp=.9)
    m.masa([('c', [(-.64, 0, 1.24), (.64, 0, 1.24)], [(.14, .22, .12), (.14, .22, .12)])], 'nieve', 'raiz', .05, 3, imp=.8); m.bloque((.34, .22, 1.30), (.22, .22, .56), 'roca2', 'raiz', .03, imp=.4); m.masa([('e', (.34, .22, 1.60), (.16, .16, .07))], 'nieve', 'raiz', .04, 2, imp=.2); m.bloque((-.24, -.60, .30), (.26, .06, .46), 'rojo', 'raiz', .03, imp=.3); m.bloque((.24, -.60, .42), (.28, .06, .26), 'luz', 'raiz', .03, imp=.3); m.masa([('e', (0, 0, -.02), (1.15, 1.0, .14))], 'nieve', 'raiz', .07, 3, imp=.7); return m
def aguja():
    m = nuevo(); R = random.Random(17)
    for i, (x, y, r, h) in enumerate(((0, 0, .62, 2.6), (.66, -.10, .44, 1.7), (-.58, .16, .46, 1.9), (.22, .58, .40, 1.4), (-.22, -.56, .38, 1.2), (.95, .34, .26, .8))): a0 = R.uniform(0, 6); m.torno([(0, -.9), (r*1.15, -.9), (r, h*.25), (r*.74, h*.62), (r*.40, h*.92), (0, h)], ('basalto', 'basalto2')[i % 2], 'raiz', (x, y, 0), (R.uniform(-.07, .07), R.uniform(-.07, .07), a0), 6, suave=False); m.tubo([(x+r*.98*C(a0-1.9), y+r*.98*S(a0-1.9), -.4), (x+r*.90*C(a0-1.7), y+r*.90*S(a0-1.7), h*.22), (x+r*.72*C(a0-1.95), y+r*.72*S(a0-1.95), h*.5)], [.05, .035, .012], 'brasa', 'raiz', lados=6, imp=.3)
    return m
def volcan():
    m = nuevo(); n = lambda a, t: 1+.10*S(4*a+1)+.07*S(9*a+4*t)
    def f(u, v): a = 2*PI*u; t = v*.74; k = 2.5*(1-t)**1.5*n(a, t)+.10; return (k*C(a), k*S(a), -.6+2.9*t)
    m.lamina(f, 40, 10, 'basalto', 'raiz', 0, True, 1.3); z = -.6+2.9*.74; r = 2.5*.26**1.5+.12; m.torno([(r*.95, z-.10), (r*1.12, z-.02), (r*1.02, z+.10), (r*.80, z+.04), (r*.74, z-.16)], 'basalto2', 'raiz', n=20, imp=.5); m.torno([(0, z-.08), (r*.86, z-.10), (r*.80, z-.04), (0, z+.02)], 'brasa', 'raiz', n=18, imp=.4)
    for a, l in ((-1.2, .62), (-2.2, .80), (.3, .46), (2.0, .7), (-1.7, .30)): pts = []; [pts.append(((2.5*(1-t)**1.5*n(a+.10*S(t*14), t)+.13)*C(a+.10*S(t*14)), (2.5*(1-t)**1.5*n(a+.10*S(t*14), t)+.13)*S(a+.10*S(t*14)), -.6+2.9*t)) for t in [.75-l*.72*i/7 for i in range(8)]]; m.tubo(pts, [.07+.012*i for i in range(8)], 'brasa', 'raiz', lados=6, imp=.5)
    return m
def medusa():
    m = nuevo(); m.torno([(0, .02), (.34, -.02), (.46, -.06), (.50, .0), (.46, .20), (.32, .40), (.14, .48), (0, .50)], 'coral3', 'raiz', n=20, imp=1.2); m.torno([(0, .0), (.38, -.05), (.36, -.09), (0, -.05)], 'luz', 'raiz', n=18, imp=.4); [m.bola((.34*C(a), .34*S(a), .30), (.07, .07, .05), 'perla', 'raiz', sub=2, imp=.12) for a in [i*PI/3 for i in range(6)]]
    for i in range(8): a = i*PI/4; l = .8+.25*(i % 2); m.tubo([(.34*C(a)+.06*S(z*6+i), .34*S(a)+.06*C(z*5+i), -.04-l*z) for z in [j/5 for j in range(6)]], [.032, .030, .026, .02, .014, .006], ('coral3', 'perla')[i % 2], 'raiz', lados=6, imp=.3)
    for i in range(3): a = i*2.1; m.lamina(lambda u, v, a=a: (.12*C(a)+.07*(2*u-1)*C(a+1.5)*(1-.6*v)+.05*S(v*9), .12*S(a)+.07*(2*u-1)*S(a+1.5)*(1-.6*v)+.05*C(v*8), -.04-.95*v), 3, 9, 'coral1', 'raiz', .02, imp=.35)
    return m
def pez():
    m = nuevo(); m.masa([('e', (0, -.05, 0), (.15, .34, .24)), ('e', (0, .22, 0), (.08, .2, .13))], 'coral2', 'raiz', .035, 4, imp=1.3); m.masa([('c', [(0, .36, 0), (0, .58, .18)], [(.03, .06, .06), (.02, .05, .05)]), ('c', [(0, .36, 0), (0, .58, -.16)], [(.03, .06, .06), (.02, .05, .05)])], 'coral1', 'raiz', .025, 2, imp=.6); m.masa([('c', [(0, -.08, .20), (0, .12, .32)], [(.03, .10, .05), (.02, .05, .03)])], 'coral1', 'raiz', .025, 2, imp=.4)
    for s in (-1, 1): m.bola((s*.118, -.24, .05), .05, 'perla', 'raiz', sub=2, imp=.25); m.bola((s*.148, -.26, .05), .028, 'basalto', 'raiz', sub=2, imp=.18); m.hoja((s*.13, -.05, -.05), (s*.7, .7, -.2), (0, 0, 1), .20, .12, 'coral1', 'raiz', .05, .06, .02, imp=.3)
    for y in (-.10, .08): m.masa([('e', (0, y, 0), (.158-.03*(y > 0), .035, .235-.04*(y > 0)))], 'perla', 'raiz', .025, 2, imp=.35)
    return m
def coralote():
    m = nuevo(); R = random.Random(31); m.masa([('e', (0, 0, -.1), (1.3, 1.1, .5)), ('e', (.7, .3, .1), (.6, .55, .45)), ('e', (-.7, -.2, .1), (.6, .5, .4))], 'roca', 'raiz', .08, 3, imp=1); rama(m, 'coral1', (-.45, .05, .2), (-.1, .1, 1), .55, .15, 3, R, vox=.05)['imp'] = 1.6; rama(m, 'coral2', (.62, .22, .3), (.2, .1, 1), .42, .12, 2, R, vox=.045)['imp'] = 1.1
    for x, y, h, r in ((.12, -.55, .72, .16), (.40, -.62, .50, .13), (-.10, -.72, .42, .12), (.95, -.30, .46, .13)): m.torno([(0, 0), (r*.7, 0), (r, h*.5), (r*1.1, h), (r*.74, h), (r*.55, h*.6), (0, h*.55)], 'coral3', 'raiz', (x, y, .05), (0, .12*x, 0), 12, imp=.5)
    for a, z, r in ((3.5, .22, .52), (4.1, .44, .38), (.4, .42, .44)): m.torno([(0, 0), (r*.5, .02), (r, .10), (r*.96, .15), (r*.4, .08), (0, .07)], 'alga', 'raiz', (.9*C(a), .8*S(a), z), (0, 0, 0), 18, imp=.5)
    m.masa([('e', (-.1, .7, .3), (.42, .38, .34))], 'coral2', 'raiz', .06, 2, imp=.5); return m
def palmera():
    m = nuevo()
    for x, y, h, d, n in ((0, 0, 2.1, .55, 9), (.25, .22, 1.35, -.45, 7)):
        pts = curva([(x, y, -.3), (x+d*.15, y, h*.35), (x+d*.5, y, h*.72), (x+d, y, h)], 9); m.tubo(pts, [.17-.009*i for i in range(9)], 'madera', 'raiz', lados=8, imp=.8); [m.aro(tuple(V3(pts[i])), .158-.009*i, .02, 'madera2', 'raiz', (0, .25, 0), n=12, imp=.15) for i in range(1, 8)]
        for i in range(n): a = 2*PI*i/n+h; m.hoja((x+d, y, h), (C(a), S(a), .30+.16*(i % 2)), (-C(a)*.3, -S(a)*.3, 1), 1.16*h**.25, .40, ('hoja', 'hoja2')[i % 2], 'raiz', 1.15, .45, .03, imp=.8)
        [m.bola((x+d+.11*C(a), y+.11*S(a), h-.07), .085, 'madera2', 'raiz', sub=2, imp=.15) for a in (.5, 2.6, 4.7)]
    m.masa([('e', (.1, .1, -.10), (.85, .75, .22))], 'arenisca2', 'raiz', .07, 3, imp=.6); m.masa([('e', (.6, -.3, .06), (.18, .16, .13)), ('e', (-.5, .1, .06), (.16, .15, .12))], 'hoja2', 'raiz', .05, 2, imp=.3); return m
def ruina():
    m = nuevo(); m.masa([('e', (0, 0, -.16), (1.9, 1.15, .30))], 'arenisca2', 'raiz', .08, 3, imp=.8)
    for s, h in ((-1, 1.7), (1, 1.7)): m.bloque((s*.95, 0, .10), (.62, .62, .24), 'arenisca', 'raiz', .04); [m.torno([(0, 0), (.24, 0), (.25, .03), (.235, .36), (.22, .385), (0, .385)], ('arenisca2', 'arenisca')[i % 2], 'raiz', (s*.95, 0, .22+.385*i), (0, 0, i*.7), 14, imp=.6) for i in range(4)]; m.bloque((s*.95, 0, 1.84), (.64, .64, .18), 'arenisca', 'raiz', .035, imp=.7)
    for i in range(8):
        a = PI*(i+.5)/9; m.bloque((-.95*C(a), 0, 1.92+.80*S(a)), (.34, .50, .30), ('arenisca2', 'arenisca')[i % 2], 'raiz', .035, (0, a-PI/2, 0), 2, imp=.45)
    m.torno([(0, 0), (.22, 0), (.20, .05), (.10, .08), (0, .09)], 'laton', 'raiz', (0, -.24, 2.74), (rad(90), 0, 0), 18, imp=.4); m.bloque((.30, -.70, .08), (.42, .34, .26), 'arenisca', 'raiz', .04, (.2, .1, .5), 2, imp=.4); m.torno([(0, 0), (.22, 0), (.23, .34), (0, .36)], 'arenisca2', 'raiz', (-.35, -.66, .14), (rad(84), 0, .9), 14, imp=.4); return m
def penasco():
    m = nuevo(); R = random.Random(23)
    for i, (x, y, r, h) in enumerate(((0, 0, .58, 1.15), (.52, -.16, .38, .66), (-.46, .18, .40, .78), (.10, -.52, .30, .42), (.18, .48, .32, .55))): m.torno([(0, -.5), (r*1.12, -.5), (r*1.05, h*.35), (r*.82, h*.74), (r*.42, h*.97), (0, h)], ('roca', 'roca2')[i % 2], 'raiz', (x, y, 0), (R.uniform(-.14, .14), R.uniform(-.14, .14), R.uniform(0, 6)), 7, suave=False)
    m.masa([('e', (0, 0, 1.06), (.34, .32, .13)), ('e', (-.44, .18, .74), (.22, .2, .10))], 'hoja2', 'raiz', .05, 3, imp=.5); return m
OBJ = dict(penasco=(penasco, 460), hielo=(hielo, 900), basalto=(basalto, 700), caldero=(caldero, 900), coral=(coral, 1100), columna=(columna, 800), vasija=(vasija, 820), pinitos=(pinitos, 1000), algas=(algas, 860), juncos=(juncos, 900), casaisla=(casaisla, 2100), globo=(globo, 1000), ave=(ave, 220), domo=(domo, 1900), arbolon=(arbolon, 1000), velero=(velero, 1100), setas=(setas, 1800), abeto=(abeto, 640), monte=(monte, 900), cabana=(cabana, 1200), aguja=(aguja, 560), volcan=(volcan, 1100), medusa=(medusa, 700), pez=(pez, 420), coralote=(coralote, 1700), palmera=(palmera, 1000), ruina=(ruina, 1300))
if __name__ == '__main__':
    d = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../public/modelos')); quiere = sys.argv[1:] or list(OBJ)
    for n in quiere: limpiar(); f, t = OBJ[n]; exportar(f(), f'{d}/o-{n}', t, 24)
    json.dump({n: [t[k] for k in ('bajo', 'medio', 'alto', 'hueco')]+[t['emite'], t['brillo']] for n, t in {**TONOS, **T2}.items()}, open(f'{d}/objetos.json', 'w'), separators=(',', ':'))
