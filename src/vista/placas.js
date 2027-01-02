// Lo que flota sobre cada mago: nombre, vida, cargas y números de daño.
import * as T from 'three';
import { BANDO } from '../datos/colores.js';
const LETRA = "'Dela Gothic One','Arial Black',sans-serif";
function lienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.minFilter = T.LinearFilter; t.generateMipmaps = false; return { c, x: c.getContext('2d'), t }; }
const redonda = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
export class Placa {
  constructor(m, bando) {
    this.m = m; this.bando = bando; const l = lienzo(300, 112); this.l = l; this.mat = new T.SpriteMaterial({ map: l.t, depthTest: false, depthWrite: false, transparent: true }); this.s = new T.Sprite(this.mat); this.s.scale.set(bando === 'yo' ? 2.3 : 2.0, bando === 'yo' ? 0.859 : 0.747, 1); this.s.center.set(0.5, 0); this.s.renderOrder = 40; this.clave = ''; this.vida = m.vida; this.sangra = m.vida;
  }
  paso(dt) {
    const m = this.m; if (this.sangra > m.vida) this.sangra = Math.max(m.vida, this.sangra - dt * m.max * 0.7); else this.sangra = m.vida;
    const yo = this.bando === 'yo', k = `${m.vida}|${m.max}|${Math.round(this.sangra / 40)}|${yo ? Math.round(m.cargas * 18) : ''}|${Math.round(m.escudo / 60)}|${m.estrellas}|${m.llamas}|${m.nivel}`; if (k === this.clave) return; this.clave = k;
    const { x } = this.l, W = 300, c = BANDO[this.bando]; x.clearRect(0, 0, W, 112); x.textBaseline = 'middle'; x.lineJoin = 'round'; x.textAlign = 'center'; x.font = `29px ${LETRA}`; x.lineWidth = 9; x.strokeStyle = '#1c1030'; let n = m.nombre; while (x.measureText(n).width > 236) n = n.slice(0, -1); x.strokeText(n, W / 2 + 8, 20); x.fillStyle = yo ? '#fff3a8' : this.bando === 'amigo' ? '#bff8ee' : '#ffd0c4'; x.fillText(n, W / 2 + 8, 20);
    const bx = 44, bw = 232, by = 39, bh = yo ? 30 : 26; x.fillStyle = '#1c1030'; redonda(x, bx - 5, by - 5, bw + 10, bh + 10, 10); x.fill(); x.fillStyle = '#46305c'; x.fillRect(bx, by, bw, bh);
    x.fillStyle = '#fff6e0'; x.fillRect(bx, by, (bw * Math.max(0, this.sangra)) / m.max, bh); const g = x.createLinearGradient(0, by, 0, by + bh); const [a, b] = { yo: ['#d8ff6a', '#5fc23c'], amigo: ['#7cf4e4', '#1fa8ac'], rival: ['#ff9a84', '#e0323c'] }[this.bando]; g.addColorStop(0, a); g.addColorStop(0.5, b); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(bx, by, (bw * Math.max(0, m.vida)) / m.max, bh);
    if (m.escudo > 0) { x.fillStyle = 'rgba(255,255,255,.82)'; x.fillRect(bx, by, bw * Math.min(1, m.escudo / m.max), bh * 0.4); } x.fillStyle = 'rgba(28,16,48,.34)'; for (let v = 1000; v < m.max; v += 1000) x.fillRect(bx + (bw * v) / m.max - 1, by, 2, bh * 0.5);
    x.font = `${yo ? 27 : 23}px ${LETRA}`; x.lineWidth = 7; x.strokeText(Math.max(0, Math.round(m.vida)), bx + bw / 2, by + bh / 2 + 1); x.fillStyle = '#fff'; x.fillText(Math.max(0, Math.round(m.vida)), bx + bw / 2, by + bh / 2 + 1);
    x.fillStyle = '#1c1030'; x.beginPath(); x.moveTo(26, 30); x.lineTo(50, 54); x.lineTo(26, 78); x.lineTo(2, 54); x.closePath(); x.fill(); x.fillStyle = c; x.beginPath(); x.moveTo(26, 37); x.lineTo(43, 54); x.lineTo(26, 71); x.lineTo(9, 54); x.closePath(); x.fill(); x.fillStyle = '#1c1030'; x.font = `21px ${LETRA}`; x.fillText(m.nivel, 26, 55);
    if (yo) for (let i = 0; i < 3; i++) { const w = (bw - 12) / 3, ax = bx + i * (w + 6), ll = Math.max(0, Math.min(1, m.cargas - i)); x.fillStyle = '#1c1030'; redonda(x, ax - 4, 76, w + 8, 18, 6); x.fill(); x.fillStyle = '#5a4634'; x.fillRect(ax, 80, w, 10); x.fillStyle = ll >= 1 ? '#ffc83a' : '#c98a3a'; x.fillRect(ax, 80, w * ll, 10); }
    const extra = m.estrellas || m.llamas; if (extra) { const y = yo ? 103 : 84; x.fillStyle = '#ffe45c'; x.strokeStyle = '#1c1030'; x.lineWidth = 6; x.font = `20px ${LETRA}`; const s = m.estrellas ? '★'.repeat(m.estrellas) : `+${m.llamas}`; x.strokeText(s, W / 2 + 10, y); x.fillText(s, W / 2 + 10, y); }
    this.l.t.needsUpdate = true;
  }
  tirar() { this.s.removeFromParent(); this.l.t.dispose(); this.mat.dispose(); }
}
export class Numeros {
  constructor(escena, n = 16) { this.l = Array.from({ length: n }, () => { const l = lienzo(200, 80), mat = new T.SpriteMaterial({ map: l.t, depthTest: false, depthWrite: false, transparent: true }), s = new T.Sprite(mat); s.visible = false; s.renderOrder = 42; escena.add(s); return { l, s, mat, t: 9, n: 0 }; }); }
  // Los golpes seguidos a un mismo mago se suman en un solo número.
  pon(m, n, tipo) {
    let e = this.l.find((q) => q.m === m && q.tipo === tipo && q.t < 0.42); if (e) { e.n += n; } else { e = this.l.reduce((a, b) => (b.t > a.t ? b : a)); e.n = n; e.m = m; e.tipo = tipo; e.dx = (Math.random() - 0.5) * 0.7; e.x = m.x; e.z = m.z; } e.t = 0; e.s.visible = true;
    const { x } = e.l; x.clearRect(0, 0, 200, 80); x.font = `${tipo === 'cura' ? 40 : 46}px ${LETRA}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 12; x.strokeStyle = tipo === 'cura' ? '#0c4a38' : tipo === 'mio' ? '#5a0e22' : '#3a1230'; const s = (tipo === 'cura' ? '+' : '') + Math.round(e.n); x.strokeText(s, 100, 42); x.fillStyle = tipo === 'cura' ? '#a8ff8c' : tipo === 'mio' ? '#ff8a7a' : '#fff3a0'; x.fillText(s, 100, 42); e.l.t.needsUpdate = true;
  }
  paso(dt) { for (const e of this.l) { if (!e.s.visible) continue; e.t += dt; if (e.t > 0.85) { e.s.visible = false; e.m = null; continue; } const g = 1 + Math.min(0.5, e.n / 5200), p = e.t < 0.1 ? 0.6 + e.t * 7 : 1.3 - Math.min(0.3, (e.t - 0.1) * 2); e.s.scale.set(1.25 * g * p, 0.5 * g * p, 1); e.s.position.set(e.x + e.dx, 2.35 + e.t * 1.1, e.z); e.mat.opacity = e.t > 0.6 ? 1 - (e.t - 0.6) / 0.25 : 1; } }
  tirar() { for (const e of this.l) { e.s.removeFromParent(); e.l.t.dispose(); e.mat.dispose(); } }
}
