// Capítulo 4: Camino a casa. Una avenida de 260 m hacia -Z contra el reloj.
// Cinco tramos separados por cuatro cruces de micros:
//   despegue 0..-45 | mercado -55..-95 | feria -105..-145 | obra -155..-200 | la cuadra -210..-256
const CRUCES = [-50, -100, -150, -205];
const META = -255.4;          // z donde se gana
const SEGUNDOS = 120;         // segundos reales entre las 23:40 y las 23:59, en dificultad normal
const BORDE = 9.8;            // medio ancho por donde se puede caminar
const PISO = 0.05;
const MEDIO_CRUCE = 5.2;
const REGALOS_ALTO = 8;

const PARED = ['#f2d2a0', '#e9a06b', '#f5f5f2', '#9fd0c4', '#e8b9c4', '#f0c75a'];
const TEJA = ['#b5532f', '#9c4526'];
const HORCON = '#7a4a2b', LUZ = '#ffd98a', NARANJA = '#ff7a2f';
const FOCOS = ['#d92f3a', '#2ee87a', '#ffc53d', '#4db4ff'];
const MICROS = ['#2f9e56', '#2f6fe0', '#d92f3a', '#ffc53d', '#f08fb8', '#f5f5f2'];

// Murales: cada letra es un cuadrado de color
const PINTURA = { r: '#d92f3a', a: '#2f6fe0', d: '#ffc53d', v: '#2f9e56', n: '#161b22', b: '#f5f5f2', p: '#f08fb8', m: '#7a4a2b' };
const MURALES = [
  ['...aaaa....', '..aabnaa...', '..aaddnn...', '..aaadn....', '.aaaadd....', 'aaaaaddd...', '.aaaadd....', '..aaad.....', '...aa..mmmm', '..aammmm...'],
  ['...ppp.....', '.pppbppp...', 'ppbppppppp.', 'pppppbpppp.', '.ppppppbp..', '...mmmm....', '..mmmmmm...', '..mmmmmm...', '...mmmm....', 'vvvvvvvvvvv'],
  ['.nn....nn..', '.nnbbbbnn..', '..bbbbbb...', '.bnnbbnnb..', '.bnnbbnnb..', '..bbnnbb...', '..rrrrrr...', '.rrrddrrr..', '.nnrrrrnn..', '..nn..nn...'],
  ['.....d.....', '.d..ddd..d.', '..ddddddd..', '..ddnddnd..', 'ddddddddddd', '..ddrrrdd..', '..ddddddd..', '.d..ddd..d.', '.....d.....', 'vvvvvvvvvvv']
];
const TIENDAS = ['CUÑAPÉS\nLA COMADRE', 'FERRETERÍA\nEL TORNILLO FELIZ', 'PULPERÍA\nLA YAPA', 'FARMACIA\nYA CASITO', 'SALTEÑAS\nEL REPULGUE', 'PELUQUERÍA\nTIJERA LOCA', 'INTERNET\nLA ARROBA', 'SOMÓ HELADO\nDON FRÍO'];

import { modelo, cargarInstancias } from '../modelos/modelos.js';
import { vestirAvenida } from './comun/ambiente.js';

export default {
  id: 'camino',
  titulo: 'Camino a casa',
  metas: ['Llega antes de las 23:59', 'Que no te choque ningún micro', 'Llega antes de las 23:50'],
  ayuda: { titulo: 'Camino a casa', meta: 'Llega a casa a pie antes de las 23:59.',
    teclas: [['Moverte', 'W A S D'], ['Correr', 'Shift'], ['Saltar', 'Espacio'], ['Girar la cámara', 'Mouse']],
    puntos: ['En los cruces, espera la luz verde: los micros no frenan.', 'Pasa junto a los vecinos que te saludan. Cada uno te ayuda con algo.', 'Los charcos y los tropiezos te hacen más lento.'] },
  hora: '23:40',
  crear(ctx) {
    const { THREE, escena, camara, hud, audio, kit, estado } = ctx;
    const { caja, cilindro, esfera, colision, fusionar, letrero, COLORES } = kit;
    const azar = kit.azar(2412);
    const corto = ctx.reintento, DURACION = SEGUNDOS * ctx.dificultad.tiempo;
    const grupo = (...h) => { const x = new THREE.Group(); if (h.length) x.add(...h); return x; };
    const poner = (padre, o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; padre.add(o); return o; };
    const brillo = (c, intensidad = 1.8) => ({ emisivo: c, intensidad, sombra: false });

    // Tras fusionar por material, une todos los colores lisos en una sola malla con color por vértice.
    const matColores = kit.colores();
    kit.vestir({ asfalto: ['#3d3b47', '#34323e'], baldosa: '#a08a7c', tierra: '#5d4a3a', teja: TEJA, revoque: [...PARED, '#e8c9a0'], madera: [HORCON, '#c08a55'], ladrillo: '#a8603f' });
    function soldar(g) {
      fusionar(g);
      for (const sombra of [true, false]) {
        const ms = g.children.filter((m) => m.isMesh && m.castShadow === sombra && !m.material.map && !m.material.transparent && m.material.emissive.getHex() === 0 && m.material.roughness > 0.5);
        if (ms.length < 2) continue;
        const n = ms.reduce((a, m) => a + m.geometry.attributes.position.count, 0), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), cla = new Uint8Array(n);
        let i = 0;
        for (const m of ms) {
          const a = m.geometry.attributes, c = m.material.color;
          pos.set(a.position.array, i); nor.set(a.normal.array, i); cla.fill(kit.claseDe(m.material), i / 3, (i + a.position.array.length) / 3);
          for (let k = i; k < i + a.position.array.length; k += 3) { col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b; }
          i += a.position.array.length; m.removeFromParent(); m.geometry.dispose();
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('clase', new THREE.BufferAttribute(cla, 1));
        const u = new THREE.Mesh(geo, matColores); u.castShadow = sombra; u.receiveShadow = true; g.add(u);
      }
      return g;
    }

    // ---------- Ambiente ----------
    const { sol } = kit.noche(escena, { arriba: '#27124f', abajo: '#ee7a45', niebla: '#6b3a5c', cerca: 45, lejos: 165, estrellas: 260 });
    sol.color.set('#ffd6bd');
    escena.traverse((o) => { if (o.isHemisphereLight) { o.color.set('#d9b0ff'); o.groundColor.set('#8a5038'); } });

    const jugador = new ctx.Jugador(ctx, { pos: [1.4, PISO, -2], traje: true, camara: { distancia: 7, altura: 3.4 } });
    const choca = (x, y, z, w, h, d) => { const b = colision(x, y, z, w, h, d); jugador.colisiones.push(b); return b; };

    const luzPanda = new THREE.PointLight('#ffb066', 14, 13), luzMeta = new THREE.PointLight('#ffc56e', 60, 24), luzTrineo = new THREE.PointLight('#ff6a2a', 26, 13);
    luzMeta.position.set(0, 4.2, -254); luzTrineo.position.set(-4.2, 2.2, -1.5);
    escena.add(luzPanda, luzMeta, luzTrineo);

    // ---------- Límites ----------
    choca(0, PISO - 1, -124, 60, 1, 320);
    choca(0, 0, 13, 40, 8, 2);
    choca(0, 0, -259, 40, 8, 1.6);
    const muroX = (x0, x1, z0, z1, h = 8) => choca((x0 + x1) / 2, 0, (z0 + z1) / 2, x1 - x0, h, z0 - z1);
    muroX(-14.8, -BORDE, 14, -262);
    muroX(BORDE, 14.8, 14, -158);          // hasta el callejón
    muroX(BORDE, 10.4, -163, -194);        // muro del mural
    muroX(BORDE, 14.8, -198.6, -262);
    muroX(15.2, 20, -157, -200);           // lado de afuera del callejón
    let trancaCallejon = choca(10.1, 0, -160.5, 0.6, 8, 5);

    // ---------- Tramos ----------
    // Lo quieto de cada tramo se fusiona y se esconde cuando queda lejos.
    const tramos = [[14, -45], [-55, -95], [-105, -145], [-155, -200], [-210, -258]].map(([desde, hasta]) => ({ g: grupo(), gente: grupo(), desde, hasta }));
    const tramoDe = (z) => tramos.reduce((a, b) => (Math.abs((b.desde + b.hasta) / 2 - z) < Math.abs((a.desde + a.hasta) / 2 - z) ? b : a)).g;

    // Suelo de toda la ciudad
    const suelo = grupo(caja(240, 0.1, 340, '#5d4a3a', { y: -0.1, z: -124, sombra: false }), caja(14, 0.04, 276, '#3d3b47', { z: -122, sombra: false }));
    for (const s of [-1, 1]) {
      suelo.add(caja(3.4, 0.05, 276, '#a08a7c', { x: s * 8.6, z: -122, sombra: false }));
      for (let z = 12; z > -256; z -= 4) suelo.add(caja(0.22, 0.06, 2, z % 8 ? '#f5f5f2' : '#ffc53d', { x: s * 6.95, z, sombra: false }));
    }
    for (let z = 6; z > -254; z -= 6) suelo.add(caja(0.18, 0.05, 2.4, '#f5f5f2', { z, sombra: false }));
    for (const cz of CRUCES) {
      suelo.add(caja(144, 0.065, MEDIO_CRUCE * 2, '#34323e', { z: cz, sombra: false }), caja(19, 0.075, 1.5, '#a08a7c', { z: cz, sombra: false }));
      for (const s of [-1, 1]) for (let x = -6; x <= 6; x += 1.5) suelo.add(caja(0.8, 0.07, 1.8, '#f5f5f2', { x, z: cz + s * 6.4, sombra: false }));
    }
    escena.add(soldar(suelo));

    // ---------- Casas cruceñas: galería con horcones y techo de teja ----------
    // Frente en z = 0 mirando a +Z, ancho en x.
    let nCasa = 0;
    function casa(w, tienda = null) {
      const k = nCasa++, color = PARED[(k * 5 + 1) % PARED.length], x = grupo();
      x.add(caja(w, 3.3, 6, color, { z: -5.1 }), caja(w, 0.7, 0.12, TEJA[1], { z: -2.06 }), caja(w, 0.14, 2.1, '#a8603f', { z: -1.05 }));
      const n = Math.max(2, Math.round(w / 2.8));
      for (let i = 0; i <= n; i++) {
        const px = -w / 2 + 0.2 + (i * (w - 0.4)) / n;
        x.add(caja(0.26, 2.75, 0.26, HORCON, { x: px, z: -0.25 }), caja(0.8, 0.2, 0.28, HORCON, { x: px, y: 2.5, z: -0.25 }));
        if (i < n && i !== n >> 1 && !tienda) x.add(caja((w - 0.4) / n, 0.1, 0.1, HORCON, { x: px + (w - 0.4) / n / 2, y: 0.85, z: -0.25 }));
      }
      x.add(caja(w, 0.26, 0.3, HORCON, { y: 2.72, z: -0.25 }), caja(w - 0.1, 1.3, 4.4, color, { y: 3.2, z: -4.2 }));
      for (let i = 0; i < 5; i++) x.add(caja(w + 0.3, 0.45, 1.05, TEJA[i % 2], { y: 2.95 + i * 0.36, z: 0.05 - i }), caja(w + 0.3, 0.45, 1.05, TEJA[i % 2], { y: 2.95 + i * 0.36, z: -8.2 + i }));
      for (let i = 0; i * 0.75 < w; i++) { const c = FOCOS[(i + k) % 4]; x.add(caja(0.13, 0.17, 0.13, c, { x: -w / 2 + 0.3 + i * 0.75, y: 2.5 + (i % 2) * 0.12, z: 0.02, ...brillo(c, 2) })); }
      if (tienda) {
        x.add(caja(w * 0.62, 1.7, 0.1, LUZ, { y: 0.95, z: -2.02, ...brillo(LUZ, 0.9) }), caja(w * 0.66, 0.95, 0.6, HORCON, { z: -1.6 }));
        for (let i = 0; i < 9; i++) x.add(caja(0.34, 0.3 + (i % 3) * 0.12, 0.3, FOCOS[(i * 3) % 4], { x: -w * 0.26 + i * w * 0.065, y: 0.95, z: -1.6 }));
        const l = letrero(tienda, { ancho: Math.min(5, w * 0.7), alto: 1.3, color: ['#ffc53d', '#2ee87a', '#ffffff'][k % 3], fondo: ['#7a1f2b', '#161b22', '#1d4f8a'][k % 3], brillo: 0.9 });
        l.position.set(0, 3.1, 0.62); x.add(l);
      } else {
        x.add(caja(1.1, 2.2, 0.12, HORCON, { z: -2.02 }), esfera(0.34, '#2f9e56', { y: 1.6, z: -1.9 }), caja(0.2, 0.2, 0.1, '#d92f3a', { y: 1.3, z: -1.6 }));
        for (const s of [-1, 1]) x.add(
          caja(1.3, 1.2, 0.1, LUZ, { x: s * w * 0.3, y: 1, z: -2.03, ...brillo(LUZ, 0.9) }), caja(0.1, 1.2, 0.14, HORCON, { x: s * w * 0.3, y: 1, z: -2 }),
          caja(0.45, 1.3, 0.1, '#2f7f86', { x: s * w * 0.3 - 0.9, y: 0.95, z: -2 }), caja(0.45, 1.3, 0.1, '#2f7f86', { x: s * w * 0.3 + 0.9, y: 0.95, z: -2 }));
        if (k % 3 === 0) for (let i = 0; i < 6; i++) x.add(caja(0.4, 0.1, 0.8, i % 2 ? '#d92f3a' : '#ffc53d', { x: -w * 0.3 - 1 + i * 0.4, y: 0.75 + Math.abs(i - 2.5) * 0.17, z: -1 })); // hamaca
        if (k % 3 === 1) x.add(poner(grupo(), kit.arbolNavidad(1.9), w * 0.34, 0.14, -1.1).parent);
        if (k % 3 === 2) x.add(caja(0.5, 0.5, 0.5, TEJA[0], { x: w * 0.36, y: 0.14, z: -0.8 }), esfera(0.45, '#2f9e56', { x: w * 0.36, y: 0.95, z: -0.8 }));
      }
      return x;
    }
    function mural(i, tam = 0.3) {
      const x = grupo(), filas = MURALES[i % MURALES.length];
      filas.forEach((fila, f) => [...fila].forEach((c, k) => { if (PINTURA[c]) x.add(caja(tam, tam, 0.08, PINTURA[c], { x: (k - 5) * tam, y: (filas.length - 1 - f) * tam, sombra: false })); }));
      return x;
    }

    let nTienda = 0;
    tramos.forEach((tr, i) => {
      const desde = i ? tr.desde : 13, hasta = i === 4 ? -257 : tr.hasta, largo = desde - hasta, n = Math.round(largo / 9.5), w = largo / n;
      for (const s of [-1, 1]) {
        const fuera = i === 3 && s > 0 ? 5.5 : 0; // junto al callejón las casas van más atrás
        for (let k = 0; k < n; k++) {
          const z = desde - w * (k + 0.5), conTienda = !fuera && (k + (s > 0 ? 1 : 0) + i) % 3 === 1;
          poner(tr.g, casa(w - 0.5, conTienda ? TIENDAS[nTienda++ % TIENDAS.length] : null), s * (BORDE + 0.1 + fuera), 0, z, -s * Math.PI / 2);
          if (k % 2) poner(tr.g, kit.palmera(8 + azar() * 2), s * (19.5 + fuera), 0, z);
        }
        if (i) { // Mural en la pared de la esquina, de frente al que viene corriendo, y casas de la calle que cruza
          poner(tr.g, mural(i + (s > 0 ? 2 : 0)), s * (15 + fuera), 0.2, desde - 0.2);
          poner(tr.g, casa(9), s * (24.5 + fuera), 0, desde - 0.6); poner(tr.g, casa(9, i % 2 ? TIENDAS[nTienda++ % TIENDAS.length] : null), s * (34.5 + fuera), 0, desde - 0.6);
          poner(tr.g, kit.toborochi(6), s * (29.5 + fuera), 0, desde + 0.2);
        }
      }
      // Guirnaldas que cruzan la calle: cada vez más juntas
      for (let z = desde - 4; z > hasta + 2; z -= i === 4 ? 5.5 : 11) tr.g.add(kit.guirnalda([-10, 6.7, z], [10, 6.7, z], 18), caja(0.14, 6.8, 0.14, HORCON, { x: -10, z }), caja(0.14, 6.8, 0.14, HORCON, { x: 10, z }));
    });

    // Árboles y faroles de la vereda, pegados a las casas para no estorbar
    const arbol = (tipo, x, z, alto) => { poner(tramoDe(z), kit[tipo](alto), x, 0, z); choca(x, 0, z, alto * 0.13 + 0.1, 2.6, alto * 0.13 + 0.1); };
    for (const [t, x, z, a] of [['toborochi', -9, -9, 5.6], ['palmera', 9.2, -11, 6], ['palmera', -9.2, -30, 6.5], ['toborochi', 9, -40, 5.4], ['palmera', -9.2, -58, 6], ['toborochi', 9, -78, 5.4], ['palmera', 9.2, -92, 6.4],
      ['toborochi', -9, -107.5, 5.6], ['palmera', 9.2, -109, 6], ['palmera', -9.2, -157.5, 6], ['toborochi', -9, -186, 5.4], ['toborochi', 9, -213, 5.8], ['palmera', -9.2, -222, 6.4], ['palmera', 9.2, -243, 6.2], ['toborochi', -9, -249, 5.8]]) arbol(t, x, z, a);
    for (const [x, z] of [[-7.6, -4], [7.6, -28], [-7.6, -43], [7.6, -57], [-7.6, -76], [-7.6, -94], [7.6, -144], [-7.6, -170], [7.6, -211], [-7.6, -232], [7.6, -250]]) {
      const s = Math.sign(x);
      poner(tramoDe(z), grupo(caja(0.18, 5, 0.18, '#4a5563'), caja(1.5, 0.12, 0.14, '#4a5563', { x: -s * 0.7, y: 4.9 }), caja(0.6, 0.16, 0.34, LUZ, { x: -s * 1.3, y: 4.74, ...brillo(LUZ, 2.2) })), x, 0, z);
      choca(x, 0, z, 0.24, 5, 0.24);
    }

    // ---------- Obstáculos ----------
    function puesto(x, z, k) {
      const a = k % 2 ? '#d92f3a' : '#2f9e56', p = grupo(caja(3.1, 0.95, 1.5, HORCON), caja(3.2, 0.08, 1.7, COLORES.madera, { y: 0.95 }));
      for (const s of [-1, 1]) for (const d of [-0.9, 0.9]) p.add(caja(0.12, 2.3, 0.12, HORCON, { x: s * 1.5, z: d }));
      for (let i = 0; i < 6; i++) p.add(caja(0.55, 0.12, 2.3, i % 2 ? '#f5f5f2' : a, { x: -1.375 + i * 0.55, y: 2.3 }), caja(0.55, 0.3, 0.08, i % 2 ? '#f5f5f2' : a, { x: -1.375 + i * 0.55, y: 2.05, z: 1.15 }), caja(0.12, 0.16, 0.12, FOCOS[i % 4], { x: -1.375 + i * 0.55, y: 1.88, z: 1.15, ...brillo(FOCOS[i % 4], 2) }));
      if (k % 3 === 0) for (let i = 0; i < 4; i++) p.add(esfera(0.2, FOCOS[i], { x: -1.1 + i * 0.7, y: 1.25, z: 0.3 }));
      else if (k % 3 === 1) for (let i = 0; i < 3; i++) p.add(poner(grupo(), kit.arbolNavidad(0.9), -1 + i, 1.03, 0).parent);
      else for (let i = 0; i < 8; i++) p.add(caja(0.28, 0.16, 0.28, i % 2 ? '#f0c75a' : '#f2d2a0', { x: -1.2 + (i % 4) * 0.8, y: 1.03, z: i < 4 ? 0.35 : -0.2 }));
      poner(tramoDe(z), p, x, 0, z);
      choca(x, 0, z, 3.2, 2.4, 2);
    }
    // De x0 a x1. Bajo y saltable.
    function tablon(x0, x1, z) {
      const w = x1 - x0, p = grupo(caja(w, 0.14, 0.45, COLORES.madera, { y: 0.44 }));
      for (let i = 0; i <= Math.round(w / 2.5); i++) p.add(caja(0.4, 0.44, 0.4, NARANJA, { x: -w / 2 + 0.25 + (i * (w - 0.5)) / Math.round(w / 2.5) }));
      for (const s of [-1, 1]) p.add(caja(0.22, 0.22, 0.22, '#ffc53d', { x: s * (w / 2 - 0.2), y: 0.58, ...brillo('#ffc53d', 2.4) }));
      poner(tramoDe(z), p, (x0 + x1) / 2, 0, z); choca((x0 + x1) / 2, 0, z, w, 0.58, 0.45);
    }
    // Más alta que el tablón, también se salta.
    function valla(x0, x1, z) {
      const w = x1 - x0, n = Math.round(w / 0.8), p = grupo();
      for (let i = 0; i < n; i++) p.add(caja(w / n, 0.34, 0.1, i % 2 ? '#f5f5f2' : NARANJA, { x: x0 + (w * (i + 0.5)) / n, y: 0.7 }), caja(w / n, 0.24, 0.1, i % 2 ? NARANJA : '#f5f5f2', { x: x0 + (w * (i + 0.5)) / n, y: 0.3 }));
      for (let i = 0; i <= Math.round(w / 3); i++) p.add(caja(0.12, 1.05, 0.4, '#4a5563', { x: x0 + 0.1 + (i * (w - 0.2)) / Math.round(w / 3) }));
      for (const x of [x0 + 0.15, x1 - 0.15]) p.add(caja(0.24, 0.24, 0.24, NARANJA, { x, y: 1.05, ...brillo(NARANJA, 2.6) }));
      poner(tramoDe(z), p, 0, 0, z); choca((x0 + x1) / 2, 0, z, w, 1.05, 0.4);
    }
    // Malla de obra: no se salta, hay que rodearla.
    function malla(x0, x1, z) {
      const w = x1 - x0, p = grupo(caja(w, 1.9, 0.08, '#3f9b6c', { x: (x0 + x1) / 2, y: 0.25 }), caja(w, 0.2, 0.14, '#f5f5f2', { x: (x0 + x1) / 2, y: 2.15 }), caja(w, 0.2, 0.14, NARANJA, { x: (x0 + x1) / 2, y: 1.15 }));
      for (let i = 0; i <= Math.round(w / 2.6); i++) p.add(caja(0.16, 2.4, 0.16, '#4a5563', { x: x0 + 0.1 + (i * (w - 0.2)) / Math.round(w / 2.6) }));
      for (const x of [x0 + 0.15, x1 - 0.15]) p.add(caja(0.28, 0.28, 0.28, NARANJA, { x, y: 2.4, ...brillo(NARANJA, 2.8) }));
      poner(tramoDe(z), p, 0, 0, z); choca((x0 + x1) / 2, 0, z, w, 2.4, 0.3);
    }
    function auto(x, z, color) {
      const p = grupo(caja(1.9, 0.7, 4.2, color, { y: 0.35 }), caja(1.7, 0.65, 2.2, '#2a3140', { y: 1.02, z: -0.2 }), caja(1.74, 0.1, 2.3, color, { y: 1.62, z: -0.2 }), kit.regalo('#d92f3a', '#ffc53d', 0.8));
      p.children[3].position.set(0, 1.72, -0.2);
      for (const s of [-1, 1]) { p.add(caja(0.35, 0.18, 0.06, '#d92f3a', { x: s * 0.65, y: 0.72, z: 2.1, ...brillo('#d92f3a', 1.8) })); for (const d of [-1.3, 1.3]) p.add(caja(0.24, 0.66, 0.66, '#161b22', { x: s * 0.86, z: d })); }
      poner(tramoDe(z), p, x, 0, z); choca(x, 0, z, 1.96, 1.7, 4.2);
    }
    function mesa(x, z, w) {
      const p = grupo(caja(w, 0.1, 1.3, '#f5f5f2', { y: 0.82 }), caja(w, 0.35, 1.34, '#d92f3a', { y: 0.5 }), caja(w - 0.4, 0.5, 1, HORCON));
      for (let i = 0; i < w * 1.4; i++) p.add(caja(0.3, 0.1 + (i % 3) * 0.1, 0.3, ['#f0c75a', '#2f9e56', '#b5532f'][i % 3], { x: -w / 2 + 0.4 + i * 0.7, y: 0.92, z: i % 2 ? 0.3 : -0.3 }));
      poner(tramoDe(z), p, x, 0, z); choca(x, 0, z, w, 0.95, 1.34);
    }

    // Tramo 1: para agarrar ritmo
    puesto(-5, -13, 0); auto(5.6, -14, '#2f7f86');
    tablon(-BORDE, 3, -22); valla(-3, BORDE, -32);
    // Tramo 2: mercadito
    puesto(-8.1, -63, 1); puesto(-4.8, -63, 2); puesto(5, -63, 3); puesto(8.2, -63, 4);
    puesto(8.15, -73, 5); puesto(4.8, -73, 6); puesto(1.45, -73, 7);
    puesto(-8.15, -83, 8); puesto(-4.8, -83, 9); puesto(-1.45, -83, 10); tablon(5.2, BORDE, -86);
    // Tramo 4: la obra que nunca se termina
    malla(-BORDE, 5.2, -166); malla(-5.2, BORDE, -174); malla(-BORDE, 5.2, -182); malla(-5.2, BORDE, -190);
    for (const [x, z] of [[-6.5, -169.8], [6.5, -178], [-6.5, -186]]) {
      poner(tramoDe(z), grupo(caja(3, 0.45, 2.2, '#c9a56b'), caja(2, 0.45, 1.4, '#d8b67e', { y: 0.45 }), caja(1, 0.4, 0.7, '#c9a56b', { y: 0.9 })), x, 0, z);
      choca(x, 0, z, 3, 0.45, 2.2); choca(x, 0.45, z, 2, 0.45, 1.4);
    }
    const cartelObra = letrero('OBRA EN CONSTRUCCIÓN\nENTREGA: 1998', { ancho: 5, alto: 1.3, color: '#161b22', fondo: '#ffc53d', brillo: 0.6 });
    poner(tramos[3].g, cartelObra, -2, 0.75, -165.85);
    // Tramo 5: la cuadra
    mesa(-1, -220, 5); tablon(-BORDE, 1.5, -229); valla(-2, BORDE, -238); auto(-5.8, -246, '#e9a06b');

    // Tramo 3: la feria llena de cajas de regalos
    const FERIA = [[-112, -5], [-119, 4.5], [-126, -2.5], [-133, 5.5], [-140, -4]];
    const papel = ['#d92f3a', '#2f9e56', '#2f6fe0', '#f08fb8', '#8a4fd0'], cinta = ['#ffc53d', '#f5f5f2'];
    FERIA.forEach(([z, hueco], f) => {
      for (let i = 0; i < 16; i++) {
        const x = -9.15 + i * 1.22;
        if (Math.abs(x - hueco) < 2.25) continue;
        const dz = (azar() - 0.5) * 0.5, alto = azar() < 0.4 ? 2 : 1;
        for (let k = 0; k < alto; k++) poner(tramos[2].g, kit.regalo(papel[(i + f * 2 + k) % 5], cinta[(i + k) % 2], k ? 0.95 : 1.12), x, k * 0.97, z + dz, k ? 0.3 : 0);
        choca(x, 0, z + dz, 1.22, alto === 2 ? 1.8 : 0.95, 1.2);
      }
    });
    const arco = grupo(caja(0.5, 5.2, 0.5, '#d92f3a', { x: -9.4 }), caja(0.5, 5.2, 0.5, '#d92f3a', { x: 9.4 }), caja(19.3, 0.5, 0.5, '#d92f3a', { y: 5 }));
    const cartelFeria = letrero('FERIA NAVIDEÑA DEL 4.º ANILLO', { ancho: 11, alto: 1.3, color: '#ffc53d', fondo: '#7a1f2b', brillo: 1.1 }); cartelFeria.position.set(0, 5.5, 0.3); arco.add(cartelFeria);
    poner(tramos[2].g, arco, 0, 0, -107);
    choca(-9.55, 0, -107, 0.5, 5, 0.5); choca(9.55, 0, -107, 0.5, 5, 0.5);
    poner(tramos[2].g, kit.arbolNavidad(4.6), -8.2, 0, -122.6); choca(-8.6, 0, -122.6, 2.4, 4, 2);

    // Charcos: frenan mientras se pisan
    const charcos = [[-5.6, -35, 5, 3.4], [0, -66.5, 4.6, 3], [-6, -76.5, 5, 3], [4, -89, 4.4, 2.6], [-1, -115.5, 5, 2.6], [1, -136.5, 5, 2.6], [7.2, -170, 4, 3], [-7.4, -178, 3.6, 3], [7.2, -186, 4, 3], [4.5, -226, 5, 3], [-5.5, -234, 4.6, 3]];
    for (const [x, z, w, d] of charcos) {
      const o = { rugosidad: 0.12, sombra: false };
      tramoDe(z).add(caja(w, 0.085, d * 0.66, '#4a6096', { x, z, ...o }), caja(w * 0.7, 0.085, d, '#4a6096', { x, z, ...o }), caja(w * 0.3, 0.095, 0.12, '#ffd9b0', { x: x - w * 0.15, z: z - d * 0.18, ...o }));
    }

    // ---------- Callejón ----------
    const cal = tramos[3].g, revoque = '#e8c9a0';
    for (const [z0, z1] of [[-155.6, -158], [-163, -194], [-198.6, -200]]) cal.add(caja(0.6, 2.9, z0 - z1, revoque, { x: 10.1, z: (z0 + z1) / 2 }), caja(0.8, 0.2, z0 - z1, TEJA[0], { x: 10.1, y: 2.9, z: (z0 + z1) / 2 }));
    cal.add(caja(5, 2.9, 0.5, revoque, { x: 12.8, z: -157.4 }), caja(5, 2.9, 0.5, revoque, { x: 12.8, z: -199.4 }), caja(4.8, 0.05, 42, '#a8603f', { x: 12.8, z: -178.5, sombra: false }));
    choca(12.8, 0, -157.4, 5, 8, 1); choca(12.8, 0, -199.4, 5, 8, 1);
    [2, 0, 1].forEach((m, i) => { const p = mural(m, 0.24); p.position.set(9.76, 0.25, -168 - i * 9); p.rotation.y = -Math.PI / 2; cal.add(p); });
    for (let z = -164; z > -196; z -= 5) {
      cal.add(kit.guirnalda([10.4, 3.6, z], [15.2, 3.6, z - 2], 7));
      for (let i = 0; i < 4; i++) cal.add(caja(0.7, 0.8, 0.05, ['#f5f5f2', '#2ee87a', '#d92f3a', '#4db4ff'][(i - z) & 3], { x: 11.2 + i, y: 2.55, z: z - 2.6 }));
    }
    const puerta = grupo(fusionar(grupo(caja(0.18, 2.6, 4.9, HORCON, { z: -2.45, y: 0.1 }), caja(0.26, 0.2, 4.9, COLORES.madera, { z: -2.45, y: 0.6 }), caja(0.26, 0.2, 4.9, COLORES.madera, { z: -2.45, y: 2 }))));
    puerta.position.set(10, 0, -158.05); escena.add(puerta);
    const cartelAtajo = letrero('ATAJO', { ancho: 2.4, alto: 0.8, color: '#2ee87a', fondo: '#161b22' }); poner(cal, cartelAtajo, 9.4, 3.2, -157.9);

    // ---------- La casa ----------
    const fin = tramos[4].g;
    for (const s of [-1, 1]) {
      fin.add(caja(7.9, 1.7, 0.6, '#f2d2a0', { x: s * 6.05, z: -258 }), caja(7.9, 0.7, 0.8, '#2f9e56', { x: s * 6.05, y: 1.7, z: -258 }), caja(0.8, 4, 0.8, '#f5f5f2', { x: s * 2.3, z: -258 }), caja(1, 0.3, 1, TEJA[0], { x: s * 2.3, y: 4, z: -258 }),
        caja(0.4, 0.5, 0.4, LUZ, { x: s * 2.3, y: 4.3, z: -258, ...brillo(LUZ, 2.6) }), kit.guirnalda([s * 2.3, 4, -257.5], [s * 9.8, 3.4, -257.5], 14));
      for (let i = 0; i < 4; i++) fin.add(caja(0.1, 2.6, 0.1, COLORES.dorado, { x: s * 1.85, z: -258.4 - i * 0.45 }));
      for (let i = 0; i < 7; i++) fin.add(caja(0.16, 0.2, 0.16, FOCOS[i % 4], { x: s * 1.86, y: 0.4 + i * 0.55, z: -257.55, ...brillo(FOCOS[i % 4], 2.4) }));
      poner(fin, kit.regalo(s > 0 ? '#2f6fe0' : '#d92f3a', '#ffc53d', 0.8), s * 3.4, 0, -256.9);
    }
    fin.add(caja(5.6, 0.5, 0.6, '#f5f5f2', { y: 4.6, z: -258 }), caja(1.5, 0.45, 0.4, COLORES.dorado, { y: 5.75, z: -258, ...brillo(COLORES.dorado, 2.6) }), caja(0.45, 1.5, 0.4, COLORES.dorado, { y: 5.2, z: -258, ...brillo(COLORES.dorado, 2.6) }));
    poner(fin, letrero('FAMILIA PANDA', { ancho: 3.6, alto: 0.6, color: '#ffc53d', fondo: '#7a1f2b' }), 0, 3.95, -257.6);
    poner(fin, casa(19), 0, 0, -265); poner(fin, kit.arbolNavidad(4.2), -5.4, 0, -261.4); poner(fin, kit.toborochi(6.5), 6.4, 0, -261.6);

    vestirAvenida(ctx, { tramos, tramoDe, borde: BORDE });

    // ---------- Vecinos ----------
    // Quita lo invisible y une las piezas de cada articulación: se ve igual y cuesta un tercio.
    function aligerar(p, total = false) {
      const ocultos = [], grupos = [];
      p.grupo.traverse((o) => { if (!o.visible) ocultos.push(o); });
      ocultos.forEach((o) => { o.traverse((h) => h.geometry?.dispose()); o.removeFromParent(); });
      if (total) { soldar(p.grupo); return p; }
      p.grupo.traverse((o) => { if (o.isGroup) grupos.push(o); });
      for (const o of grupos) {
        const piezas = o.children.filter((h) => h.isMesh);
        if (piezas.length > 1) { const u = grupo(...piezas); o.add(u); soldar(u); }
      }
      return p;
    }
    const ropa = [['#ffc53d', '#d92f3a'], ['#f08fb8', null], ['#2f6fe0', '#f0c75a'], ['#d92f3a', null], ['#f5f5f2', '#2f9e56']];
    // Público en las galerías: saltan de alegría cuando pasa Panda
    const publico = (t, x, z, k) => {
      const p = ctx.crearPanda({ sudadera: ropa[k % 5][0], orejas: '#161b22', sombrero: ropa[k % 5][1], escala: k % 3 === 2 ? 0.7 : 1 });
      for (let i = 0; i < 30; i++) p.animar(k % 2 ? 'celebrar' : 'quieto', 0.03);
      aligerar(p, true); poner(tramos[t].gente, p.grupo, x, 0.14, z, -Math.sign(x) * (1.2 + 0.3 * (k % 2)));
    };
    [[0, -10.9, -8], [0, 10.9, -20], [0, -10.9, -36], [1, 10.9, -60], [1, -10.9, -70], [1, 10.9, -84], [2, -10.9, -116], [2, 10.9, -123], [2, -10.9, -131], [3, -10.9, -163], [3, -10.9, -179], [3, -10.9, -194],
      [4, 10.9, -217], [4, 10.9, -219], [4, -10.9, -225], [4, -10.9, -240], [4, 10.9, -247]].forEach(([t, x, z], k) => publico(t, x, z, k));

    for (const tr of tramos) { soldar(tr.g); soldar(tr.gente); escena.add(tr.g, tr.gente); }

    const muchos = (estado?.regalos ?? 0) >= REGALOS_ALTO, cuantos = estado?.regalos ?? 0;
    const vecino = (nombre, x, z, opc, saludo, ayuda, efecto) => {
      const p = aligerar(ctx.crearPanda(opc)); poner(escena, p.grupo, x, PISO, z);
      return { nombre, x, z, p, saludo, ayuda, efecto, saludado: false, listo: false };
    };
    let turbo = 0, turboMax = 1, botas = false, abriendo = false;
    const darTurbo = (s) => { turbo = turboMax = s; };
    const vecinos = [
      vecino('Doña Chabela', 5.4, -25.5, { sudadera: '#f08fb8', orejas: '#161b22', delantal: '#d92f3a', lentes: true }, '¡Panda Claus! ¡Vení por tu cuñapé, que está calientito!', 'Cuñapé recién salido: ¡corres más rápido!', () => darTurbo(6)),
      vecino('Don Lucho', 2.6, -91.5, { sudadera: '#ffc53d', orejas: '#161b22', sombrero: '#2f6fe0' }, muchos ? `¡${cuantos} regalos repartiste, pariente! ¡Yo te paro los micros!` : '¡Ese es el del regalo! ¡Vení, yo te paro los micros!', '¡Alto ahí, micreros! ¡Pasa Panda Claus!', () => { cruces[1].detenido = 10; }),
      vecino('Pelusa', -1.4, -129.6, { sudadera: '#8a4fd0', orejas: '#f08fb8', escala: 0.75 }, '¡Me trajiste la bici! ¡Tomá mis botas de goma!', 'Botas de goma: los charcos ya no te frenan.', () => { botas = true; }),
      vecino('Doña Nely', 6.4, -160.4, { sudadera: '#2f9e56', orejas: '#161b22', delantal: '#ffc53d', sombrero: '#f0c75a' }, '¡Hijo, esa obra no acaba nunca! ¡Vení por mi callejón!', '¡Atajo abierto! Métete por la derecha.', () => { abriendo = true; const c = jugador.colisiones, i = c.indexOf(trancaCallejon); if (i >= 0) c.splice(i, 1); trancaCallejon = null; }),
      vecino('Don Ciro', 1.6, -214, { sudadera: '#e9a06b', orejas: '#161b22', delantal: '#f5f5f2', sombrero: '#d92f3a' }, muchos ? '¡Toda la cuadra tiene regalo gracias a vos! ¡Un cuñapé más!' : '¡Ya casito llegás, Panda! ¡Un cuñapé más!', 'Último cuñapé: ¡directo a la cena!', () => darTurbo(7))
    ];

    // ---------- Micros ----------
    const VUELTA = 66, SEPARA = 36, LARGO = 8, ANCHO = 2.5;
    const cruces = CRUCES.map((z, i) => ({ z, detenido: 0, avisado: false, carriles: (i ? [1, -1] : [1]).map((dir, c) => ({ dir, z: z + (i ? (c ? -2.7 : 2.7) : 0), v: [8, 8.5, 9, 9][i], s: [0, 1, 2].map((k) => -VUELTA + 6 + k * 44 + c * 4) })) }));
    const totalMicros = cruces.reduce((a, c) => a + c.carriles.reduce((b, l) => b + l.s.length, 0), 0);
    const molde = grupo(
      caja(LARGO, 1.15, ANCHO, '#fffffe', { y: 0.45 }), caja(LARGO, 0.35, ANCHO, '#fffffe', { y: 2.6 }), caja(LARGO + 0.04, 0.22, ANCHO + 0.04, '#f5f5f2', { y: 1.05 }), caja(LARGO - 0.2, 1.05, ANCHO - 0.16, LUZ, { y: 1.58, ...brillo(LUZ, 0.75) }),
      caja(4, 0.3, 1.4, '#f5f5f2', { x: -0.6, y: 2.95 }), caja(0.12, 0.5, 2.1, '#161b22', { x: 4.02, y: 0.5 }));
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) molde.add(caja(0.16, 1.05, 0.12, '#fffffe', { x: -3.9 + i * 1.56, y: 1.58, z: s * 1.19 }), caja(0.42, 0.55, 0.06, '#161b22', { x: -3.1 + i * 1.3, y: 1.58, z: s * 1.18 }));
    for (const s of [-1, 1]) {
      for (const x of [-2.5, 2.6]) molde.add(caja(0.95, 0.95, 0.3, '#161b22', { x, z: s * 1.14 }));
      molde.add(caja(0.12, 0.34, 0.5, '#fff3cf', { x: 4.05, y: 0.72, z: s * 0.85, ...brillo('#fff3cf', 3) }), caja(0.1, 0.3, 0.3, '#d92f3a', { x: -4.02, y: 0.8, z: s * 1, ...brillo('#d92f3a', 2) }));
    }
    const rumbo = letrero('4.º ANILLO', { ancho: 2.6, alto: 0.42, color: '#ffc53d', fondo: '#161b22' }), rumbo2 = new THREE.Mesh(rumbo.geometry.clone(), rumbo.material);
    rumbo.position.set(0, 2.57, 1.27); rumbo2.position.set(0, 2.57, -1.27); rumbo2.rotation.y = Math.PI; molde.add(rumbo, rumbo2);
    const faro = new THREE.Mesh(new THREE.BoxGeometry(8, 0.02, 2.3).translate(8, 0.1, 0), new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending }));
    faro.castShadow = false; molde.add(faro);
    fusionar(molde);
    const copias = molde.children.map((m) => {
      const c = new THREE.InstancedMesh(m.geometry, m.material, totalMicros);
      c.castShadow = m.castShadow && m.material !== faro.material; c.receiveShadow = m.material !== faro.material; c.frustumCulled = false;
      if (m.material === kit.mat('#fffffe')) for (let i = 0; i < totalMicros; i++) c.setColorAt(i, new THREE.Color(MICROS[i % MICROS.length]));
      escena.add(c); return c;
    });
    // Con micro.glb se cambian las mallas; el choque sigue siendo LARGO x ANCHO. Se conserva el haz de los faros.
    cargarInstancias('micro', totalMicros).then((nuevas) => {
      if (!nuevas) return;
      for (const c of copias) if (c.material !== faro.material) c.visible = false;
      escena.add(...nuevas); copias.push(...nuevas);
    });
    const marca = new THREE.Object3D();
    const bocina = letrero('¡PIII!', { ancho: 2.6, alto: 1, color: '#ffc53d', fondo: null, brillo: 1.6 }); bocina.visible = false; escena.add(bocina);
    // Semáforo para peatones a los dos lados del cruce
    for (const c of cruces) {
      const postes = grupo(), foco = (color, y) => { const x = grupo(); for (const s of [-1, 1]) x.add(caja(0.42, 0.42, 0.1, color, { x: s * 7.9, y, z: 0.26, ...brillo(color, 3) })); return fusionar(x); };
      for (const s of [-1, 1]) { postes.add(caja(0.16, 2.6, 0.16, '#4a5563', { x: s * 7.9 }), caja(0.62, 1.2, 0.4, '#161b22', { x: s * 7.9, y: 2.5 })); choca(s * 7.9, 0, c.z - 6, 0.2, 3.6, 0.2); }
      fusionar(postes); c.rojo = foco('#ff3b45', 3.15); c.verde = foco('#2ee87a', 2.6);
      const x = grupo(postes, c.rojo, c.verde); x.position.z = c.z - 6; escena.add(x);
    }

    let golpeEn = 0, bocinaEn = 0;
    function moverMicros(dt) {
      let n = 0, cerca = null, mejor = 9;
      const p = jugador.pos;
      for (const c of cruces) {
        c.detenido = Math.max(0, c.detenido - dt);
        let peligro = false;
        const enCruce = Math.abs(p.z - c.z) < 11;
        for (const l of c.carriles) {
          for (let i = 0; i < l.s.length; i++) {
            const s = l.s[i]; let tope = Infinity, minimo = Infinity;
            for (let k = 0; k < l.s.length; k++) if (k !== i) { if (l.s[k] > s) tope = Math.min(tope, l.s[k] - SEPARA); minimo = Math.min(minimo, l.s[k]); }
            if (c.detenido > 0 && s <= -15) tope = Math.min(tope, -15);
            let nuevo = Math.max(s, Math.min(s + l.v * dt, tope));
            if (nuevo > VUELTA) nuevo = Math.min(-VUELTA, minimo - SEPARA);
            l.s[i] = nuevo;
            const x = nuevo * l.dir, d = (p.x - x) * l.dir; // d > 0: el micro todavía no llega a Panda
            const parado = nuevo === s;
            marca.position.set(x, 0.04 + (parado ? 0 : Math.abs(Math.sin(nuevo * 1.3)) * 0.05), l.z); marca.rotation.y = l.dir > 0 ? 0 : Math.PI; marca.updateMatrix();
            for (const m of copias) m.setMatrixAt(n, marca.matrix);
            n++;
            if (parado || !enCruce) continue;
            // Rojo si, arrancando ahora mismo, Panda y el micro llegarían juntos al carril
            const falta = p.z - l.z, t0 = Math.max(0, (falta - 1.8) / 8.5), t1 = (falta + 1.8) / 8.5 + 0.6;
            if (falta > -1.8 && d - l.v * t0 > -6 && d - l.v * t1 < 6) peligro = true;
            if (d > 0 && d < 4.4 + l.v * 1.3 && Math.abs(p.z - l.z) < 5 && d / l.v < mejor) { mejor = d / l.v; cerca = marca; bocina.position.set(x, 3.3, l.z); }
            if (golpeEn <= 0 && corriendo && Math.abs(d) < LARGO / 2 + 0.4 && Math.abs(p.z - l.z) < ANCHO / 2 + 0.35 && p.y < 2.9) {
              golpeEn = 1.3;
              jugador.empujar(l.dir * 5, 5, p.z >= l.z ? 8 : -8);
              audio.efecto('choque'); audio.efecto('golpe');
              kit.estallido(escena, p, COLORES.dorado, 16, 4);
              hud.aviso(['¡Uy! ¡Mire por dónde va, Papá Noel!', '¡Subí o bajá, pero no te quedés ahí!', 'El micro ni frenó. Clásico.'][golpes++ % 3], 2); hud.destello(); pasado += 3 * (ctx.dificultad.golpe - 1);
            }
          }
        }
        c.rojo.visible = peligro; c.verde.visible = !peligro;
        if (!c.avisado && corriendo && p.z < c.z + 17) { c.avisado = true; if (c === cruces[0]) hud.aviso('¡Cruce de micros! Espera la luz verde y pasa.', 3); }
      }
      for (const m of copias) m.instanceMatrix.needsUpdate = true;
      bocina.visible = !!cerca && corriendo;
      if (bocina.visible) { const e = 1 + Math.sin(reloj * 26) * 0.12; bocina.scale.set(e, e, 1); if (bocinaEn <= 0) { bocinaEn = 2.6; audio.efecto('alarma'); } }
      golpeEn -= dt; bocinaEn -= dt;
    }

    // ---------- Conos: salen volando ----------
    const conos = [[-1.5, -38.5], [1, -39.5], [3.5, -40.5], [-6, -57], [6, -57.5], [-3, -68.5], [2, -78.5], [6.5, -79.5], [7.6, -154.8 - 3], [-1, -161], [-3.5, -161.5], [1.5, -161.5], [0, -170], [2, -178.5], [0, -186.5], [3.8, -233], [5.8, -233.4], [-3, -243], [2.5, -248]].map(([x, z]) => ({ x, y: PISO, z, vx: 0, vy: 0, vz: 0, giro: 0, suelto: 0 }));
    const moldeCono = fusionar(grupo(caja(0.56, 0.07, 0.56, NARANJA), caja(0.38, 0.24, 0.38, NARANJA, { y: 0.07 }), caja(0.28, 0.18, 0.28, '#f5f5f2', { y: 0.31 }), caja(0.18, 0.26, 0.18, NARANJA, { y: 0.49 })));
    const copiasCono = moldeCono.children.map((m) => { const c = new THREE.InstancedMesh(m.geometry, m.material, conos.length); c.castShadow = true; c.frustumCulled = false; escena.add(c); return c; });
    const pintarCono = (c, i) => { marca.position.set(c.x, c.y, c.z); marca.rotation.set(c.giro, c.giro * 0.6, 0); marca.updateMatrix(); for (const m of copiasCono) { m.setMatrixAt(i, marca.matrix); m.instanceMatrix.needsUpdate = true; } marca.rotation.set(0, 0, 0); };
    conos.forEach(pintarCono);
    let tropiezo = 0;
    function moverConos(dt) {
      const p = jugador.pos;
      for (let i = 0; i < conos.length; i++) {
        const c = conos[i];
        if (!c.suelto) {
          if (p.y < 0.6 && Math.abs(p.x - c.x) < 0.65 && Math.abs(p.z - c.z) < 0.65) {
            c.suelto = 1; c.vx = jugador.vel.x * 0.7 + (c.x - p.x) * 5; c.vz = jugador.vel.z * 1.1; c.vy = 6;
            tropiezo = 0.4; audio.efecto('golpe');
          }
        } else if (c.suelto < 2) {
          c.vy -= 18 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.giro += dt * 11;
          if (c.y < 0.2) { c.y = 0.2; c.giro = Math.PI / 2; c.suelto = 2; }
          pintarCono(c, i);
        }
      }
    }

    // ---------- Trineo estrellado, humo y parabas ----------
    const trineoRoto = modelo('trineo', kit.trineo()); trineoRoto.rotation.set(0.2, 0.7, 0.32); trineoRoto.position.y = 0.05;
    const choqueT = grupo(caja(0.8, 0.8, 0.8, '#d92f3a', { x: 2.3, z: 1.4 }), caja(0.12, 0.12, 1.6, COLORES.dorado, { x: 1.7, y: 0.05, z: -1 }));
    for (let i = 0; i < 6; i++) choqueT.add(caja(1.6 - i * 0.12, 0.09, 1.7, '#211d28', { x: 0.4 + (i % 2) * 0.2, z: 1 + i * 1.4, sombra: false }));
    for (let i = 0; i < 5; i++) choqueT.add(caja(0.25, 0.3, 0.25, NARANJA, { x: -0.5 + i * 0.25, y: 0.9 + (i % 2) * 0.2, z: -0.4, ...brillo(NARANJA, 2.5) }));
    soldar(choqueT); choqueT.add(trineoRoto); poner(escena, choqueT, -4.2, 0, 1); choca(-4.2, 0, 1, 2.8, 1.7, 3);
    const parabas = [[-1.5, -0.4, 0.9], [-1.9, -3.4, 2.3]].map(([x, z, r]) => { const p = kit.paraba(); p.rotation.set(0, r, 0.16); p.position.set(x, 0.12, z); escena.add(p); return p; });
    const humo = new THREE.InstancedMesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), new THREE.MeshStandardMaterial({ color: '#4d4658', transparent: true, opacity: 0.55, roughness: 1 }), 16);
    humo.frustumCulled = false; escena.add(humo);
    function moverHumo(t) {
      humo.visible = jugador.pos.z > -50;
      if (!humo.visible) return;
      for (let i = 0; i < 16; i++) {
        const f = (t * 0.22 + i / 16) % 1;
        marca.position.set(-4.2 + Math.sin(i * 2.4 + t * 0.6) * f * 1.1 + f * 1.2, 1.2 + f * 7.5, 0.8 + Math.cos(i * 1.7) * f);
        marca.rotation.set(f * 3, i, 0); marca.scale.setScalar(0.35 + Math.sin(f * Math.PI) * 1.5); marca.updateMatrix(); humo.setMatrixAt(i, marca.matrix);
      }
      marca.rotation.set(0, 0, 0); marca.scale.setScalar(1); humo.instanceMatrix.needsUpdate = true;
    }

    // ---------- Cohetillos lejanos ----------
    const BOMBAS = 7, CHISPAS = 40, posC = new Float32Array(BOMBAS * CHISPAS * 3).fill(-999), colC = new Float32Array(posC.length), velC = new Float32Array(posC.length), edad = new Float32Array(BOMBAS).fill(9);
    const geoC = new THREE.BufferGeometry(); geoC.setAttribute('position', new THREE.BufferAttribute(posC, 3)); geoC.setAttribute('color', new THREE.BufferAttribute(colC, 3));
    const cielo = new THREE.Points(geoC, new THREE.PointsMaterial({ size: 5, sizeAttenuation: false, vertexColors: true, fog: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    cielo.frustumCulled = false; escena.add(cielo);
    const tonos = FOCOS.concat('#f08fb8', '#ffffff').map((c) => new THREE.Color(c)); let proximo = 2, sonido = 0;
    function cohetillos(dt, avance) {
      proximo -= dt; sonido -= dt;
      if (proximo <= 0) {
        proximo = (4.2 - 3.6 * avance) * (0.6 + azar() * 0.8);
        let b = 0; for (let i = 1; i < BOMBAS; i++) if (edad[i] > edad[b]) b = i;
        edad[b] = 0;
        const x = (azar() - 0.5) * 170, y = 34 + azar() * 34, z = jugador.pos.z - 95 - azar() * 60, c = tonos[(azar() * tonos.length) | 0], f = 9 + azar() * 7;
        for (let i = 0; i < CHISPAS; i++) {
          const k = (b * CHISPAS + i) * 3, u = azar() * 6.283, v = azar() * 2 - 1, r = Math.sqrt(1 - v * v) * f;
          posC[k] = x; posC[k + 1] = y; posC[k + 2] = z; velC[k] = Math.cos(u) * r; velC[k + 1] = v * f; velC[k + 2] = Math.sin(u) * r;
          colC[k] = c.r; colC[k + 1] = c.g; colC[k + 2] = c.b;
        }
        geoC.attributes.color.needsUpdate = true;
        if (sonido <= 0 && corriendo) { sonido = 3.5 - 2 * avance; audio.efecto('cohete'); }
      }
      for (let b = 0; b < BOMBAS; b++) {
        if (edad[b] > 2.2) continue;
        edad[b] += dt;
        const freno = Math.max(0, 1 - 1.3 * dt), apaga = Math.max(0, 1 - 1.1 * dt), muerta = edad[b] > 2.2;
        for (let i = 0; i < CHISPAS; i++) {
          const k = (b * CHISPAS + i) * 3;
          velC[k] *= freno; velC[k + 1] = velC[k + 1] * freno - 4 * dt; velC[k + 2] *= freno;
          posC[k] += velC[k] * dt; posC[k + 1] = muerta ? -999 : posC[k + 1] + velC[k + 1] * dt; posC[k + 2] += velC[k + 2] * dt;
          colC[k] *= apaga; colC[k + 1] *= apaga; colC[k + 2] *= apaga;
        }
        geoC.attributes.position.needsUpdate = geoC.attributes.color.needsUpdate = true;
      }
    }

    // ---------- Partida ----------
    let guardado = ctx.punto?.cruce ?? -1;
    let fase = 'espera', corriendo = false, pasado = 0, reloj = 0, minuto = -1, golpes = 0, chapoteo = 0, ultimaHora = false, mensaje = 0, vivo = true;
    const recados = [[-60, 'Mamá: Tu papá ya le está entrando a la picana. Apurate, puej.'], [-116, 'Mamá: ¿Te acordás, hijito? Un paso más. Solo uno más.'], [-196, 'Mamá: Tu hermanita sigue en la ventana. No se duerme la peladinga.']];
    jugador.activo = false; jugador.seguirCamara = false; jugador.primera = false; jugador.camaraSola = 0; // la avenida es recta: esquivar no gira la cámara
    jugador.panda.grupo.rotation.y = 2.5;
    camara.position.set(5.2, 2.7, -9.5); camara.lookAt(-1, 1.3, -1);
    if (ctx.punto) { // sigue después del último cruce, siempre con tiempo suficiente para llegar
      const z = CRUCES[guardado] - 7.6; jugador.teletransportar(0, PISO, z); jugador.panda.grupo.rotation.y = Math.PI;
      pasado = Math.min(ctx.punto.pasado, DURACION * (0.9 - 0.75 * (1 + z / -META))); golpes = ctx.punto.golpes | 0; botas = !!ctx.punto.botas;
      while (mensaje < recados.length && z < recados[mensaje][0]) mensaje++;
      for (const v of vecinos) if (v.z > z) v.listo = v.saludado = true;
      camara.position.set(3, 3, z + 6); camara.lookAt(0, 1.3, z);
    }
    hud.reloj('23:40'); audio.musica('camino');

    async function empezar() {
      fase = 'dialogo';
      await hud.dialogo(corto ? [{ quien: 'Panda', texto: 'De nuevo. Respirar, correr y no discutir con los micros.' }] : [
        { quien: 'Panda', texto: 'Aterrizaje forzoso en pleno cuarto anillo. Trineo: cero. Panda: casi.' },
        { quien: 'Paraba', texto: '¡AAAK! ¡Ni una pluma más! ¡Se acabó la magia y se acabaron los cuñapés!' },
        { quien: 'Panda', texto: 'Descansen, chicas. Ya le dieron la vuelta al mundo.' },
        { quien: 'Mamá', texto: 'Ya está servido, hijito. ¿Venís?' },
        { quien: 'Panda', texto: 'Tres años diciendo "ya casi". Sin trineo, sin magia... pero con dos pies. Un paso más. Voy, mamá.' }
      ]);
      if (!vivo) return;
      fase = 'correr'; corriendo = true;
      jugador.activo = true; jugador.seguirCamara = true;
      hud.objetivo(`Llega a casa antes de las 23:59. ${ctx.input.tactil ? 'Lleva la palanca al tope para correr.' : 'Corre con Shift y salta con Espacio.'}`);
    }
    async function llegar() {
      fase = 'fin'; corriendo = false; jugador.activo = false;
      hud.quitar('turbo'); hud.objetivo(null);
      audio.efecto('campana'); kit.estallido(escena, [0, 5, -256.5], COLORES.dorado, 40, 7);
      await hud.dialogo([{ quien: 'Panda', texto: 'Llegué, mamá. Huelo a micro, pero llegué.' }]);
      if (vivo) ctx.completar({ metas: [true, golpes === 0, minuto < 50], datos: [['Hora de llegada', `23:${minuto}`], ['Choques', `${golpes}`]] });
    }
    function perder() {
      fase = 'fin'; corriendo = false; jugador.activo = false;
      ctx.fallar(jugador.pos.z < -210 ? 'Faltaba media cuadra. Mamá tapó tu plato con otro plato, por si acaso. ¡Dale de nuevo!' : 'Dieron las 23:59 y sigues en la calle. La picana se enfría, pero mamá la vuelve a calentar. ¡Otra vez!');
    }

    function update(dt, t) {
      reloj = t;
      if (fase === 'espera' && t > (corto ? 0.7 : 2)) empezar();
      const p = jugador.pos, avance = Math.max(0, Math.min(1, -p.z / -META));

      // Velocidad según ayudas, charcos y tropiezos
      let factor = 1;
      if (corriendo) {
        if (turbo > 0) { turbo -= dt; factor = 1.35; if (turbo <= 0) hud.quitar('turbo'); else hud.barra('turbo', 'Cuñapé', turbo / turboMax); }
        chapoteo -= dt; tropiezo -= dt;
        if (p.y < 0.2) for (const [x, z, w, d] of charcos) {
          if (Math.abs(p.x - x) > w / 2 || Math.abs(p.z - z) > d / 2) continue;
          if (!botas) factor *= 0.5;
          if (chapoteo <= 0 && Math.abs(jugador.vel.z) + Math.abs(jugador.vel.x) > 1) { chapoteo = 0.4; kit.estallido(escena, p, '#9cc4ff', 7, 2.4); }
          break;
        }
        if (tropiezo > 0) factor *= 0.6;
      }
      jugador.velocidad = 5.5 * factor; jugador.velocidadCorrer = 8.5 * factor;
      jugador.update(dt);
      const fov = 58 + (turbo > 0 && corriendo ? 8 : 0);
      if (Math.abs(camara.fov - fov) > 0.05) { camara.fov += (fov - camara.fov) * Math.min(1, dt * 5); camara.updateProjectionMatrix(); }

      // Las sombras y la luz cálida siguen a Panda
      const sx = Math.round(p.x / 2) * 2, sz = Math.round(p.z / 2) * 2;
      sol.position.set(sx - 16, 32, sz + 4); sol.target.position.set(sx, 0, sz - 10);
      luzPanda.position.set(p.x, p.y + 3.6, p.z + 1.2);
      luzTrineo.intensity = 22 + Math.sin(t * 17) * 5 + Math.sin(t * 7.3) * 5; luzTrineo.visible = p.z > -40;

      for (let i = 0; i < tramos.length; i++) {
        const tr = tramos[i];
        tr.g.visible = tr.hasta < p.z + 14 && tr.desde > p.z - 165;
        tr.gente.visible = tr.hasta < p.z + 10 && tr.desde > p.z - 70;
        tr.gente.position.y = Math.abs(Math.sin(t * 6 + i)) * 0.22;
      }
      moverMicros(dt); moverConos(dt); moverHumo(t); cohetillos(dt, avance);
      for (let i = 0; i < 2; i++) { parabas[i].userData.alas(t * 0.14 + i); parabas[i].visible = p.z > -45; }
      if (abriendo && puerta.rotation.y > -1.55) puerta.rotation.y = Math.max(-1.55, puerta.rotation.y - dt * 3.2);

      for (const v of vecinos) {
        const d = Math.hypot(p.x - v.x, p.z - v.z), cerca = d < 60;
        v.p.grupo.visible = d < 110;
        if (!cerca) continue;
        v.p.animar(v.listo || d < 20 ? 'celebrar' : 'quieto', dt);
        if (!corriendo || v.listo) continue;
        if (!v.saludado && d < 17 && p.z > v.z) { v.saludado = true; hud.aviso(`${v.nombre}: ${v.saludo}`, 2.6); }
        if (d < 1.7 && p.y < 1.6) {
          v.listo = true; v.efecto();
          audio.efecto('regalo'); kit.estallido(escena, [v.x, 1.8, v.z], COLORES.verde, 20, 4); hud.aviso(v.ayuda, 2.8);
        }
      }

      if (!corriendo) return;
      pasado += dt;
      const m = 40 + Math.floor((19 * pasado) / DURACION);
      if (m !== minuto) { minuto = m; hud.reloj(`23:${Math.min(59, m)}`, m >= 55); }
      if (!ultimaHora && m >= 55) { ultimaHora = true; audio.efecto('campana'); hud.aviso('¡Las 23:55! ¡Ya están poniendo la mesa!', 2.4); }
      hud.barra('casa', 'A casa', avance);
      if (mensaje < recados.length && p.z < recados[mensaje][0]) hud.mensaje('Mamá', recados[mensaje++][1].slice(6));
      if (guardado + 1 < CRUCES.length && p.z < CRUCES[guardado + 1] - 7.4 && p.y < 0.5) ctx.guardarPunto({ cruce: ++guardado, pasado, golpes, botas });
      if (p.z < META) llegar(); else if (pasado >= DURACION) perder();
    }

    return {
      desde: jugador.pos,
      update,
      dispose() { vivo = false; for (const m of [...copias, ...copiasCono, humo]) m.dispose(); }
    };
  }
};
