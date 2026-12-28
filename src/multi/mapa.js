import * as THREE from 'three';

// Contornos muy simplificados [longitud, latitud]; se dibujan como un mapa de cubos.
const TIERRA = [
  [[-168, 66], [-156, 71], [-128, 70], [-95, 72], [-82, 68], [-94, 60], [-82, 53], [-78, 62], [-64, 58], [-56, 52], [-66, 45], [-76, 36], [-81, 26], [-90, 30], [-97, 26], [-96, 19], [-87, 21], [-88, 15], [-80, 8], [-92, 14], [-106, 21], [-114, 31], [-124, 40], [-130, 54], [-150, 59], [-164, 55]],
  [[-52, 82], [-22, 80], [-22, 70], [-44, 60], [-54, 70]],
  [[-78, 9], [-62, 10], [-50, 0], [-35, -7], [-40, -22], [-52, -33], [-64, -42], [-68, -54], [-75, -48], [-71, -20], [-81, -5]],
  [[-10, 36], [-9, 44], [0, 49], [8, 55], [6, 62], [18, 70], [40, 67], [68, 72], [104, 78], [140, 73], [178, 68], [162, 58], [140, 53], [128, 40], [121, 30], [108, 18], [104, 9], [98, 16], [90, 22], [80, 9], [72, 21], [58, 25], [44, 13], [35, 29], [27, 37], [16, 40], [3, 42]],
  [[-17, 15], [-9, 32], [10, 37], [32, 31], [43, 12], [51, 11], [40, -8], [34, -26], [19, -35], [12, -16], [8, 4], [-8, 5]],
  [[114, -23], [130, -12], [137, -16], [142, -11], [153, -27], [148, -38], [136, -34], [116, -34]],
  [[130, 32], [140, 36], [145, 44], [141, 43], [136, 35]], [[-6, 50], [1, 52], [-4, 59]], [[96, 5], [106, -6], [116, -9], [118, 4], [108, 2]], [[120, 18], [126, 7], [121, 11]], [[44, -14], [50, -16], [46, -25]], [[167, -46], [178, -38], [173, -42]], [[131, -2], [150, -9], [140, -8]]
];
const PASO = 3.2, K = 0.115;
export const enMapa = ([lon, lat], y = 0) => new THREE.Vector3(lon * K, y, -(lat - 14) * K * 1.25);
const dentro = (x, y, p) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };

export function crearMapa(kit) {
  const g = new THREE.Group(), celdas = [];
  for (let lat = -56; lat < 82; lat += PASO) for (let lon = -170; lon < 180; lon += PASO) if (TIERRA.some((p) => dentro(lon, lat, p))) celdas.push([lon, lat]);
  const geo = new THREE.BoxGeometry(PASO * K * 0.94, 1, PASO * K * 1.25 * 0.94).translate(0, 0.5, 0);
  const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.9 }), celdas.length);
  const o = new THREE.Object3D(), c = new THREE.Color(), r = kit.azar(3);
  celdas.forEach(([lon, lat], i) => {
    const relieve = (lon < -68 && lon > -81 && lat < 12 && lat > -48) || (lon > 5 && lon < 42 && lat > 27 && lat < 47) || (lon > 72 && lon < 102 && lat > 25 && lat < 38) || (lon > 78 && lon < 100 && lat > 27 && lat < 36);
    o.position.copy(enMapa([lon, lat])); o.scale.y = relieve ? 0.48 + r() * 0.5 : 0.22 + r() * 0.16; o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    c.set(lat > 60 || lat < -50 || (relieve && r() > 0.45) ? '#e6eef6' : Math.abs(lat) < 24 ? '#2fa75c' : lat > 48 ? '#7fb79a' : relieve ? '#7b806c' : '#55a865').offsetHSL(0, 0, (r() - 0.5) * 0.06);
    m.setColorAt(i, c);
  });
  m.receiveShadow = m.castShadow = true; m.frustumCulled = false;
  g.add(m, kit.caja(46, 0.3, 24, '#1d3f73', { y: -0.34, z: 0.2 }), kit.caja(46.8, 0.5, 24.8, '#6b4226', { y: -0.6, z: 0.2 }));
  const olas = new THREE.InstancedMesh(new THREE.BoxGeometry(0.52, 0.025, 0.1), new THREE.MeshStandardMaterial({ color: '#4e91c7', roughness: 0.55, emissive: '#183d68', emissiveIntensity: 0.25 }), 320);
  const ola = new THREE.Object3D(); let n = 0;
  for (let z = -10.5; z <= 10.5; z += 1.5) for (let x = -21; x <= 21; x += 2.1) {
    const lon = x / K, lat = 14 - (z + 0.2) / (K * 1.25);
    if (TIERRA.some((p) => dentro(lon, lat, p))) continue;
    ola.position.set(x, -0.02, z + 0.2); ola.rotation.y = ((n % 3) - 1) * 0.13; ola.updateMatrix(); olas.setMatrixAt(n++, ola.matrix);
  }
  olas.count = n; olas.receiveShadow = false; g.add(olas);
  kit.fusionar(g);
  return g;
}
