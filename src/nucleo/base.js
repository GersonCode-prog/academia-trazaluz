// Lo que usan varias reglas del progreso: un mago recién llegado, las copas y revisar números guardados.
import { MAGOS } from '../datos/magos.js';
export const magoNuevo = (id) => ({ n: 1, f: 0, c: 0, max: 0, p: [MAGOS[id].poderes[0]], usa: MAGOS[id].poderes[0], am: 'ninguno', skins: ['base'], skin: 'base' });
export const num = (v, a, b, d = 0) => (Number.isFinite(v) ? Math.min(b, Math.max(a, Math.floor(v))) : d);
export const uno = (l, r) => l[Math.floor(r() * l.length)];
export const totalCopas = (p) => Object.values(p.magos).reduce((s, m) => s + m.c, 0);
export const maxCopas = (p) => Object.values(p.magos).reduce((s, m) => s + m.max, 0);
