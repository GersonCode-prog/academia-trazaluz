import Phaser from 'phaser';

// La Polilla tragaluz armada por partes. El punto (0, 0) queda en el pecho.
// Poses: calma, polvo (alas abiertas), zumbido (vibra) y mareo (alas caídas).
const POSES = {
  calma: (t) => { const k = 0.5 + 0.5 * Math.sin(t * 5); return { abre: 0.64 + 0.36 * k, sube: -0.08 + 0.2 * k, tiembla: 0 }; },
  polvo: (t) => ({ abre: 1.06 + 0.03 * Math.sin(t * 11), sube: -0.2 + 0.05 * Math.sin(t * 9), tiembla: 0 }),
  zumbido: (t) => ({ abre: 0.88 + 0.13 * Math.sin(t * 74), sube: -0.02 + 0.07 * Math.sin(t * 61), tiembla: 1 }),
  mareo: (t) => ({ abre: 0.74, sube: 0.46 + 0.05 * Math.sin(t * 3), tiembla: 0 }),
};
const OJOS = { calma: 'polilla-ojos-calma', polvo: 'polilla-ojos-luz', zumbido: 'polilla-ojos-luz', mareo: 'polilla-ojos-mareo' };

export function crearPolilla(escena) {
  const caja = escena.add.container(0, 0);
  const abajo = [1, -1].map((s) => escena.pieza(s * 14, 16, 'polilla-ala-abajo', 14 / 250, 24 / 290));
  const arriba = [1, -1].map((s) => escena.pieza(s * 17, -4, 'polilla-ala-arriba', 14 / 330, 268 / 320));
  const panza = escena.brillo(0, 78, 120, 0xffd36a, 0.55);
  const cuerpo = escena.pieza(0, 0, 'polilla-cuerpo', 130 / 260, 185 / 380);
  const ojos = escena.pieza(0, -53, 'polilla-ojos-calma');
  caja.add([...abajo, ...arriba, panza, cuerpo, ojos]);
  const partes = [...abajo, ...arriba, cuerpo, ojos];

  const ahora = { abre: 0.8, sube: 0, tiembla: 0 };
  let pose = 'calma';

  return {
    caja,
    panza,
    get pose() { return pose; },
    posar(nueva) {
      if (pose === nueva) return;
      pose = nueva;
      const f = escena.textures.get(OJOS[nueva]).get();
      ojos.setTexture(OJOS[nueva]).setSize(f.realWidth / f.source.resolution, f.realHeight / f.source.resolution).setOrigin(0.5);
    },
    mover(t, dt) {
      const meta = POSES[pose](t);
      const k = pose === 'zumbido' ? 1 : Math.min(1, dt * 14);
      for (const c of Object.keys(ahora)) ahora[c] += (meta[c] - ahora[c]) * k;
      arriba.forEach((a, i) => { const s = i ? -1 : 1; a.setScale(s * ahora.abre, 1).setRotation(s * ahora.sube); });
      abajo.forEach((a, i) => { const s = i ? -1 : 1; a.setScale(s * (0.3 + ahora.abre * 0.7), 1).setRotation(s * (-ahora.sube * 0.7 + 0.04)); });
      cuerpo.x = ojos.x = ahora.tiembla * Math.sin(t * 90) * 3;
    },
    // Destello blanco al recibir un golpe.
    destello(color = 0xffffff, ms = 80) {
      partes.forEach((p) => p.setTint(color).setTintMode(Phaser.TintModes.FILL));
      escena.time.delayedCall(ms, () => partes.forEach((p) => p.active && p.clearTint().setTintMode(Phaser.TintModes.MULTIPLY)));
    },
  };
}
