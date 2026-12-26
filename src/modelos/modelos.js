// Modelos GLB con reemplazo automático.
// El nivel siempre arma primero su versión de cajas. Si public/modelos/modelos.json dice
// que el GLB está listo, se carga, se normaliza y la sustituye. Si no está o falla, no pasa nada.
//
//   const trineo = modelo('trineo', kit.trineo());            // un objeto
//   const g = await cargarModelo('micro');                    // null si no hay GLB
//
// No metas en kit.fusionar() ni en soldar() lo que devuelve modelo(): se perdería el cambio.
import * as THREE from 'three';

// Lo que el juego espera de cada archivo. Metros, Y arriba, origen en el centro de la base.
// El tope de triángulos depende de cuántas copias se ven: 1 trineo, 5 casas, 21 micros.
export const FICHAS = {
  trineo: { eje: 'z', medida: 3.2, frente: '+Z', caja: [1.7, 1.9, 3.2], triangulos: 22000 },
  casa: { eje: 'x', medida: 7.8, frente: '+Z', caja: [7.8, 4.6, 6.6], triangulos: 22000 },
  micro: { eje: 'x', medida: 8, frente: '+X', caja: [8, 3.2, 2.5], triangulos: 7500 }
};

const base = import.meta.env?.BASE_URL ?? '/';
let manifiesto = null;
const cargas = new Map();

function leerManifiesto() {
  return (manifiesto ??= fetch(`${base}modelos/modelos.json`, { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : {})).catch(() => ({})));
}

// Deja el modelo mirando a su frente, con la medida pedida y apoyado en el centro de su base.
export function normalizar(objeto, ficha, { giro = 0, ajuste = [0, 0, 0] } = {}) {
  const dentro = new THREE.Group(); dentro.add(objeto); dentro.rotation.y = THREE.MathUtils.degToRad(giro);
  dentro.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(dentro), t = b.getSize(new THREE.Vector3()), k = ficha.medida / t[ficha.eje];
  if (!Number.isFinite(k)) throw new Error('modelo vacío');
  const c = b.getCenter(new THREE.Vector3());
  dentro.scale.setScalar(k);
  dentro.position.set(-c.x * k + ajuste[0], -b.min.y * k + ajuste[1], -c.z * k + ajuste[2]);
  const fuera = new THREE.Group(); fuera.add(dentro); return fuera;
}

export async function cargarModelo(nombre) {
  const dato = (await leerManifiesto())[nombre], ficha = FICHAS[nombre];
  if (!dato?.listo || !ficha) return null;
  if (!cargas.has(nombre)) cargas.set(nombre, (async () => {
    const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]);
    const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`${base}modelos/${dato.archivo ?? `${nombre}.glb`}`);
    scene.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = o.receiveShadow = true;
      // Sin mapa de entorno, un material metálico se ve negro
      for (const m of [o.material].flat()) { if ('metalness' in m) { m.metalness = Math.min(m.metalness, 0.1); m.metalnessMap = null; } if (dato.luz && m.map) { m.emissive.set('#ffd2a0'); m.emissiveMap = m.map; m.emissiveIntensity = dato.luz; } }
    });
    return normalizar(scene, ficha, dato);
  })().catch((e) => { console.warn(`Modelo ${nombre}: se usa la versión de cajas.`, e.message); return null; }));
  const molde = await cargas.get(nombre);
  if (!molde) return null;
  const copia = molde.clone(); copia.userData = { asiento: dato.asiento }; return copia;
}

export function modelo(nombre, respaldo, alCambiar) {
  const ancla = new THREE.Group(); ancla.add(respaldo);
  cargarModelo(nombre).then((m) => { if (m) { respaldo.visible = false; ancla.add(m); alCambiar?.(m, m.userData); } });
  return ancla;
}

// Para objetos repetidos: una InstancedMesh por malla del GLB, con la normalización ya aplicada.
export async function cargarInstancias(nombre, cantidad) {
  const m = await cargarModelo(nombre); if (!m) return null;
  m.updateMatrixWorld(true);
  const lista = [];
  m.traverse((o) => {
    if (!o.isMesh) return;
    const c = new THREE.InstancedMesh(o.geometry.clone().applyMatrix4(o.matrixWorld), o.material, cantidad);
    c.castShadow = c.receiveShadow = true; c.frustumCulled = false; lista.push(c);
  });
  return lista;
}
