// Capítulo 3: la vuelta al mundo en trineo.
// El mundo son franjas de 40 m ("manzanas") que se reciclan. Cada zona tiene 8:
// 7 de ciudad (la cuarta es el monumento, que se cruza volando) y 1 de mar. El vuelo dura poco más de un minuto.
import { crearCatedral } from '../modelos/crucenos.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { modelo } from '../modelos/modelos.js';

const LARGO = 40, POR_ZONA = 8, CIUDAD = 7, MONUMENTO = 3, VISTAS = 7, VEL = 21, META = 20, SELLO = 4;
const FINAL_Z = POR_ZONA * 4 * LARGO + 260;
const ZONAS = [
  { tema: 0, nombre: 'Santa Cruz', saludo: 'Santa Cruz · ¡Feliz Navidad!', mar: 'Cruzando el Atlántico…', cielo: ['#141d4d', '#c2577a', '#6b4470'] },
  { tema: 1, nombre: 'París', saludo: 'París · Joyeux Noël', mar: 'Cruzando medio mundo…', cielo: ['#0c1c4a', '#5f8fd0', '#3b5c96'] },
  { tema: 2, nombre: 'Tokio', saludo: 'Tokio · Merī Kurisumasu', mar: 'Cruzando el Pacífico…', cielo: ['#150a3a', '#c23f9e', '#5b2a78'] },
  { tema: 3, nombre: 'Nueva York', saludo: 'Nueva York · Merry Christmas', mar: 'Cruzando el Caribe…', cielo: ['#071530', '#4f8fb0', '#2f5a78'] },
  { tema: 0, nombre: 'casa', saludo: 'Santa Cruz otra vez. Huele a picana.', mar: '', cielo: ['#141d4d', '#d9693f', '#7a4660'] }
];

export default {
  id: 'vuelo',
  titulo: 'Panda Claus',
  metas: ['Da la vuelta al mundo', `Entrega ${META} regalos`, 'Consigue una racha de 10'],
  ayuda: { titulo: 'Panda Claus', meta: `Vuela por el mundo y entrega ${META} regalos sin quedarte sin magia.`,
    teclas: [['Dirigir el trineo', 'W A S D'], ['Lanzar un regalo', 'Espacio'], ['Pirueta para esquivar', 'E']],
    puntos: ['Apunta a las chimeneas con aro. Lanza cuando la mira se ponga verde.', `Cada ciudad da su sello con ${SELLO} regalos: más magia y un turbo.`, 'Acertar seguido da racha y más magia.', 'Las estrellas también dan magia. Nubes, globos y cohetillos te la quitan: si se acaba, pierdes.'] },
  hora: '22:30',
  crear(ctx) {
    const { THREE: T, escena, camara, kit, hud, input, audio, estado } = ctx;
    const { sol } = kit.noche(escena, { arriba: ZONAS[0].cielo[0], abajo: ZONAS[0].cielo[1], niebla: ZONAS[0].cielo[2], cerca: 70, lejos: 225, estrellas: 420 });
    kit.vestir({ asfalto: '#2a2f40', teja: ['#c4593a', '#b34c31', '#4b6a94', '#5a7ba8', '#44618a', '#2b2f52', '#3a4070', '#a3433c'], baldosa: ['#a08a78', '#a9b2c4', '#7d7199', '#c9a27c'], nieve: ['#f4f9ff', '#dfe9f2', '#b9c8d8'], pasto: ['#4d5b3f', '#5f8a4d'], ladrillo: ['#8a4a3d', '#a3604a', '#6e4a48', '#9a7a66', '#a58f78', '#8a4b3c'],
      revoque: ['#f3e6cc', '#ffffff', '#f0b26b', '#7fc4bd', '#e88f86', '#f4d06f', '#eadfc8', '#f2e8d5', '#d9ccb4', '#e6d0bd', '#c9a98a', '#8fa3b8', '#d8c7b0', '#a87a6a', '#e3d6bf'] });
    const cielo = escena.children.find((o) => o.material?.uniforms?.a).material.uniforms;
    audio.musica('vuelo');
    camara.fov = 64; camara.updateProjectionMatrix();

    // ---------- Unir geometría: un dibujo para lo opaco y otro para lo que brilla ----------
    const opaco = kit.colores({ roughness: 0.9 });
    const brillo = new T.MeshBasicMaterial({ vertexColors: true });
    function soldar(grupo) {
      grupo.updateMatrixWorld(true);
      const lotes = [[], []];
      grupo.traverse((o) => {
        if (!o.isMesh) return;
        const m = o.material, luz = m.emissiveIntensity > 0 && m.emissive.getHex() !== 0;
        const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
        for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n);
        g.applyMatrix4(o.matrixWorld);
        const n = g.attributes.position.count, c = new Float32Array(n * 3), k = luz ? Math.min(1.9, 0.7 + m.emissiveIntensity * 0.5) : 1;
        for (let i = 0; i < n; i++) { c[i * 3] = m.color.r * k; c[i * 3 + 1] = m.color.g * k; c[i * 3 + 2] = m.color.b * k; }
        g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setAttribute('clase', new T.BufferAttribute(new Uint8Array(n).fill(kit.claseDe(m)), 1));
        lotes[luz ? 1 : 0].push(g); o.geometry.dispose();
      });
      const x = new T.Group();
      lotes.forEach((l, i) => { if (!l.length) return; const m = new T.Mesh(mergeGeometries(l), i ? brillo : opaco); m.castShadow = m.receiveShadow = !i; x.add(m); });
      return x;
    }

    // ---------- Piezas de ciudad ----------
    const LUCES = ['#ff4d5a', '#2ee87a', '#ffc53d', '#4db4ff'];
    function manzana(tema, v, hito) {
      const g = new T.Group(), r = kit.azar(tema * 31 + v * 7 + (hito ? 5 : 1)), metas = [], altos = [];
      const p = (w, h, d, c, x, y, z, luz) => g.add(kit.caja(w, h, d, c, luz ? { x, y, z, emisivo: c, intensidad: luz } : { x, y, z }));
      const pon = (o, x, y, z, giro = 0) => { o.position.set(x, y, z); o.rotation.y = giro; g.add(o); };
      const de = (a) => a[Math.floor(r() * a.length)];
      const suelo = ['#4d5b3f', '#69738a', '#4a3f63', '#b9c8d8'][tema], acera = ['#a08a78', '#a9b2c4', '#7d7199', '#dfe9f2'][tema];
      p(190, 0.4, LARGO + 0.1, suelo, 0, -0.4, 20); p(11, 0.06, LARGO + 0.1, '#2a2f40', 0, 0, 20);
      p(190, 0.05, 5, '#2a2f40', 0, 0, 37.4);
      for (const s of [-1, 1]) {
        p(2.6, 0.22, 34, acera, s * 6.9, 0, 17.4);
        for (const z of [6, 26]) { p(0.16, 4.2, 0.16, '#3c4356', s * 6.2, 0, z); p(0.6, 0.45, 0.6, '#ffe2a0', s * 6.2, 4.2, z, 1.9); }
      }
      for (let z = 3; z < 34; z += 8) p(0.3, 0.05, 3.4, '#e8e2c8', 0, 0.05, z);
      for (let i = 0; i < 3; i++) {
        const s = r() < 0.5 ? -1 : 1, z = 4 + i * 11 + r() * 4, c = tema === 3 ? '#f2b91d' : de(['#d9534f', '#e8eef5', '#4d8fe0', '#59a869']);
        p(1.9, 0.75, 3.8, c, s * 2.7, 0.3, z); p(1.6, 0.6, 2, '#27303f', s * 2.7, 1.05, z);
        for (const q of [-0.6, 0.6]) p(0.35, 0.22, 0.1, s > 0 ? '#ff4545' : '#fff3c4', s * 2.7 + q, 0.65, z - 1.95, 1.8);
      }
      // Guirnaldas de vereda a vereda
      for (const z of [12, 31]) for (let i = 0; i <= 14; i++) { const q = i / 14; p(0.32, 0.4, 0.32, LUCES[i % 4], -7 + q * 14, 7.4 - Math.sin(q * Math.PI) * 1.7, z, 2); }

      // Solo se ven la cara que mira a la cámara (-Z) y la que da a la avenida
      const ventanas = (x, y0, z, w, h, d, c, paso = 2.1, prob = 0.62) => {
        const s = -Math.sign(x) || 1;
        for (let y = y0 + 1; y < y0 + h - 1.2; y += paso * 1.2) {
          for (let q = -w / 2 + 1.1; q < w / 2 - 0.7; q += paso) if (r() < prob) p(0.95, 1.25, 0.1, c, x + q, y, z - d / 2 - 0.02, 1);
          for (let q = -d / 2 + 1.1; q < d / 2 - 0.7; q += paso) if (r() < prob) p(0.1, 1.25, 0.95, c, x + s * (w / 2 + 0.02), y, z + q, 1);
        }
      };
      const chimenea = (x, y, z) => { p(1.3, 1.9, 1.3, '#8a4b3c', x, y - 0.5, z); p(1.6, 0.35, 1.6, '#5d3329', x, y + 1.4, z); metas.push(new T.Vector3(x, y + 2, z)); };

      const cercana = (x, z, w, d, meta) => {
        if (tema === 0) {
          const h = 3.6 + r() * 1.6, c = de(['#f3e6cc', '#ffffff', '#f0b26b', '#7fc4bd', '#e88f86', '#f4d06f']);
          p(w, h, d, c, x, 0, z); p(w + 0.1, 0.5, d + 0.1, '#7d4a35', x, 0, z);
          for (let k = 0; k < 4; k++) p(w + 1.2 - k * (w / 4.2), 0.55, d + 1.2, k % 2 ? '#c4593a' : '#b34c31', x, h + k * 0.52, z);
          const s = -Math.sign(x); for (let k = -1; k <= 1; k++) p(0.28, h - 0.4, 0.28, '#6b4226', x + s * (w / 2 + 1.1), 0, z + k * (d / 2 - 0.5)); p(1.8, 0.3, d + 0.6, '#c4593a', x + s * (w / 2 + 0.8), h - 0.5, z);
          ventanas(x, -0.1, z, w, h + 0.9, d, '#ffd27a', 2.3, 0.8);
          if (meta) chimenea(x, h + 1.7, z);
        } else if (tema === 1) {
          const h = 6.5 + r() * 2, c = de(['#eadfc8', '#f2e8d5', '#d9ccb4', '#e6d0bd']);
          p(w, h, d, c, x, 0, z); p(w + 0.5, 0.35, d + 0.5, '#fff7e6', x, h, z); p(w - 0.2, 1.5, d - 0.2, '#4b6a94', x, h + 0.35, z); p(w - 1.6, 0.9, d - 1.6, '#5a7ba8', x, h + 1.85, z);
          for (let q = -w / 2 + 1.5; q < w / 2 - 0.8; q += 2.4) { p(1.1, 1.2, 0.5, '#fff7e6', x + q, h + 0.45, z - d / 2 - 0.1); p(0.7, 0.8, 0.1, '#ffd98a', x + q, h + 0.6, z - d / 2 - 0.4, 1.1); }
          p(w * 0.9, 0.7, 1.3, de(['#c23b4a', '#2f7d5b', '#d8a33a']), x, 2.2, z - d / 2 - 0.6);
          ventanas(x, 1.5, z, w, h - 1.4, d, '#ffe0a0', 2.1, 0.7);
          if (meta) chimenea(x, h + 2.6, z);
        } else if (tema === 2) {
          const h = 4 + r() * 3, c = de(['#5b4a7a', '#3e4672', '#7a4a6e', '#e9dcd2']);
          p(w, h, d, c, x, 0, z); p(w + 1.6, 0.4, d + 1.6, '#2b2f52', x, h, z); p(w + 0.4, 0.5, d + 0.4, '#3a4070', x, h + 0.4, z); p(w - 1.6, 0.6, d - 1.6, '#2b2f52', x, h + 0.9, z);
          for (const a of [-1, 1]) for (const b of [-1, 1]) p(0.7, 0.35, 0.7, '#e2574c', x + a * (w / 2 + 0.7), h + 0.3, z + b * (d / 2 + 0.7));
          for (let q = -w / 2 + 1; q < w / 2; q += 1.7) p(0.55, 0.8, 0.55, '#ff6b4a', x + q, h - 1.1, z - d / 2 - 0.45, 1.5);
          ventanas(x, 0, z, w, h, d, '#ffe9b8', 2, 0.7);
          p(0.9, 4.2, 0.9, de(['#ff4fd0', '#4ce9ff', '#8dff6a']), x - Math.sign(x) * (w / 2 + 0.8), 1.8, z - d / 2 + 0.6, 1.3);
          if (meta) chimenea(x, h + 1.3, z);
        } else {
          const h = 7 + r() * 2, c = de(['#8a4a3d', '#a3604a', '#6e4a48', '#9a7a66']);
          p(w, h, d, c, x, 0, z); p(w + 0.5, 0.5, d + 0.5, '#5a3730', x, h, z); p(w + 0.2, 0.3, d + 0.2, '#f4f9ff', x, h + 0.5, z);
          for (let k = 0; k < 3; k++) p(1.8 - k * 0.4, 0.35, 1.4, '#c9b8a8', x + w / 4, k * 0.35, z - d / 2 - 0.7);
          ventanas(x, 0.6, z, w, h - 0.4, d, '#ffd98a', 2.1, 0.68);
          if (r() < 0.6) { for (const a of [-0.8, 0.8]) for (const b of [-0.8, 0.8]) p(0.2, 1.6, 0.2, '#3a2f2c', x - 2 + a, h + 0.7, z + 2 + b); p(2.5, 2.2, 2.5, '#7a5a44', x - 2, h + 2.2, z + 2); p(1.9, 0.6, 1.9, '#4a3a33', x - 2, h + 4.4, z + 2); }
          if (meta) chimenea(x + 1.4, h + 0.9, z - 1);
        }
      };
      const lejana = (x, z, w, d, nivel) => {
        if (tema === 0) {
          if (nivel === 1 && r() < 0.62) { cercana(x, z, w, d, false); return; }
          const h = 9 + r() * 8 * nivel, c = de(['#c9a98a', '#8fa3b8', '#d8c7b0', '#a87a6a']); p(w, h, d, c, x, 0, z); p(w + 0.4, 0.4, d + 0.4, '#7a5a4d', x, h, z); ventanas(x, 0, z, w, h, d, '#ffd27a', 2.6, 0.5); altos.push([x - w * 0.22, h + 0.4, z - d * 0.2], [x + w * 0.2, h + 0.4, z + d * 0.18]);
        } else if (tema === 1) { const h = 9 + r() * 5; p(w, h, d, de(['#d9ccb4', '#e3d6bf']), x, 0, z); p(w - 0.3, 2.4, d - 0.3, '#44618a', x, h, z); ventanas(x, 0, z, w, h, d, '#ffe0a0', 2.7, 0.5); }
        else if (tema === 2) {
          const h = 15 + r() * 15 * nivel, c = de(['#39407a', '#4a3a7a', '#2f3560']), n = de(['#ff4fd0', '#4ce9ff', '#ffd23f', '#8dff6a']);
          p(w, h, d, c, x, 0, z); p(w + 0.3, 0.5, d + 0.3, n, x, h, z, 1.1); altos.push([x - w * 0.2, h + 0.5, z - d * 0.18], [x + w * 0.24, h + 0.5, z]); ventanas(x, 0, z, w, h, d, '#bfe6ff', 2.8, 0.5);
          p(1.3, h * 0.55, 0.4, n, x - Math.sign(x) * (w / 2 - 1), h * 0.32, z - d / 2 - 0.3, 1.2); p(w * 0.55, 3, 0.4, de(['#ff6b4a', '#4ce9ff', '#ff4fd0']), x + Math.sign(x), h * 0.6, z - d / 2 - 0.3, 1);
        } else {
          const h = 20 + r() * 22 * nivel, c = de(['#5f7590', '#7d8794', '#8a7a72', '#4d6480']);
          p(w, h * 0.6, d, c, x, 0, z); p(w * 0.76, h * 0.28, d * 0.76, c, x, h * 0.6, z); p(w * 0.46, h * 0.14, d * 0.46, c, x, h * 0.88, z); p(0.4, 4, 0.4, '#c9d6e4', x, h * 1.02, z); p(0.6, 0.6, 0.6, '#ff4545', x, h * 1.02 + 4, z, 2);
          p(w + 0.2, 0.3, d + 0.2, '#f4f9ff', x, h * 0.6, z); ventanas(x, 0, z, w, h * 0.6, d, '#ffe6a8', 2.8, 0.52); ventanas(x, h * 0.6, z, w * 0.76, h * 0.28, d * 0.76, '#ffe6a8', 2.8, 0.52);
        }
      };
      const arbol = (x, z) => {
        if (tema === 0) pon(r() < 0.5 ? kit.toborochi(6 + r() * 2) : kit.palmera(6 + r() * 2), x, 0, z, r() * 6);
        else if (tema === 2) { p(0.6, 2.6, 0.6, '#5a4038', x, 0, z); for (let k = 0; k < 6; k++) { const s = 1.6 + r() * 1.3; p(s, s * 0.7, s, de(['#ffb7d9', '#ff9ccb', '#ffd9ec']), x + (r() - 0.5) * 2.4, 2.2 + r() * 1.6, z + (r() - 0.5) * 2.4); } }
        else { p(0.5, 1, 0.5, '#5a4038', x, 0, z); for (let k = 0; k < 4; k++) { p(3 - k * 0.7, 1.1, 3 - k * 0.7, k % 2 ? '#1c7a45' : '#1f8a4e', x, 1 + k, z); p(3.05 - k * 0.7, 0.22, 3.05 - k * 0.7, '#f4f9ff', x, 1.95 + k, z); } }
      };

      if (!hito) {
        const lotes = [6.2, 17.4, 28.6];
        for (const s of [-1, 1]) {
          const elegido = (v + (s > 0 ? 1 : 0)) % 3;
          lotes.forEach((z, i) => cercana(s * 14, z, 8.4 + r(), 8.6, i === elegido));
          for (const z of [7.5, 25]) lejana(s * 29, z, 10 + r() * 2, 12 + r() * 2, 1);
          lejana(s * 48, 16, 14, 20, 1.3); lejana(s * 68, 18, 15, 22, 1.5);
          arbol(s * 21.2, 12 + r() * 12); arbol(s * 8.4, 34.3);
        }
      } else if (tema === 0) {
        // Plaza 24 de Septiembre: la catedral de ladrillo y el árbol gigante
        p(40, 0.3, 32, '#c9a27c', 28, 0, 18); p(40, 0.3, 32, '#5f8a4d', -28, 0, 18);
        const cat = crearCatedral(kit); cat.scale.setScalar(1.25); pon(cat, 30, 0.3, 14, Math.PI);
        pon(kit.arbolNavidad(19), -25, 0.3, 18); for (const [x, z] of [[-14, 8], [-14, 28], [-38, 8], [-38, 28], [15, 6], [-46, 18]]) pon(kit.toborochi(8), x, 0.3, z, x);
        for (const x of [-10, 12]) for (const z of [8, 28]) pon(kit.palmera(9), x, 0, z, z);
      } else if (tema === 1) {
        // La torre de hierro: se pasa volando entre sus patas
        const H = '#c9975a', O = '#ffd27a';
        for (const a of [-1, 1]) for (const b of [-1, 1]) for (let k = 0; k < 9; k++) {
          const q = k / 9, x = a * (25 - 17 * Math.sqrt(q)), z = 20 + b * (15 - 10 * Math.sqrt(q)), s = 4.6 - k * 0.25;
          p(s, 4, s, k % 2 ? H : '#b5834a', x, k * 4, z); p(s * 0.3, 0.5, s + 0.12, O, x, k * 4 + 1.7, z, 1.3);
        }
        p(26, 1.6, 20, '#a87842', 0, 35, 20); p(27, 0.5, 21, O, 0, 36.6, 20, 1.2);
        for (let i = 0; i < 9; i++) p(3, 1, 0.8, H, -14 + i * 3.5, 34 - Math.abs(i - 4) ** 1.7 * 0.8, 9);
        for (let k = 0; k < 14; k++) { const s = 11 - k * 0.72; p(s, 3.4, s * 0.8, k % 2 ? H : '#b5834a', 0, 37 + k * 3.4, 20); p(s + 0.1, 0.35, s * 0.8 + 0.1, O, 0, 38.4 + k * 3.4, 20, 1.3); }
        p(1.4, 9, 1.4, O, 0, 84, 20, 1.6);
        for (const s of [-1, 1]) { for (const z of [6, 18, 30]) { arbol(s * 37, z); arbol(s * 45, z + 3); } lejana(s * 62, 18, 18, 24, 1); }
      } else if (tema === 2) {
        // Torii gigante sobre la avenida y pagoda de cinco pisos
        const R = '#e0402f';
        for (const s of [-1, 1]) { p(2.6, 31, 2.6, R, s * 18, 0, 16); p(3.6, 1.6, 3.6, '#2b2f52', s * 18, 0, 16); }
        p(48, 2, 3, R, 0, 26, 16); p(54, 1.8, 3.8, '#2b2f52', 0, 32.4, 16); p(51, 1.6, 3.2, R, 0, 31, 16); p(3.4, 4, 1.4, '#ffc53d', 0, 27.8, 15, 0.9);
        for (const s of [-1, 1]) p(3, 1.3, 3.8, '#2b2f52', s * 27, 33.6, 16);
        for (let k = 0; k < 9; k++) if (Math.abs(k - 4) > 0) p(1.4, 2, 1.4, '#ffe9b8', -16 + k * 4, 23.4, 16, 1.4);
        for (let k = 0; k < 5; k++) { const w = 15 - k * 2, y = k * 5.4; p(w - 4, 4.2, w - 4, '#f0e2d0', 38, y, 22); p(w - 3.8, 1.5, w - 3.8, '#ffcf80', 38, y + 1.4, 22, 0.8); p(w + 2, 0.6, w + 2, '#2b2f52', 38, y + 4.2, 22); p(w, 0.7, w, R, 38, y + 4.8, 22); }
        p(0.6, 7, 0.6, '#ffc53d', 38, 27, 22, 1.5);
        for (const z of [6, 16, 27]) { arbol(-24, z); arbol(-31, z + 4); arbol(26, z); } lejana(-50, 18, 16, 20, 1.3); lejana(62, 18, 16, 22, 1.5);
      } else {
        // Puente colgante de piedra: se pasa por el medio
        const P = '#a58f78';
        for (const s of [-1, 1]) {
          p(5, 46, 6, P, s * 21, 0, 20); p(6, 1.4, 7, '#c4ae94', s * 21, 32, 20);
          for (let i = 0; i <= 20; i++) { const q = i / 20, y = 42 - Math.sin(q * Math.PI) * 14; p(0.7, 0.7, 0.7, i % 2 ? '#fff3c4' : '#9fd8ff', s * (24 + q * 60), y, 20, 1.6); p(0.15, y - 27, 0.15, '#7d8794', s * (24 + q * 60), 27, 20); }
          p(62, 1.6, 8, '#5b6675', s * 55, 26, 20);
        }
        p(47, 5, 6, P, 0, 41, 20); p(49, 1.4, 7, '#c4ae94', 0, 46, 20); p(37, 1.6, 8, '#5b6675', 0, 27.5, 20);
        for (let i = 0; i <= 18; i++) p(0.6, 0.6, 0.6, i % 2 ? '#fff3c4' : '#9fd8ff', -18 + i * 2, 29.4, 16, 1.6);
        pon(kit.arbolNavidad(20), -36, 0, 12); for (const x of [36, 46, 56]) arbol(x, 10); lejana(66, 26, 14, 14, 1.4); lejana(-64, 26, 16, 14, 1.4); lejana(34, 30, 14, 12, 0.5);
      }
      // Techos con vida: tanques, equipos de aire y antenas
      const techo = (x, y, z) => { const q = r(); if (q < 0.4) { p(1.6, 0.9, 1.3, '#aab4c0', x, y, z); p(1, 0.12, 0.8, '#5a6472', x, y + 0.9, z); } else if (q < 0.7) { p(1.9, 1.7, 1.9, '#39404e', x, y + 0.5, z); p(2.1, 0.5, 2.1, '#5a4a44', x, y, z); } else { p(0.16, 3.4, 0.16, '#8792a8', x, y, z); p(1.7, 0.12, 0.12, '#8792a8', x, y + 2.7, z); p(1.1, 0.12, 0.12, '#8792a8', x, y + 2.2, z); } };
      for (const [x, y, z] of altos) techo(x, y, z);
      const s = soldar(g); s.userData.metas = metas;
      if (!hito) s.add(kit.charcos([[-6.2, 6, 6], [-6.2, 26, 6], [6.2, 6, 6], [6.2, 26, 6]], ['#ffb866', '#ffd9a0', '#ff9ad8', '#ffd9a0'][tema], 0.42, 0.26));
      return s;
    }
    function mar(v) {
      const g = new T.Group(), r = kit.azar(90 + v), p = (w, h, d, c, x, y, z, luz) => g.add(kit.caja(w, h, d, c, luz ? { x, y, z, emisivo: c, intensidad: luz } : { x, y, z }));
      p(190, 0.4, LARGO + 0.1, '#1d4f86', 0, -0.6, 20);
      for (let i = 0; i < 46; i++) p(2 + r() * 5, 0.12, 0.5, r() < 0.3 ? '#9fd8ff' : '#3f7fc0', (r() - 0.5) * 150, -0.2, r() * 40, r() < 0.3 ? 0.5 : 0);
      const x = v ? 24 : -20;
      p(8, 2.6, 22, '#d9434a', x, -0.3, 20); p(7, 1, 20, '#f5f5f2', x, 2.3, 20); p(5, 3, 8, '#f5f5f2', x, 3.3, 24); p(2, 3, 2, '#ffc53d', x, 6.3, 25);
      for (let i = 0; i < 6; i++) p(0.1, 0.8, 0.8, '#ffe2a0', x - Math.sign(x) * 3.6, 2.4, 12 + i * 3, 1.4);
      for (let i = 0; i <= 10; i++) p(0.4, 0.4, 0.4, LUCES[i % 4], x, 9 - Math.abs(i - 5) * 1.1, 11 + i * 1.8, 2);
      const s = soldar(g); s.userData.metas = []; return s;
    }

    // ---------- Aros sobre las chimeneas ----------
    const geoAro = new T.TorusGeometry(1.7, 0.22, 6, 16).rotateX(Math.PI / 2), matAro = new T.MeshBasicMaterial({ color: new T.Color('#ffc53d').multiplyScalar(1.5) });
    const geoHaz = new T.CylinderGeometry(1.5, 1.5, 16, 12, 1, true).translate(0, 8, 0), matHaz = new T.MeshBasicMaterial({ color: '#ffd76a', transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide });

    // Reservas: todo se arma aquí y en vuelo solo se mueve
    const reservas = new Map();
    function reservar(clave, copias, armar) {
      const base = armar(), puntos = base.userData.metas; base.userData = {};
      reservas.set(clave, [base, ...Array.from({ length: copias - 1 }, () => base.clone())].map((g) => {
        const metas = puntos.map((q) => {
          const m = new T.Group(); m.add(new T.Mesh(geoAro, matAro), new T.Mesh(geoHaz, matHaz)); m.position.copy(q);
          return { m, local: q, mundo: new T.Vector3(), activa: true };
        });
        for (const q of metas) g.add(q.m);
        g.visible = false; escena.add(g);
        return { g, metas, libre: true };
      }));
    }
    for (let tema = 0; tema < 4; tema++) { for (let v = 0; v < 3; v++) reservar(`${tema}-${v}`, 3, () => manzana(tema, v, false)); reservar(`h${tema}`, 1, () => manzana(tema, 0, true)); }
    for (let v = 0; v < 2; v++) reservar(`mar${v}`, 1, () => mar(v));
    const zonaDe = (franja) => Math.min(4, Math.max(0, Math.floor(franja / POR_ZONA)));
    function claveDe(f) {
      const z = zonaDe(f), r = f - z * POR_ZONA;
      if (z < 4 && r >= CIUDAD) return `mar${z % 2}`;
      return r === MONUMENTO ? `h${ZONAS[z].tema}` : `${ZONAS[z].tema}-${((r % 3) + 3) % 3}`;
    }
    const puestas = new Map();
    function acomodar(z) {
      const primera = Math.floor(z / LARGO) - 1;
      for (const [f, m] of puestas) if (f < primera) { m.libre = true; m.g.visible = false; puestas.delete(f); }
      for (let f = primera; f < primera + VISTAS; f++) if (!puestas.has(f)) {
        const m = reservas.get(claveDe(f)).find((q) => q.libre); if (!m) continue;
        m.libre = false; m.g.visible = true; m.g.position.z = f * LARGO; puestas.set(f, m);
        for (const q of m.metas) { q.activa = true; q.m.visible = true; q.mundo.copy(q.local); q.mundo.z += f * LARGO; }
      }
    }
    acomodar(0);

    // ---------- Trineo, Panda y parabas ----------
    const nave = new T.Group(); escena.add(nave);
    const panda = ctx.crearPanda(); panda.ponerTraje(true); panda.grupo.position.set(0, 0.72, 0.1); nave.add(panda.grupo);
    nave.add(modelo('trineo', kit.trineo(), (_, { asiento }) => { panda.grupo.position.y = asiento ?? 0.72; }));
    const saco = new T.Group(); saco.add(kit.caja(1.2, 1, 0.8, '#7a4a2c', { y: 0.65, z: -0.75 }), kit.caja(0.9, 0.4, 0.6, '#8f5a36', { y: 1.65, z: -0.75 }));
    for (let i = 0; i < 3; i++) { const q = kit.regalo(LUCES[i], '#ffffff', 0.42); q.position.set(-0.4 + i * 0.4, 1.95, -0.75); q.rotation.y = i; saco.add(q); }
    nave.add(kit.fusionar(saco));
    const aves = [], riendas = new T.Group();
    for (let i = 0; i < 4; i++) {
      const s = i % 2 ? 1 : -1, z = 4 + Math.floor(i / 2) * 2.3, a = kit.paraba(i % 2 ? '#3479ed' : '#285fd0');
      a.position.set(s * 0.95, 0.9, z); a.scale.setScalar(1.15); nave.add(a); aves.push(a);
      const largo = z - 1.2, c = kit.caja(0.05, 0.05, largo, '#ffc53d', { x: s * 0.8, y: 1.25, z: 1.2 + largo / 2, emisivo: '#ffc53d', intensidad: 0.8 }); riendas.add(c);
    }
    nave.add(kit.fusionar(riendas));
    const farol = new T.PointLight('#ffcf8a', 7, 14); farol.position.set(0, 4.4, -3.4); nave.add(farol);

    // Estela dorada
    const N = 46, estela = new T.InstancedMesh(new T.BoxGeometry(0.2, 0.2, 0.2), new T.MeshBasicMaterial({ color: new T.Color('#ffd76a').multiplyScalar(1.6) }), N), chispas = Array.from({ length: N }, () => ({ x: 0, y: -50, z: 0, v: 0 })), aux = new T.Object3D();
    estela.frustumCulled = false; escena.add(estela); let nChispa = 0;
    // Nieve, solo en París y Nueva York
    const NIEVE = 420, copos = new Float32Array(NIEVE * 3); for (let i = 0; i < NIEVE; i++) { copos[i * 3] = (Math.random() - 0.5) * 70; copos[i * 3 + 1] = Math.random() * 40; copos[i * 3 + 2] = Math.random() * 90; }
    const nieve = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(copos, 3)), new T.PointsMaterial({ color: '#ffffff', size: 0.28, transparent: true, opacity: 0, depthWrite: false })); nieve.frustumCulled = false; escena.add(nieve);

    // ---------- Regalos, mira, estrellas y peligros ----------
    const regalos = Array.from({ length: 8 }, (_, i) => { const o = kit.regalo(LUCES[i % 4], i % 2 ? '#ffffff' : '#ffc53d', 1.1); o.visible = false; escena.add(o); return { o, v: new T.Vector3(), vida: 0, meta: null }; });
    const matMira = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, depthTest: false }), mira = new T.Mesh(new T.TorusGeometry(2.2, 0.16, 6, 24).rotateX(Math.PI / 2), matMira); mira.renderOrder = 5; escena.add(mira);
    const geoEstrella = mergeGeometries([new T.BoxGeometry(1.1, 0.4, 0.3), new T.BoxGeometry(0.4, 1.1, 0.3), new T.BoxGeometry(0.72, 0.72, 0.34)]), matEstrella = new T.MeshBasicMaterial({ color: new T.Color('#ffe45e').multiplyScalar(1.4) });
    const estrellas = Array.from({ length: 12 }, () => { const o = new T.Mesh(geoEstrella, matEstrella); o.visible = false; escena.add(o); return o; });
    function hacerPeligro(tipo) {
      const g = new T.Group(), p = (w, h, d, c, x, y, z, luz) => g.add(kit.caja(w, h, d, c, luz ? { x, y, z, emisivo: c, intensidad: luz } : { x, y, z }));
      if (tipo === 'nube') { p(6, 2, 4, '#4a5270', 0, -1, 0); p(4, 1.6, 3.4, '#5a6385', -1, 0.8, 0); p(3, 1.4, 3, '#3d4562', 2, 0.4, 0.4); p(0.5, 1.6, 0.5, '#fff06a', 0.6, -2.4, -0.6, 2); p(0.5, 1.4, 0.5, '#fff06a', 0.1, -3.6, -0.6, 2); }
      if (tipo === 'globo') { ['#e2574c', '#fff3dc', '#e2574c', '#ffc53d'].forEach((c, i) => p([2.6, 4.4, 4.6, 3][i], 1.3, [2.6, 4.4, 4.6, 3][i], c, 0, -0.8 + i * 1.3, 0)); for (const a of [-0.7, 0.7]) p(0.1, 1.6, 0.1, '#5a4038', a, -2.3, 0); p(1.7, 1.1, 1.7, '#8f5a36', 0, -3.3, 0); p(0.6, 0.6, 0.6, '#ffb347', 0, -1.4, 0, 2); }
      if (tipo === 'cohetillo') { p(0.7, 2, 0.7, '#d92f3a', 0, -1, 0); p(0.95, 0.7, 0.95, '#ffc53d', 0, 1, 0, 1); p(0.45, 1.6, 0.45, '#ff9b3d', 0, -2.6, 0, 2); }
      const s = soldar(g);
      if (tipo === 'cohetillo') { const h = new T.Mesh(new T.CylinderGeometry(0.35, 0.35, 34, 8, 1, true), new T.MeshBasicMaterial({ color: '#ff5a4d', transparent: true, opacity: 0.3, depthWrite: false })); s.add(h); s.userData.haz = h; }
      s.visible = false; escena.add(s);
      return { g: s, tipo, x: 0, y: 0, z: -99, golpeo: false, radio: { nube: 3.9, globo: 3.4, cohetillo: 2.1 }[tipo] };
    }
    const peligros = ['nube', 'globo', 'cohetillo'].flatMap((t) => [0, 1, 2].map(() => hacerPeligro(t)));
    const MENU = [['cohetillo', 'globo'], ['globo', 'nube'], ['cohetillo', 'nube'], ['nube', 'globo'], ['cohetillo', 'cohetillo']];
    const AVISO = { nube: '¡Nube de tormenta! Esquívala', globo: '¡Un globo distraído!', cohetillo: '¡Cohetillo subiendo!' }, avisados = {};

    // ---------- Estado del vuelo ----------
    const azul = kit.azar(77), objetivoCam = new T.Vector3(), mirarA = new T.Vector3(), cA = new T.Color();
    let z = 0, px = 0, py = 17, vx = 0, vy = 0, roll = 0, pitch = 0, magia = 1, invul = 0, racha = 0, espera = 0, pirueta = 0, zona = -1, enMar = false;
    const { golpe: DUELE } = ctx.dificultad; let mejorRacha = 0, golpes = 0;
    if (!ctx.punto) estado.regalos = 0;
    let proxEstrella = 70, proxPeligro = 150, fase = 'vuelo', caida = 0, fijada = null, tVuelo = 0;
    // Cada ciudad tiene su sello. El turbo que da, y el cruce del mar, acortan el viaje
    const porCiudad = ZONAS.map((_, k) => ctx.punto?.porCiudad?.[k] | 0); let sellos = porCiudad.filter((n) => n >= SELLO).length, turbo = 0, ritmo = 1;
    const cuentaSellos = () => hud.contador('sellos', `Sello de ${ZONAS[zona].nombre}: ${porCiudad[zona] < SELLO ? `${porCiudad[zona]} / ${SELLO}` : 'listo'} (${sellos} de ${ZONAS.length})`);
    hud.objetivo(`Entrega ${META} regalos en las chimeneas con aro.`);
    hud.contador('regalos', `Regalos: ${estado.regalos} / ${META}`); hud.barra('magia', 'Magia', 1);
    if (ctx.punto) { // sigue desde la última ciudad
      z = ctx.punto.zona * POR_ZONA * LARGO; magia = ctx.punto.magia; mejorRacha = ctx.punto.racha | 0; golpes = ctx.punto.golpes | 0;
      proxEstrella = z + 70; proxPeligro = z + 150; acomodar(z);
    }
    camara.position.set(0, 26, z - 20);
    const tiempoCaida = (alto) => (3 + Math.sqrt(9 + 40 * Math.max(1, alto))) / 20;

    function apuntar() {
      const t = tiempoCaida(py - 8), x = px + vx * 0.5, cz = z + 2 + 34 * t; fijada = null; let mejor = 1e9;
      for (const m of puestas.values()) for (const q of m.metas) if (q.activa) { const dx = Math.abs(q.mundo.x - x), dz = Math.abs(q.mundo.z - cz); if (dx < 8.5 && dz < 13 && dx + dz < mejor) { mejor = dx + dz; fijada = q; } }
      if (fijada) mira.position.copy(fijada.mundo); else mira.position.set(x, 0.4, cz);
      matMira.color.set(fijada ? '#2ee87a' : '#ffffff'); mira.scale.setScalar(fijada ? 1.25 + Math.sin(tVuelo * 12) * 0.12 : 0.8);
    }
    function lanzar() {
      const q = regalos.find((r) => !r.o.visible); if (!q) return;
      const y0 = py + 1.4, yf = fijada ? fijada.mundo.y : 0.4, t = tiempoCaida(y0 - yf);
      q.o.visible = true; q.vida = t; q.meta = fijada; q.o.position.set(px, y0, z + 1);
      if (fijada) { fijada.activa = false; q.v.set((fijada.mundo.x - px) / t, 3, (fijada.mundo.z - z - 1) / t); } else q.v.set(vx * 0.5, 3, 34);
      espera = 0.28; audio.efecto('salto');
    }
    function llegar(q) {
      q.o.visible = false;
      if (!q.meta) { racha = 0; hud.quitar('racha'); return; }
      q.meta.m.visible = false; estado.regalos++; mejorRacha = Math.max(mejorRacha, ++racha); magia = Math.min(1, magia + 0.05);
      hud.contador('regalos', `Regalos: ${estado.regalos} / ${META}`); audio.efecto('regalo'); kit.estallido(escena, q.meta.mundo, LUCES[racha % 4], 22, 7);
      const c = zonaDe(Math.floor(q.meta.mundo.z / LARGO));
      if (++porCiudad[c] === SELLO) {
        sellos++; turbo = 3.5; magia = Math.min(1, magia + 0.12); audio.efecto('exito'); kit.estallido(escena, nave.position, '#ffc53d', 40, 9);
        hud.aviso(sellos === ZONAS.length ? '¡Los cinco sellos! Pasaporte completo' : `¡Sello de ${ZONAS[c].nombre}! Turbo`, 2);
      }
      cuentaSellos();
      if (racha > 1) hud.contador('racha', `Racha: ${racha}`);
      if (racha % 5 === 0 && porCiudad[c] !== SELLO) { magia = Math.min(1, magia + 0.1); hud.aviso(['¡Racha! Hasta las parabas aplauden', '¡Imparable! Ni Santa hace esto'][racha > 5 ? 1 : 0], 1.8); }
      if (estado.regalos === META) { audio.efecto('exito'); hud.objetivo('¡Meta cumplida! Sigue repartiendo hasta llegar a casa.'); }
    }
    function golpe(p) {
      p.golpeo = true; invul = 1.1; magia = Math.max(0, magia - 0.12 * DUELE); golpes++; racha = 0; hud.destello('#ff8052'); hud.quitar('racha');
      audio.efecto('golpe'); kit.estallido(escena, nave.position, '#ff8052', 20, 6);
      hud.aviso({ nube: '¡Ay, mis bigotes!', globo: '¡Perdón, señor del globo!', cohetillo: '¡Eso quemó el traje!' }[p.tipo], 1.6);
    }
    async function cierre() {
      fase = 'dialogo'; mira.visible = false; hud.objetivo('');
      const bien = estado.regalos >= META;
      await hud.dialogo([
        { quien: 'Panda', voz: bien ? 'Regalos entregados. Y ningún error en producción.' : 'Llegué hasta aquí. El resto va en el próximo parche.', texto: bien ? `${estado.regalos} regalos${sellos === ZONAS.length ? ', cinco sellos' : ''}. Y ningún error en producción.` : `${estado.regalos} regalos. El resto va en el próximo parche.` },
        { quien: 'Paraba', texto: '¡AAAK! ¡Se apagó la lucecita del trineo!' },
        { quien: 'Panda', texto: '¿La lucecita que decía "magia"?' },
        { quien: 'Paraba', texto: '¡Esa misma! ¡Agarrate, puej, pariente!' },
        { quien: 'Panda', texto: 'Si se apaga la magia, seguimos sin magia. Un paso más, chicas.' }
      ]);
      fase = 'caida'; audio.efecto('alarma'); hud.aviso('¡Aterrizaje forzoso en el cuarto anillo!', 2.6);
    }

    function mover(dt) {
      const manda = fase === 'vuelo', ex = manda ? input.ejeX : 0, ey = manda ? input.ejeY : 0;
      // Con la cámara detrás y mirando a +Z, la derecha de la pantalla es -X
      vx += (-ex * 17 - vx) * Math.min(1, dt * 4.5); vy += (ey * 10 - vy) * Math.min(1, dt * 4.5);
      px = T.MathUtils.clamp(px + vx * dt, -19, 19); py = T.MathUtils.clamp(py + vy * dt, 12, 23);
      if (manda && input.pulsado('accion') && pirueta <= 0) { pirueta = 0.7; invul = Math.max(invul, 0.7); audio.efecto('paraba'); }
      pirueta = Math.max(0, pirueta - dt);
      turbo = Math.max(0, turbo - dt);
      const quiere = fase !== 'vuelo' ? 1 : turbo > 0 ? 1.5 : enMar ? 1.7 : 1; ritmo += (quiere - ritmo) * Math.min(1, dt * 3);
      z += VEL * ritmo * dt; const fov = 64 + (ritmo - 1) * 16; if (Math.abs(camara.fov - fov) > 0.05) { camara.fov = fov; camara.updateProjectionMatrix(); }
      if (fase === 'caida') { caida += dt; py = Math.max(1.5, 17 - caida * caida * 2.6 + Math.sin(caida * 9) * 0.5); magia = 0; }
      roll += (T.MathUtils.clamp(vx * 0.03, -0.5, 0.5) - roll) * Math.min(1, dt * 7);
      pitch += ((fase === 'caida' ? 0.45 : -vy * 0.025) - pitch) * Math.min(1, dt * 5);
      nave.position.set(px, py + Math.sin(tVuelo * 2.4) * 0.18, z);
      nave.rotation.set(pitch, vx * 0.012, -roll + (pirueta > 0 ? (1 - pirueta / 0.7) * Math.PI * 2 * (vx > 0 ? -1 : 1) : 0) + (fase === 'caida' ? Math.sin(caida * 11) * 0.25 : 0));
      nave.visible = pirueta > 0 || invul <= 0 || Math.sin(tVuelo * 40) > -0.3;
      objetivoCam.set(px * 0.86, py + 5.2, z - 11.5); mirarA.set(px * 0.92, py + 0.4, z + 15);
      camara.position.x += (objetivoCam.x - camara.position.x) * Math.min(1, dt * 6); camara.position.y += (objetivoCam.y - camara.position.y) * Math.min(1, dt * 5);
      camara.position.z += (objetivoCam.z - camara.position.z) * Math.min(1, dt * 9); camara.lookAt(mirarA); camara.rotateZ(-roll * 0.18);
      sol.position.set(px - 18, 46, z - 6); sol.target.position.set(px, 0, z + 14);
    }

    function ambiente(dt) {
      const nueva = zonaDe(Math.floor(z / LARGO)), r = z / LARGO - nueva * POR_ZONA;
      if (nueva !== zona) { zona = nueva; enMar = false; cuentaSellos(); hud.aviso(ZONAS[zona].saludo, 3); if (zona) audio.efecto('campana'); if (zona && ctx.punto?.zona !== zona) ctx.guardarPunto({ zona, magia: Math.max(0.6, magia), racha: mejorRacha, golpes, porCiudad: [...porCiudad] }); }
      if (!enMar && zona < 4 && r > CIUDAD - 1) { enMar = true; hud.aviso(ZONAS[zona].mar, 2.4); }
      const c = ZONAS[zona].cielo, k = Math.min(1, dt * 0.9);
      cielo.a.value.lerp(cA.set(c[0]), k); cielo.b.value.lerp(cA.set(c[1]), k); escena.fog.color.lerp(cA.set(c[2]), k);
      const nieva = zona === 1 || zona === 3 ? 0.9 : 0; nieve.material.opacity += (nieva - nieve.material.opacity) * k; nieve.visible = nieve.material.opacity > 0.03;
      if (nieve.visible) { nieve.position.set(px, py - 18, z - 10); for (let i = 0; i < NIEVE; i++) { copos[i * 3 + 1] -= dt * 5; if (copos[i * 3 + 1] < 0) copos[i * 3 + 1] += 40; copos[i * 3 + 2] -= dt * VEL; if (copos[i * 3 + 2] < 0) copos[i * 3 + 2] += 90; } nieve.geometry.attributes.position.needsUpdate = true; }
      const s = chispas[nChispa++ % N]; s.x = px + (Math.random() - 0.5) * 1.6; s.y = py + 0.3; s.z = z - 1.6; s.v = 1;
      chispas.forEach((q, i) => { q.v = Math.max(0, q.v - dt * 1.3); q.y -= dt * 1.6; aux.position.set(q.x, q.y, q.z); aux.rotation.set(q.v * 6, q.v * 5, 0); aux.scale.setScalar(Math.max(0.001, q.v)); aux.updateMatrix(); estela.setMatrixAt(i, aux.matrix); }); estela.instanceMatrix.needsUpdate = true;
    }

    function encuentros(dt) {
      if (z + 170 > proxEstrella && proxEstrella < FINAL_Z - 60) {
        const libres = estrellas.filter((o) => !o.visible);
        if (libres.length >= 6) { const cx = (azul() - 0.5) * 24, cy = 14 + azul() * 6, f = azul() * 6; for (let i = 0; i < 6; i++) { libres[i].visible = true; libres[i].position.set(cx + Math.sin(f + i * 0.6) * 5, cy + Math.cos(f + i * 0.5) * 1.8, proxEstrella + i * 5.5); } }
        proxEstrella += 88;
      }
      for (const o of estrellas) if (o.visible) {
        o.rotation.y += dt * 3;
        if (o.position.z < z - 12) o.visible = false;
        else if (Math.abs(o.position.z - z) < 2.6 && Math.hypot(o.position.x - px, o.position.y - py - 1) < 3) { o.visible = false; magia = Math.min(1, magia + 0.025); audio.efecto('moneda'); kit.estallido(escena, o.position, '#ffe45e', 6, 3); }
      }
      if (z + 175 > proxPeligro && proxPeligro < FINAL_Z - 40) {
        const f = Math.floor(proxPeligro / LARGO), zn = zonaDe(f), tipo = MENU[zn][Math.floor(azul() * 2)], p = peligros.find((q) => q.tipo === tipo && !q.g.visible);
        if (p) { p.x = T.MathUtils.clamp(px + (azul() - 0.5) * 22, -17, 17); p.y = 14 + azul() * 8; p.z = proxPeligro; p.golpeo = false; p.g.visible = true; }
        proxPeligro += 46 - zn * 3;
      }
      for (const p of peligros) if (p.g.visible) {
        const dz = p.z - z;
        if (dz < -14) { p.g.visible = false; continue; }
        if (dz < 62 && !avisados[p.tipo]) { avisados[p.tipo] = true; hud.aviso(AVISO[p.tipo], 2); }
        let y = p.y;
        if (p.tipo === 'cohetillo') { y = dz > 70 ? -8 : 1 + ((70 - dz) / 70) * 19; p.g.userData.haz.position.y = 17 - y; p.g.userData.haz.visible = dz < 90; p.g.rotation.y = tVuelo * 5; }
        else if (p.tipo === 'nube') p.g.children[1].visible = Math.sin(tVuelo * 9 + p.x) > -0.2;
        else y += Math.sin(tVuelo * 1.3 + p.x) * 0.8;
        p.g.position.set(p.x, y, p.z);
        if (!p.golpeo && invul <= 0 && Math.abs(dz) < 2.6 && Math.hypot(p.x - px, y - py - 0.8) < p.radio) golpe(p);
      }
    }

    return {
      update(dt, t) {
        if (fase === 'fin') return;
        tVuelo = t; invul = Math.max(0, invul - dt); espera -= dt;
        mover(dt); acomodar(z); ambiente(dt);
        panda.animar(fase === 'caida' ? 'saltar' : 'volar', dt, 8); aves.forEach((a, i) => a.userData.alas(t * (fase === 'caida' ? 2 : 1) + i * 0.6));
        for (const q of regalos) if (q.o.visible) { q.vida -= dt; q.v.y -= 20 * dt; q.o.position.addScaledVector(q.v, dt); q.o.rotation.x += dt * 5; if (q.vida <= 0) llegar(q); }
        matHaz.opacity = 0.14 + Math.sin(t * 4) * 0.05;
        if (fase === 'vuelo') {
          encuentros(dt); apuntar();
          if (input.pulsado('saltar') && espera <= 0) lanzar();
          magia = Math.max(0, magia - dt * 0.0035 * DUELE); hud.barra('magia', 'Magia', magia);
          if (z > FINAL_Z) cierre();
          else if (magia <= 0) { fase = 'fin'; ctx.fallar('Se acabó la magia y el trineo aterrizó en una hamaca.'); }
        } else if (fase === 'caida') {
          hud.barra('magia', 'Magia', 0);
          if (caida > 2.5) { fase = 'fin'; audio.efecto('choque'); kit.estallido(escena, nave.position, '#ffb347', 60, 14); ctx.completar({ metas: [true, estado.regalos >= META, mejorRacha >= 10], datos: [['Regalos', `${estado.regalos}`], ['Mejor racha', `${mejorRacha}`], ['Choques', `${golpes}`], ['Sellos', `${sellos} de ${ZONAS.length}`]], regalos: estado.regalos, sellos }); }
        }
      },
      dispose() { hud.quitar('magia'); hud.quitar('racha'); hud.quitar('regalos'); hud.quitar('sellos'); }
    };
  }
};
