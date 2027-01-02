"""Todo lo que no es mago: bloques, plantas, faroles, estrellas, el faro y los sobres."""
import sys
from magos3d import *
TONOS = dict(piedra=tono('#e9d3b4', '#b98f7c', '#fff3dc', '#7d5560', filo=.6), piedra2=tono('#f8ead0', '#d3b096', '#fffaf0', '#8f6a68', filo=.5), zocalo=tono('#b98a78', '#8a5c5c', '#dcb298', '#4f3040', filo=.5), laton=tono('#eaa93a', '#a8621f', '#ffe084', '#5c2f0f', brillo=.95, filo=.9), teja=tono('#1f8a8c', '#125563', '#57cdb9', '#08303d', brillo=.4, filo=.6), tejaclara=tono('#3cb0a8', '#1f8a8c', '#8ce8d4', '#0f5060', brillo=.4, filo=.5),
    madera=tono('#c07a45', '#84492c', '#eeae6c', '#4a2318', filo=.6), madera2=tono('#9a5a36', '#653622', '#cb8850', '#381a12', filo=.6), barro=tono('#e07a4a', '#a8482f', '#ffad74', '#642618', filo=.6), tierra=tono('#6a3f30', '#47281f', '#8f5b43', '#2a1511'), cuerda=tono('#e8c48a', '#b98a56', '#fff0c4', '#74502f'), hierro=tono('#54597c', '#353a58', '#858cb0', '#1b1e34', brillo=.6, filo=.8),
    hoja=tono('#3fa653', '#1d7147', '#8fd85a', '#0f4434', brillo=.25), hoja2=tono('#79cb50', '#3c9a4a', '#d2f070', '#17583a', brillo=.25), hoja3=tono('#237d4b', '#135240', '#55b65a', '#0a3330'), flor=tono('#ff9a8a', '#e8606c', '#ffd2b4', '#a8384e'), flor2=tono('#fff0c8', '#f2c88a', '#ffffff', '#b98a56'), luz=tono('#ffe27a', '#ffb43a', '#fffad0', '#ff9a2a', emite=1, filo=0), vidrio=tono('#ffedb0', '#ffc765', '#fffce4', '#f0a040', emite=.45, brillo=1, filo=0), apagado=tono('#6f7f9a', '#4a5876', '#a3b4c8', '#2c3550', brillo=.8, filo=0),
    libro1=tono('#d8504a', '#9a2c3a', '#ff8a70', '#561422'), libro2=tono('#2f8f9a', '#1b5a70', '#62c8c0', '#0d3040'), libro3=tono('#f0b040', '#b8732a', '#ffe08a', '#6a3a14'), papel=tono('#fff4dc', '#dcc3a4', '#ffffff', '#9a7a64'), blanco=tono('#fff8ec', '#dcc8c4', '#ffffff', '#9a8490', filo=.4), rojo=tono('#e8583f', '#a82e38', '#ff9468', '#641226', filo=.5), estrella=tono('#ffe45c', '#ffb02e', '#fffcc8', '#f08a1c', emite=.55, brillo=.9, filo=.6), espina=tono('#8a5a3c', '#553024', '#c08a58', '#2f1612', filo=.7), sello=tono('#e8453f', '#a8242f', '#ff8266', '#5f0e20', brillo=.6, filo=.6), sobre=tono('#fff0cf', '#e8c592', '#fffdf2', '#b5855a', filo=.4), sobre2=tono('#f3d49c', '#d3a468', '#fff0c8', '#94683f', filo=.4), negro=tono('#2a1a30', '#1a0f20', '#44304c', '#0e0712'))
def nuevo(): return Modelo('objeto', TONOS)
def piedra():
    m = nuevo(); m.bloque((0, 0, .44), (.98, .98, .88), 'piedra', 'raiz', .055); m.bloque((0, 0, .06), (1.0, 1.0, .14), 'zocalo', 'raiz', .03); m.bloque((0, 0, .94), (1.0, 1.0, .16), 'teja', 'raiz', .045, imp=1.1); m.bloque((0, 0, 1.015), (.70, .70, .05), 'tejaclara', 'raiz', .02, imp=.8); estrella(m, (0, 0, 1.035), .20, .035, 'laton', 'raiz', (rad(-90), 0, 0), 4, .45, .5)
    for a in range(4): v = auxiliar(m, 'raiz', (0, 0, 0), (0, 0, a*PI/2)); m.bloque((0, -.492, .46), (.52, .03, .40), 'piedra2', v, .014, imp=.6); m.bola((0, -.512, .46), (.10, .04, .10), 'laton', v, sub=2, imp=.5)
    return m
def runas():
    m = nuevo(); m.bloque((0, 0, .46), (.96, .96, .92), 'piedra', 'raiz', .07); m.bloque((0, 0, .97), (.80, .80, .14), 'piedra2', 'raiz', .05); m.bloque((0, 0, .05), (1.0, 1.0, .12), 'zocalo', 'raiz', .03)
    for a in range(4): v = auxiliar(m, 'raiz', (0, 0, 0), (0, 0, a*PI/2)); luna(m, (0, -.485, .50), .15, .05, 'luz', v, (0, a*1.57, 0), 2.1, .6)
    return m
def estante():
    m = nuevo(); m.bloque((0, 0, .50), (.98, .78, 1.0), 'madera2', 'raiz', .04); m.bloque((0, 0, 1.03), (1.0, .98, .10), 'madera', 'raiz', .03); m.bloque((0, 0, .05), (1.0, .98, .12), 'madera', 'raiz', .03); R = random.Random(3)
    for a in (0, 1):
        v = auxiliar(m, 'raiz', (0, 0, 0), (0, 0, a*PI)); [m.bloque((s*.465, -.43, .52), (.07, .12, .90), 'madera', v, .02, imp=.5) for s in (-1, 1)]; m.bloque((0, -.43, .53), (.90, .12, .06), 'madera', v, .015, imp=.5)
        for z in (.12, .57):
            x = -.40
            while x < .36: w = R.uniform(.075, .125); h = R.uniform(.28, .37); m.bloque((x+w/2, -.43, z+h/2), (w*.92, .11, h), R.choice(['libro1', 'libro2', 'libro3', 'papel']), v, .014, (0, R.uniform(-.05, .05), 0), 2, imp=.35); x += w
    m.bloque((-.12, 0, 1.13), (.46, .34, .09), 'libro1', 'raiz', .02, (0, 0, .3), imp=.5); m.bloque((-.10, .02, 1.21), (.40, .30, .08), 'libro3', 'raiz', .02, (0, 0, -.15), imp=.5); return m
def maceta():
    m = nuevo(); m.bloque((0, 0, .33), (.90, .90, .62), 'barro', 'raiz', .06, talla=1.06); m.bloque((0, 0, .66), (1.0, 1.0, .18), 'barro', 'raiz', .045); m.bloque((0, 0, .74), (.80, .80, .06), 'tierra', 'raiz', .02, imp=.4); R = random.Random(5)
    for a in range(4): v = auxiliar(m, 'raiz', (0, 0, 0), (0, 0, a*PI/2)); m.tubo([(-.34, -.487, .34), (-.17, -.492, .24), (0, -.495, .34), (.17, -.492, .44), (.34, -.487, .34)], .026, 'piedra2', v, lados=6, imp=.4)
    for i in range(11): a = i*2.4; r = .10+.24*(i % 3)/2; d = (C(a), S(a)); m.hoja((d[0]*r, d[1]*r, .74), (d[0]*.75, d[1]*.75, 1), (-d[0], -d[1], .8), R.uniform(.38, .52), .27, ('hoja', 'hoja2', 'hoja3')[i % 3], 'raiz', -.25, .2, .04, imp=.8)
    for x, y, z in ((.16, -.22, 1.10), (-.24, -.10, 1.14), (.06, .24, 1.12)): [m.bola((x+.075*C(a), y+.075*S(a), z), (.055, .055, .035), 'flor', 'raiz', sub=2, imp=.3) for a in [i*PI*.4 for i in range(5)]]; m.bola((x, y, z+.02), .04, 'luz', 'raiz', sub=2, imp=.3)
    return m
def barril():
    m = nuevo(); m.torno([(.0, .0), (.37, .0), (.40, .03), (.465, .32), (.475, .50), (.465, .68), (.40, .97), (.37, 1.0), (.35, 1.0), (.35, .95), (.0, .95)], 'madera', 'raiz', n=24, imp=1); [m.torno([(r-.01, z-.045), (r+.022, z-.04), (r+.022, z+.04), (r-.01, z+.045)], 'hierro', 'raiz', n=24, imp=.6) for z, r in ((.14, .425), (.86, .425), (.50, .474))]
    for i in range(12): a = 2*PI*i/12; m.tubo([(.412*C(a), .412*S(a), .05), (.478*C(a), .478*S(a), .5), (.412*C(a), .412*S(a), .95)], .011, 'madera2', 'raiz', lados=4, imp=.25)
    for i in range(3): m.aro((.02, 0, .985+.06*i), .22-.01*i, .038, 'cuerda', 'raiz', n=20, imp=.5)
    return m
def cajon():
    m = nuevo(); m.bloque((0, 0, .44), (.84, .84, .84), 'madera2', 'raiz', .02)
    for s in (-1, 1):
        for t in (-1, 1): m.bloque((s*.415, t*.415, .45), (.14, .14, .90), 'madera', 'raiz', .025, imp=.6)
        for z in (.07, .83): m.bloque((s*.43, 0, z), (.10, .76, .14), 'madera', 'raiz', .02, imp=.5); m.bloque((0, s*.43, z), (.76, .10, .14), 'madera', 'raiz', .02, imp=.5)
    for a in range(4): v = auxiliar(m, 'raiz', (0, 0, 0), (0, 0, a*PI/2)); estrella(m, (0, -.432, .45), .20, .035, 'laton', v, imp=.6)
    m.bloque((0, 0, .885), (.66, .30, .05), 'madera', 'raiz', .015, imp=.5); estrella(m, (0, 0, .90), .17, .05, 'laton', 'raiz', (rad(-90), 0, 0), imp=.6); return m
def mata(n=15, semilla=2):
    m = nuevo(); R = random.Random(semilla)
    for i in range(n): a = i*2.39996+semilla; r = .40*math.sqrt(i/n); d = (C(a), S(a)); m.hoja((d[0]*r*.8, d[1]*r*.8, -.02), (d[0]*(.35+r*.8), d[1]*(.35+r*.8), 1), (-d[0], -d[1], .7), R.uniform(.72, 1.0)*(1-.25*r), R.uniform(.30, .38), ('hoja', 'hoja2', 'hoja3', 'hoja')[i % 4], 'raiz', -.32, .18, .045, 'hoja2' if i % 4 == 0 else None, imp=1)
    m.masa([('e', (0, 0, .12), (.40, .40, .24))], 'hoja3', 'raiz', .04, 4, imp=.3)
    if semilla % 2: [m.bola((.22*C(a), .22*S(a), .80+.05*S(a*3)), (.07, .07, .055), 'flor', 'raiz', sub=2, imp=.3) for a in (.6, 2.7, 4.6)]
    return m
def zarza():
    m = nuevo(); R = random.Random(9)
    for k in range(3): a0 = k*2.09; m.mechon([(.20*C(a0+t*3.4)*(1-.2*t), .20*S(a0+t*3.4)*(1-.2*t), -.05+1.35*t) for t in [i/9 for i in range(10)]], [.105*(1-.72*i/9) for i in range(10)], 'espina', 'raiz', .02)
    for i in range(16): t = .08+.84*i/16; a = (i % 3)*2.09+t*3.4; p = V3((.20*C(a), .20*S(a), 1.30*t)); d = V3((C(a+.6), S(a+.6), .5)); m.tubo([tuple(p+d*.06), tuple(p+d*.15), tuple(p+d*.24)], [.042, .024, .004], 'flor2', 'raiz', lados=6, imp=.25)
    for i in range(7): t = .2+.1*i; a = i*2.2; m.hoja((.20*C(a), .20*S(a), 1.25*t), (C(a), S(a), .5), (-C(a)*.5, -S(a)*.5, 1), .30, .20, ('hoja', 'hoja2')[i % 2], 'raiz', .2, .2, .03, imp=.6)
    m.bola((0, 0, 1.28), (.11, .11, .09), 'flor', 'raiz', sub=2, imp=.5); return m
def brote():   # raiz que sale del piso
    m = nuevo(); m.mechon(curva([(0, 0, -.1), (-.05, 0, .30), (.06, 0, .66), (.30, 0, .92), (.48, 0, .94)], 9), [.17, .165, .15, .135, .115, .09, .062, .036, .008], 'espina', 'raiz', .02); [m.tubo([(x, y, z), (x*1.5-.03, y*2.4, z+.10)], [.05, .004], 'espina', 'raiz', lados=6, imp=.3) for x, y, z in ((-.06, .08, .34), (.05, -.08, .55), (.20, .07, .80))]; m.hoja((.02, 0, .55), (-.7, .3, .6), (.4, 0, .9), .26, .17, 'hoja2', 'raiz', .2, .2, .03, imp=.6); return m
def florcita():
    m = nuevo(); m.tubo([(0, 0, -.02), (.02, 0, .18), (.0, 0, .36)], [.028, .024, .020], 'hoja', 'raiz', lados=6, imp=.5); m.hoja((.0, 0, .08), (.8, .1, .6), (-.4, 0, 1), .22, .13, 'hoja2', 'raiz', .2, .2, .025, imp=.5); m.hoja((.0, 0, .12), (-.8, -.1, .5), (.4, 0, 1), .20, .12, 'hoja', 'raiz', .2, .2, .025, imp=.5)
    [m.bola((.095*C(a), .095*S(a), .385), (.072, .072, .035), 'flor', 'raiz', (0, .25, a), 2, imp=.6) for a in [i*PI*.4 for i in range(5)]]; m.bola((0, 0, .41), (.058, .058, .045), 'luz', 'raiz', sub=2, imp=.5); return m
def farol(encendido):
    m = nuevo(); m.torno([(.0, .0), (.30, .0), (.32, .05), (.22, .12), (.11, .18), (.075, .26), (.065, .84), (.10, .88), (.0, .88)], 'hierro', 'raiz', n=18, imp=.9); m.torno([(.0, .86), (.17, .86), (.19, .90), (.17, .94), (.0, .94)], 'laton', 'raiz', n=18, imp=.6); m.torno([(.0, .94), (.13, .94), (.17, 1.06), (.17, 1.16), (.13, 1.27), (.0, 1.27)], 'luz' if encendido else 'apagado', 'raiz', n=18, imp=.9)
    [m.tubo([(.15*C(a), .15*S(a), .93), (.195*C(a), .195*S(a), 1.11), (.14*C(a), .14*S(a), 1.28)], .020, 'laton', 'raiz', lados=6, imp=.35) for a in [i*PI/2+.78 for i in range(4)]]; m.torno([(.0, 1.26), (.20, 1.26), (.21, 1.30), (.10, 1.42), (.04, 1.46), (.0, 1.54)], 'laton', 'raiz', n=18, imp=.8); return m
def estrellita():
    m = nuevo(); estrella(m, (0, 0, .42), .40, .17, 'estrella', 'raiz', hondo=.52, imp=1); return m
def llamita():
    m = nuevo(); m.masa([('c', [(0, 0, .18), (.02, 0, .40), (-.03, 0, .62), (.05, 0, .80)], [.17, .15, .085, .012]), ('c', [(.10, 0, .26), (.16, 0, .46)], [.08, .012]), ('c', [(-.10, 0, .24), (-.17, 0, .50)], [.08, .012])], 'luz', 'raiz', .018, 3); return m
def prisma():
    m = nuevo(); estrella(m, (0, 0, .62), .36, .20, 'estrella', 'raiz', puntas=4, hondo=.55); m.aro((0, 0, .62), .46, .035, 'laton', 'raiz', (rad(72), 0, 0), n=32, imp=.7); m.aro((0, 0, .62), .40, .026, 'laton', 'raiz', (rad(25), .6, 0), n=32, imp=.6); m.torno([(.0, .0), (.17, .0), (.20, .04), (.08, .11), (.0, .16)], 'laton', 'raiz', n=18, imp=.6); return m
def faro():    # el faro chiquito del centro; la luz gira aparte
    m = nuevo(); m.hueso('luz', (0, 0, 1.72), 'raiz')
    m.torno([(.0, .0), (.62, .0), (.64, .08), (.56, .16), (.50, .20), (.0, .20)], 'zocalo', 'raiz', n=28, imp=.8)
    for i, (z0, z1, r0, r1) in enumerate(((.20, .55, .46, .40), (.55, .90, .40, .345), (.90, 1.25, .345, .30), (1.25, 1.50, .30, .27))): m.torno([(r0-.02, z0), (r0, z0), (r1, z1), (r1-.02, z1)], 'rojo' if i % 2 == 0 else 'blanco', 'raiz', n=28, imp=.8)
    m.torno([(.0, 1.48), (.27, 1.48), (.38, 1.52), (.39, 1.58), (.0, 1.59)], 'laton', 'raiz', n=28, imp=.8); m.torno([(.0, 1.58), (.20, 1.58), (.235, 1.72), (.20, 1.88), (.0, 1.88)], 'vidrio', 'raiz', n=20, imp=.6); m.bola((0, 0, 1.73), .13, 'luz', 'raiz', sub=2, imp=.5); [m.tubo([(.23*C(a), .23*S(a), 1.58), (.245*C(a), .245*S(a), 1.73), (.22*C(a), .22*S(a), 1.89)], .018, 'laton', 'raiz', lados=6, imp=.3) for a in [i*PI/3 for i in range(6)]]
    [m.tubo([(.36*C(a), .36*S(a), 1.58), (.36*C(a), .36*S(a), 1.70)], .014, 'laton', 'raiz', lados=4, imp=.2) for a in [i*PI/6 for i in range(12)]]; m.aro((0, 0, 1.71), .36, .016, 'laton', 'raiz', n=28, imp=.4); m.torno([(.0, 1.87), (.30, 1.87), (.32, 1.91), (.17, 2.06), (.05, 2.12), (.0, 2.13)], 'teja', 'raiz', n=28, imp=.9); m.bola((0, 0, 2.18), .065, 'laton', 'raiz', sub=2, imp=.5)
    m.bloque((0, -.44, .36), (.20, .06, .32), 'madera2', 'raiz', .02, imp=.5); [m.bloque((0, -.385+.0*z, z), (.11, .05, .14), 'vidrio', 'raiz', .02, imp=.4) for z in (.74, 1.08)]
    for s in (-1, 1): m.torno([(.05, .22), (.13, .50), (.16, .51), (.16, .46), (.09, .22)], 'laton', 'luz', (s*.02, 0, 0), (0, s*rad(90), 0), 18, imp=.5)
    return m
def base():    # plato donde se guardan las estrellas
    m = nuevo(); m.torno([(.0, .0), (.62, .0), (.66, .05), (.60, .12), (.40, .16), (.22, .30), (.18, .44), (.20, .50), (.0, .50)], 'piedra2', 'raiz', n=32, imp=.9); m.torno([(.0, .46), (.20, .48), (.42, .62), (.56, .80), (.60, .80), (.60, .74), (.46, .55), (.26, .42)], 'laton', 'raiz', n=32, imp=1); m.aro((0, 0, .80), .58, .030, 'laton', 'raiz', n=32, imp=.6); [m.bola((.585*C(a), .585*S(a), .66+.0), .0, 'luz', 'raiz', sub=1) for a in []]; return m
def baranda():
    m = nuevo(); m.bloque((0, 0, -.16), (1.0, .46, .40), 'piedra2', 'raiz', .05); m.bloque((0, 0, -.62), (.98, .38, .60), 'zocalo', 'raiz', .04); m.torno([(.0, .0), (.10, .03), (.11, .07), (.055, .12), (.05, .34), (.09, .38), (.09, .42), (.0, .47)], 'laton', 'raiz', n=12, imp=.8); m.tubo([(-.5, 0, .29), (0, 0, .29), (.5, 0, .29)], .034, 'laton', 'raiz', lados=6, imp=.5); return m
def islote():
    m = nuevo(); m.masa([('e', (0, 0, -.10), (1.5, 1.2, .30)), ('c', [(0, 0, -.2), (.1, 0, -1.0), (0, .05, -1.7)], [(1.2, .95, .4), (.7, .6, .4), .12]), ('c', [(-.7, .1, -.3), (-.75, .1, -1.0)], [(.5, .45, .3), .08])], 'zocalo', 'raiz', .07, 3); m.masa([('e', (0, 0, .10), (1.5, 1.2, .17)), ('e', (.5, .2, .22), (.6, .5, .2))], 'hoja', 'raiz', .06, 4)
    for x, y, s in ((-.6, .1, 1.0), (.1, .45, .8), (.75, -.1, .9)): m.tubo([(x, y, .15), (x, y, .15+.5*s)], [.09*s, .06*s], 'madera2', 'raiz', lados=6, imp=.4); m.masa([('e', (x, y, .15+.85*s), (.42*s, .42*s, .40*s)), ('e', (x+.2*s, y-.1, .15+.68*s), (.28*s, .28*s, .24*s)), ('e', (x-.22*s, y, .15+.72*s), (.28*s, .26*s, .26*s))], 'hoja2' if s < .95 else 'hoja3', 'raiz', .05, 3)
    return m
def granfaro():
    m = nuevo(); m.masa([('e', (0, 0, -.2), (2.0, 1.7, .40)), ('c', [(0, 0, -.3), (.1, 0, -1.5), (0, 0, -2.6)], [(1.6, 1.35, .5), (.9, .8, .5), .15])], 'zocalo', 'raiz', .09, 3); m.masa([('e', (0, 0, .08), (1.95, 1.65, .20))], 'hoja', 'raiz', .08, 3)
    for i in range(6): z0 = .2+i*.62; r0 = .78-.065*i; m.torno([(r0-.05, z0), (r0, z0), (r0-.065, z0+.62), (r0-.12, z0+.62)], 'rojo' if i % 2 == 0 else 'blanco', 'raiz', n=28)
    z = 3.92; m.torno([(.0, z-.05), (.40, z-.05), (.60, z+.02), (.61, z+.10), (.0, z+.12)], 'laton', 'raiz', n=28); m.torno([(.0, z+.1), (.30, z+.1), (.36, z+.36), (.30, z+.66), (.0, z+.66)], 'luz', 'raiz', n=20); [m.tubo([(.36*C(a), .36*S(a), z+.1), (.38*C(a), .38*S(a), z+.38), (.34*C(a), .34*S(a), z+.68)], .03, 'laton', 'raiz', lados=6, imp=.4) for a in [i*PI/3 for i in range(6)]]; m.torno([(.0, z+.64), (.48, z+.64), (.50, z+.70), (.28, z+.98), (.07, z+1.10), (.0, z+1.34)], 'teja', 'raiz', n=28)
    m.masa([('e', (1.05, -.3, .42), (.62, .55, .34))], 'piedra', 'raiz', .06, 2); m.torno([(.0, .55), (.72, .55), (.74, .62), (.35, 1.02), (.0, 1.15)], 'teja', 'raiz', (1.05, -.3, .05), n=6); m.bloque((0, -.76, .50), (.30, .12, .52), 'madera2', 'raiz', .04); return m
OBJ = dict(piedra=(piedra, 700), runas=(runas, 560), estante=(estante, 900), maceta=(maceta, 1100), barril=(barril, 760), cajon=(cajon, 900), mata1=(lambda: mata(15, 2), 800), mata2=(lambda: mata(13, 3), 800), zarza=(zarza, 800), brote=(brote, 420), florcita=(florcita, 320), farol0=(lambda: farol(0), 700), farol1=(lambda: farol(1), 700), estrellita=(estrellita, 320), llamita=(llamita, 320), prisma=(prisma, 900), faro=(faro, 2600), base=(base, 900), baranda=(baranda, 420), islote=(islote, 1900), granfaro=(granfaro, 2800))
if __name__ == '__main__':
    d = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../public/modelos')); quiere = sys.argv[1:] or list(OBJ)
    for n in quiere: limpiar(); f, t = OBJ[n]; exportar(f(), f'{d}/o-{n}', t, 24)
    json.dump({n: [t[k] for k in ('bajo', 'medio', 'alto', 'hueco')]+[t['emite'], t['brillo']] for n, t in TONOS.items()}, open(f'{d}/objetos.json', 'w'), separators=(',', ':'))
