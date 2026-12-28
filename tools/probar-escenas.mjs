// node tools/probar-escenas.mjs: simula los tres decorados durante 20 segundos, sin WebGL.
import { createServer } from 'vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pincel = new Proxy({}, { get: (_, k) => k === 'measureText' ? (s) => ({ width: String(s).length * 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : () => {}, set: () => true });
globalThis.document = { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => pincel, addEventListener() {} }), createElementNS: () => ({ style: {}, addEventListener() {} }) };
globalThis.window ??= globalThis; globalThis.addEventListener ??= () => {}; globalThis.removeEventListener ??= () => {};

const vite = await createServer({ root: RAIZ, configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
try {
  const THREE = await vite.ssrLoadModule('three'), { crearKit } = await vite.ssrLoadModule('/src/core/kit.js');
  const { crearEscenaSala, crearEscenaMapa, crearEscenaPodio } = await vite.ssrLoadModule('/src/multi/escenas.js');
  const { crearMapa } = await vite.ssrLoadModule('/src/multi/mapa.js');
  const arenas = [
    { lugar: [-149, 64] }, { lugar: [-122, 37] }, { lugar: [-102, 23] },
    { lugar: [-66, 8] }, { lugar: [139, 36] }, { lugar: [-64, -17] }
  ];
  for (const [nombre, construir] of [
    ['Sala', (kit, escena) => crearEscenaSala(kit, escena)],
    ['Mapamundi', (kit, escena) => { kit.noche(escena, { cerca: 60, lejos: 220 }); escena.add(crearMapa(kit)); return crearEscenaMapa(kit, escena, arenas, 4); }],
    ['Podio', (kit, escena) => crearEscenaPodio(kit, escena)]
  ]) {
    const escena = new THREE.Scene(), kit = crearKit(), camara = new THREE.PerspectiveCamera(58, 9 / 16, 0.1, 900), animar = construir(kit, escena);
    const cantidad = () => { let n = 0; escena.traverse(() => n++); return n; };
    const inicial = cantidad(); let t = 0;
    for (let i = 0; i < 1200; i++) {
      animar.update(1 / 60, t); kit.actualizar(1 / 60); t += 1 / 60;
      if (cantidad() !== inicial) throw new Error(`${nombre}: cambió el número de objetos durante el cuadro ${i}`);
      let malo = null;
      escena.traverse((o) => {
        if (malo) return;
        if (o.position && !o.position.toArray().every(Number.isFinite)) malo = `${o.type}.position`;
        if (o.scale && !o.scale.toArray().every(Number.isFinite)) malo = `${o.type}.scale`;
        if (o.isInstancedMesh) for (let j = 0; j < o.count; j++) { const a = o.instanceMatrix.array, k = j * 16; if (!Array.from(a.subarray(k, k + 16)).every(Number.isFinite)) { malo = 'matriz instanciada'; break; } }
      });
      if (malo) throw new Error(`${nombre}: NaN o infinito en ${malo}, cuadro ${i}`);
      if (camara.position.toArray().some((x) => !Number.isFinite(x))) throw new Error(`${nombre}: cámara inválida`);
    }
    let dibujos = 0, triangulos = 0, luces = 0;
    escena.traverse((o) => { if (o.isPointLight || o.isSpotLight) luces++; if (o.isMesh || o.isPoints || o.isLine) { dibujos += [o.material].flat().length; if (o.geometry?.attributes.position) triangulos += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3 * (o.count ?? 1); } });
    if (dibujos >= 300) throw new Error(`${nombre}: ${dibujos} dibujos, límite 300`);
    if (triangulos >= 120000) throw new Error(`${nombre}: ${Math.round(triangulos)} triángulos, límite 120000`);
    if (luces > 4) throw new Error(`${nombre}: ${luces} luces puntuales, máximo 4`);
    console.log(`OK ${nombre}: 20 s, ${dibujos} dibujos, ${Math.round(triangulos)} triángulos, ${luces} luces puntuales`);
    kit.actualizar(2);
  }
  // El torneo tiene que recibir la función de cada escena, no el objeto que la trae
  const torneo = await (await import('node:fs/promises')).readFile(path.join(RAIZ, 'src/multi/torneo.js'), 'utf8');
  for (const n of ['Sala', 'Mapa', 'Podio']) if (!new RegExp(`\\{ update: animar \\} = crearEscena${n}\\(`).test(torneo)) throw new Error(`torneo.js no saca update de crearEscena${n}`);
} catch (e) { console.error('ERROR:', e.stack ?? e); process.exitCode = 1; }
await vite.close();
