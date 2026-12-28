import { crearTaller } from './comun/taller.js';
import { crearCatedral } from '../modelos/crucenos.js';
import { crearUtileria } from './comun/utileria.js';
import { modelo } from '../modelos/modelos.js';

// Capítulo 2: El de rojo. Once azoteas de Equipetrol alrededor del trineo estrellado.
// x, z = centro; w, d = tamaño; y = altura del piso; seguro = a dónde se vuelve tras caer.
export const AZOTEAS = {
  panda: { x: 0, z: 0, w: 14, d: 12, y: 12, pared: '#3f6390', piso: '#cdbb9f', seguro: [1.5, 1.5] },
  rosa: { x: 13.5, z: -2, w: 8, d: 8, y: 12.8, pared: '#c96a3c', piso: '#e0a06c', seguro: [12.5, -1] },
  aires: { x: 15, z: -13, w: 8, d: 8, y: 13.9, pared: '#4f7f78', piso: '#9cc4b4', seguro: [14, -12] },
  tendal: { x: 3, z: -12.75, w: 8, d: 7.5, y: 13.2, pared: '#b5566a', piso: '#e3b1a6', seguro: [3, -11.5] },
  mirador: { x: 2, z: -25, w: 12, d: 10, y: 18, pared: '#5a4a94', piso: '#b9a8dc', seguro: [2, -23] },
  farmacia: { x: -13.5, z: -1, w: 8, d: 8, y: 12.6, pared: '#3d8a63', piso: '#a9d3b0', seguro: [-12.5, -1] },
  parrilla: { x: -13, z: -12, w: 8, d: 7.6, y: 13.8, pared: '#a8503a', piso: '#d9a184', seguro: [-12, -12] },
  tanque: { x: -5, z: -12.5, w: 3.2, d: 3.2, y: 14.4, pared: '#7d8a99', piso: '#d3dbe2', seguro: [-5, -12.5] },
  antenas: { x: -13, z: -23, w: 8, d: 8, y: 15.1, pared: '#44619c', piso: '#a8bbe0', seguro: [-13.5, -22] },
  servidores: { x: 14.5, z: -24, w: 8, d: 7.6, y: 15.3, pared: '#8a6a2f', piso: '#dcc486', seguro: [14.5, -23] },
  piscina: { x: 3, z: 13, w: 9, d: 8, y: 11.4, pared: '#2f8a9c', piso: '#d8e4e2', seguro: [1, 12] }
};
// Pasos entre techos: huecos de 3.2 m como mucho y subidas de 1.4 m como mucho.
export const SALTOS = [
  ['panda', 'rosa'], ['panda', 'farmacia'], ['panda', 'tendal'], ['panda', 'piscina'], ['rosa', 'aires'], ['tendal', 'tanque'],
  ['tanque', 'parrilla'], ['farmacia', 'parrilla'], ['parrilla', 'antenas'], ['aires', 'servidores']
];
export const PIEZAS = [
  { id: 'patín', techo: 'rosa', x: 14.6, z: -2.6, color: '#ffc53d', dice: '¡El patín! Estaba entre los cuñapés.' },
  { id: 'cascabel', techo: 'parrilla', x: -14, z: -11.6, color: '#ffe06a', dice: '¡El cascabel! Huele a churrasco.' },
  { id: 'riendas', techo: 'piscina', x: 0, z: 11.6, color: '#ff5a66', dice: '¡Las riendas! Alguien las usaba de tendedero.' },
  { id: 'motor de magia', techo: 'servidores', x: 15.6, z: -24.6, color: '#c07bff', dice: '¡El motor de magia! Todavía ronronea.' },
  { id: 'farol', techo: 'mirador', x: 2, z: -26.4, color: '#5fc4ff', dice: '¡El farol! Desde aquí se ve toda la ciudad.' }
];
export const VENTILADORES = [
  { x: 3, z: -14.4, y: 13.2, vx: 0, vy: 18.5, vz: -7 },
  { x: -10.4, z: -25.8, y: 15.1, vx: 8, vy: 17, vz: 0 }
];
const HUECO = '#3a2418';
const TRINEO = [-2.6, -3.2], SANTA = [0.1, -3.1];

export default {
  id: 'azotea', titulo: 'El de rojo', hora: '21:40',
  metas: ['Repara el trineo', 'No te caigas ni una vez', 'Saluda a todos los vecinos'],
  ayuda: { titulo: 'El de rojo', meta: 'Junta las 5 piezas del trineo, repartidas por las azoteas, y vuelve con Santa.',
    teclas: [['Moverte', 'W A S D'], ['Saltar', 'Espacio'], ['Correr', 'Shift'], ['Entregar las piezas', 'E'], ['Girar la cámara', 'Mouse']],
    puntos: ['La marca dorada señala la pieza más cercana.', 'Salta desde las franjas doradas del borde. Corriendo llegas más lejos.', 'Si te caes, te suben de nuevo y conservas tus piezas.'] },
  crear(ctx) {
    const { THREE, escena, camara, input, hud, audio, kit, estado } = ctx;
    const { caja, cilindro, esfera, colision, letrero, COLORES: C } = kit;
    const { grupo, poner, brillo, soldar, torres, crearFuegos, reflejos, titilar } = crearTaller(kit);
    kit.vestir({ asfalto: ['#1d212c', '#2b3648'], baldosa: '#4d5668', teja: '#a3433c', revoque: Object.values(AZOTEAS).flatMap((a) => [a.piso, `#${new THREE.Color(a.piso).multiplyScalar(0.62).getHexString()}`]) });
    const azar = kit.azar(2140), P = AZOTEAS.panda.y;
    estado.piezas = 0;
    audio.musica('azotea');

    // ---------- Ambiente ----------
    const { sol } = kit.noche(escena, { arriba: '#0c1546', abajo: '#7d6bc4', niebla: '#39427f', cerca: 50, lejos: 190, estrellas: 600 });
    sol.color.set('#ffe9d2'); sol.intensity = 1.25;
    escena.traverse((o) => { if (o.isHemisphereLight) { o.color.set('#b9c6ff'); o.groundColor.set('#7a5566'); o.intensity = 0.95; } });
    const entorno = reflejos(escena, { fuerza: 0.28 });
    const luz = (color, fuerza, alcance, x, y, z) => { const l = new THREE.PointLight(color, fuerza, alcance); l.position.set(x, y, z); escena.add(l); return l; };
    const luzPanda = luz('#ffcf9a', 5, 9, 0, 0, 0), luzTrineo = luz('#ff7a3a', 12, 10, TRINEO[0], P + 2, TRINEO[1] + 1);
    luz('#5fc4ff', 40, 14, 2, 21, -25); luz('#6fe6ff', 30, 12, 4.5, 13.4, 14);

    const jugador = new ctx.Jugador(ctx, { pos: [-1.6, P, 3.6], traje: false, camara: { distancia: 8, altura: 3.7 } });
    jugador.panda.grupo.rotation.y = Math.PI;
    const choca = (x, y, z, w, h, d) => jugador.colisiones.push(colision(x, y, z, w, h, d));

    // ---------- La ciudad de abajo ----------
    const ciudad = grupo(caja(420, 0.2, 420, '#2b3648', { y: -0.2, sombra: false, rugosidad: 0.3 }));
    for (const x of [-22, 23]) ciudad.add(caja(8, 0.05, 420, '#1d212c', { x, sombra: false, rugosidad: 0.3 }));
    for (const z of [-38, 24]) ciudad.add(caja(420, 0.06, 8, '#1d212c', { z, sombra: false, rugosidad: 0.3 }));
    for (let k = -100; k <= 100; k += 6) for (const x of [-22, 23]) ciudad.add(caja(0.25, 0.08, 2.6, '#ffc53d', { x, z: k, sombra: false }));
    for (let k = -100; k <= 100; k += 6) for (const z of [-38, 24]) ciudad.add(caja(2.6, 0.09, 0.25, '#ffc53d', { x: k, z, sombra: false }));
    const enCalle = (x, z, m = 6) => Math.abs(x + 22) < m || Math.abs(x - 23) < m || Math.abs(z + 38) < m || Math.abs(z - 24) < m;
    const lejos = [], TONOS = ['#4a5f8f', '#6a4f86', '#3f7480', '#8a5a6a', '#56648c', '#7a6a4f'];
    for (let i = 0; i < 150; i++) {
      const a = i * 2.39996, r = 40 + Math.sqrt(i) * 10.5, x = Math.cos(a) * r, z = Math.sin(a) * r - 8, w = 7 + azar() * 6, d = 7 + azar() * 6;
      if (enCalle(x, z, 9)) continue;
      lejos.push({ x, z, w, d, h: 8 + azar() * azar() * 44, color: TONOS[i % 6] });
    }
    // Nada tapa la catedral desde las azoteas
    for (let i = lejos.length - 1; i >= 0; i--) if (Math.hypot(lejos[i].x + 28, lejos[i].z + 70) < 25) lejos.splice(i, 1);
    escena.add(torres(lejos));
    lejos.forEach((e, i) => { if (e.h > 24) ciudad.add(caja(0.3, 5, 0.3, '#8792a8', { x: e.x, y: e.h, z: e.z, sombra: false }), caja(0.6, 0.6, 0.6, C.rojo, { x: e.x, y: e.h + 5, z: e.z, ...brillo('#ff4a4a', 2) })); else if (i % 3 === 0) ciudad.add(caja(e.w + 0.6, 0.5, e.d + 0.6, '#b5532f', { x: e.x, y: e.h, z: e.z, sombra: false })); });
    for (let k = -66; k <= 66; k += 11) {
      poner(ciudad, k % 2 ? kit.palmera(6.5) : kit.toborochi(6.5), -28, 0, k); poner(ciudad, k % 2 ? kit.toborochi(6) : kit.palmera(7), 29, 0, k + 4);
      ciudad.add(caja(0.2, 5, 0.2, '#596477', { x: -17.7, z: k + 5, sombra: false }), caja(0.7, 0.3, 0.7, C.dorado, { x: -17.7, y: 5, z: k + 5, ...brillo('#ffd98a', 2.2) }));
    }
    // Veredas y luz de los faroles, vistas desde arriba
    for (const x of [-27, -17, 18, 28]) ciudad.add(caja(2.4, 0.14, 420, '#4d5668', { x, sombra: false }));
    const pozos = []; for (let k = -61; k <= 71; k += 11) pozos.push([-18.6, k, 7], [20, k + 5, 6]); for (let k = -80; k <= 80; k += 16) pozos.push([k, -38, 7], [k, 24, 7]);
    escena.add(kit.charcos(pozos, '#ffb866', 0.5, 0.2));
    kit.horizonte(escena, { suelo: null, y: 0, cerca: 150, lejos: 178, cuantos: 90, alto: 27, color: '#6a62ad', semilla: 4 });
    // Catedral de San Lorenzo, la misma de la plaza en Bolivia
    const catedral = poner(ciudad, crearCatedral(kit), -34, 0, -84, 0.35); catedral.scale.setScalar(1.5);
    ciudad.add(caja(52, 0.12, 40, '#4d5668', { x: -28, y: 0, z: -70, sombra: false }));
    // Árbol gigante de la plaza
    const arbolote = poner(ciudad, grupo(), 48, 0, -74);
    for (let i = 0; i < 11; i++) {
      const w = 17 - i * 1.5; arbolote.add(caja(w, 3, w, i % 2 ? '#1c7a45' : '#23965a', { y: 2 + i * 2.6 }));
      for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.283 + i, m = w / 2 + 0.15, c = [C.rojo, C.dorado, '#6fd0ff', C.rosa][(k + i) % 4]; arbolote.add(caja(0.7, 0.7, 0.7, c, { x: Math.max(-1, Math.min(1, Math.cos(a) * 1.42)) * m, y: 2.5 + i * 2.6 + (k % 2), z: Math.max(-1, Math.min(1, Math.sin(a) * 1.42)) * m, ...brillo(c, 1.8) })); }
    }
    arbolote.add(caja(5, 1.3, 1.3, C.dorado, { y: 33, ...brillo(C.dorado, 2.2) }), caja(1.3, 5, 1.3, C.dorado, { y: 31.2, ...brillo(C.dorado, 2.2) }));
    escena.add(soldar(ciudad));

    // Reflectores que barren el cielo y nubes teñidas por la ciudad
    const matHaz = new THREE.MeshBasicMaterial({ color: '#8fb4ff', transparent: true, opacity: 0.045, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false });
    const reflectores = [[-34, -100], [52, -96], [6, -120]].map(([x, z]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(9, 0.8, 150, 14, 1, true).translate(0, 75, 0), matHaz); m.position.set(x, 4, z); escena.add(m); return m; });
    const NN = 70, nubes = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#8a78c9', transparent: true, opacity: 0.32, depthWrite: false, fog: false }), NN);
    nubes.frustumCulled = false; escena.add(nubes);

    // Autos: carrocerías y faros en dos mallas
    const N = 34, autos = new THREE.InstancedMesh(new THREE.BoxGeometry(1.9, 1.3, 4), new THREE.MeshStandardMaterial({ roughness: 0.6 }), N);
    const faros = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, 0.35, 0.3), new THREE.MeshBasicMaterial(), N * 2);
    const auxNube = new THREE.Object3D(), datosNube = Array.from({ length: NN }, (_, i) => { const g = Math.floor(i / 7), a = g * 0.63 - 3; return { x: Math.sin(a) * 170 + (azar() - 0.5) * 46, y: 62 + (g % 3) * 13 + (azar() - 0.5) * 8, z: -Math.cos(a) * 170 + (azar() - 0.5) * 26, w: 16 + azar() * 22, h: 4 + azar() * 5, d: 10 + azar() * 10 }; });
    const aux = new THREE.Object3D(), col = new THREE.Color(), datosAuto = [];
    autos.frustumCulled = faros.frustumCulled = false;
    for (let i = 0; i < N; i++) {
      datosAuto.push({ eje: i % 2, via: (i % 4 < 2 ? 0 : 1), s: i % 8 < 4 ? 1 : -1, p: azar() * 180 - 90, v: 8 + azar() * 7 });
      autos.setColorAt(i, col.set([C.rojo, C.blanco, C.dorado, '#2f9e56', '#4db4ff'][i % 5]));
      faros.setColorAt(i * 2, col.set('#fff0c0').multiplyScalar(2)); faros.setColorAt(i * 2 + 1, col.set('#ff3b3b').multiplyScalar(1.8));
    }
    escena.add(autos, faros);
    function moverAutos(dt) {
      datosAuto.forEach((a, i) => {
        a.p += a.v * a.s * dt; if (Math.abs(a.p) > 95) a.p = -95 * a.s;
        const carril = a.s * 1.9, x = a.eje ? a.p : [-22, 23][a.via] - carril, z = a.eje ? [-38, 24][a.via] + carril : a.p, ry = (a.eje ? Math.PI / 2 : 0) + (a.s < 0 ? Math.PI : 0);
        const fx = Math.sin(ry), fz = Math.cos(ry);
        aux.scale.setScalar(1); aux.rotation.set(0, ry, 0);
        aux.position.set(x, 0.8, z); aux.updateMatrix(); autos.setMatrixAt(i, aux.matrix);
        aux.position.set(x + fx * 2, 0.8, z + fz * 2); aux.updateMatrix(); faros.setMatrixAt(i * 2, aux.matrix);
        aux.position.set(x - fx * 2, 0.8, z - fz * 2); aux.updateMatrix(); faros.setMatrixAt(i * 2 + 1, aux.matrix);
      });
      autos.instanceMatrix.needsUpdate = faros.instanceMatrix.needsUpdate = true;
    }

    // ---------- Azoteas ----------
    const deco = grupo(), FOCOS = [C.rojo, C.verde, C.dorado, '#4db4ff'];
    escena.add(torres(Object.values(AZOTEAS).map((a) => ({ x: a.x, z: a.z, w: a.w, d: a.d, h: a.y - 0.6, color: a.pared })), { sombra: true }));
    for (const a of Object.values(AZOTEAS)) {
      deco.add(caja(a.w, 0.6, a.d, a.piso, { x: a.x, y: a.y - 0.6, z: a.z, rugosidad: 0.32 }));
      // Cornisas y balcones: dan relieve a la fachada
      for (let h = a.y - 4.2; h > 1; h -= 4) deco.add(caja(a.w + 0.36, 0.22, a.d + 0.36, a.piso, { x: a.x, y: h, z: a.z }));
      if (a.w > 4) for (const s of [-1, 1]) deco.add(caja(1.8, 0.16, 0.9, C.blanco, { x: a.x + s * a.w * 0.25, y: a.y - 8.1, z: a.z + a.d / 2 + 0.45 }), caja(1.8, 0.7, 0.08, '#3a4352', { x: a.x + s * a.w * 0.25, y: a.y - 7.95, z: a.z + a.d / 2 + 0.86 }), esfera(0.4, '#2f9e56', { x: a.x + s * a.w * 0.25, y: a.y - 7.1, z: a.z + a.d / 2 + 0.5 }));
      choca(a.x, a.y - 9, a.z, a.w, 9, a.d);
      const x0 = a.x - a.w / 2, x1 = a.x + a.w / 2, z0 = a.z - a.d / 2, z1 = a.z + a.d / 2;
      for (const z of [z0, z1]) deco.add(caja(a.w + 0.3, 0.34, 0.16, C.blanco, { x: a.x, y: a.y - 0.36, z }));
      for (const x of [x0, x1]) deco.add(caja(0.16, 0.34, a.d + 0.3, C.blanco, { x, y: a.y - 0.36, z: a.z }));
      const oscura = `#${new THREE.Color(a.piso).multiplyScalar(0.62).getHexString()}`;
      // Baldosas en damero, para sentir la distancia al saltar
      for (let i = 0; i < a.w / 2 - 0.5; i++) for (let j = 0; j < a.d / 2 - 0.5; j++) if ((i + j) % 2) deco.add(caja(1.96, 0.02, 1.96, oscura, { x: x0 + 1 + i * 2, y: a.y - 0.012, z: z0 + 1 + j * 2, sombra: false, rugosidad: 0.32 }));
      // Luces navideñas colgando del borde
      let k = 0;
      for (let x = x0 + 0.4; x < x1; x += 0.9, k++) for (const z of [z0 - 0.16, z1 + 0.16]) deco.add(caja(0.17, 0.24, 0.17, FOCOS[k % 4], { x, y: a.y - 0.68 - (k % 2) * 0.14, z, ...brillo(FOCOS[k % 4], 1.9) }));
      for (let z = z0 + 0.4; z < z1; z += 0.9, k++) for (const x of [x0 - 0.16, x1 + 0.16]) deco.add(caja(0.17, 0.24, 0.17, FOCOS[k % 4], { x, y: a.y - 0.68 - (k % 2) * 0.14, z, ...brillo(FOCOS[k % 4], 1.9) }));
    }
    // Franjas doradas: por aquí se salta
    function franja(a, b) {
      const dx = b.x - a.x, dz = b.z - a.z, hx = Math.abs(dx) - (a.w + b.w) / 2;
      const centro = (p, q, m, n) => (Math.max(p - m / 2, q - n / 2) + Math.min(p + m / 2, q + n / 2)) / 2;
      for (let i = 0; i < 3; i++) {
        const r = 0.45 + i * 0.5, largo = 2 - i * 0.55;
        if (hx > 0) deco.add(caja(0.22, 0.03, largo, C.dorado, { x: a.x + Math.sign(dx) * (a.w / 2 - r), y: a.y, z: centro(a.z, b.z, a.d, b.d), ...brillo(C.dorado, 1.1) }));
        else deco.add(caja(largo, 0.03, 0.22, C.dorado, { x: centro(a.x, b.x, a.w, b.w), y: a.y, z: a.z + Math.sign(dz) * (a.d / 2 - r), ...brillo(C.dorado, 1.1) }));
      }
    }
    for (const [i, j] of SALTOS) { franja(AZOTEAS[i], AZOTEAS[j]); franja(AZOTEAS[j], AZOTEAS[i]); }
    franja(AZOTEAS.servidores, AZOTEAS.mirador);
    for (const k of ['servidores', 'antenas', 'tendal']) franja(AZOTEAS.mirador, AZOTEAS[k]); // solo de bajada

    // Objetos detallados. Lo que se mueve (aspas, ropa, agua, colas) queda fuera de la unión.
    const U = crearUtileria(kit), vivos = grupo(), mueve = { aspas: [], prendas: [], aguas: [], colas: [] }; escena.add(vivos);
    function objeto(o, x, y, z, ry = 0) {
      poner(deco, o, x, y, z, ry); deco.updateMatrixWorld(true); const u = o.userData;
      const soltar = (m, lista) => { if (!m) return; vivos.attach(m); m.traverse((q) => { q.castShadow = false; }); if (m.isGroup) soldar(m); lista.push({ m, x: m.rotation.x, y: m.position.y }); };
      soltar(u.aspa, mueve.aspas); soltar(u.agua, mueve.aguas); soltar(u.cola, mueve.colas); for (const q of u.prendas ?? []) soltar(q, mueve.prendas);
      return o;
    }

    // --- Azotea de Corporación Panda
    objeto(U.casetaEscalera(), -5.3, P, 4.4); choca(-5.3, P, 4.4, 3, 2.85, 2.8);
    objeto(U.pesebre(), 5.7, P, -4.8); choca(5.7, P, -4.8, 1.8, 1.4, 1.1);
    objeto(U.gato('#e0913a'), -5.6, P + 2.9, 4.9, 0.4); objeto(U.maceta(), 6.4, P, 1.4); choca(6.4, P, 1.4, 0.6, 1.2, 0.6);
    poner(deco, letrero('CORPORACIÓN PANDA', { ancho: 10, alto: 1.5, brillo: 1.1 }), 0, P - 3.2, 6.12);
    poner(deco, kit.arbolNavidad(3.4), 5.7, P, 4.4); choca(5.7, P, 4.4, 1.6, 3, 1.6);
    poner(deco, kit.regalo(C.rojo, C.dorado, 0.6), 4.5, P, 4.9, 0.4); poner(deco, kit.regalo('#4db4ff', C.blanco, 0.5), 5.4, P, 3.2, 0.9);
    for (const [x, z] of [[-6.7, -5.7], [6.7, -5.7], [6.7, 5.7]]) deco.add(caja(0.16, 3.6, 0.16, '#596477', { x, y: P, z }));
    deco.add(kit.guirnalda([-6.7, P + 3.6, -5.7], [6.7, P + 3.6, -5.7], 22), kit.guirnalda([6.7, P + 3.6, -5.7], [6.7, P + 3.6, 5.7], 18));
    // Huella del choque
    for (let i = 0; i < 9; i++) deco.add(caja(0.5 + azar() * 0.7, 0.03, 0.4 + azar() * 0.8, i % 2 ? '#3a3230' : '#57483f', { x: TRINEO[0] + (azar() - 0.5) * 4, y: P + 0.02 + i * 0.002, z: TRINEO[1] + (azar() - 0.3) * 3.4, sombra: false }));
    for (let i = 0; i < 12; i++) deco.add(caja(0.2 + azar() * 0.25, 0.14 + azar() * 0.2, 0.2 + azar() * 0.25, '#b7a68c', { x: TRINEO[0] + (azar() - 0.5) * 5.4, y: P, z: TRINEO[1] + (azar() - 0.5) * 3.6 }));

    // --- Cuñapés Doña Rosa
    let y = AZOTEAS.rosa.y;
    objeto(U.quiosco(), 16.3, y, -4.9); choca(16.3, y, -4.9, 2.6, 2.4, 1.5);
    objeto(U.maceta(), 10.1, y, 1.4); choca(10.1, y, 1.4, 0.6, 1.2, 0.6);
    poner(deco, letrero('CUÑAPÉS DOÑA ROSA', { ancho: 6.4, alto: 1.3, color: '#ffe5a2', fondo: '#7a2f1f', brillo: 1 }), 13.5, y - 3, 2.12);

    // --- Aires acondicionados
    y = AZOTEAS.aires.y;
    for (const z of [-15.6, -13.6, -11.6]) { objeto(U.aireAcondicionado(), 17.9, y, z); choca(17.9, y, z, 1.5, 1.35, 1.3); }
    objeto(U.gato('#4a5160'), 17.7, y + 1.36, -13.6, -0.6);
    deco.add(kit.guirnalda([11.2, y + 3, -16.8], [18.8, y + 3, -16.8], 14)); for (const x of [11.2, 18.8]) deco.add(caja(0.14, 3, 0.14, '#596477', { x, y, z: -16.8 }));

    // --- Tendal: la ropa cuelga por encima de la cabeza
    y = AZOTEAS.tendal.y;
    objeto(U.tendedero(), 3, y, -10.6);

    // --- Mirador
    y = AZOTEAS.mirador.y;
    poner(deco, letrero('FELIZ NAVIDAD\nSANTA CRUZ', { ancho: 9, alto: 3.4, color: '#ffe06a', fondo: '#3a1f5c', brillo: 1.1 }), 2, y - 4.4, -19.88);
    objeto(U.antenaTorre(7), 6.6, y, -28.6); objeto(U.telescopio(), -2.9, y, -21.2, 2.6); choca(-2.9, y, -21.2, 0.8, 1.6, 0.8);
    objeto(U.maceta(), 7.4, y, -20.6);
    choca(6.6, y, -28.6, 0.5, 7, 0.5);
    for (const [a, b] of [[[-3.8, -29.8], [6.6, -28.6]], [[-3.8, -20.2], [-3.8, -29.8]]]) deco.add(kit.guirnalda([a[0], y + 3.2, a[1]], [b[0], y + 3.2, b[1]], 16));
    for (const [x, z] of [[-3.8, -29.8], [-3.8, -20.2]]) deco.add(caja(0.14, 3.2, 0.14, '#596477', { x, y, z }));
    objeto(U.bancoMirador(), -2.4, y, -27.1); choca(-2.4, y, -27.1, 1.8, 1, 0.6);

    // --- Farmacia
    y = AZOTEAS.farmacia.y;
    objeto(U.cruzFarmacia(), -16.3, y, -3.6);
    objeto(U.tanqueAgua(), -16, y, 1.6); choca(-16, y, 1.6, 1.9, 2.5, 1.9);
    objeto(U.maceta(), -10.2, y, 2.4); choca(-10.2, y, 2.4, 0.6, 1.2, 0.6); objeto(U.gato('#e8e2d6'), -13.6, y, 2.2, 0.8);
    poner(deco, letrero('FARMACIA EL TAJIBO', { ancho: 6.8, alto: 1.3, color: '#b6ffd2', fondo: '#174a3c', brillo: 1 }), -13.5, y - 3, 3.12);

    // --- Parrilla
    y = AZOTEAS.parrilla.y;
    objeto(U.parrilla(), -15.6, y, -14.8);
    choca(-15.6, y, -14.8, 2.2, 1.1, 1);
    objeto(U.mesaFiesta(), -10.6, y, -9.7); choca(-10.6, y, -9.7, 1.5, 0.9, 1.5);

    // --- Tanque, antenas y servidores
    y = AZOTEAS.antenas.y;
    for (const [x, z, h] of [[-15.8, -25.8, 5], [-13.4, -26.2, 3.6]]) { objeto(U.antenaTorre(h), x, y, z); choca(x, y, z, 0.4, h, 0.4); }
    objeto(U.antenaParabolica(), -16, y, -20.6, 0.5); choca(-16, y, -20.6, 1.5, 2.3, 1);
    y = AZOTEAS.servidores.y;
    deco.add(caja(1.6, 1.4, 2, '#dfe6ea', { x: 11.5, y, z: -24 }), caja(1.7, 0.06, 2.1, C.dorado, { x: 11.5, y: y + 1.4, z: -24, ...brillo(C.dorado, 0.9) })); choca(11.5, y, -24, 1.6, 1.43, 2);
    for (const z of [-26.4, -22]) { objeto(U.rackServidores(), 17.6, y, z, -Math.PI / 2); choca(17.6, y, z, 1, 2, 1.2); }
    objeto(U.maceta(), 11.1, y, -20.8);
    // Tablón entre el tendal y los aires
    deco.add(caja(4.8, 0.2, 1.8, C.madera, { x: 9, y: 13.35, z: -12.75 })); for (let i = 0; i < 5; i++) deco.add(caja(0.08, 0.02, 1.8, '#8a5c34', { x: 7.2 + i * 0.9, y: 13.55, z: -12.75 }));
    choca(9, 13.35, -12.75, 4.8, 0.2, 1.8);

    // --- Piscina
    y = AZOTEAS.piscina.y;
    objeto(U.piscina(), 5.2, y, 14.8); objeto(U.sombrilla(), 0, y, 15.5); choca(0, y, 15.5, 0.3, 2.6, 0.3);
    poner(deco, letrero('PROHIBIDO TIRARSE\nDESDE EL TRINEO', { ancho: 3.2, alto: 1.1, color: '#ffffff', fondo: '#b3202c', brillo: 0.9 }), 5.2, y + 0.9, 12.7);
    escena.add(soldar(deco));

    // ---------- Vecinos ----------
    const vecinos = [
      { x: 16.8, z: -2.4, techo: 'rosa', ry: -0.7, modo: 'quieto', dice: 'Doña Rosa: «¿Cuñapé para el camino, corazón?»', opc: { sudadera: '#d92f3a', orejas: '#f08fb8', delantal: '#ffc53d' } },
      { x: -16, z: -13.4, techo: 'parrilla', ry: 0.6, modo: 'quieto', dice: 'Don Nacho: «¡Ya casito sale la costilla!»', opc: { sudadera: '#2f6fe0', orejas: '#2f6fe0', delantal: '#f5f5f2', sombrero: '#c08a55' } },
      { x: 2.6, z: 15.9, techo: 'piscina', ry: 2.8, modo: 'celebrar', dice: 'Los del 4B: «¡Feliz Navidad, vecino! ¡Al agua!»', opc: { sudadera: '#23b7d6', orejas: '#ffc53d', lentes: true } },
      { x: -3, z: -22.6, techo: 'mirador', ry: 0.5, modo: 'quieto', dice: 'Lucía: «Desde aquí vi caer una estrella. Era roja y gritaba».', opc: { sudadera: '#c07bff', orejas: '#f08fb8', escala: 0.75 } }
    ].map((v) => { const p = ctx.crearPanda(v.opc); poner(escena, p.grupo, v.x, AZOTEAS[v.techo].y, v.z, v.ry); choca(v.x, AZOTEAS[v.techo].y, v.z, 0.8, 1.8, 0.8); return { ...v, y: AZOTEAS[v.techo].y, p, saludo: false }; });

    // Motas doradas alrededor de Panda
    const NM = 46, motas = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd98a').multiplyScalar(1.6) }), NM);
    motas.frustumCulled = false; escena.add(motas);

    // ---------- Ventiladores ----------
    const rotores = VENTILADORES.map((v) => {
      const g = poner(escena, grupo(cilindro(1.05, 0.2, '#4a5563'), cilindro(0.95, 0.04, C.dorado, { y: 0.2, ...brillo(C.dorado, 0.8) }), cilindro(0.82, 0.05, '#1b222c', { y: 0.21 })), v.x, v.y, v.z);
      const r = grupo(); for (let i = 0; i < 4; i++) { const a = caja(0.22, 0.05, 1.5, '#e8eef2'); a.rotation.y = (i * Math.PI) / 4; r.add(a); }
      r.position.y = 0.28; g.add(r); return r;
    });
    const NV = 44, viento = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 0.6, 0.07), new THREE.MeshBasicMaterial({ color: '#dff4ff', transparent: true, opacity: 0.55, depthWrite: false }), NV);
    viento.frustumCulled = false; escena.add(viento);

    // ---------- Santa y el trineo ----------
    const santa = ctx.crearSanta(); poner(escena, santa.grupo, SANTA[0], P, SANTA[1], 0.25);
    const trineo = poner(escena, modelo('trineo', kit.trineo()), TRINEO[0], P + 0.35, TRINEO[1], 0.85); trineo.rotation.z = -0.32; trineo.rotation.x = 0.16;
    choca(TRINEO[0], P, TRINEO[1], 2.4, 1.4, 2.4);
    const humo = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), new THREE.MeshBasicMaterial({ color: '#c9cfdb', transparent: true, opacity: 0.4, depthWrite: false })); m.userData.f = i / 7; escena.add(m); return m; });
    const estrellitas = grupo(...[0, 1, 2].map(() => caja(0.16, 0.16, 0.16, C.dorado, brillo(C.dorado, 2)))); escena.add(estrellitas);

    // ---------- Piezas ----------
    const formas = {
      'patín': (c) => [caja(0.2, 0.2, 1.7, c, { ...brillo(c, 1.1), y: 0.1 }), caja(0.2, 0.55, 0.2, c, { ...brillo(c, 1.1), y: 0.1, z: 0.9 }), caja(0.2, 0.2, 0.45, c, { ...brillo(c, 1.1), y: 0.6, z: 0.75 }), caja(0.2, 0.5, 0.2, c, { ...brillo(c, 1.1), y: 0.25, z: -0.4 })],
      'cascabel': (c) => [esfera(0.45, c, { ...brillo(c, 0.9), y: 0.5 }), caja(0.7, 0.08, 0.95, C.oscuro, { y: 0.35 }), caja(0.25, 0.25, 0.25, C.rojo, { ...brillo(C.rojo, 1.3), y: 0.95 })],
      'riendas': (c) => [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.42 - i * 0.05, 0.07, 6, 14), kit.mat(c, { emisivo: c, intensidad: 1.1 })); m.position.y = 0.3 + i * 0.22; m.rotation.x = Math.PI / 2 + (i - 1) * 0.3; return m; }),
      'motor de magia': (c) => [caja(0.65, 0.65, 0.65, c, { ...brillo(c, 1.4), y: 0.2 }), caja(0.8, 0.12, 0.8, C.dorado, { y: 0.1 }), caja(0.8, 0.12, 0.8, C.dorado, { y: 0.85 }), caja(0.14, 0.4, 0.14, C.dorado, { y: 0.95 })],
      'farol': (c) => [caja(0.5, 0.6, 0.5, c, { ...brillo(c, 1.6), y: 0.2 }), caja(0.65, 0.12, 0.65, C.oscuro, { y: 0.1 }), caja(0.65, 0.12, 0.65, C.oscuro, { y: 0.8 }), caja(0.3, 0.12, 0.3, C.oscuro, { y: 0.92 })]
    };
    const piezas = PIEZAS.map((d) => {
      const alto = AZOTEAS[d.techo].y, cuerpo = grupo(...formas[d.id](d.color)), g = poner(escena, grupo(cuerpo), d.x, alto, d.z);
      const haz = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.75, 16, 12, 1, true).translate(0, 8, 0), new THREE.MeshBasicMaterial({ color: d.color, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }));
      const aro = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.06, 6, 20), new THREE.MeshBasicMaterial({ color: d.color })); aro.rotation.x = Math.PI / 2; aro.position.y = 0.06;
      g.add(haz, aro);
      return { ...d, y: alto, g, cuerpo, tomada: false };
    });

    // ---------- Guion ----------
    const riendas = grupo(...[0, 1, 2, 3].map(() => caja(0.05, 0.05, 1, C.dorado, brillo(C.dorado, 1.1)))); riendas.visible = false; escena.add(riendas);
    const nudo = new THREE.Vector3();
    const fuegos = crearFuegos(escena, { cuantos: 4, tam: 0.75 }), relojes = [], parabas = [];
    const esperar = (seg) => new Promise((ok) => relojes.push({ seg, ok }));
    let fase = 'llegada', techo = AZOTEAS.panda, cuantas = 0, tCohete = 1.5, sopla = 0, tVuelo = 0, tBajada = 0, caidas = 0;
    const camPos = new THREE.Vector3(), camVe = new THREE.Vector3(), camMira = new THREE.Vector3();
    hud.objetivo('Algo enorme cayó en la azotea. Acércate a mirar.');

    const aMeta = new THREE.Vector3(), saludados = () => vecinos.filter((v) => v.saludo).length;
    const anotarPunto = () => ctx.guardarPunto({ piezas: piezas.map((z) => !!z.tomada), caidas, saludos: vecinos.map((v) => !!v.saludo), techo: Object.keys(AZOTEAS).find((k) => AZOTEAS[k] === techo) });
    function buscar() {
      fase = 'buscar'; jugador.activo = jugador.seguirCamara = true;
      santa.grupo.position.y = P - 0.18; santa.grupo.rotation.y = 0.35;
      hud.objetivo(cuantas === 5 ? '¡Ya están las cinco! Vuelve con Santa.' : 'Recupera las 5 piezas. Sigue la marca y salta desde las franjas doradas.');
      hud.contador('piezas', `Piezas: ${cuantas} / 5`);
    }
    async function encuentro() {
      fase = 'dialogo'; jugador.activo = false; jugador.seguirCamara = false;
      camPos.set(3.6, P + 2.5, 0.9); camMira.set(-1.1, P + 0.7, -3.2);
      await hud.dialogo([
        { quien: 'Panda', texto: 'Señor… ¿está vivo? ¿Lo mandó Recursos Humanos?' },
        { quien: 'Santa', texto: 'Traje de lana. Treinta y ocho grados. Excelente plan, Nicolás.' },
        { quien: 'Panda', texto: '¿Y los renos?' },
        { quien: 'Santa', texto: 'Reventó un cohetillo y se fueron. No los juzgo.' },
        { quien: 'Santa', texto: 'Quedan millones de regalos y el trineo perdió cinco piezas.' },
        { quien: 'Santa', texto: 'Cuatrocientos años sin fallar una noche. Y mira cómo termino.' },
        { quien: 'Panda', texto: 'A mí me esperan a las doce, en casa. Lo prometí.' },
        { quien: 'Santa', texto: 'Entonces vete, hijo. Nadie te va a culpar.' },
        { quien: 'Panda', texto: '...Mi mamá dice que uno no se rinde mientras quede un paso. Aquí quedan cinco.' }
      ]);
      buscar(); anotarPunto();
    }
    if (ctx.punto) { // sigue con las piezas que ya tenía
      piezas.forEach((z, i) => { if (ctx.punto.piezas[i]) { z.tomada = true; z.g.visible = false; cuantas++; } });
      vecinos.forEach((v, i) => { v.saludo = !!ctx.punto.saludos?.[i]; }); caidas = ctx.punto.caidas | 0; estado.piezas = cuantas;
      techo = AZOTEAS[ctx.punto.techo] ?? techo; if (techo !== AZOTEAS.panda) jugador.teletransportar(techo.seguro[0], techo.y + 0.05, techo.seguro[1]);
      buscar();
    }
    async function despegue() {
      fase = 'final'; jugador.activo = false; jugador.seguirCamara = false; hud.guia(null);
      hud.interaccion(null); hud.objetivo(null);
      jugador.teletransportar(2.5, P, -2.2); jugador.panda.grupo.rotation.y = -0.15;
      camPos.set(3, P + 2.2, 3.8); camMira.set(0.9, P + 1.1, -2.8);
      await hud.dialogo([
        { quien: 'Panda', texto: '¡Elay! Cinco de cinco. Compila sin errores.' },
        { quien: 'Santa', texto: 'Te caíste, te levantaste y volviste a saltar. Eso no se enseña hablando.' },
        { quien: 'Santa', texto: 'Falta una sola cosa. Ten, el gorro. Solo un ratito.' }
      ]);
      jugador.panda.ponerTraje(true); audio.efecto('exito');
      kit.estallido(escena, [2.5, P + 1.2, -2.2], '#ff3c55', 40, 6); kit.estallido(escena, [2.5, P + 1.6, -2.2], C.dorado, 30, 7);
      camPos.set(3.1, P + 1.9, 2.5); camMira.set(1.3, P + 1.1, -2.7);
      await esperar(1.9);
      await hud.dialogo([
        { quien: 'Panda', texto: 'Me queda… demasiado bien. ¿Cómo me lo saco?' },
        { quien: 'Santa', texto: 'El traje no busca al más fuerte. Busca al que no se rinde. Vuela, Panda Claus.' },
        { quien: 'Panda', texto: '¿Y quién va a tirar del trineo?' }
      ]);
      camPos.set(3.4, P + 2.6, 6.4); camMira.set(-1.4, P + 2.3, -0.8); audio.efecto('paraba');
      for (let i = 0; i < 4; i++) { const p = kit.paraba(i % 2 ? '#2d79ed' : '#3b5fe0'); escena.add(p); parabas.push(p); }
      riendas.visible = true;
      tBajada = 0.001;
      await esperar(2.6); audio.efecto('paraba');
      await hud.dialogo([
        { quien: 'Paraba', texto: '¡CUÑAPÉ! ¡CUÑAPÉ!' },
        { quien: 'Panda', texto: 'Dos por cabeza y uno de yapa. Última oferta.' },
        { quien: 'Paraba', texto: '¡TRATO HECHO!' }
      ]);
      audio.efecto('campana'); fase = 'vuela'; tVuelo = 0;
      await esperar(3.4);
      estado.piezas = 5; ctx.completar({ metas: [true, caidas === 0, saludados() === vecinos.length], datos: [['Caídas', `${caidas}`], ['Vecinos saludados', `${saludados()} de ${vecinos.length}`]] });
    }

    function buscarPiezas() {
      const p = jugador.pos;
      for (const z of piezas) {
        if (z.tomada || Math.hypot(p.x - z.x, p.z - z.z) > 1.15 || Math.abs(p.y - z.y) > 1.9) continue;
        z.tomada = true; z.g.visible = false; estado.piezas = ++cuantas;
        audio.efecto('moneda'); kit.estallido(escena, [z.x, z.y + 0.8, z.z], z.color, 30, 5);
        hud.contador('piezas', `Piezas: ${cuantas} / 5`); hud.aviso(z.dice, 3); anotarPunto();
        if (cuantas === 5) { audio.efecto('campana'); hud.objetivo('¡Ya están las cinco! Vuelve con Santa.'); }
      }
      let meta = null, menor = Infinity;
      for (const z of piezas) { const d = Math.hypot(p.x - z.x, p.z - z.z); if (!z.tomada && d < menor) { menor = d; meta = z; } }
      const mx = meta ? meta.x : SANTA[0], mz = meta ? meta.z : SANTA[1];
      hud.guia(aMeta.set(mx, (meta ? meta.y : P) + 2.1, mz));
      const cerca = cuantas === 5 && Math.hypot(p.x - SANTA[0], p.z - SANTA[1]) < 3.4 && Math.abs(p.y - P) < 1.5;
      hud.interaccion(cerca ? 'Entregar las piezas' : null);
      if (cerca && input.pulsado('accion')) despegue();
    }

    return {
      desde: jugador.pos,
      update(dt, t) {
        for (let i = relojes.length - 1; i >= 0; i--) if ((relojes[i].seg -= dt) <= 0) relojes.splice(i, 1)[0].ok();
        const p = jugador.pos;
        if (fase !== 'vuela') {
          jugador.update(dt);
          if (fase === 'final') { jugador.panda.grupo.rotation.y = 0.5; if (jugador.panda.conTraje && !hud.enDialogo) jugador.panda.animar('celebrar', dt); }
        }
        if (fase === 'llegada' && Math.hypot(p.x - SANTA[0], p.z - SANTA[1]) < 3.6) encuentro();
        else if (fase === 'buscar') {
          buscarPiezas();
          sopla -= dt;
          for (const v of VENTILADORES) if (sopla <= 0 && Math.hypot(p.x - v.x, p.z - v.z) < 1.05 && Math.abs(p.y - v.y) < 0.6) { jugador.empujar(v.vx, v.vy, v.vz); jugador.empuje = 0.75; sopla = 1; audio.efecto('cohete'); }
        }

        // Caer no es perder
        if (jugador.enSuelo) for (const a of Object.values(AZOTEAS)) if (Math.abs(p.x - a.x) < a.w / 2 + 0.4 && Math.abs(p.z - a.z) < a.d / 2 + 0.4 && p.y > a.y - 0.1 && p.y < a.y + 3) { techo = a; break; }
        if (p.y < techo.y - 7.5) {
          jugador.teletransportar(techo.seguro[0], techo.y + 0.05, techo.seguro[1]); audio.efecto('golpe');
          hud.aviso(['Un toborochi te devolvió de un rebote.', 'Caíste en la hamaca del vecino. Arriba otra vez.', 'El portero ya te conoce. Te subió en ascensor.'][caidas++ % 3], 2.8);
        }

        // Santa, humo y trineo
        const arreglado = fase === 'final' || fase === 'vuela';
        santa.animar(fase === 'llegada' || fase === 'dialogo' ? 'desmayado' : fase === 'vuela' ? 'saludar' : 'sentado', dt);
        estrellitas.visible = fase === 'llegada' || fase === 'dialogo';
        estrellitas.children.forEach((e, i) => { const a = t * 3 + i * 2.09; e.position.set(SANTA[0] - 0.4 + Math.cos(a) * 0.6, P + 1.1, SANTA[1] - 1.7 + Math.sin(a) * 0.6); });
        for (const h of humo) { const f = (h.userData.f + t * 0.28) % 1; h.visible = !arreglado; h.position.set(TRINEO[0] + Math.sin(f * 5 + h.userData.f * 9) * 0.4, P + 1.5 + f * 4.5, TRINEO[1] - 0.4); h.rotation.set(f * 3, f * 4, 0); h.scale.setScalar(0.6 + f * 1.8); h.material.opacity = 0.42 * (1 - f); }
        luzTrineo.intensity = arreglado ? 14 : 11 + Math.sin(t * 17) * 3 + Math.sin(t * 7) * 2;
        if (arreglado) {
          const k = Math.min(1, dt * 3), r = trineo.rotation; r.z -= r.z * k; r.x -= r.x * k; r.y -= r.y * k;
          if (fase === 'vuela') tVuelo += dt;
          const sube = Math.max(0, tVuelo - 0.9), alto = sube * sube * 1.6, ade = sube * sube * 1.9;
          trineo.position.set(TRINEO[0], P + 0.05 + alto + (tBajada ? Math.sin(t * 3) * 0.05 + 0.15 : 0), TRINEO[1] + ade);
          r.x = -Math.min(0.35, sube * 0.3);
          if (tBajada) tBajada += dt;
          parabas.forEach((a, i) => {
            const e = Math.min(1, Math.max(0, tBajada - i * 0.15) / 2), s = 1 - e * e * (3 - 2 * e), ang = i * 1.6 + s * 5;
            a.position.set(TRINEO[0] + (i % 2 ? 0.95 : -0.95) + Math.cos(ang) * 9 * s, P + 1.5 + (i >> 1) * 0.35 + s * 11 + Math.sin(t * 4 + i) * 0.12 + alto * 1.15, TRINEO[1] + 2.9 + (i >> 1) * 1.4 + Math.sin(ang) * 9 * s + ade);
            a.rotation.y = s * 4; a.userData.alas(t + i * 0.3);
            // Rienda: del frente del trineo a la paraba, cuando ya llegó
            const c = riendas.children[i]; nudo.set(i % 2 ? 0.5 : -0.5, 1.25, 1.2).applyEuler(trineo.rotation).add(trineo.position);
            c.visible = s < 0.04; c.position.copy(nudo).add(a.position).multiplyScalar(0.5); c.scale.z = nudo.distanceTo(a.position); c.lookAt(a.position);
          });
          if (fase === 'vuela') {
            const g = jugador.panda.grupo, q = Math.min(1, tVuelo / 0.7), dx = TRINEO[0], dz = TRINEO[1] - 0.25;
            g.position.set(1.3 + (dx - 1.3) * q, (q < 1 ? P + 0.7 * q + Math.sin(q * Math.PI) * 1.5 : trineo.position.y + 0.65), -0.9 + (dz + 0.9) * q + (q < 1 ? 0 : ade));
            g.rotation.y = 0.5 * (1 - q); g.rotation.x = q < 1 ? 0 : r.x; jugador.panda.animar(q < 1 ? 'saltar' : 'volar', dt);
            camMira.set(TRINEO[0], P + 1.8 + alto * 0.9, TRINEO[1] + 1.5 + ade * 0.8);
          }
        }
        if (jugador.seguirCamara) camVe.set(p.x, p.y + 1.5, p.z);
        else { camara.position.lerp(camPos, 1 - Math.exp(-dt * 2.6)); camVe.lerp(camMira, 1 - Math.exp(-dt * 4)); camara.lookAt(camVe); }

        // Vida del barrio
        titilar(t);
        for (const a of mueve.aspas) a.m.rotation.y = t * 9;
        mueve.prendas.forEach((a, i) => { a.m.rotation.x = a.x + Math.sin(t * 1.8 + i * 0.9) * 0.13; });
        for (const a of mueve.aguas) a.m.position.y = a.y + Math.sin(t * 1.6) * 0.012;
        mueve.colas.forEach((a, i) => { a.m.rotation.z = Math.sin(t * 1.9 + i * 2) * 0.3; });
        for (const v of vecinos) {
          const d = Math.hypot(p.x - v.x, p.z - v.z), alto = Math.abs(p.y - v.y) < 2.5; v.p.grupo.visible = d < 30;
          if (d > 30) continue;
          const cerca = d < 3.4 && alto; let mira = cerca ? Math.atan2(p.x - v.x, p.z - v.z) - v.ry : Math.sin(t * 0.6 + v.x) * 0.3;
          mira = Math.atan2(Math.sin(mira), Math.cos(mira)); v.p.mirar(Math.max(-1, Math.min(1, mira)));
          v.p.animar(cerca ? 'celebrar' : v.modo, dt);
          if (cerca && !v.saludo && fase === 'buscar') { v.saludo = true; hud.aviso(v.dice, 3.4); hud.contador('vecinos', `Vecinos: ${saludados()} / ${vecinos.length}`); }
        }
        reflectores.forEach((m, i) => { m.rotation.set(Math.sin(t * 0.23 + i * 2) * 0.4, 0, Math.cos(t * 0.19 + i * 1.7) * 0.5); });
        datosNube.forEach((n, i) => { auxNube.position.set(n.x + Math.sin(t * 0.02 + i) * 12, n.y, n.z); auxNube.scale.set(n.w, n.h, n.d); auxNube.updateMatrix(); nubes.setMatrixAt(i, auxNube.matrix); });
        nubes.instanceMatrix.needsUpdate = true;
        for (let i = 0; i < NM; i++) {
          const f = (i * 0.618 + t * 0.07) % 1, a = i * 2.4 + t * 0.12, q = 2.5 + (i % 9);
          aux.rotation.set(t + i, t, 0); aux.scale.setScalar(Math.sin(f * Math.PI)); aux.position.set(p.x + Math.cos(a) * q, p.y - 1 + f * 6, p.z + Math.sin(a) * q); aux.updateMatrix(); motas.setMatrixAt(i, aux.matrix);
        }
        motas.instanceMatrix.needsUpdate = true;
        for (const z of piezas) if (!z.tomada) { z.cuerpo.position.y = 0.55 + Math.sin(t * 2.2 + z.x) * 0.16; z.cuerpo.rotation.y = t * 1.6; }
        for (const r of rotores) r.rotation.y = t * 16;
        for (let i = 0; i < NV; i++) {
          const v = VENTILADORES[i % 2], f = (i * 0.137 + t * 0.9) % 1, a = i * 2.4;
          aux.rotation.set(0, 0, 0); aux.scale.setScalar(1 - f); aux.position.set(v.x + Math.cos(a) * 0.65 + v.vx * f * 0.35, v.y + 0.4 + f * 5, v.z + Math.sin(a) * 0.65 + v.vz * f * 0.35);
          aux.updateMatrix(); viento.setMatrixAt(i, aux.matrix);
        }
        viento.instanceMatrix.needsUpdate = true;
        moverAutos(dt); fuegos.update(dt);
        if ((tCohete -= dt) <= 0) {
          tCohete = 1.8 + azar() * 2.4; const a = azar() * 2.6 - 1.3;
          fuegos.lanzar(Math.sin(a) * 85, 34 + azar() * 22, -8 - Math.cos(a) * 85, [C.rojo, C.verde, C.dorado, '#6fd0ff', C.rosa][Math.floor(azar() * 5)], 13 + azar() * 6);
          if (azar() < 0.4) audio.efecto('cohete');
        }
        luzPanda.position.set(p.x + 0.8, p.y + 2.8, p.z + 1.6);
        sol.target.position.set(p.x, p.y, p.z); sol.position.set(p.x - 16, p.y + 34, p.z + 15);
      },
      dispose() { hud.quitar('piezas'); entorno.dispose(); }
    };
  }
};
