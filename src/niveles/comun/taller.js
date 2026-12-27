import * as THREE from 'three';

// Utilidades compartidas por los capítulos 2 y 3. Vive en una subcarpeta para que
// main.js no lo tome por un capítulo.
export function crearTaller(kit) {
  const grupo = (...h) => { const g = new THREE.Group(); if (h.length) g.add(...h); return g; };
  // Coloca sin perder la altura propia: siempre pasa x, y, z del origen del objeto.
  const poner = (padre, o, x = 0, y = 0, z = 0, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; padre.add(o); return o; };
  const brillo = (c, intensidad = 1.8) => ({ emisivo: c, intensidad, sombra: false });

  const matLiso = kit.colores();
  const matPulido = kit.colores({ roughness: 0.3, metalness: 0.12 });
  const matLuz = new THREE.MeshBasicMaterial({ vertexColors: true }), reloj = { value: 0 };
  // Las luces titilan un poco, cada una a su ritmo según el lugar donde está
  matLuz.onBeforeCompile = (sh) => {
    sh.uniforms.uT = reloj;
    sh.vertexShader = `uniform float uT;\n${sh.vertexShader}`.replace('#include <color_vertex>', '#include <color_vertex>\n vColor.rgb *= 0.84 + 0.16 * sin(uT * 3.2 + floor(position.x * 1.1) * 2.3 + floor(position.z * 1.1) * 4.1 + floor(position.y) * 1.7);');
  };

  function armar(partes, material, sombra) {
    let n = 0; for (const p of partes) n += p.geo.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), cla = new Uint8Array(n);
    const v = new THREE.Vector3(), nm = new THREE.Matrix3(); let i = 0;
    for (const { geo, matriz, color, clase } of partes) {
      const a = geo.attributes.position, b = geo.attributes.normal; nm.getNormalMatrix(matriz);
      cla.fill(clase, i / 3, i / 3 + a.count);
      for (let k = 0; k < a.count; k++, i += 3) {
        v.fromBufferAttribute(a, k).applyMatrix4(matriz).toArray(pos, i);
        v.fromBufferAttribute(b, k).applyMatrix3(nm).normalize().toArray(nor, i);
        color.toArray(col, i);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    if (material !== matLuz) g.setAttribute('clase', new THREE.BufferAttribute(cla, 1));
    const m = new THREE.Mesh(g, material); m.castShadow = sombra; m.receiveShadow = material !== matLuz;
    return m;
  }

  // Une un grupo quieto en cuatro mallas como mucho: con sombra, sin sombra, pulidas y luces.
  function soldar(g) {
    g.updateMatrixWorld(true);
    const inversa = g.matrixWorld.clone().invert(), conSombra = [], sinSombra = [], pulidas = [], luces = [], quitar = [];
    g.traverse((o) => {
      const m = o.material;
      if (!o.isMesh || o.isInstancedMesh || Array.isArray(m) || !m.color || m.map || m.emissiveMap || m.transparent) return;
      const luz = m.isMeshBasicMaterial || m.emissive.getHex() !== 0;
      const color = m.isMeshBasicMaterial ? m.color.clone() : luz ? m.emissive.clone().multiplyScalar(Math.min(1.25, m.emissiveIntensity)) : m.color.clone();
      const parte = { geo: o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, matriz: inversa.clone().multiply(o.matrixWorld), color, clase: kit.claseDe(m) };
      (luz ? luces : m.roughness < 0.5 ? pulidas : o.castShadow ? conSombra : sinSombra).push(parte); quitar.push(o);
    });
    const nuevas = [];
    if (conSombra.length) nuevas.push(armar(conSombra, matLiso, true));
    if (sinSombra.length) nuevas.push(armar(sinSombra, matLiso, false));
    if (pulidas.length) nuevas.push(armar(pulidas, matPulido, false));
    if (luces.length) nuevas.push(armar(luces, matLuz, false));
    for (const o of quitar) { o.removeFromParent(); o.geometry.dispose(); }
    if (nuevas.length) g.add(...nuevas);
    return g;
  }

  // Edificios con ventanas encendidas: todos en una sola malla.
  let matVentanas = null;
  function ventanas() {
    if (matVentanas) return matVentanas;
    const r = kit.azar(77), c = document.createElement('canvas'); c.width = c.height = 256;
    const p = c.getContext('2d'); p.fillStyle = '#000'; p.fillRect(0, 0, 256, 256);
    const tonos = ['#ffd98a', '#ffc766', '#ffe9bd', '#9fd4ff', '#ffb27a'];
    for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) {
      const v = r(); if (v > 0.56) continue;
      p.globalAlpha = v < 0.36 ? 1 : 0.38; p.fillStyle = tonos[Math.floor(r() * r() * 5)];
      p.fillRect(i * 16 + 4, j * 16 + 4, 8, 9);
    }
    p.globalAlpha = 1;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter;
    matVentanas = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.95 });
    return matVentanas;
  }
  // lista: { x, y, z, w, h, d, color }
  function torres(lista, { sombra = false, celda = [1.7, 2] } = {}) {
    const pos = [], nor = [], uv = [], col = [], c = new THREE.Color(), r = kit.azar(lista.length * 31 + 5);
    const cara = (a, b, d, e, n, uvs) => {
      for (const k of [0, 1, 2, 0, 2, 3]) { pos.push(...[a, b, d, e][k]); nor.push(...n); uv.push(...uvs[k]); col.push(c.r, c.g, c.b); }
    };
    for (const { x, y = 0, z, w, h, d, color } of lista) {
      c.set(color);
      const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, y1 = y + h;
      const u0 = Math.floor(r() * 16) / 16, v0 = Math.floor(r() * 16) / 16, alto = Math.max(1, Math.round(h / celda[1])) / 16;
      const lado = (l) => { const a = Math.max(1, Math.round(l / celda[0])) / 16; return [[u0, v0], [u0 + a, v0], [u0 + a, v0 + alto], [u0, v0 + alto]]; };
      cara([x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], lado(w));
      cara([x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], lado(w));
      cara([x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], lado(d));
      cara([x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], lado(d));
      const nada = [[0.002, 0.002], [0.002, 0.002], [0.002, 0.002], [0.002, 0.002]];
      cara([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], nada);
    }
    const g = new THREE.BufferGeometry();
    for (const [k, a, n] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n));
    const m = new THREE.Mesh(g, ventanas()); m.castShadow = sombra; m.receiveShadow = true;
    return m;
  }

  // Fuegos artificiales: todas las chispas en una malla, sin crear nada en vuelo.
  function crearFuegos(escena, { cuantos = 4, chispas = 44, tam = 0.5 } = {}) {
    const n = cuantos * chispas, aux = new THREE.Object3D(), c = new THREE.Color();
    const malla = new THREE.InstancedMesh(new THREE.BoxGeometry(tam, tam, tam), new THREE.MeshBasicMaterial({ fog: false }), n);
    malla.frustumCulled = false; aux.scale.setScalar(0); aux.updateMatrix();
    for (let i = 0; i < n; i++) { malla.setMatrixAt(i, aux.matrix); malla.setColorAt(i, c.set('#ffffff')); }
    const ramos = Array.from({ length: cuantos }, () => ({ t: 9, x: 0, y: 0, z: 0, f: 0 })), dirs = new Float32Array(n * 3), r = kit.azar(19);
    for (let i = 0; i < n; i++) { const u = r() * 6.283, v = r() * 2 - 1, q = Math.sqrt(1 - v * v), f = 0.75 + r() * 0.4; dirs.set([Math.cos(u) * q * f, v * f, Math.sin(u) * q * f], i * 3); }
    escena.add(malla);
    let turno = 0;
    return {
      lanzar(x, y, z, color = '#ffc53d', fuerza = 12) {
        const k = turno++ % cuantos; Object.assign(ramos[k], { t: 0, x, y, z, f: fuerza });
        c.set(color).multiplyScalar(2.2); for (let i = 0; i < chispas; i++) malla.setColorAt(k * chispas + i, c);
        malla.instanceColor.needsUpdate = true;
      },
      update(dt) {
        let vivo = false;
        ramos.forEach((b, k) => {
          if (b.t > 1.9) return;
          vivo = true; b.t += dt; const a = 1 - Math.exp(-b.t * 2.6), e = Math.max(0, 1 - b.t / 1.8);
          for (let i = k * chispas; i < (k + 1) * chispas; i++) {
            aux.position.set(b.x + dirs[i * 3] * b.f * a, b.y + dirs[i * 3 + 1] * b.f * a - b.t * b.t * 1.6, b.z + dirs[i * 3 + 2] * b.f * a);
            aux.scale.setScalar(e); aux.updateMatrix(); malla.setMatrixAt(i, aux.matrix);
          }
        });
        if (vivo) malla.instanceMatrix.needsUpdate = true;
      }
    };
  }

  // Reflejos: un cielo nocturno pequeño con manchas de luz, que three convierte en mapa de entorno.
  function reflejos(escena, { arriba = '#0c1546', abajo = '#7d6bc4', suelo = '#1b2030', fuerza = 0.55 } = {}) {
    const w = 64, h = 32, d = new Float32Array(w * h * 4), a = new THREE.Color(arriba), b = new THREE.Color(abajo), s = new THREE.Color(suelo), c = new THREE.Color(), r = kit.azar(41);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = (j + 0.5) / h; if (v < 0.5) c.copy(s); else c.copy(b).lerp(a, Math.min(1, (v - 0.5) * 3.2));
      if (v > 0.47 && v < 0.62 && r() < 0.24) c.set(['#ffc766', '#ffd98a', '#ff7a6a', '#6fe0ff'][Math.floor(r() * 4)]).multiplyScalar(2.5 + r() * 5);
      d.set([c.r, c.g, c.b, 1], (j * w + i) * 4);
    }
    const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.FloatType);
    t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
    escena.environment = t; escena.environmentIntensity = fuerza;
    return t;
  }

  return { titilar: (t) => { reloj.value = t; }, reflejos, grupo, poner, brillo, soldar, torres, crearFuegos };
}
