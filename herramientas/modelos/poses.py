"""Poses para las fotos y exportacion. Angulos en la convencion del juego (x derecha, y arriba, z al frente)."""
import sys
from kit import *
POSES = dict(
    seguro=dict(raiz=(0, -.30, 0), torso=(0, .06, 0), cabeza=(.02, .22, -.07), brazoD=(-1.05, -.25, -.62), manoD=(-.52, -.25, .05), brazoI=(.20, .30, .62), manoI=(-1.20, .0, -1.15), piernaI=(-.06, .30, .14), piernaD=(.05, -.18, -.14), vara=(.02, 0, .30)),
    lanza=dict(raiz=(0, -.42, 0), cadera=(.10, 0, 0), torso=(.16, .30, 0), cabeza=(-.10, .10, .06), brazoD=(-2.45, .10, .45), manoD=(-.45, 0, 0), brazoI=(-1.42, .25, .15), manoI=(-.35, 0, 0), piernaI=(-.55, .1, .08), piernaD=(.55, -.2, -.10)),
    gana=dict(raiz=(0, -.18, 0), torso=(-.10, 0, 0), cabeza=(-.16, .05, .10), brazoD=(-2.75, 0, .42), manoD=(-.20, 0, 0), brazoI=(-2.65, 0, -.55), manoI=(-.30, 0, 0), piernaI=(-.05, .25, .22), piernaD=(-.05, -.25, -.22)),
    golpe=dict(raiz=(0, -.30, 0), cadera=(-.18, 0, .05), torso=(-.28, -.15, .05), cabeza=(-.22, .20, .16), brazoD=(-.55, 0, -.95), manoD=(-.5, 0, 0), brazoI=(-.35, 0, 1.05), manoI=(-.7, 0, 0), piernaI=(-.55, 0, .16), piernaD=(.20, 0, -.10)),
    quieto=dict())
GESTOS = dict(seguro=dict(parp=(.34, .46), ceja=((.0, -.16), (.055, -.10)), boca='A'), pillo=dict(parp=(.20, .20), ceja=((-.02, .20), (.045, -.15)), boca='B'), rie=dict(parp=(1, 1), ceja=((.07, -.10), (.07, -.10)), boca='B'), ataca=dict(parp=(.22, .22), ceja=((-.05, .28), (-.05, .28)), boca='B'), queja=dict(parp=(.88, .88), ceja=((.03, -.30), (.03, -.30)), boca='C'), abierto=dict(parp=(.10, .10), ceja=((.04, -.06), (.04, -.06)), boca='B'), calma=dict(parp=(.52, .52), ceja=((.01, -.08), (.03, -.05)), boca='A'))
def posar(m, pose, gesto):
    for h, (x, y, z) in POSES[pose].items() if isinstance(pose, str) else pose.items():
        if h in m.huesos: m.huesos[h].rotation_mode = 'XZY'; q = Euler((x, 0, 0)).to_matrix(); m.huesos[h].rotation_mode = 'QUATERNION'; m.huesos[h].rotation_quaternion = (Matrix.Rotation(-z, 3, 'Y') @ Matrix.Rotation(y, 3, 'Z') @ q).to_quaternion()
    g = GESTOS[gesto] if isinstance(gesto, str) else gesto
    if 'parpI' not in m.huesos: return
    for i, l in enumerate('ID'):
        s = 1 if l == 'I' else -1; m.huesos['parp'+l].scale = (1, 1, max(.001, g['parp'][i])); c = m.huesos.get('ceja'+l)
        if c: c.location.z += g['ceja'][i][0]; c.rotation_euler = (0, s*g['ceja'][i][1], 0)
    for b in 'ABC':
        if 'boca'+b in m.huesos: m.huesos['boca'+b].scale = (1,)*3 if b == g['boca'] else (.0001,)*3
def cli(MAGOS):
    """python3 magos3d.py ver bruno seguro seguro salida.png [maestra] | python3 magos3d.py exportar bruno [maestra]"""
    a = sys.argv[1:]; maestra = 'maestra' in a; limpiar(); m = MAGOS[a[1]](maestra); nom = a[1]+('-maestra' if maestra else '')
    if a[0] == 'exportar':
        d = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../public/modelos')); exportar(m, f'{d}/{nom}-alto', 24000); exportar(m, f'{d}/{nom}-bajo', 7500, 18)
        json.dump({n: [t[k] for k in ('bajo', 'medio', 'alto', 'hueco')]+[t['emite'], t['brillo']] for n, t in m.tonos.items()}, open(f'{d}/{nom}.json', 'w'), separators=(',', ':')); return
    posar(m, a[2], a[3]); w, h, n = (int(x) for x in os.environ.get('FOTO', '420,560,20').split(','))
    luz('k', (-3.2, -4.6, 5.2), (0, 0, 1.6), 2.0, 620, (1, .94, .84)); luz('r', (3.4, 3.0, 3.6), (0, 0, 1.8), 1.4, 620, (1, .62, .70)); luz('r2', (-3.4, 3.0, 2.8), (0, 0, 1.6), 1.4, 420, (.45, .85, 1)); luz('f', (3, -4.5, 1.2), (0, 0, 1.4), 3, 110, (.72, .78, 1))
    y = float(os.environ.get('ALTO', '1.62')); foto(os.path.abspath(a[4]), (0, -14, y+.9), (0, 0, y), 36*14/float(os.environ.get('ANCHO', '4.0')), w, h, n)
