// Prueba la escena del relevo, sus acciones de una sola vez y un avance anterior.
import { createServer } from 'vite';
import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pincel = new Proxy({}, { get: (_, k) => k === 'measureText' ? (s) => ({ width: String(s).length * 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : () => {}, set: () => true });
globalThis.document = { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => pincel, addEventListener() {} }), createElementNS: () => ({ style: {}, addEventListener() {} }) };
globalThis.window ??= globalThis; globalThis.addEventListener ??= () => {}; globalThis.removeEventListener ??= () => {};
const guardadoViejo = JSON.stringify({ abiertos: 5, terminado: true, marcas: {} });
globalThis.localStorage = { getItem: () => guardadoViejo, setItem() {} };

const vite = await createServer({ root: RAIZ, configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
try {
  const THREE = await vite.ssrLoadModule('three'), { crearKit } = await vite.ssrLoadModule('/src/core/kit.js');
  const { crearPanda, crearSanta } = await vite.ssrLoadModule('/src/core/personajes.js');
  const { default: crearRelevo } = await vite.ssrLoadModule('/src/core/relevo.js');
  const { accionesUnicas } = await vite.ssrLoadModule('/src/core/menus.js');
  const { avance } = await vite.ssrLoadModule('/src/core/avance.js');
  const menu = await readFile(path.join(RAIZ, 'src/core/menus.js'), 'utf8');
  if (!menu.includes("nodo('button', 'relevo-saltar'") || menu.includes("'#relevo-saltar'") || !menu.includes('Jugar la Vuelta al Mundo') || !menu.includes('Volver a la portada')) throw new Error('La interfaz del relevo perdió sus botones o abrió una capa modal al saltar');
  if (avance.relevoVisto !== false) throw new Error('El guardado viejo no toma relevoVisto=false');
  const crear = (aspect = 16 / 9) => {
    let completar = 0, lineas = [], resolver, activo = false, limpiezas = 0;
    const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(58, aspect, 0.1, 100);
    const hud = { get enDialogo() { return activo; }, dialogo(l) { lineas.push(...l); activo = true; return new Promise((ok) => { resolver = () => { activo = false; ok(); }; }); }, limpiar() { limpiezas++; activo = false; } };
    const ctx = { escena, camara, kit: crearKit(), hud, crearPanda, crearSanta, completar() { completar++; } };
    return { nivel: crearRelevo(ctx), escena, camara, get lineas() { return lineas; }, resolver: () => resolver(), get dialogo() { return activo; }, get limpiezas() { return limpiezas; }, get completar() { return completar; } };
  };
  const pausa = () => new Promise((ok) => setImmediate(ok));
  const escena = crear(); let cantidad = 0; escena.escena.traverse((o) => { cantidad++; });
  for (let k = 0; k < 120; k++) escena.nivel.update(1 / 60, k / 60);
  const cerca = escena.camara.position.z;
  const { panda, santa, amigos } = escena.escena.userData.relevo;
  if (amigos.some((p) => p.grupo.visible)) throw new Error('Los amigos aparecen antes de que Panda los nombre');
  escena.resolver(); await pausa();
  for (let k = 120; k < 330; k++) escena.nivel.update(1 / 60, k / 60);
  if (escena.camara.position.z <= cerca + 1) throw new Error('La cámara no cambió suavemente al encuadre de llegada');
  for (let k = 0; k < 240; k++) escena.nivel.update(1 / 60, 6 + k / 60);
  escena.resolver(); await pausa();
  if (amigos.some((p) => !p.grupo.visible || Math.hypot(p.grupo.position.x - panda.grupo.position.x, p.grupo.position.z - panda.grupo.position.z) < 1.1 || Math.abs(p.grupo.rotation.y) > 1)) throw new Error('Los amigos no llegaron, se enciman con Panda o dan la espalda');
  if (!amigos.some((p) => p.grupo.position.x < Math.min(panda.grupo.position.x, santa.grupo.position.x)) || !amigos.some((p) => p.grupo.position.x > Math.max(panda.grupo.position.x, santa.grupo.position.x))) throw new Error('Los amigos no quedaron a ambos lados');
  const poligono = [[-1.75, 1.25], [1, 1.25], [1, 0.25], [-1.1, 0.25], [-1.1, -0.9], [-1.75, -0.9]];
  const dentro = (x, z) => { let adentro = false; for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) if ((poligono[i][1] > z) !== (poligono[j][1] > z) && x < (poligono[j][0] - poligono[i][0]) * (z - poligono[i][1]) / (poligono[j][1] - poligono[i][1]) + poligono[i][0]) adentro = !adentro; return adentro; };
  let mesaAtravesada = null;
  for (const [nombre, personaje] of [['Panda', panda], ['Santa', santa]]) {
    personaje.grupo.updateWorldMatrix(true, true);
    personaje.grupo.traverse((o) => { if (!o.isMesh || mesaAtravesada) return; const b = new THREE.Box3().setFromObject(o); for (let x = 0; x <= 4; x++) for (let y = 0; y <= 4; y++) for (let z = 0; z <= 4; z++) { const px = THREE.MathUtils.lerp(b.min.x, b.max.x, x / 4), py = THREE.MathUtils.lerp(b.min.y, b.max.y, y / 4), pz = THREE.MathUtils.lerp(b.min.z, b.max.z, z / 4); if (py >= 0.9 && py <= 1 && dentro(px, pz)) mesaAtravesada = { nombre, pos: [px, py, pz], caja: [b.min.toArray(), b.max.toArray()] }; } });
  }
  if (mesaAtravesada) throw new Error(`${mesaAtravesada.nombre} atraviesa la superficie de la mesa: ${JSON.stringify(mesaAtravesada)}`);
  escena.resolver(); await pausa(); escena.nivel.update(1 / 60, 12); escena.resolver(); await pausa();
  if (escena.lineas.length !== 6 || escena.completar !== 1 || cantidad < 20) throw new Error('La escena completa no terminó bien');
  const vertical = crear(0.55), horizontal = crear();
  for (let k = 0; k < 240; k++) { vertical.nivel.update(1 / 60, k / 60); horizontal.nivel.update(1 / 60, k / 60); }
  if (vertical.camara.position.z <= horizontal.camara.position.z) throw new Error('La cámara vertical no se alejó del grupo');
  const saltada = crear(); saltada.nivel.update(1 / 60, 0); saltada.nivel.saltar();
  if (saltada.dialogo || saltada.limpiezas !== 1) throw new Error('Saltar no cerró el diálogo');
  saltada.resolver(); await pausa(); saltada.nivel.saltar();
  if (saltada.completar !== 1) throw new Error('Saltar debe completar una sola vez aunque la promesa termine después');
  for (const elegir of [0, 1]) {
    let jugo = 0, portada = 0;
    const [j, p] = accionesUnicas(() => jugo++, () => portada++);
    (elegir ? p : j)(); (elegir ? j : p)();
    if (jugo + portada !== 1 || (elegir ? portada : jugo) !== 1) throw new Error('Los dos botones deben ejecutar una sola acción');
  }
  console.log(`OK relevo completo: ${escena.lineas.length} diálogos, ${cantidad} objetos, tres encuadres`);
  console.log('OK salto cierra el diálogo y completa una vez; botones de una sola acción');
  console.log('OK amigos llegan a los lados y miran al frente; Santa no atraviesa la mesa; encuadre vertical');
  console.log('OK guardado viejo sin relevoVisto');
} catch (e) { console.error('ERROR:', e.stack ?? e); process.exitCode = 1; }
await vite.close();
