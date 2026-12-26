import * as THREE from 'three';
import piezas from '../datos/oficina.json';

// Arma el diorama del artefacto a la misma escala que el panda (1 mm = 0.025 m).
const E = 0.025;
const BRILLA = { neon_sign: 0.9, monitor_code_green: 0.7, monitor_code_white: 0.4, server_lights_green: 1, server_lights_white: 0.7, tower_light: 1, moon: 0.7, lid_logo_ears: 0.4 };

function geometria([tipo, d]) {
  if (tipo === 'c') return new THREE.BoxGeometry(d[3], d[4], d[5]).translate(d[0], d[1], d[2]);
  if (tipo === 'o') return new THREE.CylinderGeometry(d[3], d[3], d[4], 20).translate(d[0], d[1] + d[4] / 2, d[2]);
  const f = new THREE.Shape(d.pts.map(([u, v]) => new THREE.Vector2(u, v)));
  const g = new THREE.ExtrudeGeometry(f, { depth: d.b - d.a, bevelEnabled: false }).translate(0, 0, d.a);
  if (d.eje === 'xy') g.rotateX(-Math.PI / 2);
  if (d.eje === 'yz') g.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 0, 1));
  return g;
}

export function armarOficina(kit, { conBase = true } = {}) {
  const grupo = new THREE.Group(), fijo = new THREE.Group(), tapa = new THREE.Group();
  tapa.position.set(0, 42, 37); tapa.rotation.x = 0.21;
  for (const p of piezas) {
    if (!conBase && ['base', 'floor'].includes(p.nombre)) continue;
    const destino = /^laptop_lid|^lid_/.test(p.nombre) ? tapa : fijo;
    const brillo = BRILLA[p.nombre];
    for (const f of p.formas) {
      const m = new THREE.Mesh(geometria(f), kit.mat(p.color, brillo ? { emisivo: p.color, intensidad: brillo } : {}));
      m.castShadow = !brillo; m.receiveShadow = true;
      if (p.nombre === 'floor') m.position.y = 0.4; // el piso iba embutido en la base
      destino.add(m);
    }
  }
  // La silla: en el artefacto es una pieza aparte
  const silla = [[36, 5, 33, 0, 25.5, -17.5], [34, 22, 6, 0, 39, -31], [6, 11, 6, 0, 17.5, -16], [32, 2, 4, 0, 12, -16], [4, 2, 32, 0, 12, -16]];
  for (const [w, h, d, x, y, z] of silla) fijo.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d).translate(x, y, z), kit.mat('#3f4a57')));
  fijo.add(tapa);
  kit.fusionar(fijo);
  fijo.scale.setScalar(E);
  grupo.add(fijo);
  // Pies del panda cuando está sentado: la cadera queda sobre el asiento
  return { grupo, asiento: new THREE.Vector3(0, 16 * E, -14 * E) };
}
