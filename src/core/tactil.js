// Controles en pantalla para celular y tablet: palanca y botones, sin arrastrar la pantalla.
// Aprietan las mismas teclas que el teclado; la palanca además da el movimiento gradual a la historia.
import './tactil.css';

export function crearTactil(input) {
  if (!matchMedia('(pointer: coarse)').matches) return;
  const caja = document.createElement('div'); caja.id = 'tactil'; caja.setAttribute('aria-hidden', 'true');
  caja.innerHTML = '<div class="palanca"><i></i></div><div class="pulsables"><button data-k="KeyC" class="mirar">Mirar</button><button data-k="KeyE">E</button><button data-k="Space">Saltar<span><br>o lanzar</span></button></div><button data-k="Escape" class="pausar"><i></i><i></i></button>';
  document.body.append(caja); document.body.classList.add('con-tactil');
  const tecla = (tipo, code) => dispatchEvent(new KeyboardEvent(tipo, { code }));
  const palanca = caja.firstChild, bola = palanca.firstChild, puestas = new Set(); let dedo = null;
  const poner = (code, si) => { if (si === puestas.has(code)) return; si ? puestas.add(code) : puestas.delete(code); tecla(si ? 'keydown' : 'keyup', code); };
  function mover(e) {
    if (e.pointerId !== dedo) return; e.preventDefault();
    const r = palanca.getBoundingClientRect(), m = r.width / 2; let x = (e.clientX - r.left - m) / m, y = (e.clientY - r.top - m) / m;
    const l = Math.hypot(x, y), f = l > 1 ? 1 / l : 1; x *= f; y *= f;
    bola.style.transform = `translate(${x * 34}px, ${y * 34}px)`;
    poner('KeyD', x > 0.38); poner('KeyA', x < -0.38); poner('KeyS', y > 0.38); poner('KeyW', y < -0.38); poner('ShiftLeft', l > 0.9);
    if (input) input.palanca = l < 0.14 ? { x: 0, y: 0 } : { x, y: -y };
  }
  const soltar = (e) => { if (e.pointerId !== dedo) return; dedo = null; if (input) input.palanca = null; bola.style.transform = ''; for (const c of [...puestas]) poner(c, false); };
  palanca.addEventListener('pointerdown', (e) => { dedo = e.pointerId; palanca.setPointerCapture(dedo); mover(e); });
  palanca.addEventListener('pointermove', mover); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) palanca.addEventListener(n, soltar);
  for (const b of caja.querySelectorAll('button')) {
    b.tabIndex = -1;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('abajo'); tecla('keydown', b.dataset.k); });
    for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => { b.classList.remove('abajo'); tecla('keyup', b.dataset.k); });
  }
  caja.addEventListener('contextmenu', (e) => e.preventDefault());
}
