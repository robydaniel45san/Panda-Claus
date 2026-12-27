// Vecinos de Santa Cruz: pandas con lo que los hace reconocibles.
//
//   const p = crearCruceno(kit, crearPanda, 'percy');   // igual que crearPanda: p.grupo, p.animar(...)
//
// Las medidas van en la misma unidad que personajes.js: la cabeza tiene su origen en el cuello.
import * as THREE from 'three';

const SAO = '#e6cf8f', PAJA = '#c9a95e', CANA = '#8f99a3', CANA2 = '#b3bbc3', NEGRO = '#161b22', BLANCO = '#f5f5f2', VERDE = '#1f9a4c', ROJO = '#d92f3a';

// Sombrero de saó: ala ancha de palma tejida
const sao = (c, cinta = NEGRO) => [c(66, 3, 58, SAO, 0, 36, 0), c(58, 2, 50, PAJA, 0, 34.2, 0), c(36, 12, 30, SAO, 0, 43, 0), c(37, 3, 31, cinta, 0, 39.5, 0), c(28, 3, 22, SAO, 0, 50, 0)];

export const CRUCENOS = {
  // Percy Fernández Añez (1939-2025), ingeniero y alcalde: canas, camisa blanca, tirantes y sus planos
  percy: {
    nombre: 'Don Percy', panda: { sudadera: '#fbfbf8', orejas: '#161b22' },
    // Canas con raya al costado, más oscuras que el pelaje para que se noten de lejos
    cabeza: (c) => [c(41, 9, 36, CANA, 0, 36, -1), c(26, 8, 9, CANA2, -6, 38, 15.5), c(15, 6, 8, CANA, 13, 36, 15.5), c(30, 4, 26, CANA2, -4, 42, -2), c(5, 17, 27, CANA, -21, 25, -4), c(5, 17, 27, CANA, 21, 25, -4), c(38, 20, 5, CANA, 0, 26, -20.5), c(11, 3, 2, CANA2, -11, 26.5, 21.6), c(11, 3, 2, CANA2, 11, 26.5, 21.6)],
    // Camisa blanca, tirantes y la banda verde, blanca y verde de Santa Cruz
    torso: (c) => [c(3.8, 24, 1.4, NEGRO, -10, 25.5, 12.9), c(3.8, 24, 1.4, NEGRO, 10, 25.5, 12.9), c(3.4, 24, 1.4, NEGRO, -5, 25.5, -12.9), c(3.4, 24, 1.4, NEGRO, 5, 25.5, -12.9), c(31, 4, 25, NEGRO, 0, 14.5, 0), c(6, 4, 1.6, '#ffc53d', 0, 14.5, 13), c(10, 4, 3, BLANCO, -6, 37.5, 13), c(10, 4, 3, BLANCO, 6, 37.5, 13), ...[-10, -5, 0, 5, 10].flatMap((x) => [c(5.2, 3, 2, VERDE, x, 29.5 + x * 0.85, 13.6), c(5.2, 3, 2, '#ffffff', x, 26.5 + x * 0.85, 13.6), c(5.2, 3, 2, VERDE, x, 23.5 + x * 0.85, 13.6)])],
    mano: (c) => [c(7, 7, 30, '#dcebf5', 0, -20, 8), c(7.6, 7.6, 3, '#3b7fc4', 0, -20, 8), c(3, 3, 31, '#3b7fc4', 0, -20, 8)]
  },
  camba: {
    nombre: 'El camba', panda: { sudadera: '#f3ead6', orejas: '#161b22' },
    cabeza: (c) => sao(c, VERDE),
    torso: (c) => [c(33, 5, 27, VERDE, 0, 38, 0), c(12, 8, 2, VERDE, 0, 33, 13.4), c(31, 4, 25, '#6b4226', 0, 14.5, 0)],
    mano: (c) => [c(9, 11, 9, '#5a3820', 0, -24, 4), c(3, 9, 3, '#cfd6dc', 1, -15, 5)] // tutuma
  },
  // Vestido de tipoy, el de bailar chobena y taquirari
  tipoy: {
    nombre: 'La cambita', panda: { sudadera: '#f2509a', orejas: '#161b22' },
    cabeza: (c) => [c(9, 9, 5, ROJO, 17, 33, 14), c(4, 4, 6, '#ffc53d', 17, 33, 15), c(9, 8, 5, '#ffffff', 10, 37, 13), c(8, 26, 8, NEGRO, -20, 12, -12), c(8, 26, 8, NEGRO, 20, 12, -12), c(9, 4, 9, '#ffc53d', -20, 1, -12), c(9, 4, 9, '#ffc53d', 20, 1, -12)],
    torso: (c) => [c(34, 20, 28, '#f2509a', 0, 12, 0), c(36, 4, 30, '#ffe14d', 0, 4, 0), c(35, 3, 29, '#35c9c0', 0, 9, 0), c(36, 6, 29, '#ffffff', 0, 37, 0), c(36.6, 2, 29.6, '#ffe14d', 0, 34.5, 0)]
  },
  // Danza de los Abuelos, de la Chiquitanía: máscara de madera, barba, cintas y bastón
  abuelo: {
    nombre: 'El abuelo', panda: { sudadera: '#3a4152', orejas: '#161b22' },
    cabeza: (c) => [...sao(c, ROJO), ...[ROJO, '#ffc53d', VERDE, '#3b7fc4', '#f2509a', '#ffffff'].map((k, i) => c(4, 24, 2, k, -15 + i * 6, 24, -23)), c(30, 27, 3, '#b9793f', 0, 14, 21.8), c(7, 4, 1.4, NEGRO, -7, 19, 23.6), c(7, 4, 1.4, NEGRO, 7, 19, 23.6), c(5, 10, 5, '#a5672f', 0, 14, 24.5), c(26, 13, 4, '#ffffff', 0, 1, 23), c(16, 7, 4, '#ffffff', 0, -7, 23)],
    torso: (c) => [c(8, 20, 1.4, BLANCO, 0, 27, 12.8), c(5, 14, 1.8, ROJO, 0, 28, 13.2)],
    mano: (c) => [c(3.6, 40, 3.6, '#7a4b2a', 0, -20, 9), c(11, 3.6, 3.6, '#7a4b2a', 0, 1, 9)]
  },
  cunapes: {
    nombre: 'La cuñapecera', panda: { sudadera: '#e7b343', orejas: '#161b22', delantal: '#ffffff' },
    cabeza: (c) => [c(38, 5, 34, ROJO, 0, 35, 0), c(44, 9, 38, '#a8743c', 0, 42, 0), c(47, 3, 41, '#c48f52', 0, 47, 0), ...[[-13, -9], [0, -9], [13, -9], [-13, 5], [0, 5], [13, 5], [-6, -2], [7, -2]].map(([x, z], i) => c(12, 9, 12, i % 2 ? '#f0c877' : '#e8b55c', x, 51 + (i > 5 ? 6 : 0), z))]
  },
  // Músico de tamborita
  tamborita: {
    nombre: 'La tamborita', panda: { sudadera: '#ffffff', orejas: '#161b22' },
    cabeza: (c) => sao(c, ROJO),
    torso: (c) => [c(5, 26, 1.4, VERDE, -5, 26, 13), c(32, 26, 14, VERDE, 0, 19, 21), c(33, 4, 15, '#ffffff', 0, 30, 21), c(33, 4, 15, '#ffffff', 0, 8, 21), c(26, 20, 1.2, '#fff3d6', 0, 19, 28.5)],
    mano: (c) => [c(3, 3, 20, '#7a4b2a', 0, -19, 12), c(6, 6, 6, '#ffffff', 0, -19, 22)]
  }
};

export function crearCruceno(kit, crearPanda, id, { escala = 1 } = {}) {
  const d = CRUCENOS[id], p = crearPanda({ ...d.panda, escala }), torso = p.grupo.children[0].children[0];
  const grupos = torso.children.filter((o) => o.isGroup), cabeza = grupos.find((g) => g.position.y === 40 && !g.position.x), brazo = grupos.find((g) => g.position.x > 15);
  const c = (w, h, f, color, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, f), kit.mat(color)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
  for (const [donde, piezas] of [[cabeza, d.cabeza], [torso, d.torso], [brazo, d.mano]]) if (piezas) donde.add(...piezas(c));
  p.nombre = d.nombre; return p;
}

// El perezoso de la plaza: vive en los árboles y no tiene apuro
export function crearPerezoso(kit) {
  const g = new THREE.Group(), c = (w, h, f, color, x, y, z) => { const m = kit.caja(w, h, f, color, { x, y, z }); g.add(m); return m; };
  const P = '#8d7a62', O = '#6d5b47', K = '#e6d7bd';
  c(0.7, 0.9, 0.55, P, 0, -1.25, 0); c(0.62, 0.55, 0.5, P, 0, -1.72, 0.1); c(0.46, 0.38, 0.1, K, 0, -1.64, 0.36);
  for (const s of [-1, 1]) { c(0.14, 0.1, 0.04, O, s * 0.13, -1.5, 0.42); c(0.07, 0.07, 0.05, NEGRO, s * 0.12, -1.49, 0.44); c(0.18, 1, 0.18, O, s * 0.4, -0.75, 0); c(0.2, 0.14, 0.34, K, s * 0.4, 0.12, 0); }
  c(0.12, 0.08, 0.06, NEGRO, 0, -1.57, 0.43); c(0.2, 0.04, 0.04, O, 0, -1.62, 0.42);
  return g;
}

// ---- Lugares ----
// "en" pone cajas en un grupo. LADRILLO agrega las juntas dibujadas en la gráfica.
const en = (kit, p) => (w, h, f, color, x = 0, y = 0, z = 0, opc = {}) => { const m = kit.caja(w, h, f, color, { x, y, z, ...opc }); p.add(m); return m; };
const LADRILLO = { textura: 'ladrillo' }, HIERRO = '#2b2f36', HUECO = '#2f1a14';
const cruz = (c, x, y, z, t = 1) => { c(0.16 * t, 1.5 * t, 0.16 * t, HIERRO, x, y, z); c(0.8 * t, 0.16 * t, 0.16 * t, HIERRO, x, y + 0.9 * t, z); };

// Catedral Basílica de San Lorenzo, copiada de fotos: ladrillo visto, dos torres con campanarios abiertos,
// relojes, cúpulas con linterna y, al centro, la fachada hundida con frontón, volutas y banderas.
// Mide 22 de ancho y 24 de alto. Mira a +Z.
export function crearCatedral(kit) {
  const g = new THREE.Group(), c = en(kit, g);
  const B1 = '#cf8355', B2 = '#dc9767', B3 = '#b56a42', SOM = '#8f4f32', CUP = '#b8492f', CUP2 = '#a03c27', ORO = '#e0a83c', PUERTA = '#6b3d20';
  const lum = (i = 0.8, e = '#ffb04f') => ({ emisivo: e, intensidad: i });
  // Cornisa: tres molduras y una fila de dentículos
  const cornisa = (c, w, y, d = w, z = 0) => {
    c(w + 0.3, 0.2, d + 0.3, B3, 0, y, z); c(w + 0.8, 0.22, d + 0.8, B2, 0, y + 0.2, z); c(w + 0.45, 0.16, d + 0.45, SOM, 0, y + 0.42, z);
    for (let x = -w / 2 + 0.1; x <= w / 2; x += 0.56) c(0.24, 0.2, 0.2, B2, x, y - 0.18, z + d / 2 + 0.12);
  };
  for (const s of [-1, 1]) {
    const t = new THREE.Group(), T = en(kit, t); t.position.x = s * 7.95; g.add(t);
    const caras = (f) => { for (let k = 0; k < 4; k++) { const l = new THREE.Group(); l.rotation.y = k * Math.PI / 2; t.add(l); f(en(kit, l), k); } };
    // Cuerpo 1: macizo, con recuadros
    T(6.4, 0.7, 6.4, SOM); T(5.9, 5, 5.9, B1, 0, 0.7, 0, LADRILLO);
    caras((q) => {
      for (const e of [-1, 1]) q(0.7, 5, 0.22, B2, e * 2.6, 0.7, 3);
      for (const [w, h, x, y] of [[3.6, 0.24, 0, 1.6], [3.6, 0.24, 0, 4.7], [0.24, 3.3, -1.7, 1.6], [0.24, 3.3, 1.7, 1.6]]) q(w, h, 0.2, B2, x, y, 3);
      for (const [w, h] of [[1.5, 0.8], [0.8, 1.5], [1.2, 1.2]]) q(w, h, 0.24, B3, 0, 3.25 - h / 2, 3);
      q(0.6, 0.6, 0.3, B2, 0, 2.95, 3);
    });
    cornisa(T, 5.9, 5.7);
    // Cuerpos 2 y 3: campanarios abiertos con pares de arcos
    let y = 6.48;
    for (const [w, h] of [[5.4, 4.1], [4.9, 3.8]]) {
      const m = w / 2, v = (w - 1.7 - 0.7) / 2, cx = 0.35 + v / 2;
      T(w - 2, h, w - 2, HUECO, 0, y, 0); T(w, 0.75, w, B1, 0, y, 0, LADRILLO); T(w, 0.85, w, B1, 0, y + h - 0.85, 0, LADRILLO);
      for (const a of [-1, 1]) for (const b of [-1, 1]) T(0.85, h, 0.85, B1, a * (m - 0.425), y, b * (m - 0.425), LADRILLO);
      caras((q) => {
        q(0.7, h - 1.4, 0.7, B2, 0, y + 0.7, m - 0.37);
        for (const e of [-1, 1]) {
          q(0.4, h, 0.16, B2, e * (m - 0.4), y, m + 0.04); q(v + 0.3, 0.16, 0.2, B2, e * cx, y + 0.72, m + 0.04);
          for (const o of [-1, 1]) { q(0.26, 0.5, 0.5, B1, e * cx + o * (v / 2 - 0.13), y + h - 1.3, m - 0.3); q(0.24, 0.24, 0.5, B1, e * cx + o * (v / 2 - 0.37), y + h - 1.06, m - 0.3); }
          q(v - 0.2, 0.18, 0.18, B2, e * cx, y + h - 0.8, m + 0.04); q(0.3, 0.34, 0.24, B2, e * cx, y + h - 0.86, m + 0.04);
          q(v * 0.8, 1.3, 0.05, '#ffb45a', e * cx, y + 0.8, m - 0.96, lum(0.5)); // luz de adentro
          q(0.46, 0.5, 0.46, ORO, e * cx, y + h - 1.95, m - 0.5); q(0.68, 0.2, 0.62, ORO, e * cx, y + h - 2.12, m - 0.5);
        }
      });
      const u = new THREE.Group(); t.add(u); cornisa(en(kit, u), w, y + h); y += h + 0.78;
    }
    // Cuerpo 4: relojes
    T(3.5, 2, 4.2, B1, 0, y, 0, LADRILLO); T(4.2, 2, 3.5, B1, 0, y, 0, LADRILLO);
    caras((q) => {
      for (const [w, h] of [[1.7, 0.9], [0.9, 1.7], [1.36, 1.36]]) q(w, h, 0.16, SOM, 0, y + 1 - h / 2, 2.12);
      for (const [w, h] of [[1.4, 0.7], [0.7, 1.4], [1.1, 1.1]]) q(w, h, 0.18, '#f6eed8', 0, y + 1 - h / 2, 2.16, lum(0.35, '#ffe2a8'));
      q(0.12, 0.52, 0.08, HIERRO, 0, y + 0.98, 2.28); q(0.42, 0.12, 0.08, HIERRO, 0.17, y + 0.94, 2.28);
    });
    y += 2; T(4, 0.2, 4.7, B2, 0, y, 0); T(4.7, 0.2, 4, B2, 0, y, 0); T(3.6, 0.2, 4.2, SOM, 0, y + 0.2, 0); T(4.2, 0.2, 3.6, SOM, 0, y + 0.2, 0); y += 0.4;
    // Cúpula de teja rojiza, con ventanitas, linterna y cruz
    for (let k = 0; k < 8; k++) { const w = 4.1 * Math.cos(k / 8 * 1.35), h = 0.33; T(w, h, w * 0.62, k % 2 ? CUP : CUP2, 0, y + k * h, 0); T(w * 0.62, h, w, k % 2 ? CUP : CUP2, 0, y + k * h, 0); T(w * 0.84, h, w * 0.84, CUP, 0, y + k * h, 0); }
    caras((q) => { q(0.9, 0.9, 0.4, B2, 0, y, 1.95); q(0.5, 0.6, 0.3, HUECO, 0, y + 0.1, 2.05); q(1.1, 0.16, 0.5, CUP2, 0, y + 0.9, 1.95); });
    y += 2.6; T(1.3, 0.24, 1.3, B2, 0, y, 0); T(0.5, 1, 0.5, '#ffb45a', 0, y + 0.24, 0, lum(0.7));
    for (const a of [-1, 1]) for (const b of [-1, 1]) T(0.24, 1, 0.24, B3, a * 0.42, y + 0.24, b * 0.42);
    T(1.4, 0.2, 1.4, B2, 0, y + 1.24, 0); T(1, 0.28, 1, CUP, 0, y + 1.44, 0); T(0.55, 0.28, 0.55, CUP2, 0, y + 1.72, 0); cruz(T, 0, y + 2, 0);
  }
  // Fachada central, hundida entre las torres
  const F = 1.1, arcoAbierto = (x, y, w, h, hoja) => {
    for (const o of [-1, 1]) c(0.3, h, 0.36, B2, x + o * (w / 2 + 0.15), y, F + 0.1);
    c(w, h, 0.24, hoja, x, y, F); c(w * 0.74, w * 0.2, 0.24, hoja, x, y + h, F); c(w * 0.4, w * 0.14, 0.24, hoja, x, y + h + w * 0.2, F);
    for (const o of [-1, 1]) { c(0.34, w * 0.24, 0.36, B2, x + o * w * 0.45, y + h, F + 0.1); c(w * 0.22, w * 0.18, 0.36, B2, x + o * w * 0.29, y + h + w * 0.2, F + 0.1); }
    c(w * 0.44, 0.24, 0.42, B2, x, y + h + w * 0.34, F + 0.1);
  };
  c(10, 6.1, 3.2, B1, 0, 0, F - 1.6, LADRILLO); c(7, 4.4, 3, B1, 0, 6.7, F - 1.6, LADRILLO);
  arcoAbierto(0, 0.9, 2, 3.2, PUERTA); for (const s of [-1, 1]) arcoAbierto(s * 3.35, 0.9, 1.1, 2.4, PUERTA);
  for (const [x, w, h] of [[0, 2, 3.2], [-3.35, 1.1, 2.4], [3.35, 1.1, 2.4]]) {
    c(0.08, h, 0.3, HUECO, x, 0.9, F); c(w * 0.66, w * 0.16, 0.3, '#ffc56a', x, 0.9 + h + 0.03, F, lum(0.9));
    for (const o of [-1, 1]) for (let k = 0; k < 3; k++) c(w * 0.32, h * 0.22, 0.3, '#7f4b29', x + o * w * 0.25, 1.05 + k * h * 0.31, F);
  }
  for (const x of [-4.6, -2.15, -1.6, 1.6, 2.15, 4.6]) { c(0.62, 0.5, 0.62, SOM, x, 0.6, F + 0.32); c(0.42, 4.3, 0.42, B2, x, 1.1, F + 0.32); c(0.6, 0.18, 0.6, B3, x, 5.2, F + 0.32); c(0.72, 0.24, 0.72, B2, x, 5.4, F + 0.32); }
  // Banderas colgadas: Bolivia y Santa Cruz
  for (const [x, cs] of [[-1.88, ['#d52b1e', '#f9e300', '#1f8a3b']], [1.88, ['#1f9a4c', '#ffffff', '#1f9a4c']]]) cs.forEach((k, i) => c(0.3, 2.5, 0.1, k, x + (i - 1) * 0.3, 2.3, F + 0.72));
  cornisa(c, 10, 6, 3.4, F - 1.6);
  arcoAbierto(0, 7.5, 1.5, 1.9, '#ffc56a'); c(1.5, 1.9, 0.26, '#ffc56a', 0, 7.5, F, lum(0.85)); c(0.1, 2.1, 0.32, PUERTA, 0, 7.5, F); for (const y of [8.1, 8.8]) c(1.5, 0.1, 0.32, PUERTA, 0, y, F);
  for (const x of [-3.1, -1.5, 1.5, 3.1]) { c(0.4, 3.4, 0.36, B2, x, 7.1, F + 0.14); c(0.6, 0.26, 0.5, B3, x, 10.4, F + 0.14); c(0.6, 0.3, 0.5, B3, x, 6.8, F + 0.14); }
  for (const s of [-1, 1]) { // nichos y volutas
    c(0.8, 1.7, 0.2, SOM, s * 2.3, 7.8, F + 0.02); c(0.5, 0.3, 0.2, SOM, s * 2.3, 9.5, F + 0.02); c(0.34, 1.1, 0.2, '#efe0c4', s * 2.3, 7.95, F + 0.14);
    [[1.4, 0.9], [1.05, 0.6], [0.7, 0.6], [0.4, 0.6]].reduce((y, [w, h]) => { c(w, h, 1.4, B1, s * (3.5 + w / 2), y, F - 0.9); return y + h; }, 6.75);
    for (const [w, h] of [[1.1, 0.6], [0.6, 1.1], [0.85, 0.85]]) c(w, h, 1.5, B2, s * 4.2, 7.55 - h / 2, F - 0.88);
    c(0.4, 0.4, 1.6, SOM, s * 4.2, 7.35, F - 0.88);
  }
  cornisa(c, 7, 10.9, 3, F - 1.6);
  // Frontón triangular con borde claro y, encima, el remate barroco
  for (let k = 0; k < 7; k++) { const w = 7 - k * 0.72; c(w, 0.27, 2.2, B1, 0, 11.5 + k * 0.27, F - 1.3); for (const s of [-1, 1]) c(0.62, 0.27, 2.6, B2, s * (w / 2 - 0.1), 11.5 + k * 0.27, F - 1.2); }
  for (const [w, h] of [[1.1, 0.6], [0.6, 1.1]]) c(w, h, 0.3, B2, 0, 12.35 - h / 2, F - 0.1);
  [3.4, 3.2, 2.7, 2.1, 1.9, 2, 1.6, 1, 0.5].forEach((w, k) => { c(w, 0.38, 1.1, k % 3 === 2 ? B3 : B1, 0, 13.3 + k * 0.38, F - 1.3); for (const s of [-1, 1]) c(0.3, 0.38, 1.3, B2, s * (w / 2 - 0.05), 13.3 + k * 0.38, F - 1.3); });
  for (const [w, h] of [[0.9, 0.5], [0.5, 0.9]]) c(w, h, 0.3, SOM, 0, 14.9 - h / 2, F - 0.7);
  for (const s of [-1, 1]) { for (const [w, h] of [[0.9, 0.5], [0.5, 0.9]]) c(w, h, 1.2, B2, s * 1.95, 13.7 - h / 2, F - 1.3); c(0.55, 0.5, 0.55, B2, s * 3.3, 11.5, F - 0.9); c(0.36, 1, 0.36, B3, s * 3.3, 12, F - 0.9); c(0.18, 0.6, 0.18, B2, s * 3.3, 13, F - 0.9); }
  cruz(c, 0, 16.7, F - 1.3);
  // Nave con techo de teja y contrafuertes
  c(15, 5, 15, B1, 0, 0, -10, LADRILLO); c(10, 9, 15, B1, 0, 0, -10, LADRILLO);
  for (let k = 0; k < 9; k++) c(11.4 - k * 1.25, 0.34, 15.6, k % 2 ? '#8d5536' : '#9a6040', 0, 9 + k * 0.34, -10);
  for (const s of [-1, 1]) { for (let k = 0; k < 4; k++) c(3.4 - k * 0.8, 0.34, 15.4, k % 2 ? '#8d5536' : '#9a6040', s * (6.4 - k * 0.4), 5 + k * 0.34, -10); for (let k = 0; k < 5; k++) c(1, 4.4, 0.8, B2, s * 7.7, 0, -4.6 - k * 2.8); }
  for (let k = 0; k < 4; k++) c(11.4 - k * 0.7, 0.2, 4 - k * 0.6, k % 2 ? '#5d5350' : '#6d625d', 0, k * 0.2, F + 1.4 - k * 0.3);
  return g;
}

// Cristo Redentor del segundo anillo: brazos en alto sobre columnas altas. Mide 14 con pedestal.
export function crearCristo(kit) {
  const g = new THREE.Group(), c = en(kit, g), P = '#d5d6d2', P2 = '#eceae2', B = '#6f7d78', B2 = '#84938d', B3 = '#5b6864';
  c(5.6, 0.4, 5.6, '#4f8a45'); c(4.6, 0.5, 4.6, P, 0, 0.3, 0); c(3.4, 0.4, 3.4, P2, 0, 0.8, 0);
  for (const a of [-1, 1]) for (const b of [-1, 1]) c(0.6, 6.8, 0.6, P2, a * 0.75, 1.2, b * 0.75);
  c(0.7, 6.8, 0.7, '#ffcf8a', 0, 1.2, 0, { emisivo: '#ffb45a', intensidad: 0.6 });
  c(2.6, 0.3, 2.6, P, 0, 8, 0); c(3.6, 0.3, 3.6, P2, 0, 8.3, 0); c(2.4, 0.3, 2.4, P, 0, 8.6, 0);
  // Túnica con pliegues, cinturón, manto, cabeza y brazos al cielo
  [[1.7, 1.2], [1.6, 1.12], [1.5, 1.06], [1.42, 1], [1.36, 0.96], [1.4, 0.98], [1.5, 1], [1.62, 1]].forEach(([w, f], k) => c(w, 0.42, f, k % 2 ? B2 : B, 0, 8.9 + k * 0.42, 0));
  for (const x of [-0.5, -0.17, 0.17, 0.5]) c(0.12, 1.9, 0.12, B3, x, 8.9, 0.58); c(1.44, 0.14, 1.04, B3, 0, 10.75, 0); c(0.36, 1.5, 0.1, B3, 0.35, 10.7, 0.52);
  c(0.4, 0.24, 0.4, B2, 0, 12.2, 0); c(0.62, 0.7, 0.6, B2, 0, 12.35, 0.04); c(0.78, 0.52, 0.56, B3, 0, 12.62, -0.08); c(0.78, 0.6, 0.3, B3, 0, 12.1, -0.22); c(0.42, 0.26, 0.16, B3, 0, 12.22, 0.32);
  for (const s of [-1, 1]) for (let k = 0; k < 8; k++) { const f = k / 7, w = 0.62 - f * 0.26; c(w, 0.42, w, k > 5 ? B2 : B, s * (0.85 + f * 1.05 - f * f * 0.12), 11.6 + k * 0.33, 0); if (k < 5) c(w * 0.7, 0.3, w * 0.9, B3, s * (0.95 + f), 11.3 + k * 0.33, 0); }
  for (const s of [-1, 1]) c(0.26, 0.46, 0.2, B2, s * 1.8, 14.25, 0);
  return g;
}

// Misión jesuítica de Concepción: techo enorme a dos aguas, columnas de madera torneada, muro pintado
// y campanario aparte.
export function crearMision(kit) {
  const g = new THREE.Group(), c = en(kit, g), MURO = '#f2e4c2', OCRE = '#d9903f', TIERRA = '#a8532f', M1 = '#6d4024', M2 = '#83502f', Z = 6.1;
  c(17, 0.4, 19, '#a9806a', 0, 0, 0); c(15, 4.4, 13, MURO, 0, 0.4, -0.5);
  for (let k = 0; k < 9; k++) c(14 - k * 1.55, 0.5, 13, MURO, 0, 4.8 + k * 0.5, -0.5);
  // Tejado: muchas hileras delgadas, para que la pendiente se lea limpia
  for (let k = 0; k < 17; k++) { const x = 10.9 - k * 0.66; for (const s of [-1, 1]) c(0.95, 0.34, 18.6, k % 2 ? '#b9623c' : '#a9552f', s * (x - 0.3), 4.2 + k * 0.325, 0.4); }
  c(0.9, 0.34, 18.8, '#8e4527', 0, 9.75, 0.4);
  // Viga del frente y columnas salomónicas: bloques que alternan de tamaño
  for (const s of [-1, 1]) for (let k = 0; k < 16; k++) c(0.8, 0.26, 0.5, M1, s * (10.4 - k * 0.66), 4.02 + k * 0.325, 9.2);
  for (const x of [-9.4, -6.3, -3.2, 3.2, 6.3, 9.4]) { const h = 4 + (10 - Math.abs(x)) * 0.46, n = Math.floor(h / 0.4); c(0.95, 0.4, 0.95, M1, x, 0.4, 8.6); for (let k = 0; k < n; k++) c(k % 2 ? 0.62 : 0.46, 0.4, k % 2 ? 0.62 : 0.46, k % 2 ? M2 : M1, x, 0.7 + k * 0.4, 8.6); c(0.9, 0.3, 0.9, M2, x, 0.5 + h, 8.6); }
  // Puertas, ventana ovalada y pintura ocre
  c(2.7, 3.7, 0.24, '#54301a', 0, 0.4, Z); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) c(1, 0.66, 0.32, M2, s * 0.62, 0.65 + k * 0.86, Z);
  for (const s of [-1, 1]) { for (let k = 0; k < 10; k++) c(k % 2 ? 0.56 : 0.4, 0.42, 0.36, k % 2 ? OCRE : TIERRA, s * 1.75, 0.4 + k * 0.42, Z); c(1.5, 2.6, 0.24, '#54301a', s * 4.9, 0.4, Z); c(1.9, 0.24, 0.34, TIERRA, s * 4.9, 3.1, Z); c(1.2, 0.3, 0.3, OCRE, s * 4.9, 3.34, Z); for (const o of [-1, 1]) c(0.26, 2.7, 0.34, OCRE, s * 4.9 + o * 0.92, 0.4, Z); }
  c(4.4, 0.3, 0.5, TIERRA, 0, 4.6, Z); c(3.4, 0.26, 0.42, OCRE, 0, 4.9, Z);
  for (const [w, h] of [[2, 1], [1.3, 1.6], [1.7, 1.3]]) c(w, h, 0.26, TIERRA, 0, 6.3 - h / 2, Z); for (const [w, h] of [[1.4, 0.6], [0.8, 1.1]]) c(w, h, 0.34, '#ffcf85', 0, 6.3 - h / 2, Z, { emisivo: '#ffb45a', intensidad: 0.9 });
  for (const s of [-1, 1]) for (const [x, y, w, h] of [[2.6, 5.6, 0.9, 0.2], [2.9, 5.8, 0.2, 0.8], [2.4, 6.4, 0.7, 0.2], [3.7, 5.2, 0.6, 0.2], [6.6, 1.2, 0.2, 2], [6.6, 3.4, 0.6, 0.2]]) c(w, h, 0.2, OCRE, s * x, y, Z);
  cruz(c, 0, 10, 9, 1.1);
  return g;
}
export function crearCampanario(kit) {
  const g = new THREE.Group(), c = en(kit, g), M1 = '#6d4024', M2 = '#83502f';
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (let k = 0; k < 22; k++) c(k % 2 ? 0.5 : 0.38, 0.42, k % 2 ? 0.5 : 0.38, k % 2 ? M2 : M1, -15.6 + a * 1.3, k * 0.42, 4 + b * 1.3);
  for (const y of [3, 6]) { c(3.4, 0.26, 3.4, M2, -15.6, y, 4); }
  for (let k = 0; k < 5; k++) c(4.8 - k, 0.32, 4.8 - k, k % 2 ? '#b9623c' : '#a9552f', -15.6, 9.2 + k * 0.32, 4);
  c(0.8, 0.8, 0.8, '#d9a441', -15.6, 7.9, 4); c(1.1, 0.24, 1.1, '#d9a441', -15.6, 7.7, 4); cruz(c, -15.6, 10.8, 4, 0.8);
  return g;
}
