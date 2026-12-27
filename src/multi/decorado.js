import * as THREE from 'three';
import { farola, banca } from '../niveles/comun/ambiente.js';

// Decorado de los minijuegos. Solo se ve: no agrega choques ni usa Math.random, así las partidas en línea no se desfasan.
const grupo = (...h) => { const g = new THREE.Group(); if (h.length) g.add(...h); return g; };
const luz = (c, intensidad = 1.6) => ({ emisivo: c, intensidad, sombra: false });
const en = (padre) => (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; padre.add(o); return o; };

function muneco(kit, c = '#d92f3a') {
  const g = grupo(kit.caja(1.1, 0.85, 1, '#ffffff'), kit.caja(0.82, 0.66, 0.78, '#ffffff', { y: 0.82 }), kit.caja(0.6, 0.54, 0.58, '#ffffff', { y: 1.46 }), kit.caja(0.1, 0.1, 0.36, '#ff7a2f', { y: 1.68, z: 0.42 }), kit.caja(0.86, 0.15, 0.82, c, { y: 1.38 }), kit.caja(0.18, 0.5, 0.12, c, { x: 0.24, y: 0.98, z: 0.42 }), kit.caja(0.8, 0.07, 0.78, '#20242c', { y: 2 }), kit.caja(0.5, 0.42, 0.48, '#20242c', { y: 2.05 }), kit.caja(0.52, 0.09, 0.5, c, { y: 2.08 }));
  for (const s of [-1, 1]) g.add(kit.caja(0.08, 0.08, 0.04, '#20242c', { x: s * 0.14, y: 1.8, z: 0.3 }), kit.caja(0.55, 0.07, 0.07, '#5b3a22', { x: s * 0.66, y: 1.2 }));
  return g;
}

export function decorarAlaska(kit, fijo) {
  const { caja, cilindro, COLORES: C } = kit, pon = en(fijo), M = '#5b3a22', N = '#eaf2fa';
  // Cabaña: esquinas de tronco, porche, chimenea y leña
  for (const x of [-9.5, -2.5]) for (let k = 0; k < 6; k++) pon(caja(0.42, 0.4, 0.42, k % 2 ? M : '#6d4529'), x, k * 0.5, -15.45);
  pon(caja(7.6, 0.16, 2, '#7a4b2a'), -6, 0, -14.6); for (const x of [-9.4, -2.6]) pon(caja(0.24, 2.9, 0.24, M), x, 0, -13.8); pon(caja(8, 0.2, 2.2, N), -6, 2.95, -14.6);
  pon(caja(1, 2.6, 1, '#8a5a4a'), -8, 3.4, -18.6); pon(caja(1.2, 0.3, 1.2, '#ffffff'), -8, 6, -18.6); pon(cilindro(0.55, 0.12, '#1f8a4e'), -6, 1.6, -15.4).rotation.x = Math.PI / 2;
  for (let k = 0; k < 9; k++) pon(caja(0.3, 0.3, 1.1, k % 2 ? '#8a5a36' : '#75492a'), -1.4 + (k % 3) * 0.32 + (k > 5 ? 0.16 : 0), Math.floor(k / 3) * 0.3, -15.6);
  // Iglú con su luz
  const ig = grupo(); [[5, 0.75], [4.9, 0.7], [4.4, 0.65], [3.5, 0.55], [2.1, 0.4]].reduce((y, [w, h], i) => { ig.add(caja(w, h, w * 0.7, i % 2 ? '#dbe8f4' : N, { y }), caja(w * 0.7, h, w, i % 2 ? '#dbe8f4' : N, { y })); return y + h; }, 0);
  ig.add(caja(2, 1.7, 1.6, '#dbe8f4', { z: 2.9 }), caja(1.2, 1.25, 0.1, '#ffb84d', { z: 3.72, ...luz('#ffb450', 1.1) }), caja(0.24, 1.3, 0.2, N, { x: -0.7, z: 3.76 }), caja(0.24, 1.3, 0.2, N, { x: 0.7, z: 3.76 })); pon(ig, 11, 0, -19, -0.35);
  // Trineo con regalos y sus perros
  const tr = kit.trineo(); pon(tr, 1.6, 0, -16.4, 0.95); for (const [x, z, c, t] of [[1.3, -16.7, C.verde, 0.6], [1.9, -16.2, '#2f6fe0', 0.5]]) pon(kit.regalo(c, C.dorado, t), x, 0.95, z, 0.5);
  const perro = (c) => { const g = grupo(caja(0.42, 0.4, 0.9, c, { y: 0.36 }), caja(0.4, 0.2, 0.8, '#ffffff', { y: 0.3 }), caja(0.4, 0.38, 0.36, c, { y: 0.62, z: 0.52 }), caja(0.22, 0.18, 0.2, '#ffffff', { y: 0.64, z: 0.76 }), caja(0.1, 0.08, 0.06, '#20242c', { y: 0.74, z: 0.86 }), caja(0.16, 0.42, 0.16, c, { y: 0.62, z: -0.5 }), caja(0.44, 0.08, 0.1, C.rojo, { y: 0.62, z: 0.36 })); for (const x of [-0.13, 0.13]) { g.add(caja(0.1, 0.16, 0.08, c, { x, y: 1, z: 0.5 })); for (const z of [-0.32, 0.32]) g.add(caja(0.12, 0.38, 0.12, '#ffffff', { x, z })); } return g; };
  [['#50586a', 4.2, -14.9], ['#8a6a52', 4.9, -15.8], ['#3a4150', 6, -13.9]].forEach(([c, x, z]) => pon(perro(c), x, 0, z, 1.05));
  // Muñecos, faroles, pescador en el hielo y montones de nieve
  pon(muneco(kit), -12.2, 0, -16, 0.5); pon(muneco(kit, '#2f6fe0'), 15.4, 0, -9, -0.7);
  for (const [x, z] of [[-15.2, -8], [15.2, -3], [-15.2, 9], [15.2, 9]]) pon(farola(kit, 3.4, '#3a4150'), x, 0, z, Math.PI / 2);
  pon(cilindro(1.9, 0.05, '#9fd3ea', { rugosidad: 0.15, sombra: false }), -18.4, 0, -2.2); pon(cilindro(0.5, 0.06, '#1d4a66', { sombra: false }), -18.4, 0.01, -2.2); pon(caja(0.6, 0.5, 0.5, C.rojo), -17, 0, -1); pon(caja(0.05, 1.5, 0.05, M), -17.8, 0.1, -1.8).rotation.z = 0.7;
  for (const [x, z, t] of [[-14.8, -12.4, 1], [14.6, -12, 1.2], [-15, 5.8, 1.3], [15.4, 5, 1], [2.4, -14.6, 0.7]]) { pon(caja(2.2 * t, 0.4 * t, 1.7 * t, N), x, 0, z, x); pon(caja(1.3 * t, 0.35 * t, 1.1 * t, '#ffffff'), x, 0.4 * t, z, x + 0.5); }
  // Huellas que cruzan la nieve
  const r = kit.azar(61); for (let i = 0; i < 5; i++) { let x = (r() - 0.5) * 18, z = (r() - 0.5) * 18, a = r() * 6.28; for (let k = 0; k < 12; k++) { x += Math.cos(a) * 0.62; z += Math.sin(a) * 0.62; a += (r() - 0.5) * 0.4; if (Math.max(Math.abs(x), Math.abs(z)) < 10.5) pon(caja(0.2, 0.012, 0.3, '#b9cde2', { sombra: false }), x - Math.sin(a) * 0.17 * (k % 2 ? 1 : -1), 0.004, z + Math.cos(a) * 0.17 * (k % 2 ? 1 : -1), -a + 1.57); } }
}

export function decorarJapon(kit, fijo) {
  const { caja, cilindro } = kit, pon = en(fijo), T = '#26354c', N = '#eef4fb', R = '#d8323e', M = '#5a3a30';
  const textos = [['ラーメン', '#c72d3a'], ['お茶', '#2f7a5c'], ['花火', '#3a4a8a'], ['ケーキ', '#b5487a'], ['寿司', '#2b3a55']];
  const carteles = textos.map(([t, f]) => kit.letrero(t, { ancho: 3, alto: 0.8, color: '#fff3d6', fondo: f, brillo: 0.9 }));
  for (const s of [-1, 1]) for (let n = 0; n < 5; n++) {
    const z = -22 + n * 10, k = (n + (s > 0 ? 2 : 0)) % 5, f = grupo(), c = textos[k][1];
    // Fachada a la calle: papel iluminado, celosía, cortina y alero de teja con nieve
    f.add(caja(4.6, 2.1, 0.1, '#ffe9bd', { y: 0.95, z: 0.05, ...luz('#ffdf9e', 0.75) }), caja(5, 0.95, 0.3, M, { z: 0.1 }), caja(5, 0.16, 0.4, M, { y: 3, z: 0.12 }), caja(1.2, 2.6, 0.12, '#3a2a28', { x: 1.6, y: 0.2, z: 0.16 }));
    for (let q = 0; q <= 6; q++) f.add(caja(0.09, 2.1, 0.12, M, { x: -2.3 + q * 0.766, y: 0.95, z: 0.12 })); for (const y of [1.6, 2.3]) f.add(caja(4.6, 0.07, 0.12, M, { y, z: 0.12 }));
    for (let q = 0; q < 4; q++) f.add(caja(0.62, 0.85 + (q % 2) * 0.08, 0.06, c, { x: -1.55 + q * 0.68, y: 2.2 - (q % 2) * 0.08, z: 0.34 }), caja(0.26, 0.26, 0.07, '#fff3d6', { x: -1.55 + q * 0.68, y: 2.5, z: 0.345 }));
    for (let q = 0; q < 3; q++) f.add(caja(6.9, 0.2, 0.62, T, { y: 3.3 + q * 0.17, z: 1.05 - q * 0.42 })); f.add(caja(6.9, 0.09, 0.9, N, { y: 3.8, z: 0.3 }));
    const l = carteles[k].clone(); l.position.set(-0.6, 3.75, 0.95); f.add(l, caja(3.2, 0.95, 0.1, M, { x: -0.6, y: 3.68, z: 0.86 }));
    for (const x of [-2.9, 2.9]) f.add(caja(0.42, 0.56, 0.42, R, { x, y: 2.5, z: 0.9, ...luz('#ff5a48', 1.1) }), caja(0.3, 0.08, 0.3, '#20242c', { x, y: 3.06, z: 0.9 }), caja(0.3, 0.08, 0.3, '#20242c', { x, y: 2.44, z: 0.9 }));
    // Delante de cada tienda, algo distinto
    if (k === 0) f.add(caja(1.1, 0.1, 0.4, '#a8733f', { x: -1.4, y: 0.55, z: 0.9 }), caja(0.1, 0.55, 0.3, M, { x: -1.8, z: 0.9 }), caja(0.1, 0.55, 0.3, M, { x: -1, z: 0.9 }));
    else if (k === 1) f.add(caja(1, 2, 0.7, R, { x: -2.4, z: 0.6 }), caja(0.8, 0.9, 0.05, '#dff1ff', { x: -2.4, y: 0.95, z: 0.96, ...luz('#cfe8ff', 0.9) }), caja(0.6, 0.2, 0.06, '#20242c', { x: -2.4, y: 0.35, z: 0.96 }));
    else if (k === 3) f.add(caja(1.5, 0.9, 0.6, '#f0dfbd', { x: -1.6, z: 0.75 }), caja(0.5, 0.3, 0.4, '#fff3e8', { x: -1.9, y: 0.9, z: 0.75 }), caja(0.14, 0.12, 0.14, R, { x: -1.9, y: 1.2, z: 0.75 }), caja(0.5, 0.3, 0.4, '#fff3e8', { x: -1.25, y: 0.9, z: 0.75 }), caja(0.14, 0.12, 0.14, R, { x: -1.25, y: 1.2, z: 0.75 }));
    else for (let q = 0; q < 3; q++) f.add(caja(0.5, 0.42, 0.5, ['#a8733f', '#8a5a36', '#c08a55'][q], { x: -2.3 + q * 0.4, y: q === 1 ? 0.42 : 0, z: 0.7 }));
    pon(f, s * 6, 0, z, -s * Math.PI / 2);
    // Techo a dos aguas con nieve
    for (let q = 0; q < 4; q++) pon(caja(6.4 - q * 1.5, 0.42, 7.2, T), s * 8.8, 4.6 + q * 0.4, z); pon(caja(1.7, 0.16, 7.3, N), s * 8.8, 6.2, z); pon(caja(6.5, 0.1, 7.25, N), s * 8.8, 4.98, z);
    if (n < 4) { pon(caja(1.6, 0.35, 2, N), s * 5.7, 0, z + 5, 0.3); pon(caja(1, 0.3, 1.2, '#ffffff'), s * 5.7, 0.35, z + 5, 0.8); }
  }
  // Faroles de papel de lado a lado
  for (let z = -17; z <= 16; z += 6.6) for (let q = 0; q <= 8; q++) { const u = q / 8, y = 6.1 - Math.sin(u * Math.PI) * 0.95, c = q % 2 ? '#ff5a48' : '#fff0cf'; pon(caja(0.4, 0.5, 0.4, c, luz(c, q % 2 ? 1.2 : 1)), -6.3 + u * 12.6, y, z); pon(caja(0.24, 0.07, 0.24, '#20242c', { sombra: false }), -6.3 + u * 12.6, y + 0.5, z); if (q < 8) { const y2 = 6.1 - Math.sin(((q + 1) / 8) * Math.PI) * 0.95, b = caja(1.6, 0.03, 0.03, '#20242c', { sombra: false }); pon(b, -6.3 + (u + 1 / 16) * 12.6, (y + y2) / 2 + 0.56, z); b.rotation.z = Math.atan2(y2 - y, 1.575); } }
  // Piedras tenues que marcan el camino
  for (let z = -18; z < 19; z += 3) for (const s of [-1, 1]) pon(caja(0.34, 0.3, 0.34, '#9aa3b8'), s * 4.75, 0, z); for (let z = -18; z < 19; z += 6) for (const s of [-1, 1]) pon(caja(0.2, 0.16, 0.2, '#ffe1a2', luz('#ffd98a', 1.3)), s * 4.75, 0.3, z);
}

export function decorarMexico(kit, fijo) {
  const { caja, cilindro } = kit, pon = en(fijo), H = '#2b2430', V = '#3f8a4a';
  // Rosetón de talavera en el centro del patio
  const tal = ['#2f6fb5', '#f6e7c8', '#e0a83a', '#2f9c8a']; for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const d = Math.abs(i) + Math.abs(j); if (d <= 6) pon(caja(0.94, 0.014, 0.94, tal[d === 6 ? 0 : (d + (i * j ? 1 : 0)) % 4], { sombra: false }), i, -0.02, j); }
  // Remate de teja, rejas y macetas en las paredes
  for (const x of [-18.5, 18.5]) for (let k = 0; k < 2; k++) pon(caja(1.7 - k * 0.7, 0.28, 32.6, '#b5532f'), x, 5.5 + k * 0.26, 0);
  for (let k = 0; k < 2; k++) pon(caja(38.4, 0.28, 1.9 - k * 0.7, '#b5532f'), 0, 5.95 + k * 0.26, -15.5);
  for (const s of [-1, 1]) for (const z of [-9.5, -3, 3.5, 10]) {
    const g = grupo(caja(2.2, 2.4, 0.14, '#f0c89a', { y: 1.3 }), caja(1.6, 1.8, 0.16, '#ffcf85', { y: 1.6, z: 0.02, ...luz('#ffb45a', 0.7) }), caja(2.5, 0.2, 0.5, '#754535', { y: 1.15, z: 0.15 }), caja(2.4, 0.22, 0.34, '#754535', { y: 3.7, z: 0.1 }));
    for (let q = 0; q < 5; q++) g.add(caja(0.06, 1.9, 0.06, H, { x: -0.72 + q * 0.36, y: 1.55, z: 0.26 })); for (const y of [2.1, 2.9]) g.add(caja(1.7, 0.06, 0.06, H, { y, z: 0.26 }));
    for (let q = 0; q < 3; q++) g.add(caja(0.36, 0.3, 0.34, '#b5532f', { x: -0.7 + q * 0.7, y: 1.35, z: 0.24 }), caja(0.44, 0.24, 0.42, V, { x: -0.7 + q * 0.7, y: 1.64, z: 0.26 }), caja(0.16, 0.14, 0.16, ['#ff5a8a', '#ffd338', '#ff7a2f'][q], { x: -0.62 + q * 0.7, y: 1.84, z: 0.34 }));
    pon(g, s * 18.1, 0, z, -s * Math.PI / 2);
  }
  // Farolitos de papel con vela al pie de los muros: la luz de las posadas
  for (let x = -16; x <= 16; x += 2) if (Math.abs(x) > 3.5) { pon(caja(0.42, 0.5, 0.34, '#ffce85', luz('#ffa94a', 0.95)), x, 0, -13.9); } for (const s of [-1, 1]) for (let z = -12; z <= 13; z += 2) pon(caja(0.34, 0.5, 0.42, '#ffce85', luz('#ffa94a', 0.95)), s * 17.1, 0, z);
  // Nopales y magueyes en las esquinas
  const nopal = (e) => { const g = grupo(cilindro(0.75, 0.6, '#c9704a'), caja(0.6, 1.1, 0.24, V, { y: 0.5 }), caja(0.5, 0.8, 0.22, '#4f9c58', { x: -0.42, y: 1.35 }), caja(0.5, 0.9, 0.22, '#4f9c58', { x: 0.38, y: 1.45 }), caja(0.42, 0.62, 0.2, V, { x: -0.6, y: 2.05 }), caja(0.42, 0.6, 0.2, V, { x: 0.62, y: 2.2 })); for (const [x, y] of [[-0.6, 2.65], [0.62, 2.78], [0.2, 2.32], [-0.2, 2.12]]) g.add(caja(0.15, 0.17, 0.15, '#e83f7a', { x, y })); g.scale.setScalar(e); return g; };
  for (const [x, z, a, e] of [[-16.4, -13, 0.4, 1.2], [16.4, -13, -0.4, 1.2], [-6.6, -13.6, 0, 0.95], [6.6, -13.6, 0, 0.95]]) pon(nopal(e), x, 0, z, a);
  for (const [x, z] of [[-16.6, 6.6], [16.6, 6.6], [-16.6, -6.4], [16.6, -6.4]]) for (let k = 0; k < 9; k++) { const h = caja(0.2, 1.15, 0.1, k % 2 ? '#6fa88a' : '#5a9478'); pon(h, x, 0, z); h.rotation.set(Math.cos(k * 0.7) * 0.75, 0, Math.sin(k * 0.7) * 0.75); }
  // Mesa del ponche, sombreros y sarapes
  const mesa = grupo(caja(3.4, 0.12, 1.3, '#a8733f', { y: 0.95 }), caja(3.5, 0.05, 0.6, '#d8326a', { y: 1.07 }), cilindro(0.42, 0.46, '#a4502e', { y: 1.1 }), cilindro(0.36, 0.05, '#c23a4a', { y: 1.54 })); for (const x of [-1.5, 1.5]) for (const z of [-0.5, 0.5]) mesa.add(caja(0.14, 0.95, 0.14, '#754535', { x, z })); for (let k = 0; k < 4; k++) mesa.add(caja(0.17, 0.2, 0.17, '#c9704a', { x: [-1.3, -0.85, 0.85, 1.3][k], y: 1.1, z: 0.3 })); for (let k = 0; k < 5; k++) mesa.add(caja(0.34, 0.06, 0.34, '#e0a85a', { x: 1.1, y: 1.1 + k * 0.06, z: -0.25 }));
  pon(mesa, -10.8, 0, -12.7); pon(mesa.clone(), 10.8, 0, -12.7);
  const sombrero = (c) => grupo(cilindro(0.72, 0.09, '#e0bd72'), cilindro(0.66, 0.1, c, { y: 0.02 }), cilindro(0.56, 0.11, '#e0bd72', { y: 0.03 }), caja(0.5, 0.46, 0.5, '#e0bd72', { y: 0.1 }), caja(0.54, 0.1, 0.54, c, { y: 0.14 }));
  for (const [x, c] of [[-12.5, '#d8326a'], [12.5, '#2f9c8a']]) { const o = pon(sombrero(c), x, 4.4, -14.95); o.rotation.x = Math.PI / 2; } for (const x of [-7.5, 7.5]) for (let k = 0; k < 9; k++) pon(caja(1.7, 0.2, 0.05, ['#d8326a', '#ffd338', '#2f9c8a', '#f39734', '#5a3f9c'][k % 5]), x, 2.1 + k * 0.2, -14.95);
}

export function decorarSilicon(kit, fijo) {
  const { caja, cilindro, letrero } = kit, pon = en(fijo), F = '#2b333a', M = '#b07852', r = kit.azar(17);
  // Pared izquierda: tablero de herramientas y banco de trabajo
  const t = grupo(caja(4.6, 2.2, 0.08, '#c9a271', { y: 1.9 }), caja(5, 0.14, 1, M, { y: 1, z: 0.45 }), caja(0.14, 1, 0.8, F, { x: -2.3, z: 0.45 }), caja(0.14, 1, 0.8, F, { x: 2.3, z: 0.45 }));
  for (let k = 0; k < 7; k++) { const x = -1.9 + k * 0.62, c = ['#ed4764', '#3ab7ff', '#ffc53d'][k % 3], h = 0.6 + (k % 3) * 0.24; t.add(caja(0.12, h, 0.08, c, { x, y: 2.5, z: 0.08 }), caja(k % 2 ? 0.34 : 0.2, 0.18, 0.1, '#aab4ba', { x, y: 2.5 + h, z: 0.08 })); }
  t.add(caja(0.9, 0.7, 0.7, '#d9d3c4', { x: -1.5, y: 1.14, z: 0.4 }), caja(0.66, 0.46, 0.04, '#0e2a24', { x: -1.5, y: 1.28, z: 0.76, ...luz('#1d5c4a', 1.1) }), caja(0.4, 0.05, 0.03, '#2ee87a', { x: -1.6, y: 1.54, z: 0.79, ...luz('#2ee87a', 1.4) }), caja(0.26, 0.05, 0.03, '#2ee87a', { x: -1.67, y: 1.42, z: 0.79, ...luz('#2ee87a', 1.4) }), caja(0.5, 0.3, 0.4, '#ed4764', { x: 0.3, y: 1.14, z: 0.4 }), caja(0.3, 0.06, 0.06, F, { x: 0.3, y: 1.46, z: 0.4 }), caja(0.6, 0.1, 0.5, '#2f7a5c', { x: 1.5, y: 1.14, z: 0.4 }));
  pon(t, -9.84, 0, 0.6, Math.PI / 2);
  // Pared derecha: repisas con cajas y la bici colgada
  const rep = grupo(); for (const y of [2.1, 3.4]) { rep.add(caja(5, 0.12, 0.8, M, { y, z: 0.4 })); for (let k = 0; k < 6; k++) { const w = 0.5 + r() * 0.25, h = 0.4 + r() * 0.45; rep.add(caja(w, h, 0.56, ['#c9a56b', '#b98f56', '#3ab7ff', '#c9a56b', '#ffc53d'][Math.floor(r() * 5)], { x: -2.1 + k * 0.82, y: y + 0.12, z: 0.4 })); } } pon(rep, 9.84, 0, 0.2, -Math.PI / 2);
  const bici = grupo(caja(1.3, 0.09, 0.09, '#ed4764', { y: 0.62 }), caja(0.09, 0.72, 0.09, '#ed4764', { x: -0.32 }), caja(0.09, 0.8, 0.09, '#ed4764', { x: 0.62 }), caja(0.36, 0.1, 0.18, F, { x: -0.34, y: 0.78 }), caja(0.1, 0.1, 0.6, '#aab4ba', { x: 0.62, y: 0.86 })); for (const x of [-0.75, 0.78]) for (let k = 0; k < 10; k++) { const a = k * 0.628; bici.add(caja(0.2, 0.2, 0.09, '#1a1f26', { x: x + Math.cos(a) * 0.46, y: Math.sin(a) * 0.46 - 0.04 })); } pon(bici, 9.6, 3, 5.2, -Math.PI / 2);
  // Tabla de surf, pizarrón con el plan y neón de la empresa
  const surf = grupo(caja(0.9, 3, 0.14, '#ffc53d', { y: 0.4 }), caja(0.6, 0.4, 0.14, '#ffc53d'), caja(0.6, 0.4, 0.14, '#ffc53d', { y: 3.4 }), caja(0.2, 3.5, 0.16, '#ed4764', { y: 0.1 })); surf.rotation.z = 0.1; pon(surf, 7.1, 0, -6.6).rotation.z = -0.1;
  const piz = grupo(caja(3.4, 1.9, 0.08, '#f5f5f2'), caja(3.6, 0.1, 0.14, '#8b97a5', { y: -0.06 }), caja(3.6, 0.1, 0.14, '#8b97a5', { y: 1.86 })); [[-1.1, 1.2, '#3ab7ff'], [0, 1.2, '#2ee87a'], [1.1, 1.2, '#ed4764'], [-0.55, 0.4, '#ffc53d'], [0.55, 0.4, '#8468a0']].forEach(([x, y, c]) => piz.add(caja(0.66, 0.36, 0.04, c, { x, y, z: 0.05 }))); for (const x of [-0.55, 0.55]) piz.add(caja(0.44, 0.05, 0.04, F, { x, y: 1.36, z: 0.05 }), caja(0.05, 0.44, 0.04, F, { x, y: 0.76, z: 0.05 })); pon(piz, -4.4, 1.9, -6.7);
  pon(letrero('PANDA LABS', { ancho: 4.6, alto: 0.9, color: '#ff7ad9', fondo: null, brillo: 1.8 }), 0, 4.75, -6.6);
  // Franjas de seguridad alrededor de producción, cables, cajas y pufs
  for (let k = 0; k < 14; k++) for (const s of [-1, 1]) pon(caja(0.42, 0.012, 0.2, k % 2 ? '#ffc53d' : '#20262c', { sombra: false }), -2.73 + k * 0.42, -0.05, s * 2.2); for (let k = 0; k < 10; k++) for (const s of [-1, 1]) pon(caja(0.2, 0.012, 0.42, k % 2 ? '#20262c' : '#ffc53d', { sombra: false }), s * 2.83, -0.05, -1.9 + k * 0.42);
  for (const [x, c] of [[-8.6, '#3ab7ff'], [8.6, '#ed4764'], [-8.2, '#ffc53d']]) for (let k = 0; k < 13; k++) pon(caja(0.52, 0.03, 0.08, c, { sombra: false }), x * (1 - k * 0.055), -0.05, -3.4 + k * 0.17 + Math.sin(k * 0.9) * 0.2, 0.4 * Math.cos(k * 0.9));
  for (const [x, z, s] of [[-9.2, 6.2, 0.9], [-8.4, 6.4, 0.7], [-9.1, 6.2, 0.6]]) pon(caja(s, s * 0.8, s, '#c9a56b'), x, s === 0.6 ? 0.72 : 0, z, x); pon(caja(1.3, 0.5, 1.3, '#ed4764'), 5.4, 0, 5.6, 0.4); pon(caja(0.9, 0.35, 0.9, '#f2647c'), 5.4, 0.5, 5.6, 0.4);
}

// Casa de colores con teja, zócalo, puerta, balcón y flores. Frente a +Z.
export function casaColonial(kit, color, alto, k) {
  const { caja } = kit, g = grupo(caja(6, alto, 5, color), caja(6.1, 0.7, 5.1, ['#8a4a3d', '#3f6a80', '#5a7a4a'][k % 3])), B = '#fff6e4', M = '#704b3e', P = ['#2f6f86', '#8a3f34', '#3f7a52', '#c98a3a'][k % 4];
  for (let i = 0; i < 4; i++) g.add(caja(6.8, 0.36, 6 - i * 1.45, i % 2 ? '#c4633f' : '#b4532f', { y: alto + i * 0.33 })); g.add(caja(6.2, 0.16, 5.2, B, { y: alto - 0.16 }));
  g.add(caja(1.6, 2.5, 0.12, B, { z: 2.54 }), caja(1.2, 2.2, 0.16, P, { z: 2.56 }), caja(0.06, 2.2, 0.18, M, { z: 2.57 }), caja(0.1, 0.1, 0.08, '#ffc53d', { x: 0.16, y: 1.1, z: 2.66 }));
  for (const x of [-1.95, 1.95]) {
    g.add(caja(1.5, 1.8, 0.12, B, { x, y: 1.6, z: 2.54 }), caja(1.1, 1.4, 0.14, '#ffe8ae', { x, y: 1.8, z: 2.56, ...luz('#ffdd8b', 0.55) }), caja(0.07, 1.4, 0.16, M, { x, y: 1.8, z: 2.57 }), caja(1.1, 0.07, 0.16, M, { x, y: 2.46, z: 2.57 }), caja(0.42, 1.5, 0.08, P, { x: x - 0.82, y: 1.75, z: 2.6 }), caja(0.42, 1.5, 0.08, P, { x: x + 0.82, y: 1.75, z: 2.6 }));
    g.add(caja(1.6, 0.28, 0.5, M, { x, y: 1.32, z: 2.78 })); for (let q = 0; q < 5; q++) g.add(caja(0.26, 0.24, 0.3, q % 2 ? '#4f9c58' : ['#ff5a7a', '#ffd338', '#f39734'][(k + q) % 3], { x: x - 0.6 + q * 0.3, y: 1.6, z: 2.78 }));
  }
  g.add(caja(0.3, 0.42, 0.3, '#ffe3a1', { x: 1.02, y: 2.3, z: 2.72, ...luz('#ffdb83', 1.1) })); return g;
}
export function decorarVenezuela(kit, fijo) {
  const { caja, cilindro } = kit, pon = en(fijo), r = kit.azar(29);
  // Araguaneyes en flor: el árbol nacional
  const arag = (a) => { const g = grupo(caja(a * 0.09, a * 0.5, a * 0.09, '#7a5a44')); for (let k = 0; k < 3; k++) { const b = caja(a * 0.05, a * 0.26, a * 0.05, '#7a5a44', { y: a * 0.42 }); b.rotation.set(Math.cos(k * 2.1) * 0.7, 0, Math.sin(k * 2.1) * 0.7); g.add(b); } for (let k = 0; k < 17; k++) { const s = a * (0.15 + r() * 0.1), an = k * 2.4, d = a * 0.29 * Math.sqrt(k / 17); g.add(caja(s, s * 0.6, s, ['#ffc72e', '#ffd95a', '#f0ae1e'][k % 3], { x: Math.cos(an) * d, y: a * (0.82 - 0.24 * (k / 17) + r() * 0.06), z: Math.sin(an) * d })); } for (let k = 0; k < 7; k++) g.add(caja(0.13, 0.02, 0.13, '#ffd95a', { x: (r() - 0.5) * a * 0.7, y: 0.02, z: (r() - 0.5) * a * 0.7, sombra: false })); return g; };
  for (const [k, a] of [[1, 5.4], [3, 5.6], [5, 6.2], [7, 6], [9, 5.6], [11, 5.4], [13, 5], [23, 5]]) { const t = (k * Math.PI) / 12; pon(arag(a), Math.cos(-t) * 25.4, 0, Math.sin(-t) * 18.6); }
  // Placita: jardineras, bancas y faroles junto a la iglesia
  for (const s of [-1, 1]) { pon(caja(1.1, 0.4, 3.6, '#e8dcc4'), s * 3.6, 0.35, 0.2); pon(caja(0.9, 0.3, 3.4, '#4f9c58'), s * 3.6, 0.72, 0.2); for (let k = 0; k < 8; k++) pon(caja(0.24, 0.24, 0.24, ['#ff5a7a', '#ffd338', '#ffffff'][k % 3]), s * 3.6 + (r() - 0.5) * 0.5, 0.98, -1.3 + k * 0.42); pon(banca(kit, '#2f7a52'), s * 1.6, 0.35, 2.25); }
  // Torre, rosetón y puerta de la iglesia
  const W = '#fff8ee'; pon(caja(1.5, 6.4, 1.5, W), -2.2, 0.3, 0.6); pon(caja(1.8, 0.22, 1.8, '#d8c5aa'), -2.2, 4.6, 0.6); pon(caja(0.8, 1, 1.56, '#6b5548'), -2.2, 5.1, 0.6); pon(caja(0.44, 0.5, 0.44, '#ffc53d'), -2.2, 5.3, 1.1); pon(caja(1.8, 0.22, 1.8, '#d8c5aa'), -2.2, 6.5, 0.6); for (let k = 0; k < 3; k++) pon(caja(1.6 - k * 0.5, 0.36, 1.6 - k * 0.5, '#c4633f'), -2.2, 6.7 + k * 0.34, 0.6); pon(caja(0.1, 0.8, 0.1, '#ffc53d'), -2.2, 7.7, 0.6); pon(caja(0.44, 0.1, 0.1, '#ffc53d'), -2.2, 8.1, 0.6);
  pon(caja(1, 1, 0.1, '#ffd98a', luz('#ffcf7d', 0.8)), 0.3, 3, 1.27); pon(caja(1.1, 0.1, 0.14, '#b09a7c'), 0.3, 3.45, 1.28); pon(caja(0.1, 1.1, 0.14, '#b09a7c'), 0.3, 2.95, 1.28);
  // Banderines de casa a casa por encima de la pista
  for (const [ax, az, bx, bz] of [[-17, -10, 17, -10], [-17, -10, -17, 10], [17, -10, 17, 10]]) { const n = Math.round(Math.hypot(bx - ax, bz - az) / 1.1); for (let q = 1; q < n; q++) { const u = q / n; pon(caja(0.6, 0.55, 0.04, ['#ffd338', '#2f6fb5', '#e83f45', '#ffffff'][q % 4], { sombra: false }), ax + (bx - ax) * u, 4.9 - Math.sin(u * Math.PI) * 0.9, az + (bz - az) * u, ax === bx ? Math.PI / 2 : 0); } }
}
