// Estudio de grabación: abre el juego de verdad y lo filma cuadro por cuadro, sin depender de la velocidad del equipo.
// Necesita el juego servido (URL_JUEGO, por defecto http://localhost:5296), Playwright (PLAYWRIGHT, carpeta de playwright-core) y un Chromium (CHROMIUM).
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? 'F:/gamericr/mision-condor/node_modules/playwright-core');
export const URL_JUEGO = process.env.URL_JUEGO ?? 'http://localhost:5296';
const CHROMIUM = process.env.CHROMIUM ?? `${process.env.LOCALAPPDATA}/ms-playwright/chromium-1234/chrome-win64/chrome.exe`;
export const FPS = 30;

export async function abrirEstudio(ancho, alto) {
  const nav = await chromium.launch({ executablePath: CHROMIUM, args: ['--headless=new', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', '--mute-audio'] });
  const ctx = await nav.newContext({ viewport: { width: ancho, height: alto }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => {
    // El reloj del juego lo mueve el estudio, y el azar es siempre el mismo
    window.requestAnimationFrame = () => 0;
    let s = 20261224; Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    localStorage.setItem('panda-claus-1', JSON.stringify({ opciones: { graficos: 'alta', dificultad: 'tranquila' } }));
    window.w0 = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); });
    const abajo = new Set();
    window.tecla = (c, si) => { if (si === abajo.has(c)) return; si ? abajo.add(c) : abajo.delete(c); dispatchEvent(new KeyboardEvent(si ? 'keydown' : 'keyup', { code: c })); };
    window.toque = (c) => { dispatchEvent(new KeyboardEvent('keydown', { code: c })); dispatchEvent(new KeyboardEvent('keyup', { code: c })); };
    window.soltar = () => [...abajo].forEach((c) => window.tecla(c, false));
    window.linea = '';
    // toma = (t) => ({ p: [x,y,z], m: [x,y,z], f }): cámara propia de la grabación. Al terminar el cuadro vuelve la del juego
    window.toma = null; window.ancho = 1;
    window.retratar = () => {
      const c = __juego.camara, p = c.position.clone(), q = c.quaternion.clone(), f = c.fov, o = window.toma?.(window.tToma);
      if (o) { c.position.set(...o.p); c.lookAt(...o.m); if (o.r) c.rotateZ(o.r); } 
      c.fov = Math.atan(Math.tan(((o?.f ?? f) * Math.PI) / 360) * (o?.v && innerWidth < innerHeight ? o.v : window.ancho)) * 360 / Math.PI; c.updateProjectionMatrix(); c.updateMatrixWorld(true);
      __juego.pintar(); const u = __juego.render.domElement.toDataURL('image/jpeg', 0.96);
      c.position.copy(p); c.quaternion.copy(q); c.fov = f; c.updateProjectionMatrix(); c.updateMatrixWorld(true); return u;
    };
    // Avanza sin filmar. alPaso puede manejar al personaje; devuelve true para terminar antes
    window.correr = async (seg, alPaso) => { for (let k = 0; k < seg * 30; k++) { if (alPaso?.(k)) return true; __juego.avanzar(1 / 30); await w0(); } return false; };
    window.hasta = async (frase, max = 90) => correr(max, (k) => { if (window.linea.startsWith(frase)) return true; if (__juego.hud.enDialogo && k % 3 === 0) toque('Space'); return false; });
  });
  // Solo al grabar: deja a mano las piezas que las cámaras y el piloto necesitan. El juego publicado no cambia
  const ARREGLOS = {
    'core/jugador.js': [['this.ctx = ctx;', 'this.ctx = ctx; window.__jug = this;']],
    'niveles/1-oficina.js': [['async function intro() {', 'window.__bugs = bugs; async function intro() {']],
    'niveles/3-vuelo.js': [['camara.position.set(0, 26, z - 20);', 'camara.position.set(0, 26, z - 20); window.__vuelo = { nave, estrellas, get z() { return z; }, saltar(v) { z = v; proxEstrella = v + 40; proxPeligro = 1e9; acomodar(v); camara.position.set(px, 26, v - 12); } };']],
    'main.js': [['window.__juego = {', 'window.__torneo = torneo; window.__juego = {']],
    'multi/torneo.js': [['if (j.humano) Object.assign', 'if (false) Object.assign'], ["let fase = 'reglas'", "window.__js = jugadores; let fase = 'reglas'"]]
  };
  for (const [archivo, cambios] of Object.entries(ARREGLOS)) await ctx.route((u) => u.pathname.endsWith(`/src/${archivo}`), async (r) => {
    const resp = await r.fetch(); let t = await resp.text();
    for (const [a, b] of cambios) { if (!t.includes(a)) throw new Error(`${archivo}: falta "${a}"`); t = t.replace(a, b); }
    await r.fulfill({ response: resp, body: t });
  });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('ERROR en la página:', e.message));
  return {
    p, cerrar: () => nav.close(),
    async escena(consulta) {
      await p.goto(`${URL_JUEGO}/?${consulta}`);
      await p.waitForFunction(() => window.__juego);
      await p.evaluate(() => {
        __juego.sinPausa(); const h = __juego.hud, d = h.dialogo;
        h.dialogo = async (ls) => { for (const l of ls) { window.linea = l.texto; await d.call(h, [l]); } window.linea = ''; };
      });
      if (consulta) await p.waitForFunction(() => __juego.listo && __juego.nivel, null, { timeout: 30000, polling: 50 });
    },
    foto: () => p.evaluate(() => retratar()).then((u) => Buffer.from(u.slice(23), 'base64')),
    // Filma seg segundos a un mp4. window.alCuadro(t, k), si existe, corre en la página antes de cada cuadro
    async filmar(archivo, seg, velocidad = 1) {
      const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', `${FPS}`, '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', archivo], { stdio: ['pipe', 'inherit', 'inherit'] });
      const n = Math.round(seg * FPS);
      for (let k = 0; k < n; k += 6) {
        const us = await p.evaluate(async ([k, m, v]) => {
          const o = []; for (let i = k; i < m; i++) { window.tToma = i / 30; window.alCuadro?.(i / 30, i); __juego.avanzar(v / 30); await w0(); o.push(retratar()); } return o;
        }, [k, Math.min(n, k + 6), velocidad]);
        for (const u of us) if (!ff.stdin.write(Buffer.from(u.slice(23), 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
      }
      ff.stdin.end(); await new Promise((r) => ff.on('close', r));
    }
  };
}
