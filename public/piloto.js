// Piloto de pruebas: import('/piloto.js') desde la consola. Usa teclas reales y tiempo acelerado.
window.__juego.sinPausa?.();
const J = window.__juego, w = (ms) => new Promise((r) => setTimeout(r, ms));
const abajo = new Set();
export const tecla = (c, si) => { if (si === abajo.has(c)) return; si ? abajo.add(c) : abajo.delete(c); dispatchEvent(new KeyboardEvent(si ? 'keydown' : 'keyup', { code: c })); };
export const soltar = () => [...abajo].forEach((c) => tecla(c, false));
export const toque = (c) => { dispatchEvent(new KeyboardEvent('keydown', { code: c })); dispatchEvent(new KeyboardEvent('keyup', { code: c })); };
export async function dialogos(max = 60) { for (let i = 0; i < max && J.hud.enDialogo; i++) { toque('Space'); J.avanzar(0.05); await w(0); } }
export async function pasar(seg) { for (let k = 0; k < seg * 20; k++) { J.avanzar(0.05); if (J.hud.enDialogo) await dialogos(); await w(0); } }
// Camina hacia un punto usando la cámara actual como referencia, igual que un jugador
export async function ir(pos, x, z, { cerca = 0.7, max = 25, saltaSiTraba = true } = {}) {
  const c = J.camara; let quieto = 0, px = pos.x, pz = pos.z;
  for (let k = 0; k < max * 20; k++) {
    const dx = x - pos.x, dz = z - pos.z; if (Math.hypot(dx, dz) < cerca) { soltar(); return true; }
    let fx = pos.x - c.position.x, fz = pos.z - c.position.z; const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const ad = dx * fx + dz * fz, de = dx * -fz + dz * fx, m = Math.hypot(ad, de);
    tecla('KeyW', ad / m > 0.38); tecla('KeyS', ad / m < -0.38); tecla('KeyD', de / m > 0.38); tecla('KeyA', de / m < -0.38);
    J.avanzar(0.05); if (J.hud.enDialogo) { soltar(); await dialogos(); }
    quieto = Math.hypot(pos.x - px, pos.z - pz) < 0.04 ? quieto + 1 : 0; px = pos.x; pz = pos.z;
    if (quieto > 5 && saltaSiTraba) { toque('Space'); quieto = 0; }
    if (k % 10 === 0) await w(0);
  }
  soltar(); return false;
}
