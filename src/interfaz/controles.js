// Dos pulgares: el izquierdo camina, el derecho apunta. También teclado y ratón.
import { local, marco } from './marco.js';
const hip = Math.hypot;
export class Controles {
  /** al: { mover(x,z), apuntar(tipo, x, z, lejos), soltar(tipo, x, z, lejos, toque), cancelar() } */
  constructor(hud, al) {
    this.hud = hud; this.al = al; this.dedos = new Map(); this.teclas = new Set(); this.u = Math.min(marco.h / 390, marco.w / 720); this.raton = { x: 0, y: 0 }; const q = (s) => hud.querySelector(s); this.p = { mover: q('.palanca.mover'), ataque: q('.palanca.ataque'), especial: q('.palanca.especial') }; this.sitio(); this.oye = [];
    const o = (t, e, f, op) => { t.addEventListener(e, f, op); this.oye.push([t, e, f, op]); }; o(hud, 'pointerdown', (e) => this.baja(e)); o(window, 'pointermove', (e) => this.mueve(e)); o(window, 'pointerup', (e) => this.sube(e)); o(window, 'pointercancel', (e) => this.sube(e, true)); o(hud, 'contextmenu', (e) => e.preventDefault()); o(window, 'keydown', (e) => this.tecla(e, true)); o(window, 'keyup', (e) => this.tecla(e, false)); o(window, 'blur', () => { this.teclas.clear(); this.caminaTeclas(); }); this.activo = true;
  }
  sitio() { const { w, h } = marco, u = (this.u = Math.min(h / 390, w / 720)), css = getComputedStyle(document.getElementById('marco')), n = (v) => parseFloat(css.getPropertyValue(v)) || 0; const d = n('--sd'), s = n('--si'), b = n('--sb'); this.base = { mover: { x: s + 104 * u, y: h - b - 92 * u }, ataque: { x: w - d - 92 * u, y: h - b - 92 * u }, especial: { x: w - d - 196 * u, y: h - b - 62 * u } }; for (const k in this.p) this.pon(k, this.base[k].x, this.base[k].y); }
  pon(k, x, y) { this.p[k].style.left = `${x}px`; this.p[k].style.top = `${y}px`; }
  bola(k, x, y) { this.p[k].querySelector('i').style.transform = `translate(${x}px, ${y}px)`; }
  baja(e) {
    if (!this.activo || e.target.closest('button')) return; e.preventDefault(); const { x, y } = local(e); if (e.pointerType === 'mouse') { this.raton = { x, y }; const t = e.button === 2 ? 'especial' : 'ataque'; this.dedos.set(e.pointerId, { k: t, raton: true }); this.al.apuntar(t, ...this.desdeCentro(x, y)); return; }
    const u = this.u, de = hip(x - this.base.especial.x, y - this.base.especial.y); let k = x < marco.w * 0.46 ? 'mover' : de < 54 * u ? 'especial' : 'ataque'; if ([...this.dedos.values()].some((d) => d.k === k)) return; let cx = this.base[k].x, cy = this.base[k].y; if (k === 'mover' || (k === 'ataque' && hip(x - cx, y - cy) > 62 * u)) { cx = x; cy = y; this.pon(k, x, y); } this.dedos.set(e.pointerId, { k, cx, cy, x, y, t: performance.now(), lejos: 0 }); this.p[k].classList.add('activa'); this.mueve(e);
  }
  // Con ratón: la dirección sale del mago, que está casi al centro.
  desdeCentro(x, y) { const c = this.al.centro(); const dx = x - c.x, dy = (y - c.y) * 1.28, l = hip(dx, dy) || 1; return [dx / l, dy / l, Math.min(1, l / (marco.w * 0.34))]; }
  mueve(e) {
    const d = this.dedos.get(e.pointerId); if (!d) { if (e.pointerType === 'mouse') this.raton = local(e); return; } const { x, y } = local(e); if (d.raton) { this.raton = { x, y }; this.al.apuntar(d.k, ...this.desdeCentro(x, y)); return; }
    const r = (d.k === 'especial' ? 50 : 46) * this.u; let dx = x - d.cx, dy = y - d.cy, l = hip(dx, dy); if (l > r * 1.35 && d.k === 'mover') { const q = l - r * 1.35; d.cx += (dx / l) * q; d.cy += (dy / l) * q; this.pon(d.k, d.cx, d.cy); dx = x - d.cx; dy = y - d.cy; l = hip(dx, dy); } const k = Math.min(1, l / r), ux = l ? dx / l : 0, uy = l ? dy / l : 0; this.bola(d.k, ux * k * r, uy * k * r); d.ux = ux; d.uy = uy; d.k2 = k; d.lejos = Math.max(d.lejos, k);
    if (d.k === 'mover') { const f = k < 0.16 ? 0 : Math.min(1, k * 1.25); this.al.mover(ux * f, uy * f); } else if (k > 0.26) this.al.apuntar(d.k, ux, uy, k); else if (d.lejos > 0.26) this.al.apuntar(null);
  }
  sube(e, cancela) {
    const d = this.dedos.get(e.pointerId); if (!d) return; this.dedos.delete(e.pointerId); if (d.raton) { const { x, y } = local(e); if (!cancela) this.al.soltar(d.k, ...this.desdeCentro(x, y), false); this.al.apuntar(null); return; } this.p[d.k].classList.remove('activa'); this.bola(d.k, 0, 0); this.pon(d.k, this.base[d.k].x, this.base[d.k].y);
    if (d.k === 'mover') { this.al.mover(0, 0); return; } this.al.apuntar(null); if (cancela) return; if (d.lejos <= 0.26 && performance.now() - d.t < 600) this.al.soltar(d.k, 0, 0, 1, true); else if (d.k2 > 0.26) this.al.soltar(d.k, d.ux, d.uy, d.k2, false); // volver al centro cancela
  }
  tecla(e, baja) { if (e.repeat || !this.activo) return; const k = e.key.toLowerCase(); if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) { baja ? this.teclas.add(k) : this.teclas.delete(k); this.caminaTeclas(); e.preventDefault(); } else if (baja && (k === ' ' || k === 'e' || k === 'j')) { e.preventDefault(); this.al.soltar(k === 'e' ? 'especial' : 'ataque', 0, 0, 1, true); } else if (baja && (k === 'escape' || k === 'p')) this.al.pausa(); }
  caminaTeclas() { const t = this.teclas, x = (t.has('d') || t.has('arrowright') ? 1 : 0) - (t.has('a') || t.has('arrowleft') ? 1 : 0), y = (t.has('s') || t.has('arrowdown') ? 1 : 0) - (t.has('w') || t.has('arrowup') ? 1 : 0), l = hip(x, y) || 1; this.al.mover(x / l, y / l); }
  suelta() { for (const d of this.dedos.values()) if (!d.raton) { this.p[d.k].classList.remove('activa'); this.bola(d.k, 0, 0); this.pon(d.k, this.base[d.k].x, this.base[d.k].y); } this.dedos.clear(); this.teclas.clear(); this.al.mover(0, 0); this.al.apuntar(null); }
  tirar() { for (const [t, e, f, o] of this.oye) t.removeEventListener(e, f, o); }
}
