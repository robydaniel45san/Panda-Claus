import * as THREE from 'three';
import { armarOficina } from './oficina.js';
import { PANDAS } from '../multi/luchador.js';

export default function crearRelevo(ctx) {
  const { escena, kit, hud, camara, crearPanda, crearSanta } = ctx;
  escena.background = new THREE.Color('#a8d8f0'); escena.fog = new THREE.Fog('#b9dce9', 24, 62);
  kit.horizonte(escena, { y: -0.1, suelo: '#b6a77c', textura: 'adoquin', tipo: 'ciudad', color: '#819baa', cerca: 24, lejos: 44, cuantos: 30, alto: 9, semilla: 25 });
  escena.add(new THREE.HemisphereLight('#fff3d4', '#647886', 1.8));
  const sol = new THREE.DirectionalLight('#ffe2a3', 2.6); sol.position.set(-4, 8, 5); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); escena.add(sol);

  const oficina = armarOficina(kit); escena.add(oficina.grupo);
  const panda = crearPanda(), santa = crearSanta();
  panda.grupo.position.set(2.2, 0, 1); panda.grupo.rotation.y = -0.5;
  santa.grupo.position.copy(oficina.asiento); santa.grupo.position.y += 0.16; santa.grupo.position.z -= 0.2; santa.grupo.rotation.y = 0;
  panda.grupo.userData.relevo = 'Panda'; santa.grupo.userData.relevo = 'Santa'; escena.add(panda.grupo, santa.grupo);

  const ventilador = new THREE.Group(); ventilador.position.set(0.15, 1.02, 0.28);
  const pieza = (g, color, x, y, z, rz = 0) => { const m = new THREE.Mesh(g, kit.mat(color)); m.position.set(x, y, z); m.rotation.z = rz; m.castShadow = true; ventilador.add(m); };
  pieza(new THREE.CylinderGeometry(0.12, 0.16, 0.04, 8), '#3f4a57', 0, 0.02, 0);
  pieza(new THREE.CylinderGeometry(0.025, 0.04, 0.2, 8), '#3f4a57', 0, 0.14, 0);
  pieza(new THREE.TorusGeometry(0.16, 0.025, 6, 12), '#a9c2ce', 0, 0.34, 0, Math.PI / 2);
  pieza(new THREE.SphereGeometry(0.035, 8, 6), '#ffc53d', 0, 0.34, 0.015);
  for (let i = 0; i < 4; i++) pieza(new THREE.BoxGeometry(0.045, 0.12, 0.025), '#9dc1d2', Math.sin(i * Math.PI / 2) * 0.07, 0.34 + Math.cos(i * Math.PI / 2) * 0.07, 0.01, i * Math.PI / 2);
  escena.add(ventilador);
  const arbol = kit.arbolNavidad(1.5); arbol.position.set(4.7, 0, -1); escena.add(arbol);
  escena.add(kit.guirnalda([-2.4, 2.9, -1.7], [2.4, 2.9, -1.7], 12));

  // Dónde se para cada amigo y hacia dónde mira. Entran por el lado que les toca
  const destinos = [[-2.45, 1.9, 0.4], [-3.6, 1.3, 0.55], [3.45, 1.5, -0.55]], desde = ([x]) => Math.sign(x) * 9;
  const amigos = PANDAS.slice(1).map((p, i) => {
    const oso = crearPanda({ sudadera: p.color, orejas: p.color });
    oso.grupo.position.set(desde(destinos[i]), 0, destinos[i][1]); oso.grupo.visible = false; oso.grupo.userData.relevo = p.nombre; escena.add(oso.grupo); return oso;
  });
  escena.userData.relevo = { panda, santa, amigos, oficina };
  const gorro = new THREE.Group(); gorro.position.set(-0.95, 1.5, 0.8); gorro.scale.setScalar(1.5); gorro.visible = false;
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), kit.mat('#fff5e1', { emisivo: '#fff5e1', intensidad: 0.2 })); pom.position.y = 0.43; gorro.add(pom);
  const copa = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.42, 8), kit.mat('#d92f3a', { emisivo: '#d92f3a', intensidad: 0.25 })); copa.position.y = 0.25; gorro.add(copa);
  const ala = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 8, 12), kit.mat('#fff5e1', { emisivo: '#fff5e1', intensidad: 0.2 })); ala.rotation.x = Math.PI / 2; ala.position.y = 0.08; gorro.add(ala); escena.add(gorro);

  let toma = 0, terminada = false, llegada = 0, entrando = false;
  const encuadre = new THREE.Vector3(), mirada = new THREE.Vector3();
  const terminar = (saltar = false) => {
    if (terminada) return; terminada = true;
    if (saltar) hud.limpiar();
    ctx.completar();
  };
  const lineas = [
    { quien: 'Panda', texto: '25 de diciembre. Dormí ocho horas. Estoy sospechando de la cama.' },
    { quien: 'Santa', texto: '¡Y yo cubrí la guardia! Ventilador, pies arriba: una Navidad histórica.' },
    { quien: 'Santa', texto: 'El gorro necesita relevo cada año. La magia no reconoce vacaciones acumuladas.' },
    { quien: 'Panda', texto: 'Byte, Píxel y Nube. Les traje somó; el gorro pone el resto.' },
    { quien: 'Santa', texto: 'Les presento al gorro: quien gane la Vuelta al Mundo será el próximo Panda Claus. ¡Jo, jo!' },
    { quien: 'Panda', texto: 'Bueno. Esta vez compito después del desayuno.' }
  ];
  async function contar() {
    await hud.dialogo(lineas.slice(0, 3)); if (terminada) return;
    entrando = true; toma = 1;
    await hud.dialogo([lineas[3]]); if (terminada) return;
    toma = 2; gorro.visible = true;
    await hud.dialogo(lineas.slice(4)); terminar();
  }
  contar();

  return {
    update(dt, t) {
      panda.animar('quieto', dt); santa.animar('sentado', dt);
      if (entrando) llegada = Math.min(3.2, llegada + dt);
      amigos.forEach((p, i) => {
        const [x, z, mira] = destinos[i], retraso = i * 0.24, u = Math.max(0, Math.min(1, (llegada - retraso) / 2.5));
        if (entrando) p.grupo.visible = true;
        const s = u * u * (3 - 2 * u), inicio = desde(destinos[i]);
        p.grupo.position.set(inicio + (x - inicio) * s, 0, z);
        p.grupo.rotation.y = u < 1 ? (x < 0 ? Math.PI / 2 : -Math.PI / 2) : mira;
        p.animar(u < 1 ? 'correr' : 'quieto', dt, u < 1 ? 2 : 0);
      });
      gorro.rotation.y += dt * 0.8; gorro.position.y = 1.5 + (gorro.visible ? Math.sin(t * 2.4) * 0.035 : 0);
      const parado = camara.aspect < 1;
      encuadre.set(toma ? 0 : 0.6, toma ? 2.5 : 2.1, toma ? (parado ? 18 : toma === 1 ? 7.8 : 7.3) : parado ? 9.5 : 5.2);
      mirada.set(toma ? 0 : parado ? 0.9 : 0.6, parado ? 0.4 : 0.95, 0.3);
      const suavidad = 1 - Math.exp(-dt * 1.6); camara.position.lerp(encuadre, suavidad); camara.lookAt(mirada);
    },
    saltar() { terminar(true); },
    dispose() { if (!terminada) terminada = true; }
  };
}
