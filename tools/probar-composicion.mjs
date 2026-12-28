import * as THREE from 'three';

// Reproduce la fórmula de camaraGrupo de torneo.js con sus opciones actuales.
const fov = 58;
const azar = (semilla) => { let a = semilla >>> 0 || 1; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const rDE = azar(610), jugadoresDE = Array.from({ length: 4 }, () => { const p = new THREE.Vector3(rDE() * 8 - 4, 0.9, 6.3 + rDE() * 3); rDE(); rDE(); return p; });
const r = azar(13425), jugadoresAU = Array.from({ length: 4 }, () => { const p = new THREE.Vector3(r() * 18 - 9, 0.9, 4.4 + r() * 3.2); r(); r(); return p; });
const caja = (x, y, z, w, h, d, nombre, propia = '') => ({ nombre, propia, box: new THREE.Box3(new THREE.Vector3(x - w / 2, y, z - d / 2), new THREE.Vector3(x + w / 2, y + h, z + d / 2)) });

function encuadrar(aspecto, jugadores, op) {
  const x0 = Math.min(...jugadores.map((p) => p.x)), x1 = Math.max(...jugadores.map((p) => p.x));
  const z0 = Math.min(...jugadores.map((p) => p.z)), z1 = Math.max(...jugadores.map((p) => p.z));
  const centro = new THREE.Vector3((x0 + x1) / 2, 0.8, (z0 + z1) / 2).lerp(new THREE.Vector3(...op.centro), 0.6);
  let d = Math.max(op.min, Math.min(op.max, Math.max((x1 - x0) / Math.max(1, aspecto * 0.75), (z1 - z0) * 1.15) * op.distancia + 7));
  if (aspecto < 1) { const ancho = Math.tan((fov * Math.PI) / 360) * aspecto; for (const p of jugadores) d = Math.max(d, Math.min(80, (Math.abs(p.x - centro.x) + 1.6) / ancho + (p.z - centro.z) * Math.cos(op.altura))); }
  const camara = new THREE.PerspectiveCamera(fov, aspecto, 0.1, 900);
  camara.position.set(centro.x, centro.y + Math.sin(op.altura) * d, centro.z + Math.cos(op.altura) * d); camara.lookAt(centro); camara.updateMatrixWorld(true);
  return { camara, centro, distancia: d };
}

function proyectar(camara, p) { const q = p.clone().project(camara); return [q.x, q.y, q.z]; }
function comprobar(nombre, aspecto, jugadores, op, objetivos, decorado) {
  const { camara, centro, distancia } = encuadrar(aspecto, jugadores, op), resultados = [];
  const probar = (nombreObj, box, propia = '') => {
    const corners = Array.from({ length: 8 }, (_, i) => new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z));
    const pp = corners.map((p) => proyectar(camara, p)), dentro = pp.every(([x, y, z]) => Math.abs(x) <= 1 && Math.abs(y) <= 1 && z >= -1 && z <= 1);
    if (!dentro) resultados.push(`${nombreObj}: parte fuera de pantalla (${pp.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ')})`);
    const destino = box.getCenter(new THREE.Vector3()), delta = destino.clone().sub(camara.position), longitud = delta.length(), rayo = new THREE.Ray(camara.position, delta.normalize());
    for (const d of decorado) {
      if (d.propia && d.propia === propia) continue;
      const hit = rayo.intersectBox(d.box, new THREE.Vector3());
      if (hit && hit.distanceTo(camara.position) < longitud - 0.08) { resultados.push(`${nombreObj}: ${d.nombre} tapa la vista`); break; }
    }
    return pp;
  };
  for (const o of objetivos) probar(o.nombre, o.box, o.propia);
  jugadores.forEach((p, i) => probar(`Panda ${i + 1}`, caja(p.x, p.y - 0.9, p.z, 0.9, 1.8, 0.9, '' ).box));
  if (resultados.length) throw new Error(`${nombre} ${aspecto.toFixed(3)}: ${resultados.join('; ')}`);
  console.log(`${nombre} ${aspecto.toFixed(3)}: ${objetivos.length} objetivos y 4 pandas dentro; distancia ${distancia.toFixed(1)} m; sin oclusiones de decorado`);
  return centro;
}

const stalls = [[-5.8, -6.5], [5.8, -6.5], [-5.8, 6.5], [5.8, 6.5]];
const decorDE = [
  ...stalls.map(([x, z], i) => caja(x, 0, z, 3.9, 0.95, 1.8, `mostrador ${i + 1}`, `caseta-${i}`)),
  ...[[-12, -17], [-4, -17], [4, -17], [12, -17], [-20, -10], [-20, -2], [20, -10], [20, -2]].map(([x, z], i) => caja(x, 0, z, 6, 5.6, 5, `casa ${i + 1}`)),
  caja(-13, 0, -7, 4.4, 2.2, 4.4, 'pirámide'), caja(0, 0, -14, 5.4, 5.4, 5.4, 'árbol'), caja(0, 0, 0, 3.2, 0.3, 2.6, 'mesa', 'mesa')
];
const objetivosDE = [
  ...stalls.map(([x, z], i) => caja(x, 1.45, z - 0.9, 2.72, 2.1, 0.2, `pedido ${i + 1}`, `caseta-${i}`)),
  caja(0, 0.3, 0, 3.2, 0.2, 2.6, 'mesa', 'mesa'),
  ...[[-0.58, -0.42], [0.58, -0.42], [-0.58, 0.42], [0.58, 0.42]].map(([x, z], i) => caja(x, 0.32, z, 0.9, 1.2, 0.8, `objeto ${i + 1}`, 'mesa'))
];
for (const aspecto of [16 / 9, 9 / 16]) comprobar('Alemania', aspecto, jugadoresDE, { altura: 0.9, distancia: 0.82, min: aspecto < 1 ? 35 : 25, max: aspecto < 1 ? 40 : 32, centro: [0, 0, 0] }, objetivosDE, decorDE);

const decorAU = [
  ...[-1, 1].flatMap((s) => [0, 1].map((i) => { const x = s * (16.5 + i * 2.5), z = 6 + i * 6; return caja(x, 0, z, 3.2, 3.5, 3, `sombrilla ${s}/${i}`); })),
  caja(-18.2, 0, -1.2, 5.5, 5.4, 5.5, 'árbol de conchas'), caja(18, 0, -1.8, 3.5, 3.4, 3.5, 'canguro'),
  ...[[-11, -1.8], [0, -1.8], [11, -1.8]].map(([x, z], i) => caja(x, 0, z, 3.5, 1.65, 3.1, `castillo ${i + 1}`))
];
const objetivosAU = [
  caja(0, -0.12, -12.5, 18, 0.8, 4, 'regalos en el agua'),
  caja(-8.4, -0.12, -12, 0.8, 0.8, 0.8, 'regalo izquierdo'), caja(8.4, -0.12, -14.1, 0.8, 0.8, 0.8, 'regalo derecho')
];
for (const aspecto of [16 / 9, 9 / 16]) comprobar('Australia', aspecto, jugadoresAU, { altura: 0.85, distancia: 0.86, min: 23, max: 31, centro: [0, 0, -1.5] }, objetivosAU, decorAU);
