import * as THREE from 'three';
import { enMapa } from './mapa.js';

const grupo = () => new THREE.Group();
const bloque = (kit, g, w, h, d, c, x, y, z, opc = {}) => g.add(kit.caja(w, h, d, c, { x, y, z, ...opc }));
const instancia = (g, geo, mat, datos) => {
  const m = new THREE.InstancedMesh(geo, mat, datos.length), o = new THREE.Object3D();
  datos.forEach(([x, y, z, sx = 1, sy = 1, sz = 1, ry = 0], i) => { o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.y = ry; o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
  m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
};

export function crearEscenaSala(kit, escena) {
  kit.noche(escena, { arriba: '#101a42', abajo: '#76568c', niebla: '#45436d', luz: '#ffe4bb', ambiente: '#a9b8ff', piso: '#78839b', fuerza: 1.7, relleno: 1.4, aurora: '#5a4bd6' });
  kit.horizonte(escena, { y: -0.05, suelo: '#dce8f4', textura: 'nieve', tipo: 'pinos', color: '#173d42', nieve: '#eaf3fb', cerca: 25, lejos: 50, cuantos: 56, semilla: 29, hueco: (x, z) => z > 5 || Math.abs(x) < 5 && z > -2 });
  kit.motas(escena, { n: 110, color: '#fff8eb', tam: 0.09, ancho: 28, alto: 10, fondo: 20, caida: 0.42, vaiven: 0.38, titila: 0 });
  const fijo = grupo();
  // Taller y ventana encendida, bien a la izquierda del área que cubren los paneles.
  bloque(kit, fijo, 6.4, 3.8, 4.4, '#874b3a', -12, 0, -10); bloque(kit, fijo, 7, 0.38, 5, '#6d3d35', -12, 3.8, -10);
  for (const x of [-14.6, -9.4]) bloque(kit, fijo, 0.18, 3.6, 0.2, '#f1d5a6', x, 0.1, -7.72);
  bloque(kit, fijo, 1.8, 1.5, 0.15, '#ffd487', -12, 1.35, -7.7, { emisivo: '#ffae53', intensidad: 1.2 });
  for (let i = 0; i < 5; i++) bloque(kit, fijo, 7.8 - i * 0.7, 0.26, 5.1 - i * 0.5, i % 2 ? '#a34f39' : '#783d36', -12, 4.2 + i * 0.25, -10);
  const letrero = kit.letrero('TALLER\nDE REGALOS', { ancho: 3.3, alto: 1, color: '#ffe5a7', fondo: '#3b2836', brillo: 1.1 }); letrero.position.set(-12, 2.25, -7.58); fijo.add(letrero);
  // Trineo cargado sobre una pista de despegue iluminada, a la derecha.
  const nave = grupo(); nave.add(kit.trineo()); nave.scale.setScalar(0.85); nave.position.set(9.5, 0, -10); nave.rotation.y = -0.35;
  for (const [x, z, c] of [[-0.7, -0.8, '#2ee87a'], [0.25, 0.35, '#2f6fe0'], [0.95, -0.25, '#d92f3a']]) { const r = kit.regalo(c, '#ffc53d', 0.54); r.position.set(x, 1.2, z); nave.add(r); }
  bloque(kit, fijo, 4, 0.18, 12, '#647b9b', 9.5, -0.02, -2.3); bloque(kit, fijo, 0.18, 0.04, 11.5, '#e7f2ff', 7.45, 0.08, -2.3, { emisivo: '#75bfff', intensidad: 1.2 }); bloque(kit, fijo, 0.18, 0.04, 11.5, '#e7f2ff', 11.55, 0.08, -2.3, { emisivo: '#75bfff', intensidad: 1.2 });
  const focos = [];
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const c = i % 2 ? '#ffcf68' : '#6ed5ff'; const m = kit.caja(0.24, 0.16, 0.24, c, { y: 0.12, emisivo: c, intensidad: 1.8 }); m.position.set(9.5 + s * 1.55, 0, -7.4 + i * 1.7); fijo.add(m); focos.push(m); }
  // Buzón y pinos de marco, fuera del grupo central de pandas.
  bloque(kit, fijo, 0.85, 1.25, 0.72, '#c52f3e', -17, 0, 1); bloque(kit, fijo, 0.56, 0.12, 0.06, '#ffd75e', -17, 0.85, 1.38, { emisivo: '#ffca50', intensidad: 1 }); bloque(kit, fijo, 0.95, 0.18, 0.82, '#2b2638', -17, 0.22, 1);
  for (const [x, z, h] of [[-16, -6, 3.8], [-18, 7, 4.5], [15, -5, 4.2], [17, 4, 3.4], [-6, -15, 3.2], [5, -16, 3.8]]) { const a = kit.arbolNavidad(h); a.position.set(x, 0, z); fijo.add(a); }
  fijo.add(kit.guirnalda([-8, 6.2, -5], [8, 6.2, -5], 24));
  kit.fusionar(fijo); escena.add(fijo);
  escena.add(nave);
  return { update(dt, t) { nave.position.y = Math.sin(t * 1.35) * 0.09; nave.rotation.z = Math.sin(t * 0.75) * 0.025; for (let i = 0; i < focos.length; i++) focos[i].material.emissiveIntensity = 1.15 + 0.7 * (0.5 + 0.5 * Math.sin(t * 3 + i * 0.8)); } };
}

export function crearEscenaMapa(kit, escena, arenas, parada) {
  const fijo = grupo(), agua = new THREE.MeshStandardMaterial({ color: '#d8efff', roughness: 0.85 }), gris = '#6d8194', nieve = '#e7f1fa';
  // Nubes de bloques bajas con sombra suave; la animación mueve grupos existentes.
  const nubes = [];
  for (let i = 0; i < 4; i++) {
    const g = grupo(), x = -16 + i * 10.5, z = i % 2 ? -8.8 : 8.4;
    instancia(g, new THREE.BoxGeometry(1, 1, 1), agua, [[x, 0.55, z, 2.6, 0.23, 1.4], [x - 1.8, 0.48, z + 0.1, 1.5, 0.2, 1.1], [x + 1.6, 0.47, z - 0.1, 1.7, 0.19, 1.2]]);
    g.position.y = 0.15; fijo.add(g); nubes.push(g);
  }
  // Relieves reconocibles: Andes, Himalaya y Alpes en bloques claros y grises.
  const cordilleras = [
    ...Array.from({ length: 12 }, (_, i) => { const p = enMapa([-74 + i * 0.5, -42 + i * 4.3], 0.35); return [p.x, p.y, p.z, 0.5, 0.55 + (i % 4) * 0.24, 0.55, 0]; }),
    ...Array.from({ length: 9 }, (_, i) => { const p = enMapa([73 + i * 2.1, 30 + (i % 3) * 1.4], 0.35); return [p.x, p.y, p.z, 0.65, 0.7 + (i % 3) * 0.22, 0.62, 0]; }),
    ...Array.from({ length: 6 }, (_, i) => { const p = enMapa([5 + i * 3.2, 45 + (i % 2) * 2], 0.3); return [p.x, p.y, p.z, 0.46, 0.45 + (i % 2) * 0.2, 0.45, 0]; })
  ];
  instancia(fijo, new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: gris, roughness: 0.9 }), cordilleras);
  const cimas = cordilleras.map(([x, y, z, sx, sy, sz]) => [x, y + sy * 0.42, z, sx * 0.72, 0.3, sz * 0.72]);
  instancia(fijo, new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: nieve, roughness: 0.8 }), cimas);
  // Símbolos chicos en cada parada, según el país: iglú, puente, pirámide, arco, pagoda, salares, casa entramada y velas de la Ópera.
  const monumento = (lugar, tipo) => {
    const p = enMapa(lugar, 0.62), g = grupo(); g.position.set(p.x, p.y, p.z);
    if (tipo === 'alaska') { bloque(kit, g, 0.95, 0.18, 0.8, '#dcebf5', 0, 0, 0); bloque(kit, g, 0.45, 0.42, 0.42, '#f4f8fb', 0, 0.18, 0); bloque(kit, g, 0.22, 0.28, 0.08, '#ffc76a', 0, 0.18, 0.25, { emisivo: '#ffb45a', intensidad: 0.7 }); }
    if (tipo === 'silicon') { for (let k = 0; k < 3; k++) bloque(kit, g, 0.95 - k * 0.22, 0.18, 0.8 - k * 0.18, k % 2 ? '#d99a61' : '#e8b978', 0, k * 0.18, 0); bloque(kit, g, 0.14, 0.24, 0.14, '#f4d995', 0, 0.58, 0); }
    if (tipo === 'mexico') { for (let k = 0; k < 4; k++) bloque(kit, g, 1.05 - k * 0.22, 0.18, 0.95 - k * 0.2, k % 2 ? '#d9a263' : '#ebc17e', 0, k * 0.18, 0); }
    if (tipo === 'venezuela') { for (const s of [-1, 1]) bloque(kit, g, 0.14, 0.65, 0.14, '#e3d8c8', s * 0.34, 0, 0); bloque(kit, g, 0.9, 0.14, 0.2, '#e3d8c8', 0, 0.58, 0); }
    if (tipo === 'japon') { bloque(kit, g, 0.68, 0.64, 0.6, '#9e4b42', 0, 0, 0); for (let k = 0; k < 3; k++) bloque(kit, g, 0.92 - k * 0.2, 0.12, 0.82 - k * 0.18, '#d6aa63', 0, 0.58 + k * 0.23, 0); }
    if (tipo === 'bolivia') { bloque(kit, g, 0.92, 0.12, 0.72, '#f5f2e8', 0, 0, 0); bloque(kit, g, 0.5, 0.12, 0.4, '#e5e1d4', 0, 0.12, 0); bloque(kit, g, 0.12, 0.14, 0.12, '#ffe17c', 0, 0.24, 0, { emisivo: '#ffe17c', intensidad: 1 }); }
    if (tipo === 'alemania') { bloque(kit, g, 0.7, 0.5, 0.6, '#ead9b8', 0, 0, 0); for (const x of [-0.3, 0, 0.3]) bloque(kit, g, 0.07, 0.5, 0.05, '#6b4226', x, 0, 0.31); for (let k = 0; k < 3; k++) bloque(kit, g, 0.84 - k * 0.27, 0.15, 0.72, '#8c4335', 0, 0.5 + k * 0.15, 0); }
    if (tipo === 'australia') { bloque(kit, g, 1.1, 0.14, 0.6, '#b98f6d', 0, 0, 0); for (const [x, h] of [[-0.34, 0.4], [-0.05, 0.62], [0.28, 0.48]]) for (let k = 0; k < 3; k++) bloque(kit, g, 0.28 - k * 0.08, h / 3, 0.4 - k * 0.1, '#fbf7ee', x + k * 0.07, 0.14 + (k * h) / 3, 0); }
    fijo.add(g);
  };
  arenas.forEach((a) => monumento(a.lugar, a.id));
  // Rosa de los vientos en la esquina inferior izquierda de la mesa.
  const rosa = grupo(); bloque(kit, rosa, 2.3, 0.06, 0.16, '#f6df9a', 0, 0, 0); bloque(kit, rosa, 0.16, 0.07, 2.3, '#f6df9a', 0, 0.01, 0); bloque(kit, rosa, 0.26, 0.08, 0.26, '#c44744', 0, 0.02, 0); bloque(kit, rosa, 0.1, 0.28, 0.1, '#f6df9a', 0, 0.03, -1.1); rosa.position.set(-19.5, 0.1, 9.4); fijo.add(rosa);
  // Tramo recorrido punteado, cada punto es un cubo pequeño en una malla instanciada.
  const ruta = [];
  for (let i = 0; i < parada; i++) { const a = enMapa(i ? arenas[i - 1].lugar : [-63, -18], 0.22), b = enMapa(arenas[i].lugar, 0.22); for (let k = 0; k < 9; k++) { const p = a.clone().lerp(b, k / 9); ruta.push([p.x, p.y, p.z, 0.12, 0.12, 0.12]); } }
  if (ruta.length) instancia(fijo, new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#ffcf53', emissive: '#ffbd42', emissiveIntensity: 0.6 }), ruta);
  kit.fusionar(fijo); escena.add(fijo);
  return { update(dt, t) { nubes.forEach((g, i) => { g.position.x = Math.sin(t * 0.12 + i * 1.7) * 0.42; g.position.z = Math.cos(t * 0.1 + i) * 0.18; }); rosa.rotation.y = Math.sin(t * 0.3) * 0.025; } };
}

export function crearEscenaPodio(kit, escena) {
  kit.noche(escena, { arriba: '#10183a', abajo: '#65417c', niebla: '#47365e', luz: '#ffe5b6', ambiente: '#c1b4ff', piso: '#777e9b', fuerza: 2, relleno: 1.5 });
  kit.horizonte(escena, { y: -0.05, suelo: '#e5edf7', textura: 'nieve', tipo: 'pinos', color: '#173b40', nieve: '#edf3f8', cerca: 28, lejos: 55, cuantos: 56, hueco: (x, z) => z > 6 });
  const fijo = grupo();
  // Telón ancho con pliegues geométricos y guirnalda superior.
  bloque(kit, fijo, 25, 9, 0.65, '#87384f', 1, 2.2, -8); bloque(kit, fijo, 26, 0.6, 0.9, '#d4a243', 1, 10.7, -8);
  for (let i = 0; i < 13; i++) bloque(kit, fijo, 0.42, 8.8, 0.18, i % 2 ? '#a74658' : '#6e3048', -11 + i * 2, 2.15, -7.62);
  fijo.add(kit.guirnalda([-11, 10.2, -7.3], [13, 10.2, -7.3], 30));
  // Reflectores sin haz: uno translúcido encima de los pandas les tapa la cara
  for (const x of [-12, 14]) bloque(kit, fijo, 1.1, 1.1, 0.7, '#f7e7a8', x, 8, -3, { emisivo: '#fff0b8', intensidad: 1.4 });
  // Árbol enorme de fondo, visible por encima de los pandas.
  const arbol = kit.arbolNavidad(10); arbol.position.set(11.5, 0, -5.2); fijo.add(arbol);
  // Público en dos gradas laterales para enmarcar el podio y despejar al ganador.
  const cuerpos = [], cabezas = [], orejas = [], ojos = [];
  for (let lado of [-1, 1]) for (let fila = 0; fila < 3; fila++) for (let i = 0; i < 7; i++) {
    const x = 1.6 + lado * (8 + fila * 1.65), z = 2.8 - i * 1.4, y = 0.25 + fila * 0.66;
    cuerpos.push([x, y + 0.36, z, 0.7, 0.75, 0.5]); cabezas.push([x, y + 0.95, z + 0.08, 0.62, 0.62, 0.58]);
    for (const s of [-1, 1]) { orejas.push([x + s * 0.23, y + 1.22, z + 0.06, 0.22, 0.2, 0.18]); ojos.push([x + s * 0.13, y + 1.01, z + 0.39, 0.09, 0.12, 0.07]); }
  }
  instancia(fijo, new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#f4f1ed', roughness: 0.9 }), cuerpos);
  instancia(fijo, new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#f4f1ed', roughness: 0.85 }), cabezas);
  const tinta = new THREE.MeshStandardMaterial({ color: '#222b39', roughness: 0.85 });
  instancia(fijo, new THREE.BoxGeometry(1, 1, 1), tinta, orejas); instancia(fijo, new THREE.BoxGeometry(1, 1, 1), tinta, ojos);
  for (let i = 0; i < 8; i++) { const x = -12 + i * 3.7; bloque(kit, fijo, 0.42, 0.42, 0.42, ['#e8485c', '#ffc53d', '#3ab7ff', '#2ee87a'][i % 4], x, 0.12, 4.3, { emisivo: ['#e8485c', '#ffc53d', '#3ab7ff', '#2ee87a'][i % 4], intensidad: 1.1 }); }
  kit.fusionar(fijo); escena.add(fijo);
  const confeti = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.75 }), 54), r = kit.azar(9182), colors = ['#ffc53d', '#e8485c', '#2ee87a', '#4db4ff', '#f08fb8'];
  const datos = Array.from({ length: 54 }, (_, i) => ({ x: (r() - 0.5) * 25, y: 3 + r() * 8, z: -2 + r() * 10, f: 0.5 + r() * 1.3, fase: r() * 6.28, color: new THREE.Color(colors[i % colors.length]) }));
  const aux = new THREE.Object3D(); datos.forEach((d, i) => confeti.setColorAt(i, d.color)); confeti.frustumCulled = false; escena.add(confeti);
  const fuegos = Array.from({ length: 3 }, (_, j) => { const g = grupo(), color = colors[(j + 1) % colors.length]; instancia(g, new THREE.BoxGeometry(0.16, 0.16, 0.16), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.7 }), Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, d = 1 + (i % 3) * 0.22; return [Math.cos(a) * d, Math.sin(a) * d, 0, 1, 1, 1]; })); g.position.set(-10 + j * 10, 7 + (j % 2) * 1.2, -5); escena.add(g); return g; });
  return { update(dt, t) { datos.forEach((d, i) => { aux.position.set(d.x + Math.sin(t * 0.8 + d.fase) * 0.35, 3 + ((d.y - t * d.f) % 8 + 8) % 8, d.z); aux.rotation.set(t + d.fase, t * 1.4 + i, 0); aux.updateMatrix(); confeti.setMatrixAt(i, aux.matrix); }); confeti.instanceMatrix.needsUpdate = true; fuegos.forEach((g, i) => { const s = 0.72 + 0.28 * Math.sin(t * 4 + i * 1.9); g.scale.setScalar(s); g.rotation.z = t * 0.18; }); } };
}
