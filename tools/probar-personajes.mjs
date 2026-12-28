import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import * as THREE from 'three';
import { crearPanda, crearSanta } from '../src/core/personajes.js';
import { crearKit } from '../src/core/kit.js';

// 0258750 es la versión de los personajes anterior a aligerarlos: con ella se compara
const fuente = execFileSync('git', ['show', '0258750:src/core/personajes.js'], { encoding: 'utf8' });
const threeUrl = import.meta.resolve('three');
const anterior = await import(`data:text/javascript;base64,${Buffer.from(fuente.replace("from 'three'", `from '${threeUrl}'`)).toString('base64')}`);
const tolerancia = 0.001;
const opciones = [
  {}, { sudadera: '#4db4ff', orejas: '#ff7ab8' },
  { sudadera: '#f3ead6', orejas: '#161b22', lentes: true },
  { sudadera: '#e7b343', orejas: '#161b22', delantal: '#ffffff' },
  { sudadera: '#2f6fe0', orejas: '#161b22', sombrero: '#ffc53d', lentes: true },
  { sudadera: '#f2509a', orejas: '#161b22', delantal: '#ffffff', sombrero: '#d92f3a', lentes: true, escala: 0.75 }
];
const modos = ['quieto', 'correr', 'saltar', 'sentado', 'volar', 'celebrar'];
const instantes = [0, 0.13, 0.42, 0.8, 1.35];
let dibujosAntes = 0, dibujosDespues = 0;

function crear(f, tipo, opc, traje) {
  const azar = Math.random;
  Math.random = () => 0.371;
  try {
    const p = tipo === 'santa' ? f.crearSanta() : f.crearPanda(opc);
    if (tipo === 'panda') p.ponerTraje(traje);
    return p;
  } finally { Math.random = azar; }
}
function medir(p) {
  const g = p.grupo;
  g.updateWorldMatrix(true, true);
  const caja = new THREE.Box3(), caras = [];
  let dibujos = 0;
  g.traverse((m) => {
    if (!m.isMesh || !m.visible) return;
    let visible = true;
    for (let n = m; n; n = n.parent) if (!n.visible) visible = false;
    if (!visible) return;
    dibujos++;
    const geo = m.geometry, pos = geo.attributes.position, col = geo.attributes.color;
    const idx = geo.index;
    for (let i = 0; i < (idx ? idx.count : pos.count); i += 3) {
      const tri = [];
      for (let j = 0; j < 3; j++) {
        const k = idx ? idx.getX(i + j) : i + j;
        const v = new THREE.Vector3().fromBufferAttribute(pos, k).applyMatrix4(m.matrixWorld);
        caja.expandByPoint(v);
        const material = Array.isArray(m.material) ? m.material[0] : m.material;
        const c = col ? new THREE.Color(col.getX(k), col.getY(k), col.getZ(k)) : material.color;
        tri.push([...v.toArray(), c.r, c.g, c.b]);
      }
      caras.push(tri.flat());
    }
  });
  caras.sort((a, b) => {
    for (let i = 0; i < a.length; i++) {
      const d = Math.round(a[i] / tolerancia) - Math.round(b[i] / tolerancia);
      if (d) return d;
    }
    return 0;
  });
  return { dibujos, caja: [...caja.min.toArray(), ...caja.max.toArray()], caras };
}
function comparar(a, b, contexto) {
  assert.equal(a.caras.length, b.caras.length, `${contexto}: caras visibles`);
  for (let i = 0; i < 6; i++) assert.ok(Math.abs(a.caja[i] - b.caja[i]) <= tolerancia, `${contexto}: caja ${i}`);
  for (let i = 0; i < a.caras.length; i++) for (let j = 0; j < 18; j++) {
    assert.ok(Math.abs(a.caras[i][j] - b.caras[i][j]) <= tolerancia, `${contexto}: cara ${i}, componente ${j}: ${a.caras[i][j]} != ${b.caras[i][j]}`);
  }
}

for (const tipo of ['panda', 'santa']) for (const opc of (tipo === 'panda' ? opciones : [{}])) for (const traje of (tipo === 'panda' ? [false, true] : [false])) {
  const animaciones = tipo === 'panda' ? modos : ['quieto', 'desmayado', 'sentado', 'saludar'];
  for (const modo of animaciones) for (const t of instantes) {
    const a = crear(anterior, tipo, opc, traje), b = crear({ crearPanda, crearSanta }, tipo, opc, traje);
    a.animar(modo, t, 6); b.animar(modo, t, 6);
    crearKit().fusionar(b.grupo);
    const ma = medir(a), mb = medir(b);
    dibujosAntes = Math.max(dibujosAntes, ma.dibujos); dibujosDespues = Math.max(dibujosDespues, mb.dibujos);
    comparar(ma, mb, `${tipo} ${JSON.stringify(opc)} traje=${traje} ${modo} t=${t}`);
    if (tipo === 'panda') assert.ok(mb.dibujos <= 15, `panda: ${mb.dibujos} dibujos`);
    else assert.ok(mb.dibujos <= 15, `Santa: ${mb.dibujos} dibujos`);
  }
}
console.log(`Personajes equivalentes: ${opciones.length * 2 * modos.length * instantes.length + 4 * instantes.length} casos; dibujos máximos antes ${dibujosAntes}, después ${dibujosDespues}; tolerancia ${tolerancia}.`);
