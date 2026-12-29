import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// El panda sale del artefacto "Oficina del panda dev": mismas medidas y colores,
// pero de pie y con articulaciones. 1 unidad de aquí = 1 mm del modelo.
const ESCALA = 0.025;
const PX = 4; // un píxel del logo
const NEGRO = '#161b22', BLANCO = '#f5f5f2', ROJO = '#d92f3a';

const mats = new Map();
const mat = (c, brillo = 0) => {
  const k = c + brillo;
  if (!mats.has(k)) {
    const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 });
    if (brillo) { m.emissive = new THREE.Color(c); m.emissiveIntensity = brillo; }
    m.userData.compartido = true;
    mats.set(k, m);
  }
  return mats.get(k);
};
const con = (m, x, y, z) => { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
const caja = (w, h, d, c, x = 0, y = 0, z = 0, brillo) => con(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c, brillo)), x, y, z);
function prisma(pts, z0, z1, c) {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x * PX, y * PX)));
  return con(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false }), mat(c)), 0, 0, z0);
}
const grupo = (x, y, z, ...h) => { const g = new THREE.Group(); g.position.set(x, y, z); if (h.length) g.add(...h); return g; };
const espejo = (pts) => pts.concat(pts.map(([x, y]) => [-x, y]).reverse());

// Una malla por articulación; el color por vértice conserva los bloques y permite
// compartir un solo material sin cambiar los colores de otras instancias.
const materialPiezas = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.8 });
materialPiezas.userData.compartido = true;
// kit.fusionar deja intactas las mallas con materiales por grupo; conservamos así
// los colores por vértice cuando un nivel vuelve a soldar un personaje.
const materialesPiezas = [materialPiezas];
materialesPiezas.emissive = new THREE.Color(0);
materialesPiezas.roughness = 0.4;
const cachePiezas = new Map();
function compactar(grupo, ropa = []) {
  const ropaSet = new Set(ropa), lotes = [[], []];
  for (const m of grupo.children.filter((o) => o.isMesh)) {
    m.updateMatrix();
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    g.applyMatrix4(m.matrix);
    const color = m.material.color, colores = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < colores.length; i += 3) { colores[i] = color.r; colores[i + 1] = color.g; colores[i + 2] = color.b; }
    g.setAttribute('color', new THREE.BufferAttribute(colores, 3));
    lotes[ropaSet.has(m) ? 1 : 0].push(g);
  }
  const resultado = [];
  for (let i = 0; i < lotes.length; i++) {
    if (!lotes[i].length) continue;
    const firma = lotes[i].map((g) => `${g.attributes.position.array.join(',')}#${g.attributes.color.array.join(',')}`).join('|');
    let geo = cachePiezas.get(firma);
    if (!geo) {
      geo = mergeGeometries(lotes[i], false);
      geo.addGroup(0, geo.attributes.position.count, 0);
      cachePiezas.set(firma, geo);
    }
    lotes[i].forEach((g) => g.dispose());
    // La ropa cambia por personaje; nunca mutar una geometría compartida.
    if (i === 1) geo = geo.clone();
    const m = new THREE.Mesh(geo, materialesPiezas);
    m.castShadow = m.receiveShadow = true;
    if (i === 1) m.userData.ropa = true;
    grupo.add(m); resultado.push(m);
  }
  for (const m of grupo.children.filter((o) => o.isMesh && o !== resultado[0] && o !== resultado[1])) {
    if (m.geometry) m.geometry.dispose();
    m.removeFromParent();
  }
  return resultado;
}

const CRANEO = espejo([[3, 0], [3, 1], [5, 1], [5, 2], [6, 2], [6, 7], [5, 7], [5, 8], [3, 8], [3, 9]]);
const HOCICO = espejo([[3, 1], [3, 2], [5, 2], [5, 7], [3, 7], [3, 8]]);
const OREJA = [[3, 8], [6, 8], [6, 9], [5, 9], [5, 10], [3, 10]];
const MANCHAS = [[2, 0, 2.5], [3, -3.5, 3.5], [3, 3.5, 3.5], [2, -4, 4.5], [1, -1.5, 4.5], [1, 1.5, 4.5], [2, 4, 4.5], [3, -2.5, 5.5], [3, 2.5, 5.5]];

const PRENDAS = {
  audifonos: () => [caja(5, 5, 7, '#f5f5f2', -27, 33, 0), caja(5, 5, 7, '#f5f5f2', 27, 33, 0), caja(59, 5, 7, '#f5f5f2', 0, 43.5, 0), caja(5, 12, 7, '#f5f5f2', -27, 39, 0), caja(5, 12, 7, '#f5f5f2', 27, 39, 0), caja(7, 17, 17, '#ffc53d', -28, 20, 0), caja(7, 17, 17, '#ffc53d', 28, 20, 0)],
  bufanda: () => [caja(39, 7, 33, '#d92f3a', 0, 37.5, 0), caja(9, 20, 4, '#d92f3a', 9, 25, 16), caja(9, 3, 4.4, '#f5f5f2', 9, 18, 16)],
  piloto: () => [caja(52, 7, 38, '#6b4226', 0, 35, 0), caja(44, 7, 32, '#6b4226', 0, 41, 0), caja(6, 24, 20, '#6b4226', -26, 22, -2), caja(6, 24, 20, '#6b4226', 26, 22, -2), ...[-9, 9].flatMap((x) => [caja(16, 10, 4, '#ffc53d', x, 35, 20), caja(11, 6, 1, '#4db4ff', x, 35, 22.4)])],
  sao: () => [caja(66, 3, 58, '#e0b46a', 0, 36, 0), caja(38, 11, 32, '#e0b46a', 0, 43, 0), caja(39, 3, 33, '#d92f3a', 0, 39, 0)],
  delantal: () => [caja(25, 25, 1.4, '#f08fb8', 0, 23, 13.4), caja(12, 7, 1, '#f5f5f2', 0, 19, 14.6), caja(31.5, 3, 25.5, '#f5f5f2', 0, 27, 0)]
};

export function crearPanda({ sudadera = '#2ee87a', orejas = '#2ee87a', escala = 1, delantal = null, sombrero = null, lentes = false, prenda = null } = {}) {
  if (prenda === 'dorado') sudadera = '#c98f12'; // oro viejo: no se confunde con el amarillo de Nube
  const raiz = new THREE.Group();
  const cuerpo = grupo(0, 0, 0);
  cuerpo.scale.setScalar(ESCALA * escala);
  raiz.add(cuerpo);

  // Cabeza, con el origen en el cuello
  const cabeza = grupo(0, 40, 0,
    prisma(CRANEO, -16, 16, BLANCO), prisma(HOCICO, 15, 20, BLANCO), prisma(HOCICO, -20, -16, BLANCO),
    prisma(OREJA, -6, 6, orejas), prisma(OREJA.map(([x, y]) => [-x, y]).reverse(), -6, 6, orejas));
  for (const [w, x, y] of MANCHAS) cabeza.add(caja(w * PX, PX, 1, NEGRO, x * PX, y * PX, 20.3));
  if (lentes) cabeza.add(caja(14, 1.4, 1.4, '#ffc53d', -12, 23, 21.5), caja(14, 1.4, 1.4, '#ffc53d', 12, 23, 21.5), caja(14, 1.4, 1.4, '#ffc53d', -12, 12, 21.5), caja(14, 1.4, 1.4, '#ffc53d', 12, 12, 21.5), caja(10, 1.4, 1.4, '#ffc53d', 0, 18, 21.5));
  if (sombrero) cabeza.add(caja(62, 3, 54, sombrero, 0, 36, 0), caja(36, 11, 30, sombrero, 0, 43, 0), caja(37, 3, 31, NEGRO, 0, 39, 0));
  // La prenda ganada en la historia: una sola malla, en la cabeza o en el cuerpo. El traje la esconde
  const enCuerpo = prenda === 'bufanda' || prenda === 'delantal', accesorio = grupo(0, 0, 0, ...(PRENDAS[prenda]?.() ?? []));

  // Las piezas "tela" cambian de color con el traje
  const tela = [caja(30, 23, 24, sudadera, 0, 25.5, 0), caja(32, 3, 25, sudadera, 0, 13.5, 0), caja(34, 3, 28, sudadera, 0, 38.5, 0)];
  const capucha = caja(30, 6, 8, sudadera, 0, 37, -15);
  const cordones = [caja(2, 11, 1, BLANCO, -5, 31, 12.5), caja(2, 11, 1, BLANCO, 5, 31, 12.5)];
  const detalle = grupo(0, 0, 0, capucha, ...cordones);
  const torso = grupo(0, 0, 0, ...tela, detalle, cabeza);
  if (delantal) torso.add(caja(24, 20, 1, delantal, 0, 23, 12.9), caja(10, 6, 1, BLANCO, 0, 20, 13.6));

  const brazo = (s) => {
    const manga = caja(9, 15, 11, sudadera, 0, -6, 0);
    tela.push(manga);
    return grupo(s * 19.5, 35, 0, manga, caja(9.6, 2, 11.6, BLANCO, 0, -13.5, 0), caja(9, 7, 9, NEGRO, 0, -18, 0));
  };
  const pierna = (s) => grupo(s * 8.5, 13, 0, caja(10, 12, 10, NEGRO, 0, -6, 0), caja(11, 5, 15, NEGRO, 0, -10.5, 3));
  const bI = brazo(-1), bD = brazo(1), pI = pierna(-1), pD = pierna(1);
  torso.add(bI, bD);
  cuerpo.add(torso, pI, pD);

  // Traje de Panda Claus
  const traje = grupo(0, 0, 0,
    caja(33, 4, 26, BLANCO, 0, 13.5, 0), caja(5, 21, 1.5, BLANCO, 0, 26, 12.6), caja(31, 4, 25.4, NEGRO, 0, 20, 0), caja(8, 6, 2, '#ffc53d', 0, 20, 13), caja(35, 4, 29, BLANCO, 0, 38.5, 0));
  const punta = grupo(0, 15, 0, caja(16, 9, 14, ROJO, 4, 4, 0), caja(9, 8, 9, ROJO, 13, 6, 0), caja(8, 8, 8, BLANCO, 20, 2, 0));
  const gorro = grupo(0, 36, 0, caja(42, 6, 36, BLANCO, 0, 1, 0), caja(36, 8, 30, ROJO, 0, 8, 0), caja(27, 7, 23, ROJO, 1, 14, 0), punta);
  traje.visible = gorro.visible = false;
  const ropaMallas = [
    ...compactar(torso, tela.filter((m) => m.parent === torso)),
    ...compactar(bI, [bI.children.find((m) => m.isMesh)]),
    ...compactar(bD, [bD.children.find((m) => m.isMesh)])
  ].filter((m) => m.userData.ropa);
  if (accesorio.children.length) { compactar(accesorio); (enCuerpo ? torso : cabeza).add(accesorio); }
  compactar(cabeza); compactar(detalle);
  compactar(pI); compactar(pD); compactar(traje); compactar(gorro); compactar(punta);
  torso.add(traje); cabeza.add(gorro);

  let fase = Math.random() * 6, giro = 0, conTraje = false;
  const suave = (o, eje, v, dt, k = 14) => { o.rotation[eje] += (v - o.rotation[eje]) * Math.min(1, k * dt); };

  return {
    grupo: raiz,
    get conTraje() { return conTraje; },
    ponerTraje(si = true) {
      conTraje = si;
      traje.visible = gorro.visible = si;
      detalle.visible = !si;
      accesorio.visible = !si;
      ropaMallas.forEach((m) => {
        const c = new THREE.Color(si ? ROJO : sudadera), a = m.geometry.attributes.color;
        for (let i = 0; i < a.count; i++) a.setXYZ(i, c.r, c.g, c.b);
        a.needsUpdate = true;
      });
    },
    mirar(rad) { giro = rad; },
    animar(modo = 'quieto', dt = 0.016, velocidad = 5) {
      fase += dt * (modo === 'correr' ? 4 + velocidad * 1.5 : modo === 'celebrar' ? 9 : 2.2);
      const s = Math.sin(fase), c = Math.cos(fase);
      let y = 0, incl = 0, b = [0, 0], ab = 0.12, p = [0, 0], cx = 0;
      if (modo === 'quieto') { y = Math.abs(s) * 0.5; ab = 0.1 + s * 0.03; }
      if (modo === 'correr') { const a = Math.min(1, 0.45 + velocidad / 12); y = Math.abs(c) * 3 * a; incl = 0.14 * a; b = [s * a, -s * a]; p = [-s * a, s * a]; cx = -0.08; }
      if (modo === 'saltar') { b = [-2.5, -2.5]; ab = 0.3; p = [0.5, -0.4]; cx = -0.12; }
      if (modo === 'sentado') { p = [-1.45, -1.45]; b = [-1.2 + s * 0.05, -1.2 - s * 0.05]; ab = 0; cx = 0.06; }
      if (modo === 'volar') { p = [-1.45, -1.45]; b = [-1.35, -1.35]; ab = 0; y = s * 0.4; }
      if (modo === 'celebrar') { y = Math.abs(s) * 7; b = [-2.8 + c * 0.3, -2.8 - c * 0.3]; ab = 0.35; }
      torso.position.y += (y - torso.position.y) * Math.min(1, 20 * dt);
      pI.position.y = pD.position.y = 13 + torso.position.y * (modo === 'celebrar' ? 1 : 0.4);
      suave(torso, 'x', incl, dt); suave(cabeza, 'x', cx, dt); suave(cabeza, 'y', giro, dt, 8);
      suave(bI, 'x', b[0], dt, 18); suave(bD, 'x', b[1], dt, 18); suave(bI, 'z', -ab, dt); suave(bD, 'z', ab, dt);
      suave(pI, 'x', p[0], dt, 18); suave(pD, 'x', p[1], dt, 18);
      punta.rotation.z = Math.sin(fase * 0.7) * 0.12;
    }
  };
}

export function crearSanta() {
  const raiz = new THREE.Group(), cuerpo = grupo(0, 0, 0);
  cuerpo.scale.setScalar(ESCALA);
  raiz.add(cuerpo);
  const PIEL = '#e8a98c';
  const cabeza = grupo(0, 58, 0,
    caja(28, 24, 26, PIEL, 0, 12, 0), caja(32, 14, 12, BLANCO, 0, 5, 12), caja(24, 8, 10, BLANCO, 0, -4, 13), caja(20, 4, 4, BLANCO, 0, 11, 18),
    caja(7, 6, 6, '#e0705f', 0, 14, 17), caja(4, 4, 1.5, NEGRO, -7, 18, 13.5), caja(4, 4, 1.5, NEGRO, 7, 18, 13.5), caja(8, 2.5, 2, BLANCO, -7, 22, 13.6), caja(8, 2.5, 2, BLANCO, 7, 22, 13.6),
    caja(34, 6, 32, BLANCO, 0, 26, 0), caja(28, 9, 26, ROJO, 0, 33, 0), caja(18, 8, 16, ROJO, 4, 40, 0), caja(9, 9, 9, BLANCO, 16, 40, 0));
  const brazo = (s) => grupo(s * 27, 54, 0, caja(12, 24, 14, ROJO, 0, -11, 0), caja(13.5, 5, 15.5, BLANCO, 0, -23, 0), caja(11, 8, 11, NEGRO, 0, -29, 0));
  const pierna = (s) => grupo(s * 11, 18, 0, caja(15, 10, 16, ROJO, 0, -3, 0), caja(16, 11, 22, NEGRO, 0, -12.5, 3));
  const bI = brazo(-1), bD = brazo(1), pI = pierna(-1), pD = pierna(1);
  const torso = grupo(0, 0, 0, caja(44, 40, 34, ROJO, 0, 37, 0), caja(48, 8, 38, BLANCO, 0, 18, 0), caja(46, 6, 36, NEGRO, 0, 32, 0), caja(12, 9, 3, '#ffc53d', 0, 32, 18.5), caja(8, 24, 2, BLANCO, 0, 46, 17.5), bI, bD, cabeza);
  cuerpo.add(torso, pI, pD);
  compactar(cabeza); compactar(torso); compactar(bI); compactar(bD); compactar(pI); compactar(pD);
  let fase = 0;
  return {
    grupo: raiz,
    animar(modo = 'quieto', dt = 0.016) {
      fase += dt * 2.4;
      const s = Math.sin(fase);
      cuerpo.rotation.x = 0; cuerpo.position.set(0, 0, 0);
      bI.rotation.set(0, 0, -0.15); bD.rotation.set(0, 0, 0.15); pI.rotation.x = pD.rotation.x = 0; cabeza.rotation.set(0, 0, 0);
      torso.scale.y = 1 + s * 0.012;
      if (modo === 'desmayado') { cuerpo.rotation.x = -Math.PI / 2; cuerpo.position.y = 0.5; bI.rotation.z = -1.1; bD.rotation.z = 1.1; cabeza.rotation.z = s * 0.08; }
      if (modo === 'sentado') { pI.rotation.x = pD.rotation.x = -1.45; cuerpo.position.y = -0.2; bI.rotation.x = bD.rotation.x = -0.5; cabeza.rotation.z = s * 0.05; }
      if (modo === 'saludar') { bD.rotation.set(0, 0, 2.6 + Math.sin(fase * 3) * 0.3); }
    }
  };
}
