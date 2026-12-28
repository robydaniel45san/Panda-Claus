import { armarOficina } from '../core/oficina.js';
import { modelo } from '../modelos/modelos.js';
import { vestirCasa } from './comun/ambiente.js';

// El desenlace. La casa es una sola: la sala está de verdad detrás de la fachada, para que
// la última toma pueda salir por la puerta. Piso de la casa en y = 0, la calle en y = -0.15,
// la fachada en z = 0 mirando a +Z y la sala entre z = -0.3 y z = -8.
const SUELO = -0.15, MESA = 0.86, OFICINA = 300;
const SILLAS = { Abuelita: -2.7, Papá: -1.35, Panda: 0, Mamá: 1.35, Hermanita: 2.55 };

export default {
  id: 'cena',
  titulo: 'La picana',
  ayuda: { titulo: 'La picana', meta: 'Ya llegaste. Camina hasta la puerta de tu casa y toca.',
    teclas: [['Moverte', 'W A S D'], ['Tocar y abrir', 'E'], ['Pasar los diálogos', 'Espacio']],
    puntos: ['Aquí no hay reloj ni enemigos: es el final de la historia.', 'Cuando aparezca el aviso E, úsalo para seguir.'] },
  hora: '23:59',

  crear(ctx) {
    const { THREE, escena, camara, input, hud, audio, estado, kit, Jugador, crearPanda, crearSanta, completar } = ctx;
    const { caja, cilindro, esfera, COLORES } = kit;
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const grupo = (...h) => { const g = new THREE.Group(); if (h.length) g.add(...h); return g; };
    const en = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };
    const azar = kit.azar(24);
    let vivo = true, tiempo = 0, cine = false;

    kit.vestir({ pasto: '#2f5d3a', asfalto: '#4a4f5c', baldosa: '#8d8794', madera: ['#b98a63', '#a87a55', '#7a4a2c', '#5f3a22', '#8a5a36', '#8a5530'], revoque: ['#f4dcae', '#e9b872', '#7fb7a8', '#e08f6f', '#d9cba3', '#8fa9d6'], teja: ['#c4633f', '#b4532f', '#b9583a', '#a8482c'], ladrillo: '#a9583a', alfombra: ['#7a2230', '#b5404c', '#8f2c39'] });
    const { sol } = kit.noche(escena, { arriba: '#0a1233', abajo: '#4a3f78', niebla: '#232a55' });
    const cieloLuz = escena.children.find((o) => o.isHemisphereLight);

    // ---------------------------------------------------------------- Luces (4 en total, nunca se apagan del todo)
    const luz = (color, i, alcance, x, y, z) => { const l = new THREE.PointLight(color, i, alcance); l.position.set(x, y, z); escena.add(l); return l; };
    const lSala = luz('#ffc07a', 5, 16, 0, 2.8, -3.4);
    const lArbol = luz('#ff9a5a', 3, 7, -3.4, 1.9, -5.0);
    const lGaleria = luz('#ffc58a', 7, 12, 1.6, 2.3, 1.3);
    const lExtra = luz('#ffffff', 0, 40, 0, 6, 13); // fuegos, alarma y oficina

    // ---------------------------------------------------------------- Barrio
    const barrio = grupo();
    barrio.add(
      caja(200, 0.3, 200, '#2f5d3a', { y: SUELO - 0.32, sombra: false }),
      caja(120, 0.3, 8, '#4a4f5c', { y: SUELO - 0.3, z: 14.6, sombra: false }),
      caja(120, 0.3, 1.7, '#8d8794', { y: SUELO - 0.28, z: 9.75, sombra: false }),
      caja(120, 0.3, 1.7, '#8d8794', { y: SUELO - 0.28, z: 19.4, sombra: false }));
    for (let i = 0; i < 9; i++) barrio.add(caja(1.7, 0.3, 0.52, i % 2 ? '#b98a63' : '#a87a55', { y: SUELO - 0.28, z: 3.75 + i * 0.6, sombra: false }));

    // Origen en el centro de la base y fachada a +Z
    function casita(color, techo) {
      const T2 = '#a8482c', luces = ['#ffcf7d', COLORES.rojo], g = grupo(caja(7, 3, 5.5, color), caja(7.1, 0.4, 5.6, T2));
      for (let i = 0; i < 6; i++) g.add(caja(7.8, 0.27, 6.6 * (1 - i / 6.4), i % 2 ? techo : T2, { y: 3 + i * 0.26 }));
      g.add(caja(1.1, 2, 0.1, '#6b4226', { z: 2.76 }));
      for (const x of [-2.1, 2.1]) g.add(caja(1.5, 1.2, 0.1, '#6b4226', { x, y: 1, z: 2.76 }), caja(1.25, 0.95, 0.1, luces[0], { x, y: 1.12, z: 2.8, emisivo: '#ffb84d', intensidad: 0.9 }));
      for (let i = 0; i < 15; i++) { const u = (i % 7.5) / 7.5, c = i % 2; g.add(caja(0.13, 0.17, 0.13, luces[c], { x: -3.6 + i * 0.514, y: 2.8 - Math.sin(u * Math.PI) * 0.34, z: 3.35, emisivo: c ? COLORES.rojo : '#ffb84d', intensidad: c ? 2 : 0.9 })); }
      return g;
    }
    const tonos = ['#e9b872', '#7fb7a8', '#e08f6f', '#d9cba3', '#8fa9d6'];
    // Las cinco casas que más se ven van sueltas, para poder cambiarlas por un modelo
    const casasVecinas = [[-12.5, -2.7, 0], [12.5, -2.7, 0], [-10.5, 28, Math.PI], [0, 29.5, Math.PI], [10.5, 28, Math.PI]].map(([x, z, ry], i) => {
      const c = en(modelo('casa', kit.fusionar(casita(tonos[i], '#b9583a'))), x, SUELO, z, ry);
      escena.add(c); return c;
    });
    [[-22, -3.7, 0], [22, -3.7, 0], [-7, -21.7, 0], [4, -23.7, 0], [15, -20.7, 0], [-18, -22.7, 0], [-21, 29, Math.PI], [21, 29, Math.PI]].forEach(([x, z, ry], i) => barrio.add(en(casita(tonos[(i + 2) % 5], '#b9583a'), x, SUELO, z, ry)));
    for (const [x, z, a] of [[-8.7, 7, 6], [9, 5.5, 5.4], [-16, 20.5, 6.4], [16, 20.5, 6], [8.5, -11, 7], [-9, -12, 6.4]]) barrio.add(en(kit.palmera(a), x, SUELO, z, x));
    barrio.add(kit.guirnalda([-15, 7, 23.4], [-5.2, 6.6, 23.4], 13), kit.guirnalda([-4.5, 6.6, 23.4], [4.5, 6.6, 23.4], 12), kit.guirnalda([5.2, 6.6, 23.4], [15, 7, 23.4], 13));
    for (const x of [-15, -4.85, 4.85, 15]) barrio.add(caja(0.16, 6.7, 0.16, '#3a3f4b', { x, y: SUELO, z: 23.4 }));
    // Jardín de la casa
    barrio.add(en(kit.toborochi(5), -4.7, SUELO, 6.2), en(kit.toborochi(3.4), 6.3, SUELO, 6.6));
    for (const s of [-1, 1]) {
      for (let i = 0; i < 13; i++) barrio.add(caja(0.14, 0.72, 0.1, '#f1e6cf', { x: s * (1.5 + i * 0.55), y: SUELO, z: 8.6 }));
      barrio.add(caja(6.9, 0.1, 0.06, '#f1e6cf', { x: s * 4.8, y: 0.3, z: 8.6 }), caja(0.24, 0.95, 0.24, '#b5532f', { x: s * 1.35, y: SUELO, z: 8.6 }), caja(0.2, 0.2, 0.2, '#ffd98a', { x: s * 1.35, y: 0.8, z: 8.6, emisivo: '#ffb84d', intensidad: 1.4 }));
      for (let i = 0; i < 7; i++) barrio.add(caja(0.32, 0.3, 0.32, i % 2 ? '#d94f7a' : '#ffc53d', { x: s * (1.35 + azar() * 0.25), y: SUELO + 0.1, z: 4.2 + i * 0.62 }), caja(0.4, 0.2, 0.4, '#2f8a4c', { x: s * 1.45, y: SUELO, z: 4.2 + i * 0.62 }));
      barrio.add(kit.guirnalda([s * 5.3, 2.75, 3.4], [s * 8.4, 2.6, 8.4], 9));
    }
    const sala = grupo();
    vestirCasa(ctx, { barrio, sala, suelo: SUELO });
    escena.add(kit.fusionar(barrio));
    [[-34, -62, 13, 26], [-14, -74, 11, 34], [12, -70, 14, 24], [-30, 72, 13, 24], [2, 80, 12, 30], [30, 74, 14, 22]].forEach(([x, z, w, h], i) => {
      const e = kit.edificio(w, h, 10, { color: ['#3c4660', '#46405f', '#35506a'][i % 3], semilla: i + 1 }), m = e.children.find((o) => Array.isArray(o.material));
      if (m) { // las caras opuestas comparten material: tres dibujos en vez de seis
        const [l, , t, , f] = m.material; m.material = [l, t, f];
        m.geometry.clearGroups(); [0, 1, 2].forEach((k) => m.geometry.addGroup(k * 12, 12, k));
      }
      escena.add(en(e, x, SUELO, z));
    });

    // ---------------------------------------------------------------- La casa: caja de la sala y techo
    const CAL = '#f4dcae', ZOCALO = '#b5532f', TEJA = ['#c4633f', '#b4532f'];
    const casa = grupo();
    casa.add(
      caja(10.6, 0.3, 11.6, '#a9583a', { y: -0.31, z: -2.45 }),
      caja(0.3, 3.4, 8, CAL, { x: -5.15, z: -4.15 }), caja(0.3, 3.4, 8, CAL, { x: 5.15, z: -4.15 }), caja(10.6, 3.4, 0.3, CAL, { z: -8.15 }),
      caja(0.06, 0.55, 7.7, ZOCALO, { x: -4.97, z: -4.15 }), caja(0.06, 0.55, 7.7, ZOCALO, { x: 4.97, z: -4.15 }), caja(10, 0.55, 0.06, ZOCALO, { z: -7.97 }),
      caja(10.6, 0.12, 8.3, '#8a5a36', { y: 3.4, z: -4.15 }));
    for (let i = 0; i < 4; i++) casa.add(caja(10, 0.18, 0.2, '#5f3a22', { y: 3.22, z: -1.4 - i * 1.9 }));
    for (let i = 0; i < 10; i++) for (let j = 0; j < 8; j++) casa.add(caja(0.98, 0.02, 0.98, (i + j) % 2 ? '#c9704a' : '#e0b283', { x: i - 4.5, y: -0.01, z: -j - 0.5, sombra: false }));
    for (let i = 0; i < 8; i++) {
      const d = 9.6 * (1 - i / 8.3);
      casa.add(caja(11.4, 0.24, d, TEJA[i % 2], { y: 3.5 + i * 0.23, z: -4.15 }));
      for (let k = 0; k < 19; k++) for (const s of [-1, 1]) casa.add(caja(0.28, 0.1, 0.3, TEJA[(i + 1) % 2], { x: -5.4 + k * 0.6, y: 3.72 + i * 0.23, z: -4.15 + s * (d / 2 - 0.2) }));
    }
    escena.add(kit.fusionar(casa));

    // ---------------------------------------------------------------- Fachada y galería (se oculta en las tomas de adentro)
    const frente = grupo(), fijo = grupo();
    for (const s of [-1, 1]) {
      fijo.add(caja(4.45, 3.4, 0.3, CAL, { x: s * 3.075, z: -0.15 }), caja(4.4, 0.55, 0.06, ZOCALO, { x: s * 3.1, z: 0.03 }), caja(0.16, 2.5, 0.48, '#6b3f22', { x: s * 0.89, z: -0.15 }));
      // Ventana encendida, con postigos
      fijo.add(caja(2.04, 1.54, 0.05, '#6b3f22', { x: s * 3.2, y: 0.85, z: 0.02 }), caja(1.8, 1.3, 0.06, '#ffd48a', { x: s * 3.2, y: 0.97, z: 0.04, emisivo: '#ffb450', intensidad: 0.95 }),
        caja(0.07, 1.3, 0.05, '#6b3f22', { x: s * 3.2, y: 0.97, z: 0.14 }), caja(1.8, 0.07, 0.05, '#6b3f22', { x: s * 3.2, y: 1.6, z: 0.14 }), caja(2.2, 0.1, 0.3, '#6b3f22', { x: s * 3.2, y: 0.78, z: 0.14 }));
      for (const l of [-1, 1]) fijo.add(caja(0.4, 1.5, 0.07, '#2f8a6a', { x: s * 3.2 + l * 1.24, y: 0.87, z: 0.05 }));
      for (const x of [2.4, 5]) fijo.add(caja(0.2, 2.45, 0.2, '#6b3f22', { x: s * x, z: 3.1 }), caja(0.3, 0.2, 0.3, '#5a3319', { x: s * x, z: 3.1 }), caja(0.6, 0.14, 0.18, '#6b3f22', { x: s * x, y: 2.3, z: 3.1 }));
      fijo.add(kit.guirnalda([s * 0.2, 2.52, 3.42], [s * 2.3, 2.52, 3.42], 5), kit.guirnalda([s * 2.7, 2.52, 3.42], [s * 5.2, 2.52, 3.42], 7));
      fijo.add(cilindro(0.24, 0.42, '#b5532f', { x: s * 1.55, z: 0.5 }), caja(0.5, 0.45, 0.5, '#2f8a4c', { x: s * 1.55, y: 0.4, z: 0.5 }), caja(0.2, 0.16, 0.2, '#ff5a64', { x: s * 1.45, y: 0.82, z: 0.6 }));
    }
    fijo.add(caja(1.94, 0.9, 0.3, CAL, { y: 2.5, z: -0.15 }), caja(1.94, 0.14, 0.5, '#6b3f22', { y: 2.5, z: -0.15 }), caja(10.8, 0.18, 0.2, '#6b3f22', { y: 2.44, z: 3.1 }));
    for (let i = 0; i < 5; i++) {
      fijo.add(caja(11.2, 0.15, 0.82, TEJA[i % 2], { y: 3.16 - i * 0.13, z: 0.36 + i * 0.72 }));
      for (let k = 0; k < 19; k++) fijo.add(caja(0.28, 0.08, 0.66, TEJA[(i + 1) % 2], { x: -5.4 + k * 0.6, y: 3.3 - i * 0.13, z: 0.4 + i * 0.72 }));
    }
    fijo.add(caja(0.14, 0.3, 0.14, '#3a2a20', { x: -1.3, y: 1.85, z: 0.1 }), caja(0.2, 0.26, 0.2, '#ffe0a0', { x: -1.3, y: 1.98, z: 0.2, emisivo: '#ffb84d', intensidad: 1.6 }));
    // Hamaca de colores
    for (let i = 0; i < 11; i++) {
      const u = i / 10, y = 0.72 + 1.0 * (2 * u - 1) ** 2;
      fijo.add(caja(0.27, 0.07, i > 1 && i < 9 ? 0.8 : 0.3, ['#d92f3a', '#ffc53d', '#2f9e56', '#f5f5f2'][i % 4], { x: -4.85 + u * 2.4, y, z: 1.9 }));
    }
    kit.fusionar(fijo);
    // La hoja de la puerta, con la bisagra a la izquierda
    const puerta = grupo(kit.fusionar(grupo(
      caja(1.66, 2.48, 0.1, '#2f7a5c', { x: 0.83 }), caja(1.2, 0.8, 0.13, '#3a9470', { x: 0.83, y: 0.25 }), caja(1.2, 0.95, 0.13, '#3a9470', { x: 0.83, y: 1.25 }),
      caja(0.1, 0.1, 0.24, COLORES.dorado, { x: 1.52, y: 1.1 }),
      ...Array.from({ length: 10 }, (_, k) => { const a = (k / 10) * 6.283, c = k % 3 ? '#1f8a4e' : COLORES.rojo; return caja(0.17, 0.17, 0.12, c, { x: 0.83 + Math.cos(a) * 0.3, y: 1.62 + Math.sin(a) * 0.3, z: 0.1 }); }))));
    puerta.position.set(-0.81, 0, -0.12);
    // Siluetas de la familia en las ventanas
    const siluetas = [[-3.45, 1], [-2.75, 0.82], [3.15, 0.6]].map(([x, e]) => {
      const n = '#6e3a18', op = { emisivo: '#5a2c10', intensidad: 0.5 };
      const g = kit.fusionar(grupo(caja(0.62, 0.5, 0.02, n, { y: 0.5, ...op }), caja(0.14, 0.14, 0.02, n, { x: -0.24, y: 0.98, ...op }), caja(0.14, 0.14, 0.02, n, { x: 0.24, y: 0.98, ...op }), caja(0.5, 0.52, 0.02, n, op)));
      g.scale.set(e, e, 1); g.position.set(x, 0.98, 0.095); frente.add(g);
      return { g, x };
    });
    frente.add(fijo, puerta);
    escena.add(frente);

    // ---------------------------------------------------------------- La sala
    const plato = (x, z, r = 0.27) => [cilindro(r, 0.03, '#fbf7ee', { x, y: MESA, z }), cilindro(r * 0.72, 0.035, '#e9e2d2', { x, y: MESA, z })];
    sala.add(caja(6.9, 0.1, 1.35, '#9a6238', { y: MESA - 0.12, z: -4.6 }), caja(6.94, 0.02, 1.39, '#fbf3e4', { y: MESA - 0.02, z: -4.6 }), caja(6.94, 0.36, 0.03, '#fbf3e4', { y: MESA - 0.37, z: -3.9 }), caja(6.96, 0.07, 0.04, COLORES.rojo, { y: MESA - 0.33, z: -3.895 }),
      caja(6.9, 0.012, 0.42, COLORES.rojo, { y: MESA - 0.006, z: -4.45 }));
    for (const x of [-3.2, 3.2]) for (const z of [-4.1, -5.1]) sala.add(caja(0.14, MESA - 0.1, 0.14, '#7a4a2c', { x, z }));
    for (const [n, x] of Object.entries(SILLAS)) {
      sala.add(caja(0.95, 0.1, 0.85, '#8a5530', { x, y: 0.5, z: -5.8 }), caja(0.95, 0.42, 0.1, '#8a5530', { x, y: 0.6, z: -6.34 }));
      for (const a of [-0.42, 0.42]) sala.add(caja(0.09, 0.5, 0.09, '#6b3f22', { x: x + a, z: -5.45 }), caja(0.09, 0.5, 0.09, '#6b3f22', { x: x + a, z: -6.3 }));
      if (n === 'Hermanita') sala.add(caja(0.7, 0.13, 0.6, '#2f6fe0', { x, y: 0.6, z: -5.75 }), caja(0.62, 0.11, 0.55, COLORES.rojo, { x, y: 0.73, z: -5.75 }));
      sala.add(...plato(x, -4.98));
      sala.add(cilindro(0.075, 0.2, '#f3e3c0', { x: x + 0.42, y: MESA, z: -4.85 }), caja(0.05, 0.1, 0.05, '#a8623a', { x: x + 0.42, y: MESA + 0.18, z: -4.85 }));
      // Picana: choclo, papa, carne y zanahoria
      sala.add(caja(0.2, 0.09, 0.12, '#ffc53d', { x: x - 0.08, y: MESA + 0.03, z: -5.05 }), caja(0.15, 0.1, 0.13, '#8a4a2a', { x: x + 0.09, y: MESA + 0.03, z: -5.0 }), caja(0.12, 0.09, 0.12, '#f0dca0', { x: x - 0.06, y: MESA + 0.03, z: -4.9 }), caja(0.07, 0.07, 0.07, '#ff8a3d', { x: x + 0.08, y: MESA + 0.03, z: -4.87 }));
    }
    // Olla de barro con la picana
    sala.add(cilindro(0.36, 0.3, '#a4502e', { x: -0.98, y: MESA, z: -4.42 }), cilindro(0.4, 0.06, '#8a3f22', { x: -0.98, y: MESA + 0.28, z: -4.42 }), cilindro(0.33, 0.02, '#d98a3a', { x: -0.98, y: MESA + 0.33, z: -4.42 }));
    for (const [x, z, c] of [[-0.14, 0.05, '#ffc53d'], [0.1, -0.12, '#8a4a2a'], [0.12, 0.12, '#f0dca0'], [-0.06, -0.16, '#ff8a3d']]) sala.add(caja(0.13, 0.07, 0.11, c, { x: -0.98 + x, y: MESA + 0.33, z: -4.42 + z }));
    // Somó en su jarra, con canela
    sala.add(cilindro(0.17, 0.44, '#f3e3c0', { x: -2.0, y: MESA, z: -4.4 }), cilindro(0.18, 0.04, '#cfe6ee', { x: -2.0, y: MESA + 0.44, z: -4.4 }), caja(0.06, 0.3, 0.12, '#cfe6ee', { x: -1.79, y: MESA + 0.08, z: -4.4 }), caja(0.04, 0.16, 0.04, '#8a4a2a', { x: -2.0, y: MESA + 0.44, z: -4.4 }));
    // Cuñapés
    sala.add(...plato(0.98, -4.42, 0.36));
    for (let i = 0; i < 9; i++) { const a = i * 1.05, r = i < 6 ? 0.22 : 0.1; sala.add(esfera(0.1, i % 2 ? '#f2c464' : '#e8b24e', { x: 0.98 + Math.cos(a) * r, y: MESA + (i < 6 ? 0.1 : 0.23), z: -4.42 + Math.sin(a) * r })); }
    // Panetón
    sala.add(cilindro(0.24, 0.26, '#d9b27a', { x: 2.05, y: MESA, z: -4.42 }), cilindro(0.29, 0.14, '#b87434', { x: 2.05, y: MESA + 0.26, z: -4.42 }), cilindro(0.2, 0.06, '#a8662c', { x: 2.05, y: MESA + 0.4, z: -4.42 }));
    for (let i = 0; i < 6; i++) sala.add(caja(0.05, 0.05, 0.05, ['#d92f3a', '#2ee87a', '#ffc53d'][i % 3], { x: 2.05 + Math.cos(i) * 0.24, y: MESA + 0.36, z: -4.42 + Math.sin(i) * 0.24 }));
    for (const x of [-2.95, 2.9]) sala.add(cilindro(0.05, 0.24, '#fbf3e4', { x, y: MESA, z: -4.4 }), caja(0.05, 0.1, 0.05, '#ffd98a', { x, y: MESA + 0.26, z: -4.4, emisivo: '#ffb84d', intensidad: 2 }));
    // Lámpara, arbolito, regalos
    sala.add(caja(0.04, 0.45, 0.04, '#3a2a20', { y: 2.95, z: -4.6 }), cilindro(0.42, 0.16, '#d98a3a', { y: 2.8, z: -4.6 }), cilindro(0.3, 0.05, '#ffe0a0', { y: 2.76, z: -4.6, emisivo: '#ffc46a', intensidad: 1.3 }));
    sala.add(en(kit.arbolNavidad(2.6), -4.1, 0, -7.0), en(kit.regalo('#2f6fe0', '#f5f5f2', 0.42), -3.3, 0, -6.2, 0.4), en(kit.regalo(COLORES.rojo, COLORES.dorado, 0.5), -4.5, 0, -5.9, -0.2));
    // Pesebre sobre una mesita
    const pes = grupo(caja(1.3, 0.75, 0.75, '#8a5530'), caja(1.34, 0.05, 0.79, '#2f8a4c', { y: 0.75 }), caja(1.0, 0.07, 0.6, '#c9a15a', { y: 0.8 }), caja(0.07, 0.6, 0.07, '#6b3f22', { x: -0.45, y: 0.85 }), caja(0.07, 0.6, 0.07, '#6b3f22', { x: 0.45, y: 0.85 }), caja(1.2, 0.08, 0.35, '#c9a15a', { y: 1.42, z: 0.12 }), caja(1.0, 0.08, 0.3, '#b98a45', { y: 1.5, z: -0.05 }),
      caja(0.2, 0.09, 0.14, '#e9c77a', { y: 0.87, z: 0.12 }), caja(0.12, 0.06, 0.08, '#f5f5f2', { y: 0.95, z: 0.12 }), caja(0.16, 0.3, 0.14, '#2f6fe0', { x: -0.24, y: 0.87 }), caja(0.13, 0.12, 0.12, '#e8b48c', { x: -0.24, y: 1.17 }), caja(0.16, 0.32, 0.14, '#8a4a2a', { x: 0.24, y: 0.87 }), caja(0.13, 0.12, 0.12, '#e8b48c', { x: 0.24, y: 1.19 }),
      caja(0.16, 0.16, 0.05, COLORES.dorado, { y: 1.62, emisivo: COLORES.dorado, intensidad: 1.6 }));
    sala.add(en(pes, 4.1, 0, -7.35));
    // Fotos en la pared: la familia, siempre completa
    function foto(x, y, w, h, caras) {
      const g = en(grupo(caja(w, h, 0.05, '#7a4a2c'), caja(w - 0.12, h - 0.12, 0.05, '#cfe3e0', { y: 0.06, z: 0.02 })), x, y, -7.95), p = (w - 0.2) / caras.length;
      caras.forEach(([c, e], i) => {
        const cx = (i - (caras.length - 1) / 2) * p, s = Math.min(p, h * 0.75) * e, y0 = 0.1, z = 0.05;
        g.add(caja(s * 0.6, s * 0.4, 0.02, c, { x: cx, y: y0, z }), caja(s * 0.8, s * 0.55, 0.03, COLORES.blanco, { x: cx, y: y0 + s * 0.38, z }));
        for (const l of [-1, 1]) g.add(caja(s * 0.2, s * 0.2, 0.02, c, { x: cx + l * s * 0.3, y: y0 + s * 0.88, z }), caja(s * 0.18, s * 0.2, 0.02, COLORES.oscuro, { x: cx + l * s * 0.2, y: y0 + s * 0.58, z: z + 0.012 }));
      });
      sala.add(g);
    }
    foto(-2.05, 2.05, 0.95, 0.75, [['#2f6fe0', 1], ['#e2678f', 1]]); foto(2.05, 2.05, 0.95, 0.75, [['#2ee87a', 0.8], ['#9b6be0', 0.55]]);
    foto(0, 2.5, 1.3, 0.62, [['#e8a93a', 1], ['#2f6fe0', 1], ['#2ee87a', 1], ['#e2678f', 1]]); foto(-0.95, 1.75, 0.55, 0.62, [['#2ee87a', 1]]); foto(3.0, 1.75, 0.5, 0.55, [['#9b6be0', 1]]);
    for (const s of [-1, 1]) sala.add(kit.guirnalda([s * 0.17, 3.18, -7.85], [s * 2.25, 3.18, -7.85], 6), kit.guirnalda([s * 2.6, 3.18, -7.85], [s * 4.8, 3.18, -7.85], 7));
    escena.add(kit.fusionar(sala));

    function ventilador(alto) {
      const g = grupo(kit.fusionar(grupo(cilindro(0.26, 0.06, '#d8dde2'), caja(0.07, alto, 0.07, '#d8dde2'), caja(0.2, 0.2, 0.26, '#7db7ff', { y: alto - 0.08, z: -0.12 }),
        ...Array.from({ length: 12 }, (_, k) => caja(0.1, 0.1, 0.05, '#eef2f5', { x: Math.cos(k * 0.5236) * 0.4, y: alto - 0.03 + Math.sin(k * 0.5236) * 0.4, z: 0.1 })))));
      const aspas = kit.fusionar(grupo(...[0, 1, 2].map((k) => { const a = grupo(caja(0.15, 0.32, 0.03, '#7db7ff', { y: 0.04 })); a.rotation.z = (k * Math.PI * 2) / 3; return a; }), caja(0.1, 0.1, 0.08, '#f5f5f2', { y: -0.05 })));
      aspas.position.set(0, alto + 0.02, 0.1); g.add(aspas);
      return { g, aspas };
    }
    const venSala = ventilador(1.45); en(venSala.g, 4.25, 0, -5.3, -1.0); escena.add(venSala.g);

    // El celular, el regalo con su tarjeta y la bolsa
    const matCel = new THREE.MeshStandardMaterial({ color: '#10141b', emissive: '#ff3040', emissiveIntensity: 0 });
    const celular = grupo(caja(0.17, 0.025, 0.3, '#2b3440'), new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.01, 0.26).translate(0, 0.03, 0), matCel));
    en(celular, -0.42, MESA, -4.72, 0.25); escena.add(celular);
    const bolsa = kit.fusionar(grupo(caja(0.8, 0.6, 0.7, '#a82430'), caja(0.66, 0.16, 0.56, '#c43440', { y: 0.6 }), caja(0.5, 0.05, 0.42, '#5a1218', { y: 0.74 }), caja(0.7, 0.05, 0.6, COLORES.dorado, { y: 0.58 })));
    en(bolsa, 1.5, 0, -3.35, 0.3); bolsa.visible = false; escena.add(bolsa);
    const cajaR = kit.fusionar(grupo(caja(0.5, 0.32, 0.5, COLORES.verde), caja(0.1, 0.325, 0.51, COLORES.rojo), caja(0.51, 0.325, 0.1, COLORES.rojo)));
    const tapaR = kit.fusionar(grupo(caja(0.56, 0.1, 0.56, COLORES.verde), caja(0.11, 0.105, 0.57, COLORES.rojo), caja(0.57, 0.105, 0.11, COLORES.rojo), caja(0.18, 0.12, 0.1, COLORES.rojo, { x: -0.1, y: 0.1 }), caja(0.18, 0.12, 0.1, COLORES.rojo, { x: 0.1, y: 0.1 })));
    const regalo = grupo(cajaR, tapaR); regalo.visible = false; escena.add(regalo);
    // Los letreros se dibujan grandes y se achican, para que el texto salga nítido.
    // Material sin luces: así las velas y la lámpara no los queman.
    const papel = (texto, w, h) => {
      const m = kit.letrero(texto, { ancho: w, alto: h, color: '#2a1a12', fondo: '#d9c9a0' }), viejo = m.material;
      m.material = new THREE.MeshBasicMaterial({ map: viejo.map, side: THREE.DoubleSide, fog: false }); viejo.dispose();
      m.visible = false; escena.add(m); return m;
    };
    const tarjeta = papel('Para: Panda\nDe: todos los que duermen\ntranquilos porque alguien\nestá de guardia', 8, 4);
    const hoja = papel('VACACIONES FIRMADAS\nQuince días, desde hoy\nMotivo: lo esperan en casa\nFirma: S. Claus y RR. HH.', 8, 4.4);

    // ---------------------------------------------------------------- Vapor de la picana
    const VAPOR = 18, vapor = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), new THREE.MeshBasicMaterial({ color: '#fff2dc', transparent: true, opacity: 0.22, depthWrite: false }), VAPOR);
    vapor.frustumCulled = false; escena.add(vapor);
    const aux = new THREE.Object3D();
    function moverVapor() {
      for (let i = 0; i < VAPOR; i++) {
        const u = (tiempo * 0.28 + i * 0.618) % 1, olla = i % 3;
        aux.position.set((olla ? -0.98 : 0) + Math.sin(i * 2.4 + tiempo * 0.9) * 0.12, MESA + (olla ? 0.36 : 0.12) + u * 0.75, (olla ? -4.42 : -4.98) + Math.cos(i * 1.7) * 0.1);
        aux.rotation.set(0, i + tiempo * 0.5, 0); aux.scale.setScalar(Math.max(0.001, Math.sin(u * Math.PI) * 1.5)); aux.updateMatrix(); vapor.setMatrixAt(i, aux.matrix);
      }
      vapor.instanceMatrix.needsUpdate = true;
    }

    // ---------------------------------------------------------------- Fuegos artificiales: un solo dibujo para todos
    const NF = 1500, geoF = new THREE.BoxGeometry(0.42, 0.42, 0.42);
    const mFuego = new THREE.InstancedMesh(geoF, new THREE.MeshBasicMaterial({ fog: false }), NF);
    mFuego.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(NF * 3), 3);
    mFuego.frustumCulled = false; escena.add(mFuego);
    const fp = new Float32Array(NF * 3), fv = new Float32Array(NF * 3), fVida = new Float32Array(NF), fDura = new Float32Array(NF).fill(1), fTam = new Float32Array(NF);
    const mz = mFuego.instanceMatrix.array; mz.fill(0); for (let i = 0; i < NF; i++) mz[i * 16 + 15] = 1;
    const TINTES = ['#ff5a64', '#2ee87a', '#ffc53d', '#4db4ff', '#f08fb8', '#c79bff', '#fff1c4'].map((c) => new THREE.Color(c));
    let fSig = 0;
    function chispa(x, y, z, vx, vy, vz, vida, tam, c) {
      const i = fSig; fSig = (fSig + 1) % NF;
      fp[i * 3] = x; fp[i * 3 + 1] = y; fp[i * 3 + 2] = z; fv[i * 3] = vx; fv[i * 3 + 1] = vy; fv[i * 3 + 2] = vz;
      fVida[i] = fDura[i] = vida; fTam[i] = tam;
      mFuego.instanceColor.setXYZ(i, c.r * 2, c.g * 2, c.b * 2); mFuego.instanceColor.needsUpdate = true;
    }
    const cohetes = Array.from({ length: 12 }, () => ({ t: -1, x: 0, y: 0, z: 0, c: TINTES[0], c2: TINTES[1] }));
    // Zonas: 'calle' se ve desde la galería, 'techos' desde la calle, 'cielo' en los créditos
    const ZONAS = { calle: [30, 19, 15, 42, 16], techos: [30, 17, 15, -28, -20], cielo: [46, 22, 26, -34, -26] };
    const fuegos = { zona: null, ritmo: 0.4, falta: 0, n: 0, brillo: 0 };
    function lanzar() {
      const c = cohetes.find((o) => o.t < 0); if (!c) return;
      const [ax, y, ay, z, az] = ZONAS[fuegos.zona];
      c.t = 0; c.x = (Math.random() * 2 - 1) * ax; c.y = y + Math.random() * ay; c.z = z + Math.random() * az;
      c.c = TINTES[fuegos.n % TINTES.length]; c.c2 = TINTES[(fuegos.n * 3 + 2) % TINTES.length];
      if (fuegos.n++ % 2 === 0) audio.efecto('cohete');
    }
    function moverFuegos(dt) {
      if (fuegos.zona && (fuegos.falta -= dt) <= 0) { fuegos.falta = fuegos.ritmo * (0.6 + Math.random() * 0.8); lanzar(); }
      for (const c of cohetes) {
        if (c.t < 0) continue;
        c.t += dt;
        const u = Math.min(1, c.t / 0.5);
        chispa(c.x, c.y - 13 * (1 - u) ** 2, c.z, 0, -1, 0, 0.35, 0.6, TINTES[6]);
        if (u < 1) continue;
        c.t = -1;
        const f = 8 + Math.random() * 6;
        for (let k = 0; k < 74; k++) {
          const v = 1 - (2 * (k + 0.5)) / 74, r = Math.sqrt(1 - v * v), a = k * 2.39996, s = k % 3 ? f : f * 0.55;
          chispa(c.x, c.y, c.z, Math.cos(a) * r * s, v * s, Math.sin(a) * r * s, 1.5 + Math.random() * 0.8, 1.1, k % 3 ? c.c : c.c2);
        }
        if (fuegos.zona !== 'cielo') { lExtra.color.copy(c.c); fuegos.brillo = 1; }
      }
      const freno = Math.exp(-dt * 1.3);
      for (let i = 0; i < NF; i++) {
        const m = i * 16;
        if (fVida[i] <= 0) { if (mz[m]) mz[m] = mz[m + 5] = mz[m + 10] = 0; continue; }
        fVida[i] -= dt;
        const j = i * 3;
        fv[j] *= freno; fv[j + 1] = fv[j + 1] * freno - 3.4 * dt; fv[j + 2] *= freno;
        fp[j] += fv[j] * dt; fp[j + 1] += fv[j + 1] * dt; fp[j + 2] += fv[j + 2] * dt;
        mz[m] = mz[m + 5] = mz[m + 10] = fTam[i] * Math.sqrt(Math.max(0, fVida[i] / fDura[i]));
        mz[m + 12] = fp[j]; mz[m + 13] = fp[j + 1]; mz[m + 14] = fp[j + 2];
      }
      mFuego.instanceMatrix.needsUpdate = true;
    }

    // ---------------------------------------------------------------- Oficina de la guardia, lejos
    const oficina = grupo(); oficina.position.x = OFICINA;
    const of = armarOficina(kit), santa = crearSanta(), venOf = ventilador(1.45);
    aligerar(santa.grupo);
    santa.grupo.position.copy(of.asiento);
    en(venOf.g, 1.38, 0.2, -0.3, -1.35);
    // Los pies de Santa no llegan al escritorio, así que lleva botas largas
    for (const p of santa.grupo.children[0]?.children.slice(1) ?? []) p.visible = false;
    for (const [x, y, z, tx, ty, tz] of [[0.12, 0.92, -0.05, 0.66, 1.2, 0.66], [0.3, 0.92, -0.1, 0.9, 1.36, 0.6]]) {
      const l = V(tx - x, ty - y, tz - z).length(), p = kit.fusionar(grupo(caja(0.3, 0.3, l, COLORES.rojo, { y: -0.15, z: l / 2 }), caja(0.35, 0.35, 0.1, COLORES.blanco, { y: -0.17, z: l - 0.12 }), caja(0.32, 0.46, 0.26, COLORES.oscuro, { y: -0.16, z: l + 0.03 })));
      p.position.set(x, y, z); p.rotation.order = 'YXZ'; p.rotation.y = Math.atan2(tx - x, tz - z); p.rotation.x = -Math.asin((ty - y) / l);
      oficina.add(p);
    }
    oficina.add(of.grupo, santa.grupo, venOf.g, kit.fusionar(grupo(cilindro(0.09, 0.24, '#f3e3c0', { x: -1.2, y: 1, z: 0.8 }), caja(0.03, 0.2, 0.03, COLORES.rojo, { x: -1.17, y: 1.2, z: 0.8 }))));
    oficina.visible = false; escena.add(oficina);
    let modoSanta = 'sentado';

    // ---------------------------------------------------------------- Personajes
    // Une las piezas de cada brazo, pierna y cabeza: la familia pesa la mitad.
    function aligerar(raiz) {
      const fuera = [], hojas = [];
      raiz.traverse((o) => { if (o.isGroup && !o.visible) fuera.push(o); });
      for (const o of fuera) { o.removeFromParent(); o.traverse((m) => m.geometry?.dispose()); }
      raiz.traverse((o) => { if (o.isGroup && o.children.length > 1 && o.children.every((h) => h.isMesh)) hojas.push(o); });
      hojas.forEach((o) => kit.fusionar(o));
      // El torso mezcla telas sueltas con brazos y cabeza: une solo las telas
      const torso = raiz.children[0]?.children[0], telas = torso?.children.filter((o) => o.isMesh) ?? [];
      if (telas.length) { const g = grupo(...telas); torso.add(g); kit.fusionar(g); }
    }
    function actor(p) {
      const torso = p.grupo.children[0]?.children[0];
      const brazos = (torso?.children ?? []).filter((o) => o.isGroup && Math.abs(o.position.x) > 10).sort((a, b) => a.position.x - b.position.x);
      p.grupo.rotation.order = 'YXZ';
      return { p, g: p.grupo, brazos, modo: 'quieto', rot: 0, meta: null, ok: null, vel: 2.6, giro: 0, abrazo: 0, abrazoM: 0, alza: 0, alzaM: 0, habla: false };
    }
    // Al panda del jugador solo se le unen la cara y las piernas: la ropa cambia de color con el traje
    function aligerarJugador(raiz) {
      const [torso, ...piernas] = raiz.children[0]?.children ?? [];
      const cabeza = torso?.children.find((o) => o.isGroup && o.children.filter((h) => h.isMesh).length > 8);
      for (const g of [cabeza, ...piernas]) { const m = g?.children.filter((o) => o.isMesh) ?? []; if (m.length > 1) { const u = grupo(...m); g.add(u); kit.fusionar(u); } }
    }
    const jugador = new Jugador(ctx, { pos: [0, SUELO + 0.02, 13], traje: true });
    aligerarJugador(jugador.panda.grupo);
    jugador.panda.grupo.rotation.y = Math.PI;
    const nuevo = (o) => { const p = crearPanda(o); aligerar(p.grupo); escena.add(p.grupo); return actor(p); };
    const elenco = {
      Panda: actor(jugador.panda),
      Mamá: nuevo({ sudadera: '#e2678f', orejas: '#e2678f', delantal: '#fff4dc' }),
      Papá: nuevo({ sudadera: '#2f6fe0', orejas: '#2f6fe0', sombrero: '#e3c27c' }),
      Abuelita: nuevo({ sudadera: '#e8a93a', orejas: '#e8a93a', lentes: true }),
      Hermanita: nuevo({ sudadera: '#9b6be0', orejas: '#9b6be0', escala: 0.6 })
    };
    const { Panda, Mamá: Mama, Papá: Papa, Abuelita, Hermanita } = elenco, todos = Object.values(elenco), familia = todos.slice(1);
    const TAU = Math.PI * 2, corto = (a) => a - TAU * Math.round(a / TAU);

    function colocar(a, x, y, z, rot = 0, modo = 'quieto') {
      a.g.position.set(x, y, z); a.g.rotation.set(0, rot, 0); a.rot = rot; a.modo = modo; a.meta = null; a.abrazoM = a.alzaM = a.giro = 0;
      const ok = a.ok; a.ok = null; ok?.();
    }
    function ir(a, x, z, rotFinal = null, vel = 2.6) {
      a.ok?.(); a.meta = V(x, a.g.position.y, z); a.vel = vel; a.rotFinal = rotFinal;
      return new Promise((ok) => { a.ok = ok; });
    }
    function moverActor(a, dt) {
      const pos = a.g.position;
      let modo = a.modo;
      if (a.meta) {
        const dx = a.meta.x - pos.x, dz = a.meta.z - pos.z, d = Math.hypot(dx, dz), paso = a.vel * dt;
        if (d <= paso + 0.001) {
          pos.x = a.meta.x; pos.z = a.meta.z; a.meta = null;
          if (a.rotFinal != null) a.rot = a.rotFinal;
          const ok = a.ok; a.ok = null; ok?.();
        } else { pos.x += (dx / d) * paso; pos.z += (dz / d) * paso; a.rot = Math.atan2(dx, dz); modo = 'correr'; }
      }
      a.g.rotation.y += corto(a.rot - a.g.rotation.y) * Math.min(1, dt * 9);
      a.abrazo += (a.abrazoM - a.abrazo) * Math.min(1, dt * 5); a.alza += (a.alzaM - a.alza) * Math.min(1, dt * 6);
      a.g.rotation.x = a.abrazo * 0.13;
      a.g.scale.y = a.habla ? 1 + Math.sin(tiempo * 15) * 0.014 : 1;
      a.p.mirar(a.giro); a.p.animar(modo, dt, a.vel);
      const [bi, bd] = a.brazos;
      if (bi && bd) {
        if (a.abrazo > 0.01) for (const [b, s] of [[bi, 1], [bd, -1]]) { b.rotation.x += (-1.3 - b.rotation.x) * a.abrazo; b.rotation.z += (s * 0.35 - b.rotation.z) * a.abrazo; }
        if (a.alza > 0.01) bd.rotation.x += (-1.85 - bd.rotation.x) * a.alza;
      }
    }
    function mirarA(a, o) { a.giro = o ? THREE.MathUtils.clamp(corto(Math.atan2(o.g.position.x - a.g.position.x, o.g.position.z - a.g.position.z) - a.rot), -1.05, 1.05) : 0; }
    function sentar(a) {
      const n = Object.keys(elenco).find((k) => elenco[k] === a);
      colocar(a, SILLAS[n], n === 'Hermanita' ? 0.65 : 0.3, -5.76, 0, 'sentado');
    }
    const pararEnMesa = (modo) => todos.forEach((a) => colocar(a, a.g.position.x, a === Hermanita ? 0.55 : 0.1, -5.76, 0, modo));

    // ---------------------------------------------------------------- Dirección: esperas, cámara y fundidos
    const esperas = [];
    const pausa = (s) => new Promise((ok) => esperas.push({ t: s, ok }));
    let pideE = null;
    const esperarE = (texto) => new Promise((ok) => { hud.interaccion(texto); pideE = ok; });
    async function di(...lineas) {
      for (const [quien, texto] of lineas) {
        if (!vivo) return;
        const a = elenco[quien]; if (a) a.habla = true;
        await hud.dialogo([{ quien, texto }]);
        if (a) a.habla = false;
      }
    }

    const cam = { p: V(0, 2, 5), m: V(0, 1, 0), p0: V(0, 0, 0), m0: V(0, 0, 0), p1: V(0, 0, 0), m1: V(0, 0, 0), t: 0, dur: 0, ok: null, vuelo: false };
    const finToma = () => { const ok = cam.ok; cam.ok = null; ok?.(); };
    // toma(posición, mira, segundos): 0 segundos es un corte
    function toma(p, m, dur = 0) {
      finToma(); cam.vuelo = false;
      cam.p0.copy(cam.p); cam.m0.copy(cam.m); cam.p1.set(...p); cam.m1.set(...m); cam.t = 0; cam.dur = dur;
      if (!dur) { cam.p.copy(cam.p1); cam.m.copy(cam.m1); return Promise.resolve(); }
      return new Promise((ok) => { cam.ok = ok; });
    }
    // Última toma: de la mesa a la puerta, de la puerta al cielo
    const rutaP = new THREE.CatmullRomCurve3([V(0, 1.75, -2.4), V(0, 1.65, -0.5), V(0, 1.7, 2), V(0, 2.1, 6.4), V(0, 4.6, 12), V(0, 10, 18), V(0, 17, 23)]);
    const rutaM = new THREE.CatmullRomCurve3([V(0, 1.4, -5.6), V(0, 1.4, -5.6), V(0, 1.45, -5.6), V(0, 1.8, -5.4), V(0, 3.2, -6), V(1, 9, -12), V(5, 31, -17)]);
    function volar(dur) { finToma(); cam.vuelo = true; cam.t = 0; cam.dur = dur; return new Promise((ok) => { cam.ok = ok; }); }
    let aspecto = 0;
    function moverCamara(dt) {
      if (cam.t < cam.dur) {
        cam.t = Math.min(cam.dur, cam.t + dt);
        const u = cam.t / cam.dur, s = u * u * (3 - 2 * u);
        if (cam.vuelo) { rutaP.getPoint(s, cam.p); rutaM.getPoint(s, cam.m); } else { cam.p.lerpVectors(cam.p0, cam.p1, s); cam.m.lerpVectors(cam.m0, cam.m1, s); }
        if (cam.t >= cam.dur) finToma();
      }
      camara.position.copy(cam.p);
      camara.position.x += Math.sin(tiempo * 0.7) * 0.012; camara.position.y += Math.sin(tiempo * 0.93) * 0.01;
      camara.lookAt(cam.m);
      if (camara.aspect !== aspecto) { // en pantallas angostas abre el lente para que entren todos
        aspecto = camara.aspect;
        camara.fov = Math.min(84, 2 * THREE.MathUtils.radToDeg(Math.atan(Math.tan(THREE.MathUtils.degToRad(29)) * Math.max(1, 1.6 / aspecto))));
        camara.updateProjectionMatrix();
      }
    }

    const velo = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), new THREE.MeshBasicMaterial({ color: '#ffdf9e', transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false }));
    velo.renderOrder = 1000; velo.frustumCulled = false; velo.visible = false; escena.add(velo);
    const fundido = { v: 0, meta: 0, vel: 1, ok: null };
    const fundir = (meta, seg) => new Promise((ok) => { fundido.ok?.(); fundido.meta = meta; fundido.vel = 1 / seg; fundido.ok = ok; });
    async function corte(color, cambio) {
      velo.material.color.set(color);
      await fundir(1, 0.4); cambio(); await pausa(0.12); fundir(0, 0.7);
    }
    const adelante = V(0, 0, 0);
    function moverVelo(dt) {
      if (fundido.v !== fundido.meta) {
        const d = fundido.meta - fundido.v, paso = fundido.vel * dt;
        fundido.v = Math.abs(d) <= paso ? fundido.meta : fundido.v + Math.sign(d) * paso;
      }
      if (fundido.v === fundido.meta && fundido.ok) { const ok = fundido.ok; fundido.ok = null; ok(); }
      velo.visible = fundido.v > 0.001; velo.material.opacity = fundido.v;
      if (velo.visible) { camara.getWorldDirection(adelante); velo.position.copy(camara.position).addScaledVector(adelante, 0.3); velo.quaternion.copy(camara.quaternion); }
    }

    // Ambiente: el color de la luz cambia según dónde estamos
    const AMB = {
      fuera: { a: new THREE.Color('#9db4ff'), b: new THREE.Color('#4a3b52'), i: 1.5, sol: 2 },
      dentro: { a: new THREE.Color('#ffe0ba'), b: new THREE.Color('#a56c42'), i: 1.35, sol: 0 }
    };
    let amb = AMB.fuera, ambVel = 0;
    function moverAmbiente(dt) {
      const k = ambVel ? Math.min(1, dt * ambVel) : 1;
      cieloLuz.color.lerp(amb.a, k); cieloLuz.groundColor.lerp(amb.b, k);
      cieloLuz.intensity += (amb.i - cieloLuz.intensity) * k; sol.intensity += (amb.sol - sol.intensity) * k;
    }
    function lugar(donde, luzSala = [0, 2.9, -1.4], i = 24) {
      const d = donde === 'dentro', o = donde === 'oficina';
      amb = d ? AMB.dentro : AMB.fuera; ambVel = 0;
      frente.visible = !d; oficina.visible = o;
      lSala.position.set(...luzSala); lSala.intensity = i;
      sol.position.x = (o ? OFICINA : 0) - 18; sol.target.position.x = o ? OFICINA : 0;
      lExtra.intensity = 0; fuegos.brillo = 0;
    }

    // ---------------------------------------------------------------- Créditos
    const creditos = grupo(); escena.add(creditos);
    const cartel = (texto, w, h, color, y = 0) => {
      const m = kit.letrero(texto, { ancho: w, alto: h, color, fondo: null, brillo: 0.9 });
      Object.assign(m.material, { opacity: 0, depthTest: false, depthWrite: false, fog: false }); m.renderOrder = 900; m.frustumCulled = false;
      m.position.set(0, y, -9); m.visible = false; m.userData.meta = 0; creditos.add(m); return m;
    };
    const n = estado.regalos | 0;
    const CARTELES = [
      [cartel('PANDA CLAUS', 10, 1.7, '#ff6b74', 0.3), cartel('Guardia de Nochebuena', 8, 0.8, '#fff1c4', -0.6)],
      [cartel(n ? `Regalos entregados: ${n}` : 'Último regalo: entregado', 9, 0.9, '#ffc53d', 0.4), cartel('y uno que faltaba, el tuyo', 7, 0.6, '#f5f5f2', -0.4)],
      [cartel('Para quienes están\nde guardia esta noche', 9, 2, '#f5f5f2', -0.3)],
      [cartel('Hecho en', 5, 0.6, '#f5f5f2', 0.9), cartel('Santa Cruz de la Sierra', 9, 1, '#2ee87a', -0.1), cartel('Bolivia', 4, 0.6, '#ffc53d', -0.8)],
      [cartel('No rendirse también es un regalo', 9.6, 0.9, '#ffc53d', 0.4), cartel('Alguien siempre está mirando cómo te levantas', 9.6, 0.65, '#f5f5f2', -0.45)],
      [cartel('Creado por', 5, 0.55, '#f5f5f2', 1), cartel('Corporación Pandas Dev', 9.6, 1.05, '#2ee87a', 0), cartel('www.corporacionpandasdev.tech', 8, 0.6, '#ffc53d', -0.85)],
      [cartel('Feliz Navidad, colega', 9.4, 1.2, '#fff1c4', 0.2)]
    ];
    function moverCreditos(dt) {
      creditos.position.copy(camara.position); creditos.quaternion.copy(camara.quaternion);
      const k = Math.min(1, (9 * Math.tan(THREE.MathUtils.degToRad(camara.fov / 2)) * camara.aspect) / 5.4); creditos.scale.set(k, k, 1); // solo ancho y alto: la distancia no cambia
      for (const m of creditos.children) {
        m.material.opacity += (m.userData.meta - m.material.opacity) * Math.min(1, dt * 3);
        m.visible = m.material.opacity > 0.01;
      }
    }
    const mostrar = (i) => CARTELES.forEach((c, k) => c.forEach((m) => { m.userData.meta = k === i ? 1 : 0; }));

    // ---------------------------------------------------------------- La historia
    const alarma = { on: false };
    async function historia() {
      ctx.sinAyuda();
      // 1. La puerta
      hud.interaccion(null); hud.objetivo(null); hud.guia(null);
      jugador.activo = false; jugador.seguirCamara = false; cine = true; aspecto = 0;
      colocar(Panda, -0.35, 0, 2.1, Math.PI);
      toma([1.05, 1.7, 0.42], [-0.2, 1.42, 2.1]);
      toma([0.8, 1.66, 0.62], [-0.25, 1.45, 2.1], 9);
      await pausa(1.3);
      await di(['Panda', 'Tres años sin venir.'], ['Panda', 'Tres años diciendo "el próximo sí, mamá".'], ['Panda', '¿Y si ya no me esperan?'], ['Panda', 'Un paso más. Solo uno más.']);
      toma([1.7, 1.95, 4.5], [0, 1.35, 0]);
      toma([1.5, 1.9, 4.1], [0, 1.35, 0], 6);
      await pausa(0.7);
      Panda.alzaM = 1;
      await pausa(1.1);
      // Se abre antes de que toque
      colocar(Mama, 0.05, 0, -0.95, 0);
      puertaM = 2.6; audio.efecto('moneda');
      await pausa(0.9);
      Panda.alzaM = 0;
      await pausa(1);
      toma([0.72, 1.75, 1.45], [0.05, 1.4, -0.95]);
      toma([0.6, 1.72, 1.15], [0.05, 1.42, -0.95], 8);
      await pausa(0.8);
      await di(['Mamá', 'Reconocí tus pasos desde la reja, hijito.']);
      toma([1.0, 1.7, 0.5], [-0.25, 1.45, 2.1]);
      await di(['Panda', 'Mamá... perdón la hora. Y la ropa.']);
      toma([0.6, 1.72, 1.15], [0.05, 1.42, -0.95]);
      await di(['Mamá', 'Llegaste justingo. Pasá, puej, que recién sale la picana.']);
      ir(Mama, 0.5, -3.2, null, 2.2);
      toma([0, 1.85, 5.2], [0, 1.4, -2]);
      toma([0, 1.7, 0.9], [0, 1.4, -4.6], 2.6);
      await pausa(0.35);
      ir(Panda, 0, -1.8, null, 2.4);
      await pausa(1.5);

      // 2. Adentro
      await corte('#ffdf9e', () => {
        siluetas.forEach((s) => { s.g.visible = false; });
        lugar('dentro', [0.6, 3.0, 0.3], 24);
        colocar(Panda, -1.35, 0, -1.15, 2.7); colocar(Mama, 0.55, 0, -2.5, -0.9); colocar(Papa, 1.95, 0, -3.25, -0.5); colocar(Abuelita, 3.25, 0, -3.2, -0.7); colocar(Hermanita, -0.6, 0, -3.3, -0.2);
        toma([0.35, 2.15, 1.3], [0.4, 1.3, -4]); toma([0.3, 2.0, 0.8], [0.3, 1.3, -4], 7);
      });
      await pausa(1);
      Hermanita.modo = 'celebrar';
      await di(['Hermanita', '¡Mami, llegó! ¡Llegó, llegó!']);
      Hermanita.modo = 'quieto';
      // El abrazo: Panda al medio y todos se acercan
      ir(Hermanita, -0.62, -1.42, 2.55, 3.4);
      Panda.rot = 0.3; ir(Panda, 0, -2.3, 0.25, 2);
      ir(Mama, 1.14, -2.4, -0.8, 1.6); ir(Papa, -1.16, -2.7, 0.75, 3); ir(Abuelita, 2.25, -2.95, -0.85, 2.4);
      toma([0.35, 1.95, 1.05], [0, 1.2, -2.5], 1.6);
      await pausa(1.7);
      todos.forEach((a) => { a.abrazoM = 1; });
      audio.efecto('regalo');
      toma([0.35, 1.85, 0.65], [0.15, 1.3, -2.5], 9);
      await pausa(2.6);
      await di(
        ['Hermanita', '¿Y vos por qué estás vestido de Papá Noel?'], ['Panda', 'Es una historia larga. Hay parabas.'],
        ['Abuelita', 'Elay, mi peladingo. Estás flaquingo, pero eso se arregla hoy.'], ['Papá', 'Vení, hijo, sentate. Elay tu silla, donde siempre.']);

      // El plato servido
      await corte('#ffdf9e', () => {
        lugar('dentro'); familia.forEach(sentar);
        colocar(Panda, 0, 0, -6.95, 0);
        familia.forEach((a) => mirarA(a, Panda));
        toma([0, 2.0, -0.9], [0, 1.3, -5.2]); toma([0, 1.9, -2.0], [0, 1.35, -5.4], 7);
      });
      await pausa(1.6);
      await di(['Panda', '¿Y este plato servido?'], ['Mamá', 'El tuyo.'], ['Panda', 'Pero si no avisé que venía...']);
      toma([0.42, 1.75, -4.1], [0.03, 0.88, -4.98]); toma([0.24, 1.6, -4.3], [0.03, 0.88, -4.98], 10);
      await pausa(1);
      await di(['Mamá', 'Lo sirvo todos los años.'], ['Mamá', 'El año pasado también. Y el anterior.']);
      await pausa(0.8);
      toma([0.18, 1.74, -4.6], [0, 1.55, -6.9]); toma([0.1, 1.72, -5.0], [0, 1.58, -6.9], 9);
      mirarA(Panda, Mama);
      await pausa(1.4);
      await di(['Panda', '¿Aunque no viniera?']);
      toma([1.1, 1.74, -3.35], [1.4, 1.58, -5.76]); mirarA(Mama, Panda); Mama.giro *= 0.55;
      await di(['Mamá', 'No era para que vinieras, hijo. Era para que nadie se sentara en tu lugar.']);
      toma([0, 1.95, -1.7], [0, 1.35, -5.4]);
      familia.forEach((a) => { a.giro *= 0.6; });
      await pausa(0.5);
      sentar(Panda); caida = 1; audio.efecto('salto'); // de un brinco a su silla
      await pausa(0.9);
      await di(['Papá', 'Yo me lo comía después, puej. Para que no se pierda.'], ['Abuelita', 'Repetía, dirás.']);
      familia.forEach((a) => mirarA(a, null));
      await pausa(0.5);

      // 3. El último regalo
      bolsa.visible = true;
      toma([1.0, 2.0, -1.5], [0.4, 1.15, -4.8], 1.6);
      await di(['Hermanita', '¡Mirá! Todavía queda uno en la bolsa.'], ['Panda', '¡Diande! Los entregué todos.']);
      regalo.visible = true; salto = 0; audio.efecto('salto');
      await pausa(1.1);
      audio.efecto('moneda');
      await di(['Hermanita', 'Tiene tu nombre.']);
      toma([0, 1.85, -2.7], [0, 1.25, -4.9], 1.3);
      hud.objetivo('Abre el último regalo');
      await esperarE('Abrir');
      hud.objetivo(null); audio.efecto('regalo');
      mostrarPapel(tarjeta);
      toma([0, 1.82, -2.8], [0, 1.42, -4.1], 1.1);
      await pausa(1.4);
      await di(['La tarjeta', '"Para: Panda.\nDe: todos los que duermen tranquilos porque alguien está de guardia."']);
      await pausa(0.9);
      tarjeta.visible = false; tapaVuela = 0; audio.efecto('exito');
      kit.estallido(escena, V(0, MESA + 0.5, -4.32), COLORES.dorado, 26, 3.2);
      kit.estallido(escena, V(0, MESA + 0.5, -4.32), COLORES.verde, 18, 2.6);
      await pausa(0.5);
      mostrarPapel(hoja);
      await pausa(1.6);
      await di(['Panda', 'Vacaciones. Firmadas.']);
      hoja.visible = false;
      toma([0, 1.95, -1.6], [0, 1.35, -5.4], 1.4);
      await di(['Panda', 'Hasta Recursos Humanos firmó.'], ['Papá', 'Eso sí es magia de Navidad.'], ['Abuelita', '¿Quince días? ¡Qué lindura! Entonces hago un platango de cuñapés.']);
      regalo.visible = false; bolsa.visible = false;

      // 4. Las doce
      pararEnMesa('quieto');
      toma([0, 2.05, -0.75], [0, 1.35, -5.3], 1.6);
      await di(['Hermanita', '¡Ya van a ser las doce! ¡Cuenten conmigo!']);
      for (const c of ['3', '2', '1']) { hud.aviso(c, 0.8); audio.efecto('moneda'); await pausa(1); }
      hud.reloj('00:00'); hud.aviso('¡Feliz Navidad!', 3.2); audio.efecto('campana');
      todos.forEach((a) => { a.modo = 'celebrar'; });
      for (const [x, c] of [[-2, COLORES.rojo], [0, COLORES.dorado], [2, COLORES.verde]]) kit.estallido(escena, V(x, 2.4, -4.7), c, 24, 3);
      await pausa(1.5); audio.efecto('campana'); await pausa(1);
      await corte('#ffdf9e', () => {
        lugar('fuera', [0, 2.8, -3.4], 20);
        [[Abuelita, -2.75], [Papa, -1.4], [Panda, 0], [Mama, 1.35], [Hermanita, 2.45]].forEach(([a, x]) => colocar(a, x, SUELO + (a === Hermanita ? 0.74 : 0.02), 9.75, 0, 'quieto'));
        // Hermanita se sube a un regalo para ver los fuegos (y para que el diálogo no la tape)
        escena.add(caja(1, 0.72, 1, '#2f6fe0', { x: 2.45, y: SUELO + 0.02, z: 9.75 }), caja(1.04, 0.73, 0.2, COLORES.dorado, { x: 2.45, y: SUELO + 0.02, z: 9.75 }), caja(0.2, 0.73, 1.04, COLORES.dorado, { x: 2.45, y: SUELO + 0.02, z: 9.75 }));
        lExtra.position.set(0, 6, 15); fuegos.zona = 'calle'; fuegos.ritmo = 0.26; fuegos.falta = 0;
        toma([0, 2.15, 4.2], [0, 3.3, 15]); toma([0, 2.4, 4.5], [0, 4.3, 15], 7);
      });
      await pausa(2); audio.efecto('campana');
      todos.forEach((a) => { a.modo = 'celebrar'; });
      await pausa(3.6);
      fuegos.zona = 'techos';
      toma([0.6, 0.95, 16.2], [0, 3.1, 7]); toma([-0.4, 1.0, 15.4], [0, 3.0, 7], 8);
      await pausa(3);
      Panda.modo = 'quieto'; mirarA(Panda, Mama); Mama.modo = 'quieto'; mirarA(Mama, Panda);
      await pausa(1);
      await di(['Panda', 'Casi me pierdo esto otra vez.'], ['Mamá', 'Pero acá estás.']);
      mirarA(Hermanita, Panda); mirarA(Panda, Hermanita);
      await di(['Hermanita', 'Cuando sea grande quiero ser como vos.'], ['Panda', '¿Programadora?'], ['Hermanita', 'No. De los que se caen y se levantan igual.']);
      mirarA(Panda, Mama);
      await di(['Mamá', 'Eso se aprende mirando, hijito. Ella te mira a vos.']);
      await pausa(0.8); mirarA(Hermanita, null);
      Panda.giro = Mama.giro = 0; Panda.modo = Mama.modo = 'celebrar';
      await pausa(1.6);

      // 5. Las 00:01
      await corte('#ffdf9e', () => {
        fuegos.zona = null; lugar('dentro'); todos.forEach(sentar);
        hud.reloj('00:01');
        toma([0, 2.0, -0.9], [0, 1.35, -5.3]); toma([0, 1.9, -1.8], [0, 1.4, -5.4], 5);
      });
      await pausa(1);
      await di(['Abuelita', '¡Ahora sí, puej, a comer!']);
      audio.musica(null); audio.efecto('alarma');
      lExtra.color.set('#ff3040'); lExtra.position.set(0, 2.5, -3.2); alarma.on = true;
      hud.aviso('ALERTA: producción caída', 3);
      await pausa(1.1);
      familia.forEach((a) => mirarA(a, Panda)); audio.efecto('alarma');
      toma([0, 1.78, -3.0], [0, 1.52, -5.7], 4);
      await pausa(2.6);
      await di(['Panda', 'Es producción. Me toca a mí.']);
      toma([1.1, 1.74, -3.35], [1.4, 1.58, -5.76]); Mama.giro *= 0.55;
      await pausa(0.8);
      await di(['Mamá', 'Andá tranquilo, hijito. Te guardo el plato.']);
      toma([0, 1.78, -3.0], [0, 1.52, -5.7]);
      await pausa(1.2);
      alarma.on = false; lExtra.intensity = 0; matCel.emissive.set('#2ee87a'); matCel.emissiveIntensity = 1.4;
      audio.efecto('moneda'); hud.aviso('Mensaje de Santa', 2);
      await pausa(1.4);
      await corte('#0b0f17', () => {
        lugar('oficina'); audio.musica('oficina');
        lExtra.color.set('#ffc58a'); lExtra.position.set(OFICINA + 1.9, 3.3, 2.2); lExtra.intensity = 20;
        toma([OFICINA + 1.75, 2.15, 3.5], [OFICINA + 0.1, 1.5, -0.1]); toma([OFICINA + 1.3, 2.05, 2.75], [OFICINA + 0.12, 1.6, -0.15], 9);
      });
      await pausa(1.5);
      await di(['Santa', 'Tranquilo, ya levanté el servidor. Era apretar el botoncito verde, ¿no?']);
      modoSanta = 'saludar';
      await di(['Santa', 'Yo cubro la guardia. Jo, jo, jo.'], ['Santa', 'Feliz Navidad, colega.']);
      await pausa(1);
      await corte('#0b0f17', () => {
        lugar('dentro'); audio.musica('cena'); matCel.emissiveIntensity = 0;
        todos.forEach(sentar); familia.forEach((a) => mirarA(a, Panda));
        toma([0, 1.85, -2.5], [0, 1.45, -5.6]);
      });
      await pausa(0.9);
      await di(['Papá', '¿Quién era, hijo?'], ['Panda', 'Un colega. Dice que hoy la guardia es suya.']);
      pararEnMesa('celebrar'); audio.efecto('exito');
      for (const [x, c] of [[-1.6, COLORES.dorado], [1.6, COLORES.rosa]]) kit.estallido(escena, V(x, 2.4, -4.7), c, 22, 3);
      await pausa(2);
      todos.forEach(sentar);
      await di(['Mamá', 'Comé, puej, que se enfría.'], ['Panda', 'Feliz Navidad, familia.']);
      familia.forEach((a) => mirarA(a, null));

      // 6. Cierre: la cámara sale por la puerta y sube
      hud.reloj(null);
      frente.visible = true; puerta.rotation.y = puertaM;
      amb = AMB.fuera; ambVel = 0.16;
      volar(19);
      await pausa(7.5);
      fuegos.zona = 'cielo'; fuegos.ritmo = 0.55; fuegos.falta = 0;
      await pausa(6.5);
      for (let i = 0; i < CARTELES.length - 1; i++) { mostrar(i); await pausa(i ? 3.9 : 4.8); mostrar(-1); await pausa(0.8); }
      mostrar(CARTELES.length - 1); audio.efecto('campana');
      await pausa(1.2);
      await esperarE('Volver a la portada');
      if (vivo) completar();
    }

    // ---------------------------------------------------------------- Pequeñas animaciones de objetos
    let puertaM = 0, salto = -1, tapaVuela = -1, caida = 0, papelT = 0, papelO = null;
    function mostrarPapel(o) { papelO = o; papelT = 0; o.visible = true; }
    function moverObjetos(dt) {
      puerta.rotation.y += (puertaM - puerta.rotation.y) * Math.min(1, dt * 2.6);
      if (puertaM && frente.visible && !fuegos.zona) lSala.intensity += (24 - lSala.intensity) * Math.min(1, dt * 2);
      if (salto >= 0 && salto < 1) { // de la bolsa a la mesa
        salto = Math.min(1, salto + dt / 0.9);
        regalo.position.set(1.5 * (1 - salto), 0.5 + (MESA - 0.5) * salto + Math.sin(salto * Math.PI) * 1.1, -3.35 - 0.97 * salto);
        regalo.rotation.y = (1 - salto) * 6.283;
      }
      if (tapaVuela < 0) tapaR.position.y = 0.3;
      else if (tapaVuela < 1) { tapaVuela = Math.min(1, tapaVuela + dt / 0.8); const u = tapaVuela; tapaR.position.set(-0.62 * u, 0.3 * (1 - u) + Math.sin(u * Math.PI) * 0.7, 0.08 * u); tapaR.rotation.z = u * 6.283; }
      if (caida > 0) { caida = Math.max(0, caida - dt / 0.45); Panda.g.position.y = 0.3 * (1 - caida) + Math.sin(caida * Math.PI) * 0.45; Panda.g.position.z = -5.76 - 1.19 * caida; }
      if (papelO?.visible) {
        papelT = Math.min(1, papelT + dt / 0.7);
        const s = 1 - (1 - papelT) ** 3, cabe = Math.min(1, (1.8 * Math.tan(THREE.MathUtils.degToRad(camara.fov / 2)) * camara.aspect) / 1.25);
        papelO.position.set(0, 1.0 + 0.27 * s + Math.sin(tiempo * 1.6) * 0.006, -4.3 + 0.6 * s); papelO.scale.setScalar((0.02 + 0.12 * s) * cabe); papelO.rotation.x = -0.25;
      }
      if (alarma.on) { const p = 0.5 + 0.5 * Math.sin(tiempo * 7); lExtra.intensity = p * 9; matCel.emissive.set('#ff3040'); matCel.emissiveIntensity = p * 2.4; }
      if (fuegos.brillo > 0 && !oficina.visible) { fuegos.brillo = Math.max(0, fuegos.brillo - dt * 1.5); lExtra.intensity = fuegos.brillo * 110; }
      venSala.aspas.rotation.z += dt * 16; venSala.g.rotation.y = -1.0 + Math.sin(tiempo * 0.5) * 0.45;
      if (oficina.visible) {
        venOf.aspas.rotation.z += dt * 20;
        santa.animar(modoSanta, dt); santa.grupo.position.y = of.asiento.y - (modoSanta === 'saludar' ? 0.2 : 0);
      }
      if (!cine) siluetas.forEach((s, i) => { s.g.position.x = s.x + Math.sin(tiempo * (0.6 + i * 0.2) + i) * 0.1; s.g.position.y = 0.98 + Math.abs(Math.sin(tiempo * (i === 2 ? 4 : 1.8) + i)) * (i === 2 ? 0.14 : 0.02); });
    }

    // ---------------------------------------------------------------- Colisiones del tramo jugable
    jugador.colisiones.push(
      kit.colision(0, SUELO - 2.01, 6, 80, 2, 60), kit.colision(0, SUELO, 1.6, 10.6, 0.15, 3.4), kit.colision(0, 0, -0.15, 10.6, 3.4, 0.3),
      kit.colision(-3.65, 0, 1.9, 2.4, 1, 0.8), kit.colision(-4.7, SUELO, 6.2, 1.1, 3, 1.1), kit.colision(6.3, SUELO, 6.6, 0.8, 2, 0.8),
      kit.colision(-4.95, SUELO, 8.6, 7.4, 0.8, 0.2), kit.colision(4.95, SUELO, 8.6, 7.4, 0.8, 0.2));
    for (const x of [-5, -2.4, 2.4, 5]) jugador.colisiones.push(kit.colision(x, 0, 3.1, 0.2, 2.4, 0.2));

    colocar(Mama, 0.05, 0, -2.2); colocar(Papa, -1.6, 0, -3.2); colocar(Abuelita, 1.6, 0, -3.2); colocar(Hermanita, 0.8, 0, -3);
    audio.musica('cena');
    hud.reloj('23:59');
    hud.objetivo('Camina hasta la puerta de tu casa');
    let cerca = false;
    const aPuerta = new THREE.Vector3(0, 2.9, 0.6); hud.guia(aPuerta);

    return {
      desde: jugador.pos,
      update(dt) {
        if (!vivo) return;
        tiempo += dt;
        for (let i = esperas.length - 1; i >= 0; i--) if ((esperas[i].t -= dt) <= 0) esperas.splice(i, 1)[0].ok();
        if (pideE && input.pulsado('accion')) { const ok = pideE; pideE = null; hud.interaccion(null); ok(); }
        moverAmbiente(dt); moverObjetos(dt); moverVapor(); moverFuegos(dt);
        for (const a of familia) moverActor(a, dt);
        if (cine) { moverActor(Panda, dt); moverCamara(dt); } else {
          const p = jugador.pos;
          p.x = THREE.MathUtils.clamp(p.x, -7.8, 7.8); p.z = THREE.MathUtils.clamp(p.z, 0.45, 14.5);
          jugador.update(dt);
          const ya = p.z < 3 && Math.abs(p.x) < 1.7;
          if (ya !== cerca) { cerca = ya; hud.interaccion(ya ? 'Tocar la puerta' : null); }
          if (ya && input.pulsado('accion')) historia();
        }
        moverCreditos(dt); moverVelo(dt);
      },
      dispose() { vivo = false; esperas.length = 0; pideE = cam.ok = fundido.ok = null; for (const a of todos) a.ok = null; }
    };
  }
};
