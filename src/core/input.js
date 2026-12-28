const TECLAS = {
  KeyW: 'arriba', ArrowUp: 'arriba', KeyS: 'abajo', ArrowDown: 'abajo', KeyA: 'izq', ArrowLeft: 'izq', KeyD: 'der', ArrowRight: 'der',
  Space: 'saltar', KeyE: 'accion', Enter: 'accion', ShiftLeft: 'correr', ShiftRight: 'correr', KeyQ: 'omitir', KeyC: 'centrar',
  Clic: 'accion' // con el mouse capturado, el clic izquierdo también usa cosas
};
// Mando estándar: A salta, X acciona, RT o RB corre
const BOTONES = { 0: 'saltar', 2: 'accion', 5: 'correr', 7: 'correr', 1: 'omitir', 11: 'centrar' };
// Cómo se llama cada acción en lo que la persona está usando ahora
const NOMBRES = { teclas: { saltar: 'Espacio', accion: 'E', correr: 'Shift', omitir: 'Q', centrar: 'C' }, mando: { saltar: 'A', accion: 'X', correr: 'RT', omitir: 'B', centrar: 'R3' } };

export function crearInput(lienzo, opciones = { camara: 1, invertir: false, raton: 'libre' }) {
  const abajo = new Set(), nuevos = new Set(), mando = new Set();
  const tactil = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  let arrastrando = false, dx = 0, dy = 0, mx = 0, my = 0;
  // El mouse mueve la cámara sin apretar nada. Se captura para que no choque con el borde de la pantalla.
  let libre = false, pedirDesde = 0, negado = false, borde = 0;
  const capturado = () => document.pointerLockElement === lienzo;

  addEventListener('keydown', (e) => {
    const a = TECLAS[e.code];
    if (!a || e.target.tagName === 'INPUT') return;
    input.modo = 'teclas';
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    if (!e.repeat) { abajo.add(e.code); nuevos.add(a); }
  });
  addEventListener('keyup', (e) => abajo.delete(e.code));
  addEventListener('blur', () => abajo.clear());
  lienzo.addEventListener('pointerdown', (e) => {
    if (input.bloqueado) nuevos.add('accion'); // en una conversación, tocar en cualquier parte sigue
    if (e.pointerType === 'touch') return; // en el celular la cámara va sola: solo palanca y botones
    if (capturado()) { if (e.button === 0) { abajo.add('Clic'); nuevos.add('accion'); } return; }
    arrastrando = true; lienzo.setPointerCapture(e.pointerId);
  });
  lienzo.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    borde = negado && libre && !arrastrando ? (e.clientX < 28 ? -1 : e.clientX > innerWidth - 28 ? 1 : 0) : 0;
    if (!arrastrando && !libre) return;
    // Algunos navegadores mandan un salto enorme de vez en cuando: se recorta
    const k = arrastrando ? 1 : 0.55, tope = (v) => Math.max(-160, Math.min(160, v)) * k;
    dx += tope(e.movementX); dy += tope(e.movementY);
  });
  for (const n of ['pointerup', 'pointercancel']) lienzo.addEventListener(n, () => { arrastrando = false; abajo.delete('Clic'); });
  lienzo.addEventListener('pointerleave', () => { borde = 0; });
  document.addEventListener('pointerlockchange', () => {
    if (capturado()) { negado = false; borde = 0; return; }
    abajo.delete('Clic'); pedirDesde = performance.now() + 1300; // el navegador no deja capturarlo de nuevo enseguida
    if (libre) input.alSoltarMouse?.();
  });
  function capturar() {
    const t = performance.now(); if (t < pedirDesde || !lienzo.requestPointerLock || navigator.userActivation?.isActive === false) return;
    pedirDesde = t + 700;
    try { lienzo.requestPointerLock()?.catch?.(() => { negado = true; }); } catch { negado = true; }
  }

  const tiene = (a) => { for (const k of abajo) if (TECLAS[k] === a) return true; return mando.has(a); };
  const input = {
    tactil, palanca: null, // { x, y } de la palanca en pantalla
    alSoltarMouse: null, get capturado() { return capturado(); },
    // main dice en cada cuadro si ahora el mouse debe mover la cámara
    mirar(si) {
      libre = si && !tactil && opciones.raton !== 'clic';
      if (libre && !capturado()) capturar(); else if (!libre && capturado()) document.exitPointerLock();
      if (!libre) borde = 0;
    },
    get libre() { return libre; },
    bloqueado: false, arrastreX: 0, arrastreY: 0, modo: 'teclas',
    nombre: (a) => NOMBRES[input.modo][a] ?? a,
    // Al cerrar un menú, para que la tecla usada no llegue al juego
    limpiar() { abajo.clear(); nuevos.clear(); dx = dy = 0; },
    get ejeX() { return input.bloqueado ? 0 : input.palanca ? input.palanca.x : Math.max(-1, Math.min(1, (tiene('der') ? 1 : 0) - (tiene('izq') ? 1 : 0) + mx)); },
    get ejeY() { return input.bloqueado ? 0 : input.palanca ? input.palanca.y : Math.max(-1, Math.min(1, (tiene('arriba') ? 1 : 0) - (tiene('abajo') ? 1 : 0) + my)); },
    pulsado: (a) => !input.bloqueado && nuevos.has(a),
    sostenido: (a) => !input.bloqueado && tiene(a),
    // Sin el bloqueo de los diálogos: lo usa la interfaz
    crudo: (a) => nuevos.has(a),
    antes() {
      dx += borde * 7; if (input.bloqueado) dx = dy = 0; // mientras hablan, la toma no se mueve
      input.arrastreX = dx * opciones.camara; input.arrastreY = dy * opciones.camara * (opciones.invertir ? -1 : 1); dx = dy = 0;
      const p = navigator.getGamepads?.().find(Boolean);
      const previo = new Set(mando); mando.clear(); mx = my = 0;
      if (!p) return;
      if (Math.abs(p.axes[0]) > 0.18) mx = p.axes[0];
      if (Math.abs(p.axes[1]) > 0.18) my = -p.axes[1];
      if (Math.abs(p.axes[2] ?? 0) > 0.18) input.arrastreX += p.axes[2] * 9 * opciones.camara;
      if (Math.abs(p.axes[3] ?? 0) > 0.18) input.arrastreY += p.axes[3] * 5 * opciones.camara * (opciones.invertir ? -1 : 1);
      if (mx || my) input.modo = 'mando';
      for (const [i, a] of Object.entries(BOTONES)) if (p.buttons[i]?.pressed) { mando.add(a); if (!previo.has(a)) { nuevos.add(a); input.modo = 'mando'; } }
    },
    despues() { nuevos.clear(); }
  };
  return input;
}
