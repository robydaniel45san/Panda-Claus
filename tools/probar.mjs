// Prueba un nivel sin gráficos: node tools/probar.mjs 2-azotea [segundos]
//               node tools/probar.mjs arenas/alaska   (minijuego con 4 bots)
//               node tools/probar.mjs 4-camino 60 '{"cruce":2,"pasado":50}'   (desde un punto guardado)
// Pasa los diálogos solo y mueve al jugador al azar. Sirve para cazar errores y excesos,
// no dice si el nivel se ve bien ni si es divertido.
import { createServer } from 'vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const nombre = process.argv[2]?.replace(/\.js$/, ''), segundos = +(process.argv[3] ?? 90);
if (!nombre) { console.error('Uso: node tools/probar.mjs <archivo del nivel> [segundos]'); process.exit(1); }

const pincel = new Proxy({}, { get: (_, k) => (k === 'measureText' ? (s) => ({ width: String(s).length * 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : () => {}), set: () => true });
globalThis.document = { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => pincel, addEventListener() {} }), createElementNS: () => ({ style: {}, addEventListener() {} }) };
globalThis.window ??= globalThis;
globalThis.addEventListener ??= () => {}; globalThis.removeEventListener ??= () => {};

const vite = await createServer({ root: RAIZ, configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
let salida = 0;
try {
  const THREE = await vite.ssrLoadModule('three');
  const { crearKit } = await vite.ssrLoadModule('/src/core/kit.js');
  const { crearPanda, crearSanta } = await vite.ssrLoadModule('/src/core/personajes.js');
  const { Jugador } = await vite.ssrLoadModule('/src/core/jugador.js');
  const esArena = nombre.startsWith('arenas/');
  const def = (await vite.ssrLoadModule(esArena ? `/src/multi/${nombre}.js` : `/src/niveles/${nombre}.js`)).default;
  for (const k of esArena ? ['id', 'pais', 'titulo', 'lugar', 'regla', 'controles', 'dato', 'segundos', 'crear'] : ['id', 'titulo', 'hora', 'crear']) if (!def?.[k]) throw new Error(`Falta "${k}" en el export default`);

  const tecla = { x: 0, y: 0, saltar: false, accion: false }; let bloqueado = false, resultado = null, t = 0;
  const cola = [], usados = new Set();
  const input = { arrastreX: 0, arrastreY: 0, get bloqueado() { return bloqueado; }, set bloqueado(v) { bloqueado = v; }, get ejeX() { return bloqueado ? 0 : tecla.x; }, get ejeY() { return bloqueado ? 0 : tecla.y; }, pulsado: (a) => !bloqueado && !!tecla[a], sostenido: (a) => !bloqueado && (a === 'accion' ? tecla.accion : a === 'correr') };
  const hud = {
    get enDialogo() { return bloqueado; }, objetivo: (x) => x && console.log(`  ${t.toFixed(0)}s objetivo: ${x}`), contador() {}, barra(a, b, v) { if (!Number.isFinite(v)) throw new Error(`barra ${a}: valor ${v}`); }, quitar() {}, reloj() {}, mensaje: (a, b) => usados.add(b), guia() {}, destello() {}, aviso: (x) => usados.add(x), interaccion() {},
    dialogo: (l) => new Promise((ok) => { for (const d of l) { if (typeof d.texto !== 'string') throw new Error('diálogo sin texto'); console.log(`  ${t.toFixed(0)}s ${d.quien}: ${d.texto}`); } bloqueado = true; cola.push({ t: t + l.length * 0.4, ok }); })
  };
  const SON = new Set('salto moneda regalo golpe error exito choque alarma campana cohete paraba paso aterriza'.split(' ')), MUS = new Set('oficina azotea vuelo camino cena nieve tech posada gaita matsuri'.split(' '));
  const audio = { efecto(n) { if (!SON.has(n)) throw new Error(`Efecto inexistente: ${n}`); }, musica(n) { if (n && !MUS.has(n)) throw new Error(`Música inexistente: ${n}`); } };
  const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(58, 16 / 9, 0.1, 900), kit = crearKit();
  const una = (k) => (m) => { if (resultado) throw new Error(`${k} llamado después de ${resultado}`); resultado = k; console.log(`  ${t.toFixed(0)}s ${k.toUpperCase()} ${m ?? ''}`); };
  const ctx = { THREE, escena, camara, input, hud, audio, kit, estado: { regalos: 0, piezas: 0, errores: 0 }, Jugador, crearPanda, crearSanta, completar: (r) => { const m = r?.metas; if (def.metas && m?.length !== def.metas.length) throw new Error('completar() debe traer un resultado por cada meta'); una('completar')(m ? `metas: ${m.map((x) => (x ? 'sí' : 'no')).join(', ')}` : ''); }, fallar: una('fallar'),
    sinAyuda() {}, reintento: !!process.argv[4], punto: process.argv[4] ? JSON.parse(process.argv[4]) : null, dificultad: { tiempo: 1, golpe: 1 }, guardarPunto(d) { console.log(`  ${t.toFixed(0)}s PUNTO ${JSON.stringify(d)}`); } };
  process.on('unhandledRejection', (e) => { console.error('ERROR en promesa:', e); process.exit(1); });

  console.log(`Nivel ${def.id}: ${def.titulo} (${def.hora ?? def.pais})`);
  if (esArena) {
    const { Luchador } = await vite.ssrLoadModule('/src/multi/luchador.js');
    const js = [0, 1, 2, 3].map((i) => new Luchador(i, { humano: false, escena }));
    const zona = new THREE.Box3();
    Object.assign(ctx, { jugadores: js, colisiones: [], terminar() { if (t > 3) resultado ??= 'terminar'; }, separar() {}, flotante(x, p) { if (!p?.isVector3) throw new Error('flotante necesita un Vector3'); }, camaraGrupo(dt, { min = 13, angulo = 0 } = {}) { camara.position.set(Math.sin(angulo) * min, min, Math.cos(angulo) * min); } });
    for (const k of ['completar', 'fallar', 'input', 'Jugador']) Object.defineProperty(ctx, k, { get() { throw new Error(`Un minijuego no debe usar ctx.${k}`); } });
    const base = def.crear(ctx);
    if (!ctx.colisiones.length) throw new Error('Falta llenar ctx.colisiones (al menos el piso)');
    def.crear = () => ({ dispose() { base.dispose?.(); console.log('  puntos:', js.map((j) => `${j.nombre} ${j.puntos}`).join(', '), '| zona recorrida:', [zona.min, zona.max].map((v) => v.toArray().map((n) => n.toFixed(1)).join(' ')).join(' a ')); },
      update(dt, tt) {
        const jugando = tt > 3 && tt < 3 + def.segundos;
        js.forEach((j) => j.cero()); if (jugando) js.forEach((j) => base.pensar(j, dt, tt));
        base.update(dt, tt, jugando);
        for (const j of js) { if (!j.pos.toArray().every(Number.isFinite) || !Number.isFinite(j.puntos)) throw new Error(`${j.nombre}: posición o puntos en NaN`); if (j.pos.y < -30) throw new Error(`${j.nombre} se cayó del mundo`); zona.expandByPoint(j.pos); }
      } });
  }
  const nivel = def.crear(ctx), r = kit.azar(5), dt = 1 / 60; let peor = 0;
  for (let k = 0; t < segundos && !resultado; k++) {
    if (k % 40 === 0) { tecla.x = Math.round(r() * 2 - 1); tecla.y = r() < 0.75 ? 1 : -1; }
    tecla.saltar = r() < 0.03; tecla.accion = r() < 0.3;
    while (cola.length && cola[0].t <= t) { const d = cola.shift(); if (!cola.length) bloqueado = false; d.ok(); }
    const a = performance.now(); nivel.update(dt, t); kit.actualizar(dt); if (k > 60) peor = Math.max(peor, performance.now() - a);
    t += dt; if (k % 10 === 0) await new Promise((ok) => setImmediate(ok));
  }
  let mallas = 0, tri = 0, luces = 0;
  escena.traverse((o) => { if (o.isPointLight || o.isSpotLight) luces++; if (o.isMesh) { mallas += [o.material].flat().length; const g = o.geometry; tri += ((g.index?.count ?? g.attributes.position.count) / 3) * (o.count ?? 1); } });
  const p = camara.position; if (![p.x, p.y, p.z].every(Number.isFinite)) throw new Error('La cámara quedó en NaN');
  nivel.dispose?.();
  console.log(`OK ${t.toFixed(0)} s simulados. Dibujos: ${mallas} (ideal < 350), triángulos: ${Math.round(tri)} (ideal < 400000), luces puntuales: ${luces} (máx. 4), peor cuadro: ${peor.toFixed(1)} ms`);
} catch (e) { console.error('ERROR:', e.stack ?? e); salida = 1; }
await vite.close();
process.exit(salida);
