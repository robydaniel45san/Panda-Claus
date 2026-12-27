import * as THREE from 'three';
import datos from './leyendas.json';

// El Duende y la Viudita, leyendas cruceñas. Son los modelos de Tripo pasados a bloques:
// cada caja es [2x del centro, base, 2z del centro, ancho, alto, fondo, color]. Una sola malla por personaje, mira a +Z.
export const LEYENDAS = { duende: { nombre: 'El Duende', altura: 2.7, luz: 2 }, viudita: { nombre: 'La Viudita', altura: 3.5, luz: 3.4 } };

export function crearLeyenda(kit, id) {
  const { alto, colores, cajas } = datos[id], { nombre, altura, luz } = LEYENDAS[id], k = altura / alto;
  const molde = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), mp = molde.attributes.position, mn = molde.attributes.normal, n = mp.count;
  const pos = new Float32Array(cajas.length * n * 3), nor = new Float32Array(pos.length), col = new Float32Array(pos.length), tono = colores.map((c) => { const t = new THREE.Color(c), m = Math.max(t.r, t.g, t.b); return t.multiplyScalar(Math.min(luz, 1.15 / m)); }); // la luz de la plaza viene de atrás: se aclaran sin quemarse
  cajas.forEach(([x, y, z, w, h, d, c], i) => {
    for (let v = 0; v < n; v++) {
      const q = (i * n + v) * 3;
      pos[q] = (x / 2 + mp.getX(v) * w) * k; pos[q + 1] = (y + (mp.getY(v) + 0.5) * h) * k; pos[q + 2] = (z / 2 + mp.getZ(v) * d) * k;
      nor[q] = mn.getX(v); nor[q + 1] = mn.getY(v); nor[q + 2] = mn.getZ(v); tono[c].toArray(col, q);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('clase', new THREE.BufferAttribute(new Uint8Array(cajas.length * n), 1));
  const malla = new THREE.Mesh(g, kit.colores()); malla.castShadow = malla.receiveShadow = true;
  const grupo = new THREE.Group(); grupo.add(malla); return { grupo, nombre };
}
