import * as THREE from 'three';

const cubos = (escena, n, color, emisivo = color) => {
  const material = new THREE.MeshStandardMaterial({ color, emissive: emisivo, emissiveIntensity: 1, roughness: 0.8 });
  const malla = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), material, n);
  malla.frustumCulled = false; escena.add(malla);
  const pieza = new THREE.Object3D();
  const poner = (i, x, y, z, sx, sy, sz, giro = 0) => {
    pieza.position.set(x, y, z); pieza.scale.set(sx, sy, sz); pieza.rotation.set(0, giro, 0); pieza.updateMatrix(); malla.setMatrixAt(i, pieza.matrix); malla.instanceMatrix.needsUpdate = true;
  };
  poner.malla = malla;
  return poner;
};

export function vidaAlaska(kit, escena) {
  const humo = cubos(escena, 8, '#cbd7df'), ventana = cubos(escena, 2, '#ffb84d');
  const datos = Array.from({ length: 8 }, (_, i) => ({ fase: kit.azar(610 + i)() * 6.28, x: i < 4 ? -8 : 11, z: i < 4 ? -18.6 : -19, y: i < 4 ? 6 : 3.2 }));
  return (t) => {
    datos.forEach((p, i) => { const q = (t * 0.42 + p.fase) % 2.8; humo(i, p.x + Math.sin(t * 0.5 + p.fase) * 0.16, p.y + q * 0.52, p.z, 0.18 + q * 0.07, 0.16 + q * 0.06, 0.18 + q * 0.07); });
    ventana(0, -8.2, 1, -15.48, 1.3, 1, 0.12); ventana(1, -3.8, 1, -15.48, 1.3, 1, 0.12);
    const b = 0.85 + 0.3 * (0.5 + 0.5 * Math.sin(t * 4.2));
    // La luz propia de las ventanas respira como una fogata.
    ventana.malla.material.emissiveIntensity = b;
    ventana.malla.instanceMatrix.needsUpdate = true;
  };
}

export function vidaJapon(kit, escena) {
  const farol = cubos(escena, 8, '#ff5a48'), vapor = cubos(escena, 6, '#eee7dc'), neon = cubos(escena, 1, '#8edcff');
  const f = Array.from({ length: 8 }, (_, i) => ({ x: -5.5 + (i % 4) * 3.65, z: i < 4 ? -17 : 9, y: 5.15, fase: kit.azar(720 + i)() * 6.28 }));
  return (t) => {
    f.forEach((p, i) => farol(i, p.x, p.y, p.z, 0.4, 0.5, 0.4, Math.sin(t * 1.3 + p.fase) * 0.045));
    for (let i = 0; i < 6; i++) { const q = (t * 0.55 + i * 0.47) % 2.2; vapor(i, -7.2 + Math.sin(t + i) * 0.12, 2 + q * 0.5, -26, 0.12 + q * 0.06, 0.16 + q * 0.06, 0.12 + q * 0.06); }
    neon(0, -6.6, 4.1, -25.03, 2.2, 0.55, 0.08);
    const pulso = Math.sin(t * 2.4 + 1.1) > 0.89 ? 0.35 : 1.15;
    neon.malla.material.emissiveIntensity = pulso;
  };
}

export function vidaMexico(kit, escena) {
  const vapor = cubos(escena, 6, '#f3d7c4'), llama = cubos(escena, 6, '#ff9a38'), luciernaga = cubos(escena, 4, '#ffd338');
  const r = kit.azar(831), bichos = Array.from({ length: 4 }, (_, i) => ({ x: (r() - 0.5) * 2 + (i % 2 ? 15.8 : -15.8), z: (r() - 0.5) * 3 - 6.4, fase: r() * 6.28 }));
  return (t) => {
    for (let i = 0; i < 6; i++) { const x = i < 3 ? -10.8 : 10.8, q = (t * 0.48 + i * 0.62) % 2.4; vapor(i, x + Math.sin(t + i) * 0.12, 1.7 + q * 0.5, -12.7, 0.13 + q * 0.05, 0.15 + q * 0.05, 0.13 + q * 0.05); }
    for (let i = 0; i < 6; i++) { const x = i < 3 ? -12.5 + i * 2 : 10.5 + (i - 3) * 2, z = i < 3 ? -13.9 : 17.1, b = 0.7 + 0.3 * Math.sin(t * 5 + i); llama(i, x, 0.52, z, 0.18 * b, 0.26 * b, 0.18 * b); }
    bichos.forEach((p, i) => { const a = t * (0.7 + i * 0.08) + p.fase; luciernaga(i, p.x + Math.sin(a) * 0.45, 1.8 + Math.sin(a * 1.7) * 0.35, p.z + Math.cos(a) * 0.45, 0.12, 0.12, 0.12); });
  };
}

export function vidaSilicon(kit, escena) {
  const red = cubos(escena, 8, '#2ee87a'), vapor = cubos(escena, 5, '#d7e1e2');
  const r = kit.azar(941), luces = Array.from({ length: 8 }, (_, i) => ({ x: i < 4 ? -8.8 : 8.8, y: 0.65 + (i % 4) * 1.05, z: -3.55, fase: r() * 6.28 }));
  return (t) => {
    luces.forEach((p, i) => { const b = 0.65 + 0.35 * Math.sin(t * 3 + p.fase); red(i, p.x - 0.5 + (i % 4) * 0.32, p.y, p.z, 0.13 * b, 0.13 * b, 0.13 * b); });
    for (let i = 0; i < 5; i++) { const q = (t * 0.5 + i * 0.55) % 2; vapor(i, 7.6 + Math.sin(t + i) * 0.1, 1.45 + q * 0.5, 5.2, 0.1 + q * 0.04, 0.13 + q * 0.05, 0.1 + q * 0.04); }
  };
}

export function vidaVenezuela(kit, escena) {
  const banderin = cubos(escena, 8, '#ffd338'), paloma = cubos(escena, 4, '#eef0e8'), vapor = cubos(escena, 5, '#f0dfcf');
  const r = kit.azar(1051), aves = Array.from({ length: 4 }, (_, i) => ({ x: -2.4 + i * 1.6, z: 2.2, fase: r() * 6.28 }));
  return (t) => {
    for (let i = 0; i < 8; i++) { const x = -14 + i * 4, q = Math.sin(t * 1.6 + i * 0.8); banderin(i, x, 4.9 - Math.sin((x + 17) / 34 * Math.PI) * 0.9 + q * 0.08, -10, 0.6, 0.55, 0.04, q * 0.12); }
    aves.forEach((p, i) => { const a = t * 2.3 + p.fase, paso = Math.sin(t * 1.1 + i) * 0.28; paloma(i, p.x + paso, 0.18 + Math.max(0, Math.sin(a)) * 0.12, p.z + Math.cos(t * 0.8 + p.fase) * 0.35, 0.32, 0.2 + Math.abs(Math.sin(a)) * 0.12, 0.22, Math.sin(a) * 0.15); });
    for (let i = 0; i < 5; i++) { const q = (t * 0.5 + i * 0.58) % 2; vapor(i, Math.sin(i * 12) * 0.45, 2.8 + q * 0.5, 6.7, 0.12 + q * 0.05, 0.14 + q * 0.05, 0.12 + q * 0.05); }
  };
}
