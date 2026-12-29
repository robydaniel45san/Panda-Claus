import * as THREE from 'three';
import piezas from '../datos/oficina.json';
import { RECUERDOS } from './premios.js';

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

// Recuerdos de los países, con colores que la oficina ya usa: [ancho, alto, fondo, color, x, y, z]
const FORMAS = {
  alaska: [[8, 2, 8, '#3f4a57'], [6, 7, 6, '#ffc53d', 0, 2], [8, 2, 8, '#3f4a57', 0, 9], [3, 2, 3, '#3f4a57', 0, 11]],
  silicon: [[9, 2, 6, '#3f4a57'], [11, 10, 2, '#1fa85a', 0, 2], [5, 5, 1, '#161b22', 0, 4.5, 1.4], [9, 1, 1, '#ffc53d', 0, 3, 1.2]],
  mexico: [[7, 6, 5, '#d92f3a', 0, 4], [2, 4, 5, '#ffc53d', -2.4], [2, 4, 5, '#ffc53d', 2.4], [3, 7, 4, '#2ee87a', 4, 7], [5, 3, 4, '#ffc53d', 5.5, 11]],
  venezuela: [[4, 7, 5, '#f5f5f2', -3, 4], [10, 4, 5, '#f5f5f2', 0, 4], [10.4, 1, 5.4, '#d92f3a', 0, 3.4], [3, 3, 6, '#ffc53d', -3], [3, 3, 6, '#ffc53d', 3]],
  alemania: [[6, 5, 5, '#161b22'], [7, 6, 5, '#d92f3a', 0, 5], [5, 4, 5, '#f5f5f2', 0, 11], [6, 4, 6, '#161b22', 0, 15]],
  japon: [[9, 9, 8, '#d92f3a'], [6, 4, 1, '#f5f5f2', 0, 4, 4], [1.6, 1.6, 1, '#161b22', -1.6, 5.4, 4.5], [1.6, 1.6, 1, '#161b22', 1.6, 5.4, 4.5]],
  australia: [[7, 2, 6, '#c08a55'], [5, 16, 1.6, '#2ee87a', 0, 1], [1.4, 16.2, 2, '#f5f5f2', 0, 1]],
  bolivia: [[7, 2, 5, '#3f4a57'], [8, 9, 2.4, '#ffc53d', 0, 3], [2, 1.6, 1, '#161b22', -2, 8, 1.4], [2, 1.6, 1, '#161b22', 2, 8, 1.4], [4, 1.4, 1, '#d92f3a', 0, 5, 1.4], [10, 3, 3, '#2ee87a', 0, 12]]
};

export function armarOficina(kit, { conBase = true, recuerdos = [], gorroClaus = false, trofeoPlatino = false } = {}) {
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
  // Una tarima al frente: cada recuerdo tiene su lugar fijo
  if (recuerdos.length) {
    fijo.add(kit.caja(128, 5, 14, '#6b4226', { x: 3, y: 8, z: 64 }));
    RECUERDOS.forEach(({ id }, i) => {
      if (!recuerdos.includes(id)) return;
      const g = new THREE.Group(); g.add(...FORMAS[id].map(([w, h, d, c, x = 0, y = 0, z = 0]) => kit.caja(w, h, d, c, { x, y, z })));
      g.position.set(-53 + i * 16, 13, 64); g.rotation.y = 0.5; g.scale.setScalar(1.15); fijo.add(g);
    });
  }
  // El gorro del viaje completo, en su perchero
  if (gorroClaus) for (const [w, h, d, c, x, y] of [[14, 2, 14, '#6b4226', 0, 8], [3, 58, 3, '#6b4226', 0, 10], [16, 3, 3, '#6b4226', 0, 58], [17, 5, 17, '#f5f5f2', 0, 66], [13, 8, 13, '#d92f3a', 0, 71], [8, 6, 8, '#d92f3a', 2, 79], [6, 6, 6, '#f5f5f2', 7, 80]]) fijo.add(kit.caja(w, h, d, c, { x: x + 60, y, z: -22 }));
  // El trofeo del platino, sobre el escritorio, a la vista
  if (trofeoPlatino) for (const [w, h, d, y, c, x = 0] of [[10, 4, 10, 40, '#6b4226'], [3, 4, 3, 44, '#ffc53d'], [9, 8, 9, 48, '#ffc53d'], [11, 2, 11, 56, '#ffc53d'], [2, 6, 3, 49, '#ffc53d', -6.5], [2, 6, 3, 49, '#ffc53d', 6.5]]) fijo.add(kit.caja(w, h, d, c, { x: 32 + x, y, z: 41 }));
  kit.fusionar(fijo);
  fijo.scale.setScalar(E);
  grupo.add(fijo);
  // Pies del panda cuando está sentado: la cadera queda sobre el asiento
  return { grupo, asiento: new THREE.Vector3(0, 16 * E, -14 * E) };
}
