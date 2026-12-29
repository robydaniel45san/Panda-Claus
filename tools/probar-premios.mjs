// Compara la misma arena sin prenda y con prenda; no usa el avance guardado.
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const id = process.argv[2];
if (!id) throw new Error('Uso: node tools/probar-premios.mjs <arena>');
const pinta = new Proxy({}, { get: (_, k) => k === 'measureText' ? (s) => ({ width: String(s).length * 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : () => {}, set: () => true });
globalThis.document = { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => pinta, addEventListener() {} }), createElementNS: () => ({ style: {}, addEventListener() {} }) };
globalThis.window ??= globalThis; globalThis.addEventListener ??= () => {}; globalThis.removeEventListener ??= () => {};
const vite = await createServer({ root: raiz, configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
try {
  const THREE = await vite.ssrLoadModule('three'), { crearKit } = await vite.ssrLoadModule('/src/core/kit.js'), { crearPanda, crearSanta } = await vite.ssrLoadModule('/src/core/personajes.js'), { Luchador } = await vite.ssrLoadModule('/src/multi/luchador.js');
  const prendas = ['audifonos', 'bufanda', 'piloto', 'sao', 'delantal', 'dorado'];
  for (const prenda of prendas) { const p = crearPanda({ prenda }); for (const si of [false, true]) { p.ponerTraje(si); let dibujos = 0; p.grupo.traverseVisible((o) => { if (o.isMesh) dibujos++; }); assert.ok(dibujos <= 15, `${prenda}: ${dibujos} dibujos visibles`); } }
  const def = (await vite.ssrLoadModule(`/src/multi/arenas/${id}.js`)).default;
  function azar() { let a = 1; Math.random = () => (a = (a * 16807) % 2147483647) / 2147483647; }
  function simular(prenda) {
    azar(); const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(58, 16 / 9, 0.1, 900), kit = crearKit();
    const jugadores = [0, 1, 2, 3].map((i) => new Luchador(i, { humano: false, escena, prenda: i === 0 ? prenda : null }));
    const ctx = { THREE, escena, camara, kit, jugadores, crearPanda, crearSanta, colisiones: [], nivel: 0, jugado: 0, hud: { aviso() {}, reloj() {} }, audio: { musica() {}, efecto() {} }, terminar() {}, separar() {}, flotante() {}, camaraGrupo() {} };
    const nivel = def.crear(ctx);
    for (let k = 0; k < 80 * 60; k++) { const t = k / 60, dt = 1 / 60; jugadores.forEach((j) => { j.cero(); nivel.pensar(j, dt, t); }); ctx.jugado = Math.min(t, def.segundos); nivel.update(dt, t, t > 3 && t < def.segundos + 3); }
    const estado = jugadores.map((j) => [...j.pos.toArray(), ...j.vel.toArray(), j.puntos]); nivel.dispose?.(); return estado;
  }
  // La oficina con todo suma 12 dibujos como máximo, y cada recuerdo tiene forma propia
  const { armarOficina } = await vite.ssrLoadModule('/src/core/oficina.js'), { RECUERDOS } = await vite.ssrLoadModule('/src/core/premios.js');
  const mallas = (op) => { let n = 0; armarOficina(crearKit(), op).grupo.traverse((o) => { if (o.isMesh) n++; }); return n; }, extra = mallas({ recuerdos: RECUERDOS.map((r) => r.id), gorroClaus: true }) - mallas({});
  assert.ok(extra <= 12, `los recuerdos suman ${extra} dibujos`);
  // Guardados: viejo, dañado y borrado
  const abrirCon = async (dato) => { globalThis.localStorage = { getItem: () => dato, setItem() {}, removeItem() {} }; vite.moduleGraph.invalidateAll(); return vite.ssrLoadModule('/src/core/avance.js'); };
  const viejo = await abrirCon(JSON.stringify({ abiertos: 3, marcas: { oficina: { metas: [true], tiempo: 9 }, azotea: { metas: [], tiempo: 9 } } })); assert.deepEqual([viejo.avance.prendas, viejo.avance.prenda, viejo.avance.recuerdos], [['audifonos', 'bufanda'], null, []], 'el guardado viejo no recibió sus prendas');
  viejo.avance.gorroClaus = true; viejo.borrarAvance(); assert.deepEqual([viejo.avance.prendas, viejo.avance.gorroClaus], [[], false], 'borrar no quitó los premios');
  const roto = await abrirCon('{"prendas":{"a":1},"recuerdos":["luna","japon","japon",7],"prenda":"dorado","marcas":[1],"gorroClaus":"si"}'); assert.deepEqual([roto.avance.prendas, roto.avance.prenda, roto.avance.recuerdos, roto.avance.gorroClaus], [[], null, ['japon'], false], 'el guardado dañado se leyó mal');
  const base = simular(null); for (const p of ['audifonos', 'bufanda', 'dorado']) assert.deepEqual(simular(p), base, `${id}: la prenda ${p} alteró posiciones o puntos`); console.log(`OK ${id}: posiciones y puntos idénticos con y sin prenda.`);
} finally { await vite.close(); }
