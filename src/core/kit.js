import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const COLORES = {
  verde: '#2ee87a', rojo: '#d92f3a', blanco: '#f5f5f2', oscuro: '#161b22', gris: '#64717f',
  madera: '#c08a55', dorado: '#ffc53d', piel: '#e8b48c', cielo: '#22314d', rosa: '#f08fb8', azul: '#2f6fe0'
};

export function azar(semilla = 1) {
  let a = semilla >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Detalle de superficie calculado en la gráfica: no descarga imágenes ni suma dibujos. Se mide en metros
// del objeto, así que no se estira, y de lejos se apaga para que no parpadee. Todas las texturas comparten
// un solo programa y cambian por números, porque compilar uno por textura traba el arranque de la escena.
//   pieza: ancho, alto, corrimiento entre filas, grosor de la junta    (ancho negativo = parada, como tablas)
//   tono:  base, variación por pieza, oscuro de la junta, damero
//   ruido: manchas (fuerza, frecuencia) y grano (fuerza, frecuencia; negativo = destellos)
const SUPERFICIES = {
  liso: [[9e3, 9e3, 0, 0], [1, 0, 1, 0], [0.1, 0.35, 0, 1]],
  baldosa: [[1.5, 1.5, 0, 0.035], [0.93, 0.16, 0.66, 0.07], [0.06, 5, 0, 1]],
  adoquin: [[1.1, 0.62, 0.5, 0.04], [0.84, 0.3, 0.55, 0], [0, 1, 0, 1]],
  ladrillo: [[0.8, 0.32, 0.5, 0.022], [0.88, 0.22, 0.72, 0], [0, 1, 0, 1]],
  madera: [[-3.4, 0.42, 0.37, 0.02], [0.86, 0.2, 0.6, 0], [0, 1, 0.05, 6]],
  nieve: [[9e3, 9e3, 0, 0], [0.98, 0, 1, 0], [0.14, 0.5, -0.35, 14]],
  tierra: [[9e3, 9e3, 0, 0], [0.97, 0, 1, 0], [0.3, 0.45, 0.1, 4]],
  asfalto: [[9e3, 9e3, 0, 0], [0.98, 0, 1, 0], [0.42, 0.2, 0.3, 9]],
  pasto: [[9e3, 9e3, 0, 0], [0.95, 0, 1, 0], [0.55, 0.6, 0.4, 5]],
  revoque: [[9e3, 9e3, 0, 0], [0.98, 0, 1, 0], [0.2, 0.7, 0.05, 9]],
  teja: [[0.38, 0.62, 0.5, 0.045], [0.8, 0.36, 0.5, 0], [0.12, 0.6, 0, 1]],
  parquet: [[-1.7, 0.27, 0.41, 0.012], [0.82, 0.3, 0.6, 0], [0.1, 0.6, 0.05, 8]],
  panel: [[2.2, 1.3, 0, 0.03], [0.96, 0.08, 0.6, 0], [0.08, 0.5, 0, 1]],
  alfombra: [[0.3, 0.3, 0.5, 0.03], [0.88, 0.2, 0.85, 0], [0.08, 0.8, 0.1, 12]]
};
const CLASES = Object.keys(SUPERFICIES), TABLA = CLASES.flatMap((k) => SUPERFICIES[k].map((v) => new THREE.Vector4(...v)));
// Ruido suave de 64 x 64 compartido por suelos y cielo: leerlo cuesta mucho menos que calcularlo
let ruidoT = null;
function ruido() {
  if (ruidoT) return ruidoT;
  const r = azar(97), d = new Uint8Array(4096).map(() => r() * 256);
  ruidoT = new THREE.DataTexture(d, 64, 64, THREE.RedFormat); ruidoT.wrapS = ruidoT.wrapT = THREE.RepeatWrapping;
  ruidoT.magFilter = THREE.LinearFilter; ruidoT.minFilter = THREE.LinearMipmapLinearFilter; ruidoT.generateMipmaps = true; ruidoT.needsUpdate = true;
  return ruidoT;
}
const SUAVE = 'uniform sampler2D ruidoT; float suaveS(vec2 q){ vec2 i=floor(q),f=fract(q); return texture2D(ruidoT,(i+.5+f*f*(3.-2.*f))/64.).r; }';
// La clase sale del material o, si varias piezas se unieron en una malla con color por vértice, del atributo "clase".
// Además oscurece el pie de las paredes: asienta casas y muebles en el suelo sin calcular sombras de más.
function detallar(m, clase = 'liso') {
  const base = { value: CLASES.indexOf(clase) };
  m.userData.clase = base.value;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { ruidoT: { value: ruido() }, tabla: { value: TABLA }, claseM: base });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute float clase; uniform float claseM; uniform vec4 tabla[${TABLA.length}]; varying vec3 vSup; varying vec4 vCara; flat varying vec4 sPieza,sTono,sRuido;`).replace('#include <begin_vertex>', `#include <begin_vertex>
      vSup=position; vCara=vec4(normal,(modelMatrix*vec4(position,1.)).y); { int c=int(clase+claseM+.5)*3; sPieza=tabla[c]; sTono=tabla[c+1]; sRuido=tabla[c+2]; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vSup; varying vec4 vCara; flat varying vec4 sPieza,sTono,sRuido; ${SUAVE}
      float azarS(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }`).replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 n=abs(vCara.xyz); vec2 u=n.y>.6?vSup.xz:(n.x>.6?vSup.zy:vSup.xy), fu=fwidth(u); float a=max(fu.x,fu.y), cerca=1.-smoothstep(.06,.3,a);
        vec2 t=abs(sPieza.xy), p=(sPieza.x<0.?u.yx:u)/t; p.x+=mod(floor(p.y),2.)*sPieza.z; vec2 b=floor(p), d=min(fract(p),1.-fract(p))*t;
        float mancha=suaveS(u*sRuido.y), g=azarS(floor(u*sRuido.w)+7.);
        float k=sTono.x+azarS(b)*sTono.y+(mancha-.5)*sRuido.x+(sRuido.z<0.?-step(.985,g)*sRuido.z:(g-.5)*sRuido.z)*cerca;
        k*=mix(1.,mix(sTono.z,1.,smoothstep(sPieza.w-a,sPieza.w+a,min(d.x,d.y))),cerca)*(1.-sTono.w*mod(b.x+b.y,2.));
        if(n.y<.6) k*=mix(.66,1.,smoothstep(-.1,1.5,vCara.w)); diffuseColor.rgb*=k; }`);
  };
  m.customProgramCacheKey = () => 'panda-superficie';
  return m;
}

// Cada nivel tiene su propio kit: así sus materiales y partículas mueren con él.
export function crearKit() {
  const materiales = new Map();
  const texturas = new Map();
  const vivos = new Set();

  // vestir({ teja: ['#b5532f'], asfalto: [...] }): desde ahí, toda pieza de ese color lleva esa superficie.
  const trajes = new Map();
  function vestir(mapa) { for (const [t, cs] of Object.entries(mapa)) for (const x of [cs].flat()) trajes.set(x.toLowerCase(), t); }
  // Material para mallas unidas con color por vértice. Con el atributo "clase" (claseDe) conserva cada superficie.
  const colores = (opc = {}) => detallar(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, ...opc }));
  const claseDe = (m) => m.userData.clase ?? 0;

  function mat(color, { emisivo = null, intensidad = 1, rugosidad = 0.85, textura = trajes.get(String(color).toLowerCase()) ?? null } = {}) {
    const clave = `${color}|${emisivo}|${intensidad}|${rugosidad}|${textura}`;
    if (!materiales.has(clave)) {
      const m = new THREE.MeshStandardMaterial({ color, roughness: rugosidad });
      if (emisivo) { m.emissive = new THREE.Color(emisivo); m.emissiveIntensity = intensidad; } else if (textura) detallar(m, textura);
      materiales.set(clave, m);
    }
    return materiales.get(clave);
  }

  function malla(geo, color, opc = {}) {
    const m = new THREE.Mesh(geo, mat(color, opc));
    m.position.set(opc.x ?? 0, opc.y ?? 0, opc.z ?? 0);
    m.castShadow = opc.sombra ?? !opc.emisivo;
    m.receiveShadow = true;
    return m;
  }

  function caja(w, h, d, color, opc = {}) {
    return malla(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), color, opc);
  }
  function cilindro(r, h, color, opc = {}) {
    return malla(new THREE.CylinderGeometry(r, r, h, 16).translate(0, h / 2, 0), color, opc);
  }
  function esfera(r, color, opc = {}) {
    return malla(new THREE.SphereGeometry(r, 16, 12), color, opc);
  }

  function colision(x, y, z, w, h, d) {
    return new THREE.Box3(new THREE.Vector3(x - w / 2, y, z - d / 2), new THREE.Vector3(x + w / 2, y + h, z + d / 2));
  }
  function colisionDe(obj) { obj.updateWorldMatrix(true, true); return new THREE.Box3().setFromObject(obj); }

  function fusionar(grupo) {
    grupo.updateMatrixWorld(true);
    const inversa = grupo.matrixWorld.clone().invert();
    const lotes = new Map();
    const quitar = [];
    grupo.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material)) return;
      const clave = `${o.material.uuid}|${o.castShadow}`;
      if (!lotes.has(clave)) lotes.set(clave, { material: o.material, sombra: o.castShadow, geos: [] });
      let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n);
      g.applyMatrix4(inversa.clone().multiply(o.matrixWorld));
      lotes.get(clave).geos.push(g);
      quitar.push(o);
    });
    for (const o of quitar) { o.removeFromParent(); o.geometry.dispose(); }
    for (const l of lotes.values()) {
      const m = new THREE.Mesh(mergeGeometries(l.geos), l.material);
      m.castShadow = l.sombra; m.receiveShadow = true;
      grupo.add(m);
    }
    return grupo;
  }

  const g = (...hijos) => { const x = new THREE.Group(); if (hijos.length) x.add(...hijos); return x; };

  function regalo(color = COLORES.rojo, cinta = COLORES.dorado, tam = 0.6) {
    const t = tam;
    return fusionar(g(
      caja(t, t * 0.8, t, color), caja(t * 1.08, t * 0.18, t * 1.08, color, { y: t * 0.72 }),
      caja(t * 0.2, t * 0.92, t * 1.1, cinta), caja(t * 1.1, t * 0.92, t * 0.2, cinta),
      caja(t * 0.34, t * 0.2, t * 0.2, cinta, { x: -t * 0.2, y: t * 0.9 }),
      caja(t * 0.34, t * 0.2, t * 0.2, cinta, { x: t * 0.2, y: t * 0.9 })
    ));
  }

  function arbolNavidad(altura = 3) {
    const a = altura, chico = a < 1.6, pisos = chico ? 4 : 7, x = g(caja(a * 0.1, a * 0.16, a * 0.1, '#6b4226'));
    const luces = [COLORES.rojo, COLORES.dorado, '#4db4ff', COLORES.rosa], alto = 0.8 / pisos;
    if (!chico) x.add(caja(a * 0.2, a * 0.07, a * 0.2, '#a8432f'), caja(a * 0.22, a * 0.02, a * 0.22, '#c9604a', { y: a * 0.07 }));
    for (let i = 0; i < pisos; i++) {
      const w = a * 0.62 * (1 - i / (pisos + 0.5)), y = a * (0.13 + i * alto);
      // Cada piso: ramas anchas y oscuras abajo, cuerpo claro arriba, girado un poco para que no se vea recto
      const rama = g(caja(w, a * alto * 0.42, w, i % 2 ? '#14603a' : '#176a40'), caja(w * 0.8, a * alto * 0.66, w * 0.8, i % 2 ? '#1f8a4e' : '#259a58', { y: a * alto * 0.36 }));
      if (!chico) for (const s of [-1, 1]) rama.add(caja(w * 0.42, a * alto * 0.34, w * 1.12, '#176a40', { x: s * w * 0.2 }), caja(w * 1.12, a * alto * 0.34, w * 0.42, '#14603a', { z: s * w * 0.2 }));
      rama.position.y = y; rama.rotation.y = i * 0.34; x.add(rama);
      const n = chico ? 5 : 9 - (i >> 1);
      for (let k = 0; k < n; k++) {
        const ang = (k / n) * 6.283 + i * 0.8, s = a * (k % 3 ? 0.026 : 0.036), c = luces[(k + i) % 4], m = Math.max(Math.abs(Math.cos(ang)), Math.abs(Math.sin(ang)));
        rama.add(caja(s, s, s, c, { x: (Math.cos(ang) / m) * w * 0.53, y: a * alto * (0.02 + 0.2 * (k % 2)), z: (Math.sin(ang) / m) * w * 0.53, emisivo: c, intensidad: 1.6 }));
      }
    }
    const e = { emisivo: COLORES.dorado, intensidad: 2 };
    x.add(caja(a * 0.12, a * 0.04, a * 0.04, COLORES.dorado, { y: a * 0.95, ...e }), caja(a * 0.04, a * 0.12, a * 0.04, COLORES.dorado, { y: a * 0.91, ...e }));
    return fusionar(x);
  }

  function palmera(altura = 5) {
    const x = g(), n = Math.max(6, Math.round(altura / 0.8));
    const cx = (i) => Math.sin((i / n) * 2.1) * 0.16;
    for (let i = 0; i < n; i++) { const w = 0.36 - (i / n) * 0.12; x.add(caja(w, altura / n + 0.02, w, i % 2 ? '#8a6844' : '#77583a', { x: cx(i), y: (i * altura) / n }), caja(w + 0.07, 0.07, w + 0.07, '#5f452c', { x: cx(i), y: ((i + 1) * altura) / n - 0.06 })); }
    // Cada hoja es un arco de tramos inclinados que se afina y cae
    const hoja = (ang, largo, sube, c) => {
      const h = g(); let y = 0, z = 0.05;
      for (let k = 0; k < 4; k++) {
        const pend = sube - k * 0.42, l = largo * (0.32 - k * 0.03), b = caja([0.3, 0.44, 0.38, 0.2][k], 0.07, l + 0.06, c, { y: y + (Math.sin(pend) * l) / 2, z: z + (Math.cos(pend) * l) / 2 });
        b.rotation.x = -pend; h.add(b); y += Math.sin(pend) * l; z += Math.cos(pend) * l;
      }
      h.rotation.y = ang; h.position.set(cx(n), altura, 0); x.add(h);
    };
    for (let k = 0; k < 8; k++) hoja((k / 8) * 6.283, 2.5, 0.45, k % 2 ? '#2f9e56' : '#27874a');
    for (let k = 0; k < 5; k++) hoja((k / 5) * 6.283 + 0.4, 1.7, 1.05, '#46b56a');
    for (const [a, b] of [[0.2, 0], [-0.12, 0.17], [-0.05, -0.2]]) x.add(caja(0.2, 0.22, 0.2, '#6b4226', { x: cx(n) + a, y: altura - 0.3, z: b }));
    return fusionar(x);
  }

  // Toborochi: el árbol panzón de flores rosadas, símbolo de Santa Cruz.
  function toborochi(altura = 5) {
    const a = altura, r = azar(Math.round(a * 100)), x = g();
    // Tronco de botella: anillos de dos cajas cruzadas, con espinas
    const perfil = [0.17, 0.2, 0.235, 0.24, 0.215, 0.17, 0.125, 0.1], h = a * 0.068;
    perfil.forEach((p, i) => { const w = p * a, c = i % 2 ? '#93a06c' : '#a1ae7b'; x.add(caja(w, h + 0.01, w * 0.68, c, { y: i * h }), caja(w * 0.68, h + 0.01, w, c, { y: i * h })); });
    for (let k = 0; k < 18; k++) { const i = 1 + (k % 6), w = perfil[i] * a * 0.5, l = k % 4, u = (r() - 0.5) * w; x.add(caja(a * 0.016, a * 0.016, a * 0.016, '#5f6a45', { x: l === 0 ? w : l === 1 ? -w : u, y: i * h + r() * h * 0.7, z: l === 2 ? w : l === 3 ? -w : u })); }
    for (let k = 0; k < 4; k++) { const b = caja(a * 0.05, a * 0.24, a * 0.05, '#8d9a6b', { y: a * 0.5 }); b.rotation.set(Math.cos(k * 1.57) * 0.7, 0, Math.sin(k * 1.57) * 0.7); x.add(b); }
    // Copa en tres pisos: abajo en sombra, arriba clara
    const piso = (n, y, radio, tam, cs) => { for (let k = 0; k < n; k++) { const s = a * tam * (0.8 + r() * 0.45), an = (k / n) * 6.283 + r() * 0.5, d = a * radio * (0.75 + r() * 0.35); x.add(caja(s, s * 0.62, s, cs[k % cs.length], { x: Math.cos(an) * d, y: a * (y + r() * 0.05), z: Math.sin(an) * d })); } };
    piso(9, 0.6, 0.27, 0.17, ['#c9548a', '#d9659b']); piso(8, 0.68, 0.22, 0.18, [COLORES.rosa, '#e67fae', '#f7a9c9']); piso(6, 0.77, 0.12, 0.17, [COLORES.rosa, '#fbd0e2']); piso(1, 0.68, 0, 0.3, ['#d9659b']); piso(2, 0.86, 0.05, 0.13, ['#fbd0e2', '#fde4ee']);
    for (let k = 0; k < 9; k++) { const an = r() * 6.283, d = a * (0.14 + r() * 0.24); x.add(caja(0.12, 0.02, 0.12, k % 2 ? '#fbd0e2' : COLORES.rosa, { x: Math.cos(an) * d, y: 0.03, z: Math.sin(an) * d, sombra: false })); }
    return fusionar(x);
  }

  function lienzo(w, h, pintar) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    pintar(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function edificio(w, h, d, { color = '#4a5563', luz = '#ffd98a', semilla = 1 } = {}) {
    const clave = `v${semilla % 6}`;
    if (!texturas.has(clave)) {
      const r = azar((semilla % 6) + 11);
      const t = lienzo(128, 128, (c) => {
        c.fillStyle = '#000'; c.fillRect(0, 0, 128, 128);
        for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
          const v = r(); c.fillStyle = v < 0.42 ? '#fff' : v < 0.55 ? '#777' : '#0b0b0b';
          c.fillRect(i * 16 + 4, j * 16 + 4, 8, 9);
        }
      });
      t.magFilter = THREE.NearestFilter;
      texturas.set(clave, t);
    }
    const lado = (ancho) => {
      const k = `${clave}|${color}|${luz}|${Math.round(ancho)}|${Math.round(h)}`;
      if (!materiales.has(k)) {
        const t = texturas.get(clave).clone();
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(Math.max(1, Math.round(ancho / 1.6)) / 8, Math.max(1, Math.round(h / 2)) / 8);
        materiales.set(k, new THREE.MeshStandardMaterial({ color, roughness: 0.9, emissive: luz, emissiveMap: t, emissiveIntensity: 0.9 }));
      }
      return materiales.get(k);
    };
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), [lado(d), lado(d), mat(color), mat(color), lado(w), lado(w)]);
    m.castShadow = m.receiveShadow = true;
    return g(m, caja(w + 0.3, 0.35, d + 0.3, color, { y: h }));
  }

  function guirnalda(p1, p2, n = 12) {
    const a = new THREE.Vector3(...p1), b = new THREE.Vector3(...p2), x = g();
    const cs = [COLORES.rojo, COLORES.verde, COLORES.dorado, '#4db4ff'], cae = a.distanceTo(b) * 0.1;
    for (let i = 0; i <= n; i++) {
      const t = i / n, p = a.clone().lerp(b, t);
      p.y -= Math.sin(t * Math.PI) * cae;
      x.add(caja(0.13, 0.17, 0.13, cs[i % 4], { x: p.x, y: p.y - 0.17, z: p.z, emisivo: cs[i % 4], intensidad: 2 }));
    }
    return fusionar(x);
  }

  function letrero(texto, { ancho = 3, alto = 1, color = '#2ee87a', fondo = '#161b22', brillo = 1 } = {}) {
    const px = 128, t = lienzo(Math.round(ancho * px), Math.round(alto * px), (c, w, h) => {
      if (fondo) { c.fillStyle = fondo; c.fillRect(0, 0, w, h); }
      const lineas = String(texto).split('\n');
      let tam = (h / lineas.length) * 0.72;
      const fuente = (s) => `700 ${s}px "Cascadia Mono", Consolas, monospace`;
      c.font = fuente(tam);
      const mayor = Math.max(...lineas.map((l) => c.measureText(l).width));
      if (mayor > w * 0.9) { tam *= (w * 0.9) / mayor; c.font = fuente(tam); }
      c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle';
      lineas.forEach((l, i) => c.fillText(l, w / 2, (h * (i + 0.5)) / lineas.length));
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto).translate(0, alto / 2, 0),
      new THREE.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: brillo, roughness: 0.8, transparent: !fondo, side: THREE.DoubleSide }));
    return m;
  }

  function trineo() {
    const R = '#b3202c', D = COLORES.dorado, x = g(
      caja(1.5, 0.2, 2.4, R, { y: 0.45 }), caja(0.14, 0.6, 2.2, R, { x: -0.72, y: 0.6 }), caja(0.14, 0.6, 2.2, R, { x: 0.72, y: 0.6 }),
      caja(0.18, 0.12, 2.3, D, { x: -0.72, y: 1.2 }), caja(0.18, 0.12, 2.3, D, { x: 0.72, y: 1.2 }),
      caja(1.5, 1.1, 0.16, R, { y: 0.6, z: -1.15 }), caja(1.6, 0.14, 0.22, D, { y: 1.7, z: -1.15 }),
      caja(1.5, 0.7, 0.16, R, { y: 0.6, z: 1.15 }), caja(1.3, 0.3, 0.6, '#6b4226', { y: 0.65, z: -0.3 }));
    for (const s of [-0.62, 0.62]) x.add(
      caja(0.12, 0.12, 2.9, D, { x: s, y: 0.05, z: 0 }), caja(0.12, 0.42, 0.12, D, { x: s, y: 0.1, z: -0.8 }), caja(0.12, 0.42, 0.12, D, { x: s, y: 0.1, z: 0.8 }),
      caja(0.12, 0.4, 0.12, D, { x: s, y: 0.1, z: 1.5 }), caja(0.12, 0.12, 0.3, D, { x: s, y: 0.45, z: 1.4 }));
    return fusionar(x);
  }

  function paraba(color = '#2b5fe3') {
    const x = g(), cuerpo = fusionar(g(
      caja(0.34, 0.36, 0.8, color), caja(0.3, 0.34, 0.34, color, { y: 0.22, z: 0.5 }), caja(0.32, 0.12, 0.06, COLORES.dorado, { y: 0.28, z: 0.66 }),
      caja(0.14, 0.2, 0.2, COLORES.oscuro, { y: 0.2, z: 0.75 }), caja(0.24, 0.1, 0.9, color, { y: 0.1, z: -0.8 }), caja(0.26, 0.08, 0.7, COLORES.dorado, { y: -0.04, z: 0 }),
      caja(0.36, 0.07, 0.07, COLORES.blanco, { y: 0.42, z: 0.55 })));
    x.add(cuerpo);
    const alas = [-1, 1].map((s) => {
      const ala = g(caja(0.8, 0.07, 0.5, color, { x: s * 0.4 }), caja(0.5, 0.06, 0.34, COLORES.dorado, { x: s * 1.0, z: -0.06 }));
      ala.position.set(s * 0.16, 0.28, 0.05);
      x.add(ala);
      return ala;
    });
    x.userData.alas = (t) => { const v = Math.sin(t * 11) * 0.65; alas[0].rotation.z = -v; alas[1].rotation.z = v; };
    return x;
  }

  // Cielo, estrellas, luna y luces. "nubes" va de 0 a 1 y "aurora" es un color.
  // luz y fuerza: el sol o la luna. ambiente, piso y relleno: la luz que rebota del cielo y del suelo.
  function noche(escena, { arriba = '#0b1330', abajo = '#3b3f78', niebla = '#1f2750', cerca = 40, lejos = 170, estrellas = 500, luna = true, nubes = 0.45, aurora = null, luz = '#cfdcff', fuerza = 2, ambiente = '#9db4ff', piso = '#4a3b52', relleno = 1.5 } = {}) {
    escena.fog = new THREE.Fog(niebla, cerca, lejos);
    const reloj = { value: 0 };
    const cielo = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { a: { value: new THREE.Color(arriba) }, b: { value: new THREE.Color(abajo) }, n: { value: escena.fog.color }, au: { value: new THREE.Color(aurora ?? '#000000') }, nub: { value: nubes }, t: reloj, ruidoT: { value: ruido() } },
      vertexShader: 'varying vec3 p; void main(){ p = position; vec4 q = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position,1.0); gl_Position = q.xyww; }',
      // El borde de abajo toma el color de la niebla: el suelo lejano se funde con el cielo sin raya
      fragmentShader: `uniform vec3 a,b,n,au; uniform float nub,t; varying vec3 p;
        float z(vec2 q){ vec3 w=fract(vec3(q.xyx)*.1031); w+=dot(w,w.yzx+33.33); return fract((w.x+w.y)*w.z); }
        ${SUAVE}
        void main(){ vec3 d=normalize(p); float h=clamp(d.y*1.6+.15,0.,1.); vec3 c=mix(b,a,h);
          if(d.y>.0){ vec2 q=d.xz/(d.y+.22); float m=suaveS(q*1.3+t*.008)*.55+suaveS(q*2.9-t*.012)*.3+suaveS(q*6.1)*.15;
            c=mix(c,mix(b,vec3(1),.22)*1.1,smoothstep(.48,.86,m)*nub*smoothstep(.02,.25,d.y)*(1.-h*.45));
            ${aurora ? 'float v=suaveS(vec2(q.x*1.1+t*.03,t*.05))*.5+.16, f=exp(-pow((d.y-v*.75)*7.,2.)); c+=au*f*(.45+.55*suaveS(vec2(q.x*9.+t*.15,3.)));' : ''} }
          ${luna ? 'c+=vec3(1.,.9,.7)*pow(max(dot(d,normalize(vec3(-130.,150.,-270.))),0.),60.)*.3;' : ''}
          c=mix(n,c,smoothstep(-.01,.17,d.y)); c+=(z(gl_FragCoord.xy)-.5)*.006; gl_FragColor=vec4(c,1.); }`
    }));
    // Se pinta al final de lo opaco: solo cuesta donde de verdad se ve
    cielo.frustumCulled = false; cielo.renderOrder = 10;
    cielo.onBeforeRender = () => { reloj.value = performance.now() / 1000; };
    escena.add(cielo);
    const r = azar(7), pos = [], tono = [], colores = ['#dfe8ff', '#ffffff', '#ffe9c4', '#bcd2ff'].map((c) => new THREE.Color(c));
    for (let i = 0; i < estrellas; i++) {
      const u = r() * 6.283, v = 0.08 + r() * 0.9, c = Math.sqrt(1 - v * v), k = colores[i % 4], f = 0.35 + r() * r() * 1.3;
      pos.push(Math.cos(u) * c * 350, v * 350, Math.sin(u) * c * 350); tono.push(k.r * f, k.g * f, k.b * f);
    }
    const lejano = new THREE.Group();
    const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('color', new THREE.Float32BufferAttribute(tono, 3));
    const punto = new THREE.PointsMaterial({ size: 2, sizeAttenuation: false, fog: false, vertexColors: true });
    punto.onBeforeCompile = (s) => {
      s.uniforms.reloj = reloj;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float reloj;').replace('#include <color_vertex>', '#include <color_vertex>\nvColor*=.72+.28*sin(reloj*(1.+fract(position.x)*2.)+position.z);').replace('gl_PointSize = size;', 'gl_PointSize = size*(.7+fract(position.y*3.7)*.9);');
    };
    lejano.add(new THREE.Points(geo, punto));
    if (luna) {
      const l = g(), ml = new THREE.MeshBasicMaterial({ color: '#fff1c4', fog: false });
      for (const [w, h] of [[26, 18], [18, 26], [22, 22]]) l.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, 2), ml));
      l.position.set(-130, 150, -270); l.lookAt(0, 0, 0);
      lejano.add(l);
    }
    // El cielo acompaña a la cámara para que nunca se le vea el borde.
    lejano.children[0].onBeforeRender = (_, __, cam) => lejano.position.setFromMatrixPosition(cam.matrixWorld);
    lejano.traverse((o) => { o.frustumCulled = false; });
    escena.add(lejano);
    escena.add(new THREE.HemisphereLight(ambiente, piso, relleno));
    const sol = new THREE.DirectionalLight(luz, fuerza);
    sol.position.set(-18, 34, 16);
    sol.castShadow = true;
    sol.shadow.mapSize.set(2048, 2048);
    Object.assign(sol.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 110 });
    sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.04;
    escena.add(sol, sol.target);
    return { sol };
  }

  // Charcos de luz bajo los faroles: [[x, z, radio], ...]. Todos en un solo dibujo.
  let mancha = null;
  function charcos(lista, color = '#ffb45a', fuerza = 0.5, y = 0) {
    mancha ??= lienzo(64, 64, (c) => { const d = c.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, '#fff'); d.addColorStop(0.35, '#777'); d.addColorStop(0.7, '#1c1c1c'); d.addColorStop(1, '#000'); c.fillStyle = d; c.fillRect(0, 0, 64, 64); });
    const geos = lista.map(([x, z, r]) => new THREE.PlaneGeometry(r * 2, r * 2).rotateX(-Math.PI / 2).translate(x, y, z));
    const m = new THREE.Mesh(mergeGeometries(geos), new THREE.MeshBasicMaterial({ color, map: mancha, transparent: true, opacity: fuerza, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.renderOrder = 1; return m;
  }

  // Lo que hay más allá de la plaza: suelo hasta la niebla y un anillo de ciudad, montes o pinos.
  function horizonte(escena, { y = -1, suelo = '#5a5048', textura = 'tierra', tipo = 'ciudad', color = '#3a3550', nieve = null, cerca = 62, lejos = 112, cuantos = 70, alto = 11, semilla = 5, hueco = null, dentro = 0, puntos = null } = {}) {
    // dentro: radio que ya tapa la plaza, para no pintar dos suelos en el mismo lugar
    // suelo null: sin suelo. puntos: [[x, z, giro], ...] en vez del anillo
    if (suelo) { const piso = new THREE.Mesh((dentro ? new THREE.RingGeometry(dentro, 260, 48) : new THREE.CircleGeometry(260, 48)).rotateX(-Math.PI / 2), mat(suelo, { textura })); piso.position.y = y; piso.receiveShadow = true; escena.add(piso); }
    const r = azar(semilla), aux = new THREE.Object3D(), c = new THREE.Color(), cajas = [], luces = [];
    for (let i = 0; i < (puntos?.length ?? cuantos); i++) {
      const a = puntos ? puntos[i][2] : (i / cuantos) * 6.283 + r() * 0.06, d = cerca + r() * (lejos - cerca), x = puntos ? puntos[i][0] : Math.sin(a) * d, z = puntos ? puntos[i][1] : -Math.cos(a) * d, f = r();
      if (hueco && hueco(x, z)) continue;
      if (tipo === 'ciudad') {
        const w = 5 + r() * 6, h = alto * (0.3 + f * f * 1.1); cajas.push([x, y, z, w, h, 5 + r() * 5, a, color, 0.8 + r() * 0.5]);
        const cs = Math.max(1, Math.floor((w - 1) / 1.5)), fs = Math.min(12, Math.floor((h - 1.4) / 1.9)), p = cajas.at(-1)[5] / 2 + 0.02;
        for (let q = 0; q < fs; q++) for (let k = 0; k < cs; k++) if (r() < 0.42) luces.push([x, y + h - 2 - q * 1.9, z, a, (k - (cs - 1) / 2) * 1.5, p]);
      } else {
        const pino = tipo === 'pinos', w = pino ? 4 + r() * 2 : 22 + r() * 16, h = pino ? 6 + r() * 5 : alto * (0.7 + f), n = 5, paso = h / n;
        for (let k = 0; k < n; k++) {
          const e = 1 - k / n, b = y + paso * (k + (pino ? 0.35 : 0)), brillo = 0.85 + r() * 0.3;
          cajas.push([x, b, z, w * e, paso + 0.05, w * e * (pino ? 1 : 0.8), a, nieve && !pino && k > n - 3 ? nieve : color, brillo]);
          if (nieve && pino) cajas.push([x, b + paso * 0.82, z, w * e * 1.03, paso * 0.26, w * e * 1.03, a, nieve, 0.9]);
        }
      }
    }
    // Edificios, montes y ventanas van en una sola malla: un dibujo
    const n = cajas.length, o = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.MeshLambertMaterial(), n + luces.length);
    cajas.forEach(([x, h0, z, w, h, d, a, col, f], i) => { aux.position.set(x, h0, z); aux.rotation.set(0, -a, 0); aux.scale.set(w, h, d); aux.updateMatrix(); o.setMatrixAt(i, aux.matrix); o.setColorAt(i, c.set(col).multiplyScalar(f)); });
    luces.forEach(([x, h, z, a, lado, p], i) => { aux.rotation.set(0, -a, 0); aux.scale.set(0.7, 0.95, 0.1); aux.position.set(x + Math.cos(a) * lado - Math.sin(a) * p, h, z + Math.sin(a) * lado + Math.cos(a) * p); aux.updateMatrix(); o.setMatrixAt(n + i, aux.matrix); o.setColorAt(n + i, c.set('#ffc879').multiplyScalar(2.6)); });
    o.frustumCulled = false; escena.add(o);
  }

  // Motas en el aire: nieve fina, luciérnagas o brasas. Se mueven en la gráfica, no en la CPU.
  function motas(escena, { n = 90, color = '#ffd98a', tam = 0.16, ancho = 44, alto = 12, fondo = 34, caida = -0.25, vaiven = 1.2, titila = 1 } = {}) {
    const r = azar(23), p = []; for (let i = 0; i < n; i++) p.push((r() - 0.5) * ancho, r() * alto, (r() - 0.5) * fondo);
    const reloj = { value: 0 }, m = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: reloj, c: { value: new THREE.Color(color) }, tam: { value: tam }, v: { value: new THREE.Vector4(alto, caida, vaiven, titila) }, px: { value: 1 } },
      vertexShader: 'uniform float t,tam,px; uniform vec4 v; varying float a; void main(){ vec3 p=position; float f=fract(p.x*7.13)*6.283; p.y=mod(p.y-t*v.y*(.6+fract(p.z)*.8),v.x); p.x+=sin(t*.5+f)*v.z; p.z+=cos(t*.37+f*2.)*v.z; a=mix(1.,.35+.65*pow(.5+.5*sin(t*(1.+fract(p.y*.1))+f*3.),2.),v.w)*smoothstep(0.,1.,p.y)*smoothstep(v.x,v.x-1.5,p.y); vec4 q=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; gl_PointSize=min(tam*px*projectionMatrix[1][1]/-q.z,24.); }',
      fragmentShader: 'uniform vec3 c; varying float a; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(c,a*smoothstep(.5,.1,d)); }'
    }));
    m.frustumCulled = false; const v2 = new THREE.Vector2();
    m.onBeforeRender = (rr) => { reloj.value = performance.now() / 1000; m.material.uniforms.px.value = rr.getDrawingBufferSize(v2).y * 0.5; };
    escena.add(m); return m;
  }

  const geoP = new THREE.BoxGeometry(0.14, 0.14, 0.14), aux = new THREE.Object3D();
  function estallido(escena, pos, color = COLORES.dorado, n = 24, fuerza = 5) {
    const m = new THREE.InstancedMesh(geoP, mat(color, { emisivo: color, intensidad: 1.5 }), n);
    m.frustumCulled = false;
    const o = pos.isVector3 ? pos : new THREE.Vector3(...pos);
    const ps = Array.from({ length: n }, () => {
      const u = Math.random() * 6.283, v = Math.random() * 2 - 1, c = Math.sqrt(1 - v * v), f = fuerza * (0.5 + Math.random());
      return { x: o.x, y: o.y, z: o.z, vx: Math.cos(u) * c * f, vy: v * f + fuerza * 0.5, vz: Math.sin(u) * c * f };
    });
    escena.add(m);
    vivos.add({ m, ps, t: 0 });
  }

  function actualizar(dt) {
    for (const e of vivos) {
      e.t += dt;
      const s = Math.max(0.001, 1 - e.t / 1.1);
      e.ps.forEach((p, i) => {
        p.vy -= 11 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        aux.position.set(p.x, p.y, p.z); aux.rotation.set(e.t * 5 + i, e.t * 4, 0); aux.scale.setScalar(s); aux.updateMatrix();
        e.m.setMatrixAt(i, aux.matrix);
      });
      e.m.instanceMatrix.needsUpdate = true;
      if (e.t > 1.1) { e.m.removeFromParent(); e.m.dispose(); vivos.delete(e); }
    }
  }

  return { COLORES, azar, vestir, colores, claseDe, mat, caja, cilindro, esfera, colision, colisionDe, fusionar, regalo, arbolNavidad, palmera, toborochi, edificio, guirnalda, letrero, trineo, paraba, noche, charcos, horizonte, motas, estallido, actualizar };
}
