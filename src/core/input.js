const TECLAS = {
  KeyW: 'arriba', ArrowUp: 'arriba', KeyS: 'abajo', ArrowDown: 'abajo', KeyA: 'izq', ArrowLeft: 'izq', KeyD: 'der', ArrowRight: 'der',
  Space: 'saltar', KeyE: 'accion', Enter: 'accion', ShiftLeft: 'correr', ShiftRight: 'correr'
};
// Mando estándar: A salta, X acciona, RT o RB corre
const BOTONES = { 0: 'saltar', 2: 'accion', 5: 'correr', 7: 'correr' };

export function crearInput(lienzo) {
  const abajo = new Set(), nuevos = new Set(), mando = new Set();
  let arrastrando = false, dx = 0, dy = 0, mx = 0, my = 0;

  addEventListener('keydown', (e) => {
    const a = TECLAS[e.code];
    if (!a) return;
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    if (!e.repeat) { abajo.add(e.code); nuevos.add(a); }
  });
  addEventListener('keyup', (e) => abajo.delete(e.code));
  addEventListener('blur', () => abajo.clear());
  lienzo.addEventListener('pointerdown', (e) => { arrastrando = true; lienzo.setPointerCapture(e.pointerId); });
  lienzo.addEventListener('pointermove', (e) => { if (arrastrando) { dx += e.movementX; dy += e.movementY; } });
  for (const n of ['pointerup', 'pointercancel']) lienzo.addEventListener(n, () => { arrastrando = false; });

  const tiene = (a) => { for (const k of abajo) if (TECLAS[k] === a) return true; return mando.has(a); };
  const input = {
    bloqueado: false, arrastreX: 0, arrastreY: 0,
    get ejeX() { return input.bloqueado ? 0 : Math.max(-1, Math.min(1, (tiene('der') ? 1 : 0) - (tiene('izq') ? 1 : 0) + mx)); },
    get ejeY() { return input.bloqueado ? 0 : Math.max(-1, Math.min(1, (tiene('arriba') ? 1 : 0) - (tiene('abajo') ? 1 : 0) + my)); },
    pulsado: (a) => !input.bloqueado && nuevos.has(a),
    sostenido: (a) => !input.bloqueado && tiene(a),
    // Sin el bloqueo de los diálogos: lo usa la interfaz
    crudo: (a) => nuevos.has(a),
    antes() {
      input.arrastreX = dx; input.arrastreY = dy; dx = dy = 0;
      const p = navigator.getGamepads?.().find(Boolean);
      const previo = new Set(mando); mando.clear(); mx = my = 0;
      if (!p) return;
      if (Math.abs(p.axes[0]) > 0.18) mx = p.axes[0];
      if (Math.abs(p.axes[1]) > 0.18) my = -p.axes[1];
      if (Math.abs(p.axes[2] ?? 0) > 0.18) input.arrastreX += p.axes[2] * 9;
      for (const [i, a] of Object.entries(BOTONES)) if (p.buttons[i]?.pressed) { mando.add(a); if (!previo.has(a)) nuevos.add(a); }
    },
    despues() { nuevos.clear(); }
  };
  return input;
}
