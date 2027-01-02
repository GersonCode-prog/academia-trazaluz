"""Cómo se guardan los modelos: cada número como la diferencia con el anterior, y los bytes parecidos juntos.
Así gzip los deja un tercio más livianos sin perder nada. El juego los abre en src/vista/modelos.js.
Uso: python3 empaque.py   vuelve a guardar los que estén en el formato de antes y comprueba que queden idénticos."""
import glob, gzip, json, os, sys
import numpy as np
VIEJO, NUEVO = 0x5A5254, 0x5A5255

def _sube(x, bits):   # diferencia con el anterior, en zigzag: 0, -1, 1, -2, 2... pasan a 0, 1, 2, 3, 4...
    x = x.astype(np.int64); y = np.diff(x, axis=0, prepend=np.zeros((1,)+x.shape[1:], np.int64)); m = 1 << bits; y = (y+m//2) % m-m//2; return np.where(y < 0, -2*y-1, 2*y)
def _baja(z, bits): y = np.where(z & 1, -(z+1)//2, z//2); return np.cumsum(y, axis=0) & ((1 << bits)-1)
def _planos(x, n): return b''.join((((x[:, k] >> (8*b)) & 255).astype(np.uint8).tobytes()) for b in range(n) for k in range(x.shape[1]))
def _lee(b, p, filas, cols, n): u = np.frombuffer(b, np.uint8, filas*cols*n, p).reshape(n, cols, filas).astype(np.int64); return sum(u[i].T << (8*i) for i in range(n)), p+filas*cols*n

def empaca(cab, pos, nor, pin, ind):
    "cab: el encabezado en JSON. pos: int16 (v, 3). nor: int8 (v, 4). pin: uint8 (v, 4). ind: los triangulos"
    bi = 4 if len(pos) > 65535 else 2; cab += b' '*((4-len(cab) % 4) % 4)
    return gzip.compress(np.array([NUEVO, len(cab)], np.uint32).tobytes()+cab+_planos(_sube(pos, 16), 2)+_planos(_sube(nor, 8), 1)+_planos(_sube(pin, 8), 1)+_planos(_sube(ind.reshape(-1, 1), 8*bi), bi), 9, mtime=0)
def desempaca(datos):
    b = gzip.decompress(datos); tipo, l = np.frombuffer(b, np.uint32, 2); cab = b[8:8+int(l)]; c = json.loads(cab); n, p = c['v'], 8+int(l)
    if tipo == VIEJO:
        pos = np.frombuffer(b, np.int16, n*3, p).reshape(-1, 3); p += n*6; p += (4-p % 4) % 4; nor = np.frombuffer(b, np.int8, n*4, p).reshape(-1, 4); p += n*4; pin = np.frombuffer(b, np.uint8, n*4, p).reshape(-1, 4); p += n*4; return tipo, cab, pos, nor, pin, np.frombuffer(b, np.uint32 if n > 65535 else np.uint16, c['i'], p)
    bi = 4 if n > 65535 else 2; pos, p = _lee(b, p, n, 3, 2); nor, p = _lee(b, p, n, 4, 1); pin, p = _lee(b, p, n, 4, 1); ind, p = _lee(b, p, c['i'], 1, bi)
    return tipo, cab, _baja(pos, 16).astype(np.uint16).view(np.int16), _baja(nor, 8).astype(np.uint8).view(np.int8), _baja(pin, 8).astype(np.uint8), _baja(ind, 8*bi)[:, 0].astype(np.uint32 if bi == 4 else np.uint16)

if __name__ == '__main__':
    d = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../public/modelos')); antes = ahora = 0
    for f in sorted(glob.glob(f'{d}/*.bin.gz')):
        datos = open(f, 'rb').read(); tipo, cab, *a = desempaca(datos); antes += len(datos)
        if tipo == VIEJO:
            datos = empaca(cab, *a); _, c2, *b = desempaca(datos); assert json.loads(c2) == json.loads(cab) and all(np.array_equal(x, y) for x, y in zip(a, b)), f; open(f, 'wb').write(datos)
        ahora += len(datos)
    print(f'{antes/1e6:.2f} MB -> {ahora/1e6:.2f} MB')
