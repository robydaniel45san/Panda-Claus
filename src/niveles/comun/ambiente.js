import * as THREE from 'three';

// Decorado de los capítulos: muebles, vereda, jardín y fachadas. Aquí no hay reglas de juego.
// Vive en esta carpeta para que main.js no lo tome por un capítulo.
const FOCOS = ['#d92f3a', '#2ee87a', '#ffc53d', '#4db4ff'];
const grupo = (...h) => { const g = new THREE.Group(); if (h.length) g.add(...h); return g; };
const luz = (c, intensidad = 1.6) => ({ emisivo: c, intensidad, sombra: false });
const poner = (padre, o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; padre.add(o); return o; };
function dibujo(kit, filas, colores, t, brillo = 0) {
  const g = grupo();
  filas.forEach((f, i) => [...f].forEach((c, k) => { if (colores[c]) g.add(kit.caja(t * 0.94, t * 0.94, 0.06, colores[c], { x: (k - (f.length - 1) / 2) * t, y: (filas.length - 1 - i) * t, sombra: false, ...(brillo ? luz(colores[c], brillo) : {}) })); }));
  return g;
}

// ---------------------------------------------------------------- Piezas sueltas
function planta(kit, alto = 1.5, maceta = '#c9704a') {
  const g = grupo(kit.caja(0.46, 0.42, 0.46, maceta), kit.caja(0.54, 0.1, 0.54, maceta, { y: 0.36 }), kit.caja(0.4, 0.04, 0.4, '#3a2a20', { y: 0.45 }));
  for (let k = 0; k < 9; k++) { const a = k * 2.4, l = alto * (0.5 + (k % 3) * 0.17), h = grupo(kit.caja(0.09, l * 0.6, 0.05, '#2f8a4c'), kit.caja(0.17, l * 0.45, 0.05, k % 2 ? '#3aa35c' : '#2f9e56', { y: l * 0.5 })); h.position.y = 0.45; h.rotation.set(Math.cos(a) * 0.45, a, Math.sin(a) * 0.45); g.add(h); }
  return g;
}
function mecedora(kit, color = '#d92f3a') {
  const M = '#7a4a2b', g = grupo(kit.caja(0.62, 0.07, 0.6, M, { y: 0.42 }), kit.caja(0.5, 0.06, 0.48, color, { y: 0.49 }));
  for (const s of [-1, 1]) g.add(kit.caja(0.06, 0.07, 1.05, M, { x: s * 0.28, y: 0.02 }), kit.caja(0.06, 0.4, 0.06, M, { x: s * 0.28, y: 0.06, z: 0.24 }), kit.caja(0.06, 1.1, 0.06, M, { x: s * 0.28, y: 0.06, z: -0.28 }), kit.caja(0.07, 0.06, 0.56, M, { x: s * 0.31, y: 0.72 }));
  for (let k = 0; k < 4; k++) g.add(kit.caja(0.07, 0.6, 0.04, M, { x: -0.2 + k * 0.133, y: 0.54, z: -0.28 }));
  return g;
}
function bicicleta(kit, color) {
  const g = grupo(kit.caja(0.05, 0.05, 0.62, color, { y: 0.72 }), kit.caja(0.05, 0.42, 0.05, color, { y: 0.34 }), kit.caja(0.05, 0.5, 0.05, color, { y: 0.4, z: 0.36 }), kit.caja(0.14, 0.05, 0.26, '#161b22', { y: 0.86, z: -0.06 }), kit.caja(0.46, 0.05, 0.05, '#64717f', { y: 0.92, z: 0.38 }), kit.caja(0.3, 0.22, 0.26, '#c9a56b', { y: 0.68, z: 0.56 }));
  for (const z of [-0.45, 0.45]) for (let k = 0; k < 8; k++) { const a = k * 0.785; g.add(kit.caja(0.05, 0.14, 0.14, '#20242c', { y: 0.26 + Math.cos(a) * 0.26, z: z + Math.sin(a) * 0.26 })); }
  return g;
}
function cajones(kit, k = 0) {
  const g = grupo(), fruta = ['#ff8a3d', '#ffc53d', '#2f9e56', '#d92f3a'];
  for (let i = 0; i < 3; i++) { const x = i === 2 ? 0.1 : (i - 0.5) * 0.78, y = i === 2 ? 0.42 : 0; g.add(kit.caja(0.72, 0.36, 0.5, '#c9a56b', { x, y }), kit.caja(0.76, 0.05, 0.54, '#a8804a', { x, y: y + 0.14 })); for (let q = 0; q < 6; q++) g.add(kit.caja(0.18, 0.13, 0.18, fruta[(i + k) % 4], { x: x - 0.22 + (q % 3) * 0.22, y: y + 0.36, z: q < 3 ? -0.11 : 0.11 })); }
  return g;
}
const tacho = (kit, c = '#2f7f86') => grupo(kit.caja(0.5, 0.75, 0.5, c), kit.caja(0.58, 0.1, 0.58, '#2b3440', { y: 0.75 }), kit.caja(0.2, 0.07, 0.1, '#f5f5f2', { y: 0.5, z: 0.24 }));
export function banca(kit, c = '#8a5530') {
  const g = grupo(); for (let k = 0; k < 3; k++) g.add(kit.caja(1.7, 0.06, 0.14, c, { y: 0.44, z: -0.16 + k * 0.17 }), kit.caja(1.7, 0.12, 0.05, c, { y: 0.58 + k * 0.17, z: -0.28 - k * 0.02 }));
  for (const s of [-1, 1]) g.add(kit.caja(0.08, 0.46, 0.46, '#2b3440', { x: s * 0.68 }), kit.caja(0.08, 0.6, 0.07, '#2b3440', { x: s * 0.68, y: 0.44, z: -0.3 }));
  return g;
}
export function farola(kit, alto = 3.6, c = '#2b3440') {
  return grupo(kit.caja(0.42, 0.24, 0.42, c), kit.caja(0.14, alto, 0.14, c), kit.caja(0.9, 0.09, 0.09, c, { y: alto - 0.35 }),
    ...[-0.4, 0.4].flatMap((x) => [kit.caja(0.3, 0.36, 0.3, '#ffd98a', { x, y: alto - 0.8, ...luz('#ffcf7d', 1.7) }), kit.caja(0.38, 0.08, 0.38, c, { x, y: alto - 0.44 })]), kit.caja(0.24, 0.14, 0.24, c, { y: alto }));
}
// Cables entre dos postes, con su panza
function cable(kit, g, a, b, cae = 0.5, n = 6) {
  const p = (t) => new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * cae, a[2] + (b[2] - a[2]) * t);
  for (let i = 0; i < n; i++) { const u = p(i / n), v = p((i + 1) / n), m = kit.caja(0.035, 0.035, u.distanceTo(v), '#20242c', { sombra: false }); m.position.copy(u).lerp(v, 0.5); m.lookAt(v); g.add(m); }
}

// ---------------------------------------------------------------- Capítulo 1: la oficina
const PANDA_NEON = ['vv.....vv', 'vvbbbbbvv', '.bbbbbbb.', 'bnnbbbnnb', 'bnnbbbnnb', 'bbbbnbbbb', '.bbnnnbb.', '..bbbbb..'];
export function amueblarOficina({ kit, escena }, fijo, cols) {
  const { caja, cilindro, letrero, COLORES: C } = kit, r = kit.azar(81);
  const pon = (o, x, y, z, ry = 0) => poner(fijo, o, x, y, z, ry), choca = (...a) => cols.push(kit.colision(...a)), F = '#2b3440';
  // Ventanales: parantes, travesaños y antepecho de madera, con la ciudad atrás
  for (let k = 0; k <= 8; k++) fijo.add(caja(0.16, 4.3, 0.16, F, { x: -13 + k * 3.25, y: 0.75, z: 10.2 }));
  for (let k = 0; k <= 6; k++) fijo.add(caja(0.16, 3.9, 0.16, F, { x: 13.2, y: 1.15, z: -10 + k * 3.33 }));
  fijo.add(caja(26.4, 0.24, 0.26, F, { y: 4.85, z: 10.2 }), caja(0.26, 0.24, 20.4, F, { x: 13.2, y: 4.85 }), caja(26, 0.09, 0.6, C.madera, { y: 0.8, z: 10.1 }), caja(0.6, 0.09, 20, C.madera, { x: 13.1, y: 1.3 }));
  // Vigas, ducto de aire y lámparas de techo
  for (const x of [-8.6, -4.3, 0.4, 5.2, 9.6]) fijo.add(caja(0.2, 0.3, 20.2, F, { x, y: 4.95, sombra: false }));
  fijo.add(caja(19, 0.5, 0.5, '#8b97a5', { x: 1, y: 4.45, z: -9.7, sombra: false })); for (let k = 0; k < 9; k++) fijo.add(caja(0.1, 0.56, 0.56, '#6d7987', { x: -7.6 + k * 2.2, y: 4.42, z: -9.7, sombra: false }));
  const focos = [[-2.5, -2.4], [4.2, -2.4], [-2.5, 3.4], [4.2, 3.4], [-10.4, 2.3], [-9.5, 8.6], [9.6, 1.4]];
  for (const [x, z] of focos) fijo.add(caja(0.04, 0.6, 0.04, F, { x, y: 4.4, z, sombra: false }), cilindro(0.5, 0.16, F, { x, y: 4.22, z, sombra: false }), cilindro(0.4, 0.06, '#ffdf9e', { x, y: 4.17, z, ...luz('#ffcf7d', 1.5) }));
  escena.add(kit.charcos(focos.map(([x, z]) => [x, z, 3.7]), '#ffc27a', 0.3, 0.23));
  // Zócalo y pared de ladrillo con el panda de neón
  fijo.add(caja(26, 0.3, 0.08, '#8a5c34', { y: 0.2, z: -9.97 }), caja(0.08, 0.3, 20, '#8a5c34', { x: -12.97, y: 0.2 }));
  pon(dibujo(kit, PANDA_NEON, { b: '#e8f2ff', n: '#10141b', v: C.verde }, 0.24, 0.85), -12.92, 2.15, -2.6, Math.PI / 2);
  // Pantallas encendidas y cosas sobre los cuatro escritorios
  const codigo = [C.verde, '#4db4ff', C.dorado, '#f08fb8', '#9fb4c8'];
  [[-2.5, -2.6], [4.2, -2.6], [-2.5, 3.2], [4.2, 3.2]].forEach(([x, z], i) => {
    fijo.add(caja(1.08, 0.64, 0.02, '#122036', { x, y: 1.42, z: z - 0.24, ...luz('#14263f', 1) }));
    for (let k = 0; k < 7; k++) { const w = 0.16 + r() * 0.5, s = (k % 3) * 0.08; fijo.add(caja(w, 0.035, 0.02, codigo[(k + i) % 5], { x: x - 0.46 + s + w / 2, y: 1.95 - k * 0.075, z: z - 0.225, ...luz(codigo[(k + i) % 5], 1.1) })); }
    if (i % 2) { fijo.add(caja(0.5, 0.86, 0.08, C.oscuro, { x: x - 0.98, y: 1.3, z: z - 0.24 }), caja(0.42, 0.76, 0.02, '#122036', { x: x - 0.98, y: 1.35, z: z - 0.19, ...luz('#1c3a34', 1) })); for (let k = 0; k < 5; k++) fijo.add(caja(0.05, 0.1 + r() * 0.42, 0.02, C.verde, { x: x - 1.13 + k * 0.075, y: 1.42, z: z - 0.175, ...luz(C.verde, 1) })); }
    fijo.add(caja(0.14, 0.05, 0.2, '#f5f5f2', { x: x + 0.62, y: 1.12, z: z + 0.32 }), caja(0.42, 0.03, 0.3, '#f5f5f2', { x: x - 1.15, y: 1.12, z: z + 0.36 }), caja(0.36, 0.02, 0.26, '#ffe9a8', { x: x - 1.08, y: 1.15, z: z + 0.32 }), caja(0.2, 0.26, 0.04, ['#d92f3a', '#2f6fe0', '#2f9e56', '#8a4fd0'][i], { x: x + 1.4, y: 1.12, z: z - 0.35 }), caja(0.14, 0.18, 0.02, '#cfe3e0', { x: x + 1.4, y: 1.16, z: z - 0.32 }));
    // Campera olvidada en el respaldo y cajonera
    fijo.add(caja(0.98, 0.5, 0.2, ['#8a4fd0', '#2f7f86', '#d98a3a', '#b3202c'][i], { x, y: 1.24, z: z + 1.86 }), caja(0.5, 0.62, 0.8, '#8b97a5', { x: x + 1.15, y: 0.2, z: z - 0.1 })); for (let k = 0; k < 3; k++) fijo.add(caja(0.2, 0.03, 0.03, F, { x: x + 1.15, y: 0.34 + k * 0.19, z: z + 0.31 }));
    fijo.add(caja(0.1, 0.05, 0.9, F, { x: x - 0.25, y: 0.2, z: z + 1.4 }), caja(0.9, 0.05, 0.1, F, { x, y: 0.2, z: z + 1.4 }));
  });
  // Alfombras de trabajo
  for (const x of [-2.5, 4.2]) for (const z of [-1.9, 3.9]) fijo.add(caja(4.6, 0.02, 3.6, '#4a6a86', { x, y: 0.2, z, sombra: false }), caja(4.2, 0.022, 3.2, '#577a99', { x, y: 0.2, z, sombra: false }));
  // Rincón de descanso bajo el aviso de la fiesta
  fijo.add(caja(3.6, 0.02, 4.4, '#7a2f3a', { x: -10.6, y: 0.2, z: 2.3, sombra: false }), caja(3.1, 0.022, 3.9, '#a8434f', { x: -10.6, y: 0.2, z: 2.3, sombra: false }), caja(2.4, 0.024, 3.2, '#d9a55a', { x: -10.6, y: 0.2, z: 2.3, sombra: false }), caja(2, 0.026, 2.8, '#a8434f', { x: -10.6, y: 0.2, z: 2.3, sombra: false }));
  const S = '#2f8a6a', sofa = grupo(caja(1, 0.42, 3, S, { y: 0.14 }), caja(0.32, 0.72, 3, S, { x: -0.36, y: 0.5 }), caja(1, 0.62, 0.3, S, { y: 0.14, z: 1.5 }), caja(1, 0.62, 0.3, S, { y: 0.14, z: -1.5 }));
  for (const z of [-0.7, 0.7]) sofa.add(caja(0.7, 0.14, 1.3, '#3aa381', { x: 0.12, y: 0.54, z })); sofa.add(caja(0.2, 0.42, 0.44, C.dorado, { x: -0.1, y: 0.68, z: 1.1 }), caja(0.2, 0.42, 0.44, C.rojo, { x: -0.1, y: 0.68, z: -1.1 }));
  pon(sofa, -12.35, 0.2, 2.3); choca(-12.4, 0.2, 2.3, 1, 0.9, 3.3);
  fijo.add(caja(0.9, 0.08, 1.5, C.madera, { x: -10.5, y: 0.6, z: 2.3 }), caja(0.6, 0.4, 0.1, F, { x: -10.5, y: 0.2, z: 1.8 }), caja(0.6, 0.4, 0.1, F, { x: -10.5, y: 0.2, z: 2.8 }), caja(0.44, 0.2, 0.44, '#b87434', { x: -10.5, y: 0.68, z: 2.6 }), caja(0.36, 0.05, 0.5, '#f5f5f2', { x: -10.5, y: 0.68, z: 1.9 }), caja(0.1, 0.12, 0.1, C.rojo, { x: -10.2, y: 0.68, z: 2.2 }));
  choca(-10.5, 0.2, 2.3, 0.9, 0.48, 1.5);
  // Pizarra con notas entre el servidor y el ascensor, y el tablero de tareas
  const pizarra = (x, w, notas) => { fijo.add(caja(w + 0.14, 1.64, 0.06, '#8b97a5', { x, y: 1.43, z: -9.95 }), caja(w, 1.5, 0.06, '#eef3f6', { x, y: 1.5, z: -9.92, sombra: false })); for (let k = 0; k < notas; k++) { const c = ['#ffd84d', '#ff9ec4', '#8de0a6', '#8cc8ff'][k % 4]; fijo.add(caja(0.24, 0.24, 0.03, c, { x: x - w / 2 + 0.24 + (k % 5) * (w - 0.4) / 4.6, y: 2.58 - Math.floor(k / 5) * 0.36 - (k % 2) * 0.05, z: -9.88, sombra: false })); } };
  pizarra(5.6, 2, 11); pizarra(-2.1, 2, 14);
  // Mueble bajo de la derecha: impresora, trofeos y planta
  fijo.add(caja(0.8, 0.9, 3.4, C.madera, { x: 12.5, y: 0.2, z: 1 }), caja(0.86, 0.07, 3.5, '#f5f5f2', { x: 12.5, y: 1.1, z: 1 }), caja(0.6, 0.34, 0.7, '#dfe6ea', { x: 12.5, y: 1.17, z: 0 }), caja(0.44, 0.04, 0.5, '#f5f5f2', { x: 12.2, y: 1.3, z: 0 }), caja(0.2, 0.08, 0.2, F, { x: 12.5, y: 1.17, z: 1.4 }), caja(0.16, 0.34, 0.16, C.dorado, { x: 12.5, y: 1.25, z: 1.4 }), caja(0.32, 0.12, 0.2, C.dorado, { x: 12.5, y: 1.48, z: 1.4 }));
  for (let k = 0; k < 4; k++) fijo.add(caja(0.04, 0.6, 0.7, '#a8733f', { x: 12.08, y: 0.32, z: -0.25 + k * 0.84 })); choca(12.5, 0.2, 1, 0.9, 1, 3.5);
  pon(planta(kit, 0.7, '#f5f5f2'), 12.5, 1.17, 2.3);
  // Cafetería: heladera, tazas, taburetes
  fijo.add(caja(0.95, 2.1, 0.8, '#dfe6ea', { x: -12.3, y: 0.2, z: 9.3 }), caja(0.97, 0.04, 0.82, '#8b97a5', { x: -12.3, y: 1.5, z: 9.3 }), caja(0.06, 0.4, 0.06, F, { x: -12, y: 1.62, z: 8.87 }), caja(0.06, 0.5, 0.06, F, { x: -12, y: 0.9, z: 8.87 }));
  for (let k = 0; k < 5; k++) fijo.add(caja(0.12, 0.12, 0.03, codigo[k], { x: -12.6 + (k % 3) * 0.2, y: 1.75 + (k % 2) * 0.24, z: 8.88 })); choca(-12.3, 0.2, 9.3, 1, 2.1, 0.8);
  for (let k = 0; k < 4; k++) fijo.add(caja(0.15, 0.16, 0.15, FOCOS[k], { x: -8.75 + (k % 2) * 0.24, y: 1.7 - (k > 1 ? 0.3 : 0), z: 9.2 + (k > 1 ? 0.2 : 0) })); fijo.add(caja(0.3, 0.3, 0.1, C.oscuro, { x: -10.2, y: 1.5, z: 8.92 }), caja(0.1, 0.05, 0.03, C.verde, { x: -10.2, y: 2, z: 8.93, ...luz(C.verde, 1.6) }));
  for (const x of [-10.2, -9, -7.9]) { fijo.add(cilindro(0.26, 0.1, C.rojo, { x, y: 0.88, z: 8.1 }), caja(0.07, 0.68, 0.07, F, { x, y: 0.2, z: 8.1 }), cilindro(0.22, 0.05, F, { x, y: 0.2, z: 8.1 })); choca(x, 0.2, 8.1, 0.45, 0.75, 0.45); }
  pon(letrero('CAFÉ GRATIS\nSUEÑO CARO', { ancho: 1.9, alto: 0.7, color: '#ffc53d', fondo: '#2b1d16', brillo: 0.8 }), -9.4, 3, 10.05, Math.PI);
  for (const [x, z, a] of [[12.3, 9.3, 1.9], [-12.4, -4.9, 1.7], [6.6, -9.4, 1.5], [-7.2, 9.5, 1.6], [12.4, -6.2, 1.6], [2.6, 9.4, 1.7]]) { pon(planta(kit, a), x, 0.2, z, x); choca(x, 0.2, z, 0.5, 1.2, 0.5); }
  // Restos de la fiesta: serpentinas y papel picado que nadie barrió
  for (let k = 0; k < 90; k++) fijo.add(caja(0.09, 0.012, 0.09, codigo[k % 5], { x: (r() - 0.5) * 24, y: 0.222, z: (r() - 0.5) * 18, sombra: false }));
  fijo.add(kit.guirnalda([-12.9, 4.7, 10], [-4.3, 4.7, 10], 16), kit.guirnalda([-4.3, 4.7, 10], [5.2, 4.7, 10], 16), kit.guirnalda([5.2, 4.7, 10], [12.9, 4.7, 10], 14));
}

// ---------------------------------------------------------------- Capítulo 4: la avenida
export function vestirAvenida({ kit, escena }, { tramos, tramoDe, borde }) {
  const { caja, cilindro } = kit, r = kit.azar(77), libre = (x, z) => !(x > 0 && z < -153 && z > -202);
  const cerca = [[-10.9, -8], [10.9, -20], [-10.9, -36], [10.9, -60], [-10.9, -70], [10.9, -84], [-10.9, -116], [10.9, -123], [-10.9, -131], [-10.9, -163], [-10.9, -179], [-10.9, -194], [10.9, -217], [10.9, -219], [-10.9, -225], [-10.9, -240], [10.9, -247]];
  // Vida en las galerías: mecedoras, plantas, bicis y cajones. Quedan fuera del paso.
  const cosas = [(k) => mecedora(kit, FOCOS[k % 4]), (k) => planta(kit, 1.3, k % 2 ? '#c9704a' : '#2f6fe0'), (k) => bicicleta(kit, FOCOS[(k + 1) % 4]), (k) => cajones(kit, k), () => planta(kit, 1.6, '#e9b872'), (k) => tacho(kit, k % 2 ? '#2f7f86' : '#8a4fd0')];
  let k = 0;
  tramos.forEach((t) => { for (const s of [-1, 1]) for (let z = t.desde - 2; z > t.hasta + 2; z -= 2.9 + r() * 1.6) {
    const x = s * (borde + 1 + r() * 0.35); if (!libre(x, z) || cerca.some(([a, b]) => a * s > 0 && Math.abs(b - z) < 1.1)) continue;
    poner(t.g, cosas[k++ % cosas.length](k), x, 0.14, z, -s * Math.PI / 2 + (r() - 0.5) * 0.5);
  } });
  // Postes y cables
  for (const s of [-1, 1]) { let antes = null; for (let z = 8; z > -256; z -= 22) {
    const x = s * (borde - 0.15), t = tramoDe(z); if (!libre(x, z)) { antes = null; continue; }
    t.add(caja(0.2, 8, 0.2, '#6b5a4a', { x, z }), caja(1.5, 0.12, 0.12, '#4a3d33', { x, y: 7.4, z }), caja(1.1, 0.12, 0.12, '#4a3d33', { x, y: 6.8, z })); if (k++ % 2) t.add(cilindro(0.3, 0.8, '#8b97a5', { x: x + s * 0.35, y: 6, z }));
    if (antes !== null) for (const [d, h] of [[-0.65, 7.5], [0.65, 7.5], [0, 6.95]]) cable(kit, t, [x + d, h, antes], [x + d, h, z], 0.7);
    antes = z;
  } }
  // Banderines de papel picado de vereda a vereda y tapas de alcantarilla
  tramos.forEach((t, i) => { for (let z = t.desde - 9.5; z > t.hasta + 3; z -= 11) {
    for (let q = 0; q <= 18; q++) { const u = q / 18; t.g.add(caja(0.56, 0.5 + (q % 2) * 0.14, 0.03, ['#d92f3a', '#ffc53d', '#2f9e56', '#f08fb8', '#4db4ff', '#f5f5f2'][(q + i) % 6], { x: -9.6 + u * 19.2, y: 6.4 - Math.sin(u * Math.PI) * 1.1 - (q % 2) * 0.14, z, sombra: false })); }
    t.g.add(cilindro(0.55, 0.05, '#2b2a33', { x: (r() - 0.5) * 9, z: z + 4, sombra: false }));
  } });
  // Tanques, antenas y focos de patio sobre los techos
  tramos.forEach((t) => { for (const s of [-1, 1]) for (let z = t.desde - 6; z > t.hasta + 4; z -= 13 + r() * 6) {
    const x = s * (borde + 5.6 + r()); if (!libre(x, z)) continue;
    if (r() < 0.6) t.g.add(caja(1.5, 0.9, 1.5, '#8a6a52', { x, y: 4.6, z }), cilindro(0.62, 1.2, '#20262e', { x, y: 5.5, z }), cilindro(0.3, 0.16, '#20262e', { x, y: 6.7, z }));
    else t.g.add(caja(0.07, 2.4, 0.07, '#8b97a5', { x, y: 4.6, z }), caja(1.3, 0.05, 0.05, '#8b97a5', { x, y: 6.6, z }), caja(0.9, 0.05, 0.05, '#8b97a5', { x, y: 6.25, z }), caja(0.6, 0.05, 0.05, '#8b97a5', { x, y: 5.95, z }));
  } });
  // Charcos de luz bajo los faroles y frente a las casas
  const pozos = []; for (const [x, z] of [[-7.6, -4], [7.6, -28], [-7.6, -43], [7.6, -57], [-7.6, -76], [-7.6, -94], [7.6, -144], [-7.6, -170], [7.6, -211], [-7.6, -232], [7.6, -250]]) pozos.push([x - Math.sign(x) * 1.3, z, 5]);
  for (let z = 6; z > -256; z -= 7) for (const s of [-1, 1]) if (libre(s * 9, z)) pozos.push([s * (8.6 + r()), z + r() * 3, 2.6 + r() * 1.2]);
  escena.add(kit.charcos(pozos, '#ffa654', 0.34, 0.1));
  // La ciudad que sigue detrás de las casas
  const puntos = []; for (let z = 30; z > -330; z -= 9) for (const s of [-1, 1]) { const x = s * (46 + r() * 62); puntos.push([x, z + r() * 6, s * Math.PI / 2]); } for (let x = -60; x <= 60; x += 11) puntos.push([x, -300 - r() * 40, 0]);
  kit.horizonte(escena, { suelo: null, y: 0, puntos, color: '#6b4060', alto: 24, semilla: 9 });
}

// ---------------------------------------------------------------- Capítulo 5: el jardín, la calle y la sala
export function vestirCasa({ kit, escena }, { barrio, sala, suelo }) {
  const { caja, cilindro, esfera } = kit, r = kit.azar(55), Y = suelo, C = kit.COLORES;
  // Pasto parado: una sola malla con copias
  const N = 520, pasto = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 1, 0.07).translate(0, 0.5, 0), new THREE.MeshLambertMaterial(), N), o = new THREE.Object3D(), col = new THREE.Color();
  for (let i = 0; i < N; i++) { let x, z; do { x = (r() - 0.5) * 34; z = i % 3 ? 0.4 + r() * 7.9 : 20.8 + r() * 3; } while (z < 9 && (Math.abs(x) < 1.75 || (Math.abs(x) < 5.6 && z < 3.6) || (Math.abs(x) > 8.6 && z < 1.4)));
    o.position.set(x, Y - 0.02, z); o.rotation.set((r() - 0.5) * 0.5, r() * 3, (r() - 0.5) * 0.5); o.scale.set(1, 0.14 + r() * 0.2, 1); o.updateMatrix(); pasto.setMatrixAt(i, o.matrix); pasto.setColorAt(i, col.set(['#3f8a4a', '#2f7a42', '#58a05a', '#2a6b3c'][i % 4])); }
  pasto.receiveShadow = true; escena.add(pasto);
  // Setos con flores contra la cerca y macizos junto a la galería
  const seto = (x, z, w, h = 0.55) => { barrio.add(caja(w, h, 0.6, '#2c6e3f', { x, y: Y, z }), caja(w * 0.8, h * 0.45, 0.5, '#3a8a50', { x, y: Y + h * 0.8, z })); for (let k = 0; k < w * 3; k++) barrio.add(caja(0.13, 0.13, 0.13, ['#ff5a64', '#ffc53d', '#f5f5f2', '#f08fb8'][Math.floor(r() * 4)], { x: x + (r() - 0.5) * w, y: Y + h * (0.6 + r() * 0.6), z: z + (r() - 0.5) * 0.66, sombra: false })); };
  for (const s of [-1, 1]) { seto(s * 3.1, 8.05, 1.5); seto(s * 7.4, 8.05, 1.7); seto(s * 7, 1.6, 1.8, 0.7); }
  // Piedras del borde del camino, buzón y regadera
  for (const s of [-1, 1]) for (let k = 0; k < 9; k++) barrio.add(caja(0.26, 0.12, 0.3, k % 2 ? '#b9b2a6' : '#9d968c', { x: s * 1.02, y: Y, z: 3.9 + k * 0.52 }));
  barrio.add(caja(0.1, 1, 0.1, '#7a4a2c', { x: 2.35, y: Y, z: 9 }), caja(0.5, 0.36, 0.34, C.rojo, { x: 2.35, y: Y + 1, z: 9 }), caja(0.54, 0.08, 0.38, '#f5f5f2', { x: 2.35, y: Y + 1.36, z: 9 }), caja(0.05, 0.3, 0.05, C.dorado, { x: 2.64, y: Y + 1.2, z: 9 }));
  // Muñeco de nieve cruceño (de algodón) y reno de luces
  const nieve = grupo(caja(1, 0.8, 0.9, '#f5f5f2'), caja(0.76, 0.6, 0.7, '#f5f5f2', { y: 0.78 }), caja(0.56, 0.5, 0.54, '#f5f5f2', { y: 1.36 }), caja(0.1, 0.1, 0.34, '#ff7a2f', { y: 1.56, z: 0.38 }), caja(0.8, 0.14, 0.76, C.rojo, { y: 1.3 }), caja(0.18, 0.5, 0.12, C.rojo, { x: 0.22, y: 0.9, z: 0.38 }), caja(1, 0.07, 0.96, '#d9b24f', { y: 1.86 }), caja(0.56, 0.26, 0.54, '#d9b24f', { y: 1.9 }), caja(0.6, 0.08, 0.58, C.rojo, { y: 1.93 }));
  for (const s of [-1, 1]) nieve.add(caja(0.08, 0.08, 0.04, C.oscuro, { x: s * 0.13, y: 1.66, z: 0.28 }), caja(0.5, 0.07, 0.07, '#6b4226', { x: s * 0.6, y: 1.1 })); for (let k = 0; k < 3; k++) nieve.add(caja(0.08, 0.08, 0.04, C.oscuro, { y: 0.55 + k * 0.24, z: k ? 0.36 : 0.46 }));
  poner(barrio, nieve, -7.4, Y, 4.5, 0.35);
  const L = '#ffe2a0', reno = grupo(), pal = (x, y, z, w, h, d) => reno.add(caja(w, h, d, L, { x, y, z, ...luz('#ffcf7d', 1.5) }));
  for (const x of [-0.45, 0.45]) for (const z of [-0.18, 0.18]) pal(x, 0, z, 0.07, 0.8, 0.07); for (const z of [-0.2, 0.2]) { pal(0, 0.8, z, 1.05, 0.07, 0.07); pal(0, 1.22, z, 1.05, 0.07, 0.07); } for (const x of [-0.5, 0, 0.5]) for (const z of [-0.2, 0.2]) pal(x, 0.8, z, 0.07, 0.45, 0.07);
  pal(0.62, 1.2, 0, 0.07, 0.62, 0.07); pal(0.8, 1.76, 0, 0.46, 0.07, 0.24); pal(0.8, 1.96, 0, 0.36, 0.07, 0.24); for (const z of [-0.16, 0.16]) { pal(0.66, 2, z, 0.06, 0.5, 0.06); pal(0.78, 2.24, z, 0.26, 0.06, 0.06); pal(0.56, 2.42, z, 0.24, 0.06, 0.06); } reno.add(caja(0.13, 0.13, 0.13, C.rojo, { x: 1.06, y: 1.78, ...luz('#ff3b47', 2.2) }));
  poner(barrio, reno, 7.6, Y, 3.6, 2.5);
  // Vereda: faroles, banca, tacho y auto estacionado con su regalo
  const faroles = [[-6.4, 9.9], [6.4, 9.9], [-13, 19.4], [-5.6, 19.6], [13, 19.4]];
  for (const [x, z] of faroles) poner(barrio, farola(kit), x, Y, z);
  escena.add(kit.charcos([...faroles.map(([x, z]) => [x, z, 4.4]), [0, 5.6, 2.6], [-3.2, 1.6, 2.4], [3.2, 1.6, 2.4], [7.6, 3.6, 1.8]], '#ffb866', 0.36, Y + 0.05));
  poner(barrio, banca(kit), 9.6, Y, 9.7, 0); poner(barrio, tacho(kit), 4.4, Y, 9.9); poner(barrio, bicicleta(kit, '#d92f3a'), -3.4, Y, 9.2, Math.PI / 2);
  const auto = grupo(caja(1.8, 0.6, 4, '#2f7f86', { y: 0.34 }), caja(1.6, 0.6, 2.1, '#1b222c', { y: 0.92, z: -0.2 }), caja(1.66, 0.1, 2.2, '#2f7f86', { y: 1.5, z: -0.2 }), caja(1.9, 0.16, 0.14, '#c3ccd4', { y: 0.36, z: 2 }), caja(1.9, 0.16, 0.14, '#c3ccd4', { y: 0.36, z: -2 }), poner(grupo(), kit.regalo(C.rojo, C.dorado, 0.8), 0, 1.6, -0.2).parent);
  for (const s of [-1, 1]) { auto.add(caja(0.3, 0.18, 0.06, '#fff0c0', { x: s * 0.6, y: 0.66, z: 2, ...luz('#fff0c0', 0.9) })); for (const z of [-1.25, 1.25]) auto.add(caja(0.22, 0.6, 0.6, '#161b22', { x: s * 0.84, z })); } poner(barrio, auto, -7.6, Y, 17.6, Math.PI / 2);
  // Rayas de la calle y cordón
  for (let x = -40; x <= 40; x += 4) barrio.add(caja(1.8, 0.02, 0.16, '#d8d2b8', { x, y: Y, z: 14.6, sombra: false }));
  for (const z of [10.7, 18.5]) for (let x = -39; x <= 39; x += 2) barrio.add(caja(1.96, 0.1, 0.18, (x + 39) % 4 ? '#c9c3b8' : '#d9b24f', { x, y: Y - 0.03, z, sombra: false }));

  // La sala: alfombra, aparador, ventana con cortinas, reloj y corona
  const M = '#7a4a2c';
  sala.add(caja(7.6, 0.02, 3.4, '#7a2230', { z: -4.9, y: 0.01, sombra: false }), caja(7.1, 0.022, 2.9, '#b5404c', { z: -4.9, y: 0.01, sombra: false }), caja(6.5, 0.024, 2.3, '#8f2c39', { z: -4.9, y: 0.01, sombra: false }));
  const apa = grupo(caja(0.55, 0.9, 1.9, M), caja(0.62, 0.06, 2, '#5f3a22', { y: 0.9 })); for (let k = 0; k < 3; k++) apa.add(caja(0.03, 0.62, 0.54, '#8a5836', { x: 0.28, y: 0.16, z: -0.62 + k * 0.62 }), caja(0.05, 0.05, 0.1, C.dorado, { x: 0.31, y: 0.5, z: -0.62 + k * 0.62 }));
  apa.add(caja(0.3, 0.34, 0.6, '#b5532f', { y: 0.96, z: -0.45 }), caja(0.02, 0.2, 0.26, '#3a2a20', { x: 0.16, y: 1.02, z: -0.56 }), caja(0.02, 0.1, 0.14, '#ffd98a', { x: 0.16, y: 1.1, z: -0.3, ...luz('#ffcf7d', 1) }), cilindro(0.05, 0.24, '#fbf3e4', { y: 0.96, z: 0.75 }), caja(0.05, 0.09, 0.05, '#ffd98a', { y: 1.22, z: 0.75, ...luz('#ffb84d', 2) }));
  const pas = planta(kit, 0.5, '#f5f5f2'); pas.scale.setScalar(0.7); poner(apa, pas, 0, 0.96, 0.3); poner(sala, apa, -4.68, 0, -2.3);
  const ven = grupo(caja(0.06, 1.5, 1.7, M, { y: 1 }), caja(0.07, 1.3, 1.5, '#1d2f5c', { y: 1.1, ...luz('#22386e', 1) }), caja(0.09, 1.3, 0.06, M, { y: 1.1 }), caja(0.09, 0.06, 1.5, M, { y: 1.72 }), caja(0.1, 0.08, 2.5, C.dorado, { x: -0.06, y: 2.62 }));
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) ven.add(caja(0.08 + (k % 2) * 0.04, 1.86, 0.19, k % 2 ? '#c43440' : '#a82430', { x: -0.05, y: 0.78, z: s * (0.72 + k * 0.18) })); for (let k = 0; k < 4; k++) ven.add(caja(0.08, 0.08, 0.08, '#fff3cf', { x: -0.02, y: 1.3 + (k * 0.37) % 0.9, z: -0.5 + k * 0.32, ...luz('#fff3cf', 1.4) }));
  poner(sala, ven, 4.95, 0, -2.6);
  const reloj = grupo(caja(0.6, 0.6, 0.06, M), caja(0.46, 0.46, 0.06, '#fbf3e4', { y: 0.07, z: 0.02 }), caja(0.03, 0.18, 0.03, C.oscuro, { y: 0.3, z: 0.06 }), caja(0.03, 0.13, 0.03, C.oscuro, { x: 0.025, y: 0.3, z: 0.06 })); poner(sala, reloj, -3.35, 2.05, -7.96);
  for (let k = 0; k < 12; k++) { const a = k * 0.5236; sala.add(caja(0.17, 0.17, 0.1, k % 3 ? '#1f8a4e' : C.rojo, { x: 4.92, y: 2.2 + Math.cos(a) * 0.3, z: -5.2 + Math.sin(a) * 0.3 })); }
  // Estrellas de papel colgando de las vigas
  for (const [x, z, h] of [[-3.3, -2.8, 2.55], [3.2, -3.1, 2.65], [-1.9, -6.6, 2.6], [2.1, -6.7, 2.55]]) { const c = [C.dorado, C.rojo, '#f5f5f2', C.dorado][Math.round(h * 100) % 4]; sala.add(caja(0.015, 3.3 - h, 0.015, '#d8d2b8', { x, y: h + 0.1, z }), caja(0.3, 0.09, 0.05, c, { x, y: h, z }), caja(0.09, 0.3, 0.05, c, { x, y: h - 0.105, z }), caja(0.17, 0.17, 0.06, c, { x, y: h - 0.04, z })); }
}
