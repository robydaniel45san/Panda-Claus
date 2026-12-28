import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const id = process.argv[2]?.replace(/\.js$/, ''), pedido = Number(process.argv[3] ?? 40), partidas = Math.max(40, Number.isFinite(pedido) ? pedido | 0 : 40), base = process.argv[4] === '--base';
if (!id) { console.error('Uso: node tools/probar-dificultad.mjs <id> [partidas]'); process.exit(1); }
const pincel = new Proxy({}, { get: (_, k) => k === 'measureText' ? (s) => ({ width: String(s).length * 9 }) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : () => {}, set: () => true });
globalThis.document = { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => pincel, addEventListener() {} }), createElementNS: () => ({ style: {}, addEventListener() {} }) };
globalThis.window ??= globalThis; globalThis.addEventListener ??= () => {}; globalThis.removeEventListener ??= () => {};
const semilla = (n) => { let s = n >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let v = Math.imul(s ^ (s >>> 15), 1 | s); v = (v + Math.imul(v ^ (v >>> 7), 61 | v)) ^ v; return ((v ^ (v >>> 14)) >>> 0) / 4294967296; }; };
const vite = await createServer({ root: ROOT, configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
try {
  const THREE = await vite.ssrLoadModule('three'), { crearKit } = await vite.ssrLoadModule('/src/core/kit.js'), { crearPanda } = await vite.ssrLoadModule('/src/core/personajes.js'), { Luchador } = await vite.ssrLoadModule('/src/multi/luchador.js');
  const def = (await vite.ssrLoadModule(`/src/multi/arenas/${id}.js`)).default;
  if (!def?.crear || !def.segundos) throw new Error(`Arena desconocida: ${id}`);
  const dt = 1 / 60;
  function dirigir(j, x, z, fuerza = 1) { const dx = x - j.pos.x, dz = z - j.pos.z, d = Math.hypot(dx, dz); if (d > 0.2) { j.mando.x = dx / d * fuerza; j.mando.y = -dz / d * fuerza; } }
  function politica(j, t, k, arena) {
    const m = j.mando;
    if (t < 6) return;
    const ver = arena.prueba?.ver?.(j);
    if (id === 'mexico') {
      const p = ver.pinata; dirigir(j, p.x, p.z); if (k % 45 === 0 && Math.hypot(j.pos.x - p.x, j.pos.z - p.z) < 3) m.b = true;
    } else if (id === 'venezuela') {
      const a = Math.atan2(ver.arco.z / 9, ver.arco.x / 15), objetivo = { x: 15 * Math.cos(a + 0.08), z: 9 * Math.sin(a + 0.08) }; dirigir(j, objetivo.x, objetivo.z); if (k % 90 === 0) m.a = true;
    } else if (id === 'alemania') {
      if (ver.carga >= 0) { const c = ver.casetas[ver.carga]; dirigir(j, c.x, c.z); }
      else { const it = ver.objetos.map((o) => ({ o, d: Math.hypot(j.pos.x - o.x, j.pos.z - o.z) })).sort((a, b) => a.d - b.d)[0]; if (it) dirigir(j, it.o.x, it.o.z); }
    } else if (id === 'australia') {
      const ola = ver.ola.fase === 1 || ver.ola.fase === 2;
      if (ola && j.pos.z < -4) { const s = ver.seguros.map((p) => ({ p, d: Math.hypot(j.pos.x - p.x, j.pos.z - p.z) })).sort((a, b) => a.d - b.d)[0]; if (s) dirigir(j, s.p.x, s.p.z); if (k % 45 === 0) m.a = true; }
      else { const gift = ver.regalos.map((p) => ({ p, d: Math.hypot(j.pos.x - p.x, j.pos.z - p.z) })).sort((a, b) => a.d - b.d)[0]; if (gift) { dirigir(j, gift.p.x, gift.p.z); if (gift.d > 2 && k % 75 === 0) m.b = true; } }
    } else if (id === 'bolivia') {
      const u = ver.franja, antes = window.__uPrev; window.__uPrev = u;
      const velocidad = antes == null ? 0 : Math.max(-0.9, Math.min(0.9, (u - antes) * 60));
      window.__uVel = window.__uVel * 0.65 + velocidad * 0.35;
      // Lee el movimiento visible del cursor y predice dónde estará tras reaccionar.
      const futuro = Math.max(0, Math.min(1, u + window.__uVel * 0.45));
      const banda = ver.ancho ?? 0.3, dentro = futuro > 0.52 - banda / 2 && futuro < 0.52 + banda / 2;
      if (dentro && !window.__uTriggered) { m.a = true; window.__uTriggered = true; }
      if (window.__uTriggered && !dentro) window.__uTriggered = false;
      if (k % 190 === j.i) m.b = true;
    } else if (id === 'japon') {
      if (ver.canta) m.y = 1;
      else m.y = 0;
    } else if (id === 'silicon') {
      if (ver.carga) { dirigir(j, ver.zona.x, ver.zona.z); if (Math.hypot(j.pos.x - ver.zona.x, j.pos.z - ver.zona.z) < 2.8) m.a = true; }
      else { const c = ver.cubos.map((p) => ({ p, d: Math.hypot(j.pos.x - p.x, j.pos.z - p.z) })).sort((a, b) => a.d - b.d)[0]; if (c) dirigir(j, c.p.x, c.p.z); }
    } else if (id === 'alaska') {
      const target = window.__juegos?.filter((q) => q !== j).sort((a, b) => b.puntos - a.puntos)[0];
      if (target) { const dx = target.pos.x - j.pos.x, dz = target.pos.z - j.pos.z, a = Math.atan2(dx, dz); m.x = Math.sin(a); m.y = -Math.cos(a); m.aSost = k % 100 < 35; }
      if (t >= 8 && ver.bolas.some((b) => Math.hypot(j.pos.x - b.x, j.pos.z - b.z) < 3.2)) m.b = true;
    }
    const q = window.__humanQueue; q.push({ ...m }); const atraso = q.length > 27 ? q.shift() : { x: 0, y: 0, a: false, b: false, aSost: false, bSost: false };
    const desvio = Math.sin(t * 0.7 + j.i) * 25 * Math.PI / 180, c = Math.cos(desvio), s = Math.sin(desvio), x = atraso.x;
    m.x = x * c - atraso.y * s; m.y = x * s + atraso.y * c; m.a = atraso.a; m.b = atraso.b; m.aSost = atraso.aSost; m.bSost = atraso.bSost;
    if (m.a || m.b) { window.__pulsos++; if (window.__pulsos % 8 === 0) { if (window.__humRand() < 0.5) m.a = m.b = false; else { const a = m.a; m.a = m.b; m.b = a; } } }
  }
  const tasas = [];
  for (const nivel of (base ? [2] : [0, 1, 2])) {
    let primeros = 0, ultimos = 0, pts = 0, bot = 0;
    for (let p = 0; p < partidas; p++) {
      const r = semilla(0xDADA + p + 1), originalRandom = Math.random; Math.random = r;
      const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(58, 16 / 9, 0.1, 900), kit = crearKit();
      kit.azar = (base = 1) => semilla(0xDADA + p * 31 + base);
      const juegos = [0, 1, 2, 3].map((i) => new Luchador(i, { humano: i === p % 4, escena })), h = juegos[p % 4];
      window.__juegos = juegos; window.__humanQueue = []; window.__pulsos = 0; window.__humRand = r; window.__uPrev = null; window.__uVel = 0; window.__uTriggered = false;
      let relojPrueba = 0, cambioGuia = false, ultimaGuia = '';
      for (const j of juegos) {
        const sumar = j.sumar.bind(j), empujar = j.empujar.bind(j);
        j.sumar = (n) => { if (relojPrueba < 8 && n < 0) throw new Error(`${id}: castigo antes de 8 s`); return sumar(n); };
        j.empujar = (...args) => { if (relojPrueba < 8 && (args[3] ?? 0) > 0) throw new Error(`${id}: aturdimiento antes de 8 s`); return empujar(...args); };
      }
      const ctx = { THREE, escena, camara, kit, jugadores: juegos, nivel, semilla: 0xDADA + p, pruebaSinTorpeza: base, colisiones: [], crearPanda, audio: { efecto() {}, musica() {} }, hud: { aviso() {}, reloj() {} }, get jugado() { return relojPrueba; }, separar() {}, camaraGrupo() {}, flotante() {}, verMarca(i) { return i === h.i; }, guia(texto, i) { if (i === h.i) { if (ultimaGuia && texto && texto !== ultimaGuia) cambioGuia = true; ultimaGuia = texto; } } };
      const arena = def.crear(ctx); let t = 0;
      window.__arena = arena;
      try {
        for (let k = 0; k < def.segundos * 60; k++, t += dt) {
          relojPrueba = t;
          for (const j of juegos) { j.cero(); if (j === h) politica(j, t, k, arena); else arena.pensar?.(j, dt, t + 30); }
          arena.update(dt, t + 30, true);
          if (t < 8 && juegos.some((j) => j.aturdido > 0)) throw new Error(`${id}: escenario aturde antes de 8 s`);
        }
        const orden = [...juegos].sort((a, b) => b.puntos - a.puntos), lugar = orden.findIndex((j) => j === h), empate = orden.filter((j) => j.puntos === h.puntos).length;
        if (!cambioGuia) throw new Error(`${id}: guía no cambió en la partida ${p + 1}`);
        if (h.puntos === orden[0].puntos) primeros++;
        if (juegos.filter((j) => j.puntos > h.puntos).length === 3) ultimos++;
        pts += h.puntos; bot += Math.max(...juegos.filter((j) => j !== h).map((j) => j.puntos));
      } finally { arena.dispose?.(); Math.random = originalRandom; }
    }
    const gana = primeros / partidas * 100, ultimo = ultimos / partidas * 100, persona = pts / partidas, mejor = bot / partidas;
    tasas[nivel] = gana;
    console.log(`nivel ${nivel}: primero ${gana.toFixed(1)} %, último ${ultimo.toFixed(1)} %, puntos persona ${persona.toFixed(1)}, mejor bot ${mejor.toFixed(1)}`);
    const bien = base || (nivel === 0 ? gana >= 45 && gana <= 70 && ultimo < 10 : nivel === 1 ? gana >= 20 && gana <= 40 : gana < 20);
    if (!bien) process.exitCode = 1;
  }
  if (!base && !(tasas[0] > tasas[1] && tasas[1] > tasas[2])) { console.error(`${id}: cada nivel debe ser más difícil que el anterior`); process.exitCode = 1; }
} catch (e) { console.error(e.stack ?? e); process.exitCode = 1; }
finally { await vite.close(); }
