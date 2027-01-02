// Azar con semilla: con la misma semilla sale siempre lo mismo. Sirve para probar.
export function crearAzar(semilla = 1) {
  let s = (semilla >>> 0) || 1;
  const r = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.entre = (a, b) => a + (b - a) * r();
  r.entero = (a, b) => Math.floor(r.entre(a, b + 1));
  r.uno = (lista) => lista[Math.floor(r() * lista.length)];
  r.revuelve = (lista) => { const l = [...lista]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  return r;
}
