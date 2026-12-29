// Logros y medallas con el código real: cada uno se consigue, ninguno se repite, el platino sale solo con todos,
// y los guardados viejos, dañados y borrados se leen bien.  node tools/probar-logros.mjs
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const vite = await createServer({ root: RAIZ, configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
let guardado = null, avisos = []; globalThis.localStorage = { getItem: () => guardado, setItem: (_, v) => { guardado = v; } };
globalThis.dispatchEvent = (e) => { avisos.push(e.detail); return true; };
async function abrir(dato) { guardado = typeof dato === 'string' ? dato : JSON.stringify(dato); avisos = []; vite.moduleGraph.invalidateAll(); const l = await vite.ssrLoadModule('/src/core/logros.js'), a = await vite.ssrLoadModule('/src/core/avance.js'); return { ...l, ...a }; }
let fallos = 0; const caso = async (nombre, f) => { try { await f(); console.log(`OK ${nombre}`); } catch (e) { fallos++; console.log(`FALLA ${nombre} - ${e.message}`); } };
const TODAS = { metas: [true, true, true] };

await caso('cada logro se gana por separado y el platino sale solo con todos', async () => {
  const j = await abrir({}), { avance, anotar, premiarCon, evaluarLogros, LOGROS, MEDALLAS } = j, van = [];
  const paso = (espera) => { const n = evaluarLogros().map((l) => l.id); assert.deepEqual(n, espera); van.push(...n); };
  paso([]);
  for (const id of Object.keys(MEDALLAS)) { anotar(id, { metas: [true, false, true], tiempo: 500, elegible: true }); paso([`fin-${id}`]); anotar(id, { metas: [false, true, false], tiempo: 500, elegible: true }); paso([`metas-${id}`]); }
  anotar('cena', { tiempo: 9 }); paso(['fin-cena']);
  avance.pasaporte = true; paso(['pasaporte']);
  const { RECUERDOS } = await vite.ssrLoadModule('/src/core/premios.js');
  RECUERDOS.forEach((r, i) => { premiarCon('recuerdos', r); paso(i ? (i === 7 ? ['paises'] : []) : ['pais']); });
  avance.gorroClaus = true; paso(['viaje']); assert.ok(!avance.prendas.includes('dorado'), 'la sudadera salió antes');
  const ids = Object.keys(MEDALLAS); ids.slice(0, 3).forEach((id) => { anotar(id, { ...TODAS, tiempo: MEDALLAS[id][1], elegible: true }); paso([]); });
  anotar(ids[3], { ...TODAS, tiempo: 1, elegible: false }); paso([]); // en Tranquila no cuenta
  anotar(ids[3], { ...TODAS, tiempo: MEDALLAS[ids[3]][1], elegible: true }); paso(['oros', 'platino']);
  assert.ok(avance.prendas.includes('dorado'), 'el platino no dio la sudadera'); assert.deepEqual([...van].sort(), LOGROS.map((l) => l.id).sort()); paso([]);
  const otra = await abrir(guardado); assert.equal(otra.avance.logros.length, LOGROS.length); assert.deepEqual(otra.evaluarLogros(true), []); assert.ok(otra.avance.prendas.includes('dorado'));
  otra.borrarAvance(); assert.deepEqual([otra.avance.logros, otra.avance.prendas, otra.avance.pasaporte], [[], [], false]); assert.deepEqual(otra.evaluarLogros(), []);
});
await caso('medallas: bordes y capítulo sin reloj', async () => { const { medalla, MEDALLAS } = await abrir({}); for (const [id, [plata, oro]] of Object.entries(MEDALLAS)) { assert.ok(oro < plata); assert.deepEqual([oro, oro + 0.1, plata, plata + 0.1].map((t) => medalla(id, t)), ['Oro', 'Plata', 'Plata', 'Bronce']); } assert.equal(medalla('cena', 5), null); assert.equal(medalla('vuelo', undefined), null); });
await caso('guardado viejo: un solo aviso, sin medallas inventadas', async () => { const j = await abrir({ abiertos: 3, marcas: { oficina: { metas: [true, true, true], tiempo: 9 }, azotea: { metas: [true], tiempo: 9 } } }); j.evaluarLogros(true); assert.deepEqual([...j.avance.logros].sort(), ['fin-azotea', 'fin-oficina', 'metas-oficina']); assert.equal(avisos.length, 1); assert.equal(avisos[0].resumir, true); assert.equal(j.avance.marcas.oficina.mejorValido, undefined); });
for (const [n, d] of [['texto roto', '{'], ['tipos cambiados', '{"marcas":"no","logros":{},"pasaporte":1,"recuerdos":7}'], ['marcas raras', '{"marcas":{"oficina":7,"vuelo":{"metas":"si","mejorValido":"3"}},"logros":["platino?","fin-luna"]}']]) await caso(`guardado dañado: ${n}`, async () => { const j = await abrir(d); j.evaluarLogros(true); assert.ok(j.avance.logros.every((x) => x === 'fin-vuelo')); assert.equal(j.avance.pasaporte, false); });
await vite.close(); process.exitCode = fallos ? 1 : 0;
