// El lienzo 3D que comparten el inicio y las batallas, y el reloj que lo mueve.
import * as T from 'three';
import { comun } from './pintura.js';
export const lentes = { ancho: 1, alto: 1 };
export class Motor {
  constructor(donde, calidad = 'auto') {
    this.r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha: false }); this.r.shadowMap.enabled = true; this.r.shadowMap.type = T.PCFShadowMap; donde.append(this.r.domElement); this.calidad = calidad; this.escala = 1; this.lento = 0; this.escena = null; this.antes = 0; this.cadaCuadro = new Set(); this.fps = 60;
    const cuadro = (t) => { requestAnimationFrame(cuadro); if (document.hidden) { this.antes = t; return; } const dt = Math.min(0.1, (t - this.antes) / 1000 || 0.016); this.antes = t; this.paso(dt); }; requestAnimationFrame(cuadro);
  }
  tamano(w, h) { lentes.ancho = w; lentes.alto = h; this.w = w; this.h = h; this.ajusta(); }
  ajusta() { const tope = this.calidad === 'alta' ? 2.5 : this.calidad === 'baja' ? 1 : 2; this.r.setPixelRatio(Math.max(0.6, Math.min(window.devicePixelRatio || 1, tope) * this.escala)); this.r.setSize(this.w, this.h); this.escena?.tamano(this.w, this.h); }
  poner(e) { if (this.escena && this.escena !== e) this.escena.sale?.(); this.escena = e; if (e && this.w) e.tamano(this.w, this.h); this.r.shadowMap.needsUpdate = true; }
  paso(dt) {
    comun.uTiempo.value += dt * (this.escena?.ritmo ?? 1); for (const f of this.cadaCuadro) f(dt); if (!this.escena) return; this.escena.paso(dt); this.n = (this.n || 0) + 1; this.cuida(dt);
    if (this.ahorra) { this.r.shadowMap.autoUpdate = false; this.r.shadowMap.needsUpdate = this.n % 3 === 0; } this.r.render(this.escena.escena, this.escena.camara);
  }
  // Si el celular no alcanza, baja un poco la nitidez en vez de trabarse. Va antes de dibujar: al cambiar de medida
  // el lienzo queda vacío, y si se hiciera después se vería un parpadeo negro.
  cuida(dt) {
    this.fps += (1 / dt - this.fps) * 0.04; if (this.calidad !== 'auto') return;
    if (this.fps < 43 && this.escala > 0.5) { this.lento += dt; if (this.lento > 2.5) { this.lento = 0; this.escala = Math.max(0.5, this.escala - 0.17); this.ajusta(); if (this.escala < 0.7) this.ahorra = true; } } else this.lento = Math.max(0, this.lento - dt);
  }
}
