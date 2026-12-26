import { Group } from 'three';

// Utilería de azotea construida solo con las piezas voxel del kit.
export function crearUtileria(kit) {
  const { caja, cilindro, esfera, letrero } = kit;
  const C = {
    azul: '#2878b8', azulSombra: '#174d7a', azulClaro: '#64b4e8',
    metal: '#637282', metalClaro: '#a9bac8', metalOscuro: '#303b49',
    ladrillo: '#984c3d', ladrilloClaro: '#bd6951', ladrilloSombra: '#60352f',
    crema: '#f4e4c3', rojo: '#d84745', verde: '#258a5b', verdeClaro: '#4bbd75',
    dorado: '#f3bf52', luz: '#ffe29a', madera: '#a56d43', maderaClara: '#d09a5e',
    agua: '#36c6dc', cielo: '#4ca8da', oscuro: '#202b37', blanco: '#f1eee5',
    rosa: '#ef8caf', naranja: '#f47736', piel: '#d9a27c'
  };
  const grupo = () => new Group();
  const b = (g, w, h, d, color, x = 0, y = 0, z = 0, extra = {}) => {
    const m = caja(w, h, d, color, { x, y, z, ...extra });
    g.add(m);
    return m;
  };
  const cy = (g, r, h, color, x = 0, y = 0, z = 0, extra = {}) => {
    const m = cilindro(r, h, color, { x, y, z, ...extra });
    g.add(m);
    return m;
  };
  const sp = (g, r, color, x = 0, y = 0, z = 0, extra = {}) => {
    const m = esfera(r, color, { x, y, z, ...extra });
    g.add(m);
    return m;
  };
  const sign = (g, text, opts, x, y, z) => {
    const m = letrero(text, opts);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  const glow = (color, intensidad = 1.1) => ({ emisivo: color, intensidad });

  function tanqueAgua() {
    const g = grupo();
    // Plinto de ladrillo, con juntas alternadas y cuatro apoyos visibles.
    b(g, 1.84, 0.34, 1.84, C.ladrilloSombra, 0, 0, 0);
    b(g, 1.86, 0.08, 1.86, C.ladrilloClaro, 0, 0.36, 0);
    for (const x of [-0.48, 0.48]) for (const z of [-0.48, 0.48]) {
      b(g, 0.22, 0.15, 0.22, C.ladrillo, x, 0.44, z);
    }
    for (let i = 0; i < 4; i++) {
      const y = 0.12 + i * 0.14;
      for (let j = 0; j < 3; j++) {
        const x = -0.62 + j * 0.62 + (i % 2) * 0.22;
        if (x < 0.81) b(g, 0.48, 0.09, 0.035, i % 2 ? C.ladrilloClaro : C.ladrillo, x, y, 0.94);
      }
    }
    // Cuerpo cilíndrico azul, costillas sobresalientes y tapa de inspección.
    cy(g, 0.73, 1.53, C.azul, 0, 0.55, 0);
    for (const y of [0.66, 1.02, 1.38, 1.74, 2.03]) cy(g, 0.77, 0.075, y === 1.38 ? C.azulClaro : C.azulSombra, 0, y, 0);
    cy(g, 0.61, 0.12, C.azulSombra, 0, 2.08, 0);
    cy(g, 0.52, 0.12, C.azulClaro, 0, 2.2, 0);
    b(g, 0.38, 0.055, 0.13, C.azulSombra, 0, 2.32, 0);
    b(g, 0.20, 0.07, 0.12, C.metalClaro, 0.02, 2.37, 0);
    // Bajante, codo en escalón y llave roja.
    b(g, 0.12, 0.62, 0.12, C.metalClaro, 0.80, 0.42, -0.18);
    b(g, 0.12, 0.12, 0.38, C.metalClaro, 0.80, 0.96, -0.40);
    b(g, 0.12, 0.30, 0.12, C.metal, 0.80, 1.02, -0.68);
    b(g, 0.25, 0.07, 0.07, C.rojo, 0.80, 1.26, -0.68);
    b(g, 0.07, 0.22, 0.07, C.rojo, 0.80, 1.18, -0.68);
    b(g, 0.18, 0.05, 0.18, C.metalOscuro, -0.34, 1.84, 0.58);
    return g;
  }

  function aireAcondicionado() {
    const g = grupo();
    // Carcasa con patas, tapa, juntas y panel frontal en +Z.
    for (const x of [-0.53, 0.53]) b(g, 0.18, 0.20, 0.18, C.metalOscuro, x, 0, -0.02);
    b(g, 1.42, 0.94, 1.12, C.blanco, 0, 0.18, -0.02);
    b(g, 1.46, 0.08, 1.16, C.metalClaro, 0, 1.12, -0.02);
    b(g, 1.18, 0.66, 0.045, C.metalOscuro, 0, 0.31, 0.562);
    for (let i = 0; i < 5; i++) b(g, 0.94, 0.035, 0.055, C.metalClaro, 0, 0.37 + i * 0.115, 0.598);
    // Aspa móvil aparte: al girar sobre Y, las cuatro palas cruzadas giran juntas.
    const aspa = grupo();
    b(aspa, 0.12, 0.045, 0.46, C.azulSombra, 0, -0.022, 0);
    b(aspa, 0.46, 0.045, 0.12, C.azulClaro, 0, -0.022, 0);
    b(aspa, 0.12, 0.045, 0.46, C.azulClaro, 0, -0.022, 0);
    b(aspa, 0.46, 0.045, 0.12, C.azulSombra, 0, -0.022, 0);
    sp(aspa, 0.085, C.metalClaro, 0, 0, 0.015);
    aspa.position.set(0, 0.72, 0.64);
    g.add(aspa);
    g.userData.aspa = aspa;
    b(g, 0.10, 0.10, 0.05, C.verdeClaro, 0.55, 0.99, 0.60, glow(C.verdeClaro, 1.2));
    b(g, 0.06, 0.13, 0.16, C.metal, -0.72, 0.36, -0.25);
    b(g, 0.06, 0.10, 0.19, C.metal, -0.72, 0.29, -0.34);
    b(g, 0.18, 0.06, 0.20, C.metal, -0.72, 0.24, -0.44);
    b(g, 0.14, 0.12, 0.06, C.metalClaro, 0, 0.20, -0.61);
    return g;
  }

  function antenaParabolica() {
    const g = grupo();
    b(g, 0.14, 1.72, 0.14, C.metal, 0, 0, -0.42);
    b(g, 0.72, 0.12, 0.72, C.metalOscuro, 0, 0.02, -0.42);
    b(g, 0.62, 0.12, 0.10, C.metalClaro, 0, 0.72, -0.27);
    b(g, 1.58, 1.46, 0.10, C.azulSombra, 0, 0.64, 0.04);
    b(g, 1.34, 1.23, 0.12, C.azul, 0, 0.76, 0.15);
    b(g, 1.06, 0.98, 0.13, C.azulClaro, 0, 0.88, 0.28);
    b(g, 0.70, 0.68, 0.14, C.azulSombra, 0, 1.03, 0.42);
    b(g, 0.32, 0.32, 0.12, C.metalClaro, 0, 1.21, 0.55);
    // Brazo escalonado y receptor.
    b(g, 0.10, 0.10, 0.48, C.metalClaro, 0.26, 0.53, 0.44);
    b(g, 0.10, 0.10, 0.20, C.metalClaro, 0.34, 0.72, 0.58);
    b(g, 0.18, 0.18, 0.16, C.metalOscuro, 0.34, 0.77, 0.68);
    b(g, 0.08, 0.34, 0.08, C.metal, 0.69, 0.35, 0.17);
    b(g, 0.045, 0.12, 0.045, C.dorado, 0.69, 0.31, 0.17);
    sp(g, 0.12, C.rojo, 0.69, 0.17, 0.17, glow(C.rojo, 0.9));
    b(g, 0.17, 0.06, 0.17, C.dorado, 0.69, 0.28, 0.17);
    b(g, 0.08, 0.08, 0.08, C.verde, -0.48, 1.72, 0.20);
    return g;
  }

  function antenaTorre(alto = 5) {
    const g = grupo();
    const h = Number.isFinite(alto) ? Math.max(0.01, alto) : 5;
    const luzH = Math.min(0.18, h);
    const cuerpoH = Math.max(0, h - luzH);
    const x = 0.78, z = 0.16, grosor = 0.09;
    for (const sx of [-x, x]) for (const sz of [-z, z]) b(g, grosor, cuerpoH, grosor, C.metal, sx, 0, sz);
    const tiers = Math.min(12, Math.max(1, Math.floor(cuerpoH / 0.65)));
    for (let i = 0; i <= tiers; i++) {
      const y = cuerpoH * i / tiers;
      b(g, 1.64, 0.075, 0.075, i % 2 ? C.metalClaro : C.metal, 0, Math.max(0, y - 0.037), z);
      b(g, 1.64, 0.075, 0.075, C.metal, 0, Math.max(0, y - 0.037), -z);
      b(g, 0.075, 0.075, 0.32, C.metalClaro, -x, Math.max(0, y - 0.037), 0);
      b(g, 0.075, 0.075, 0.32, C.metal, x, Math.max(0, y - 0.037), 0);
    }
    const diagonal = (x0, y0, x1, y1, zz, color) => {
      const dx = x1 - x0, dy = y1 - y0;
      const largo = Math.sqrt(dx * dx + dy * dy);
      const m = b(g, 0.065, largo, 0.065, color, x0, y0, zz);
      m.rotation.z = Math.atan2(-dx, dy);
    };
    for (let i = 0; i < tiers; i++) {
      const y0 = cuerpoH * i / tiers + 0.055;
      const y1 = cuerpoH * (i + 1) / tiers - 0.055;
      if (y1 <= y0) continue;
      diagonal(-0.70, y0, 0.70, y1, 0.205, C.metalClaro);
      diagonal(0.70, y0, -0.70, y1, -0.205, C.metalClaro);
    }
    const nLuces = Math.max(4, Math.min(45, Math.ceil(h * 5)));
    for (let i = 0; i < nLuces; i++) {
      const t = nLuces === 1 ? 0 : i / (nLuces - 1);
      const yy = Math.min(cuerpoH - 0.10, 0.10 + t * Math.max(0, cuerpoH - 0.22));
      const a = t * Math.PI * 2 * Math.max(1, h / 0.85);
      const xx = 0.69 * Math.cos(a), zz = 0.15 * Math.sin(a);
      const color = [C.rojo, C.verdeClaro, C.dorado, '#56b8f0'][i % 4];
      b(g, 0.09, 0.09, 0.09, color, xx, yy, zz, glow(color, 1.1));
    }
    b(g, 0.30, luzH, 0.30, C.rojo, 0, cuerpoH, 0, glow(C.rojo, 1.5));
    if (luzH > 0.10) b(g, 0.38, 0.055, 0.38, C.metalClaro, 0, Math.max(0, cuerpoH - 0.04), 0);
    b(g, 0.17, 0.07, 0.17, C.metalClaro, 0, 0, 0);
    return g;
  }

  function parrilla() {
    const g = grupo();
    // Zócalo y cuerpo refractario.
    b(g, 2.28, 0.16, 1.02, C.ladrilloSombra, 0, 0, 0);
    b(g, 2.20, 0.82, 0.96, C.ladrillo, 0, 0.16, 0);
    b(g, 2.28, 0.10, 1.02, C.ladrilloClaro, 0, 0.98, 0);
    for (let row = 0; row < 3; row++) for (let col = 0; col < 5; col++) {
      const xx = -0.86 + col * 0.43 + (row % 2) * 0.20;
      if (xx < 1.03) b(g, 0.37, 0.13, 0.045, row % 2 ? C.ladrilloClaro : C.ladrilloSombra, xx, 0.25 + row * 0.23, 0.505);
    }
    b(g, 1.46, 0.34, 0.055, C.oscuro, 0, 0.37, 0.535);
    for (let i = 0; i < 5; i++) {
      const x = -0.52 + i * 0.26;
      b(g, 0.18, 0.11, 0.10, i % 2 ? C.naranja : C.rojo, x, 0.43 + (i % 2) * 0.04, 0.50, glow(i % 2 ? C.naranja : C.rojo, 1.2));
    }
    // Parrilla de fierro y comida de la noche.
    for (let i = 0; i < 7; i++) b(g, 0.045, 0.07, 0.84, C.metalOscuro, -0.84 + i * 0.28, 1.08, 0.02);
    for (let i = 0; i < 3; i++) {
      const m = cy(g, 0.085, 0.39, i === 1 ? '#a84b35' : '#c66a42', -0.53 + i * 0.50, 1.15, 0.30);
      m.rotation.z = -Math.PI / 2;
      b(g, 0.05, 0.08, 0.40, C.crema, -0.53 + i * 0.50, 1.145, -0.18);
    }
    for (let i = 0; i < 2; i++) {
      const x = -0.20 + i * 0.62;
      b(g, 0.45, 0.12, 0.16, '#e7b647', x, 1.14, -0.20);
      for (let k = 0; k < 4; k++) b(g, 0.07, 0.07, 0.17, k % 2 ? '#ffdb69' : '#c68a2b', x - 0.15 + k * 0.10, 1.165, -0.20);
    }
    // Chimenea escalonada, tapa, pinza y salpicaduras de ceniza.
    b(g, 0.34, 0.10, 0.34, C.ladrilloSombra, -0.86, 1.08, -0.24);
    b(g, 0.24, 0.76, 0.24, C.metalOscuro, -0.86, 1.18, -0.24);
    b(g, 0.34, 0.10, 0.34, C.metalClaro, -0.86, 1.94, -0.24);
    b(g, 0.10, 0.34, 0.10, C.metal, 0.88, 0.99, 0.28);
    b(g, 0.10, 0.08, 0.56, C.metalClaro, 0.88, 1.29, 0.06);
    b(g, 0.42, 0.08, 0.10, C.metalClaro, 0.88, 1.30, 0.28);
    sp(g, 0.07, C.oscuro, 0.99, 0.30, 0.48);
    sp(g, 0.06, C.oscuro, -0.99, 0.24, 0.48);
    return g;
  }

  function mesaFiesta() {
    const g = grupo();
    for (const x of [-0.57, 0.57]) for (const z of [-0.55, 0.55]) b(g, 0.10, 0.72, 0.10, C.madera, x, 0, z);
    b(g, 1.50, 0.10, 1.50, C.maderaClara, 0, 0.70, 0);
    b(g, 1.58, 0.46, 1.58, C.crema, 0, 0.79, 0);
    b(g, 1.60, 0.06, 1.60, C.rojo, 0, 1.25, 0);
    for (let i = 0; i < 5; i++) b(g, 0.23, 0.045, 1.58, i % 2 ? C.crema : '#d85d50', -0.64 + i * 0.32, 1.27, 0);
    // Plato de ensalada, panetón con glasé, vasos y velitas prendidas.
    cy(g, 0.28, 0.09, C.verde, -0.35, 1.33, 0.27);
    for (let i = 0; i < 7; i++) {
      const x = -0.52 + (i % 4) * 0.12;
      const z = 0.17 + Math.floor(i / 4) * 0.18;
      b(g, 0.08, 0.07, 0.08, [C.rojo, C.dorado, C.blanco][i % 3], x, 1.40, z);
    }
    cy(g, 0.20, 0.31, '#c98748', 0.30, 1.34, -0.24);
    cy(g, 0.22, 0.065, C.blanco, 0.30, 1.65, -0.24);
    for (const [x, z, color] of [[-0.62, -0.40, C.azul], [0.65, 0.40, C.rosa], [0.05, 0.48, C.verde]]) {
      cy(g, 0.075, 0.18, color, x, 1.32, z);
      b(g, 0.12, 0.025, 0.12, C.blanco, x, 1.49, z);
    }
    for (const x of [-0.56, 0.52]) {
      cy(g, 0.045, 0.20, C.crema, x, 1.32, -0.48);
      sp(g, 0.045, C.dorado, x, 1.55, -0.48, glow(C.dorado, 1.3));
    }
    return g;
  }

  function quiosco() {
    const g = grupo();
    // Mostrador, cuatro postes y vitrina caliente al frente.
    b(g, 2.42, 0.72, 1.38, C.ladrilloSombra, 0, 0, 0);
    b(g, 2.48, 0.12, 1.46, C.maderaClara, 0, 0.72, 0);
    b(g, 2.28, 0.48, 0.06, C.oscuro, 0, 0.90, 0.72);
    b(g, 2.20, 0.38, 0.035, C.luz, 0, 0.95, 0.755, glow(C.luz, 0.8));
    b(g, 2.30, 0.08, 0.08, C.metalClaro, 0, 1.34, 0.75);
    for (const x of [-1.14, 1.14]) {
      b(g, 0.12, 2.16, 0.12, C.madera, x, 0, -0.56);
      b(g, 0.12, 2.16, 0.12, C.maderaClara, x, 0, 0.56);
      b(g, 0.20, 0.12, 1.30, C.metalOscuro, x, 2.05, 0);
    }
    // Toldo rayado con un faldón colgante a la calle.
    b(g, 2.60, 0.16, 1.52, C.rojo, 0, 2.20, 0);
    for (let i = 0; i < 6; i++) {
      const color = i % 2 ? C.crema : C.rojo;
      b(g, 0.42, 0.12, 1.48, color, -1.05 + i * 0.42, 2.29, 0);
      b(g, 0.42, 0.30, 0.10, color, -1.05 + i * 0.42, 2.05, 0.75);
      b(g, 0.42, 0.20, 0.10, color, -1.05 + i * 0.42, 2.37, -0.73);
    }
    b(g, 2.46, 0.10, 1.36, C.madera, 0, 2.43, 0);
    sign(g, 'CUÑAPÉS\nDOÑA ROSA', { ancho: 2.15, alto: 0.54, color: '#fff0c7', fondo: '#713327', brillo: 1.0 }, 0, 1.58, 0.77);
    // Bandejas y cuñapés cuadrados de varias tandas.
    for (let tray = 0; tray < 2; tray++) {
      const z = 0.25 + tray * 0.34;
      b(g, 0.78, 0.055, 0.25, C.metalClaro, -0.56 + tray * 1.10, 1.39, z);
      for (let k = 0; k < 4; k++) {
        b(g, 0.13, 0.10, 0.13, k % 2 ? '#ead8b3' : '#f4e7ce', -0.84 + tray * 1.10 + k * 0.18, 1.45, z);
        b(g, 0.07, 0.035, 0.07, '#bd8a54', -0.81 + tray * 1.10 + k * 0.18, 1.55, z + 0.01);
      }
    }
    // Pizarra de precios al costado y bombillitas cálidas.
    b(g, 0.62, 0.78, 0.09, C.oscuro, 0.84, 1.43, 0.78);
    b(g, 0.52, 0.66, 0.035, '#294b3e', 0.84, 1.49, 0.835);
    sign(g, 'CUÑAPÉ 5 Bs\nCAFÉ 3 Bs', { ancho: 0.50, alto: 0.56, color: '#ffe5a5', fondo: '#294b3e', brillo: 0.8 }, 0.84, 1.52, 0.82);
    for (let i = 0; i < 7; i++) {
      const color = [C.dorado, C.rojo, C.verdeClaro, '#56b8f0'][i % 4];
      b(g, 0.10, 0.10, 0.10, color, -0.98 + i * 0.32, 2.62, 0.64, glow(color, 1.2));
    }
    b(g, 0.22, 0.12, 0.20, C.metal, -0.72, 0.18, 0.78);
    return g;
  }

  function piscina() {
    const g = grupo();
    b(g, 3.60, 0.12, 3.60, C.metalClaro, 0, 0, 0);
    // Paredes interiores y cuatro piezas de borde con azulejos en la cara de calle.
    b(g, 3.60, 0.26, 0.16, C.azulSombra, 0, 0.12, -1.72);
    b(g, 3.60, 0.26, 0.16, C.azulSombra, 0, 0.12, 1.72);
    b(g, 0.16, 0.26, 3.28, C.azulSombra, -1.72, 0.12, 0);
    b(g, 0.16, 0.26, 3.28, C.azulSombra, 1.72, 0.12, 0);
    b(g, 3.60, 0.12, 0.18, C.crema, 0, 0.38, -1.71);
    b(g, 3.60, 0.12, 0.18, C.crema, 0, 0.38, 1.71);
    b(g, 0.18, 0.12, 3.24, C.crema, -1.71, 0.38, 0);
    b(g, 0.18, 0.12, 3.24, C.crema, 1.71, 0.38, 0);
    const agua = b(g, 3.20, 0.16, 3.20, C.agua, 0, 0.13, 0, glow('#23b7d6', 0.8));
    g.userData.agua = agua;
    for (let i = 0; i < 8; i++) {
      const color = i % 2 ? C.azul : C.blanco;
      b(g, 0.22, 0.09, 0.035, color, -1.35 + i * 0.38, 0.22, 1.812);
    }
    // Escalerilla en el extremo y peldaños antideslizantes.
    for (const x of [-1.28, -0.82]) {
      b(g, 0.07, 0.48, 0.07, C.metalClaro, x, 0.02, 1.56);
      b(g, 0.07, 0.16, 0.07, C.metalClaro, x, 0.34, 1.72);
      b(g, 0.07, 0.12, 0.07, C.metalClaro, x, 0.38, 1.38);
    }
    b(g, 0.53, 0.045, 0.10, C.metalClaro, -1.05, 0.30, 1.48);
    b(g, 0.43, 0.045, 0.10, C.metalClaro, -1.05, 0.18, 1.48);
    // Dona inflable de gajos alternos y pelota perdida.
    const dona = grupo();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      sp(dona, 0.17, i % 2 ? C.blanco : C.rojo, Math.cos(a) * 0.25, 0, Math.sin(a) * 0.25);
    }
    dona.position.set(-0.58, 0.33, -0.38);
    g.add(dona);
    sp(g, 0.20, C.dorado, 1.08, 0.25, 0.80);
    b(g, 0.09, 0.04, 0.09, C.rojo, 1.08, 0.43, 0.80);
    return g;
  }

  function sombrilla() {
    const g = grupo();
    cy(g, 0.045, 2.78, C.madera, 0, 0, -0.12);
    b(g, 0.15, 0.12, 0.15, C.metalOscuro, 0, 0, -0.12);
    const techo = grupo();
    techo.position.y = 2.82;
    for (let i = 0; i < 8; i++) {
      const panel = grupo();
      b(panel, 0.60, 0.12, 1.35, i % 2 ? C.crema : C.rojo, 0, -0.13, 0.66);
      b(panel, 0.60, 0.075, 0.12, i % 2 ? C.rojo : C.crema, 0, -0.20, 1.31);
      panel.rotation.y = i * Math.PI / 4;
      techo.add(panel);
    }
    cy(techo, 0.13, 0.15, C.dorado, 0, -0.02, 0);
    g.add(techo);
    // Silla de playa plegable bajo la sombra.
    b(g, 0.72, 0.12, 0.76, C.azul, 0, 0.38, 0.22);
    b(g, 0.72, 0.66, 0.11, C.azulClaro, 0, 0.49, -0.17);
    b(g, 0.12, 0.64, 0.12, C.metal, -0.30, 0, 0.43);
    b(g, 0.12, 0.64, 0.12, C.metal, 0.30, 0, 0.43);
    b(g, 0.12, 0.65, 0.12, C.metal, -0.30, 0, -0.20);
    b(g, 0.12, 0.65, 0.12, C.metal, 0.30, 0, -0.20);
    b(g, 0.10, 0.08, 0.82, C.metalClaro, 0, 0.37, 0.12);
    return g;
  }

  function telescopio() {
    const g = grupo();
    // Trípode de tres apoyos, abierto en escalones voxel para mantener la base plana.
    b(g, 0.18, 0.18, 0.18, C.metalOscuro, 0, 0.94, 0);
    b(g, 0.09, 0.72, 0.09, C.metal, -0.30, 0, -0.25);
    b(g, 0.09, 0.72, 0.09, C.metal, 0.30, 0, -0.25);
    b(g, 0.09, 0.72, 0.09, C.metalClaro, 0, 0, 0.36);
    b(g, 0.42, 0.10, 0.12, C.metalClaro, -0.30, 0, -0.25);
    b(g, 0.42, 0.10, 0.12, C.metalClaro, 0.30, 0, -0.25);
    b(g, 0.12, 0.10, 0.50, C.metalClaro, 0, 0, 0.36);
    b(g, 0.44, 0.08, 0.44, C.metalOscuro, 0, 0.70, 0);
    // Tubo apunta al cielo abierto (+Z), con aro y visor azul.
    const tubo = cy(g, 0.16, 0.82, C.metalClaro, 0, 1.27, -0.05);
    tubo.rotation.x = Math.PI / 2;
    const aro = cy(g, 0.19, 0.08, C.azulSombra, 0, 1.27, 0.69);
    aro.rotation.x = Math.PI / 2;
    const lente = cy(g, 0.12, 0.045, C.cielo, 0, 1.27, 0.77, glow(C.cielo, 0.8));
    lente.rotation.x = Math.PI / 2;
    b(g, 0.11, 0.14, 0.11, C.dorado, 0.25, 0.76, -0.26);
    return g;
  }

  function bancoMirador() {
    const g = grupo();
    for (const x of [-0.66, 0.66]) {
      b(g, 0.12, 0.48, 0.12, C.metalOscuro, x, 0, 0.13);
      b(g, 0.12, 0.84, 0.12, C.metalOscuro, x, 0.17, -0.23);
      b(g, 0.16, 0.09, 0.58, C.metalClaro, x, 0.34, -0.02);
    }
    for (let i = 0; i < 4; i++) b(g, 1.62, 0.12, 0.13, i % 2 ? C.maderaClara : C.madera, 0, 0.46, -0.23 + i * 0.15);
    for (let i = 0; i < 3; i++) b(g, 1.62, 0.13, 0.12, i % 2 ? C.madera : C.maderaClara, 0, 0.62 + i * 0.14, -0.27);
    // Paquete chico olvidado entre dos tablones.
    b(g, 0.36, 0.30, 0.34, C.rojo, 0.48, 0.58, 0.12);
    b(g, 0.40, 0.055, 0.38, C.dorado, 0.48, 0.86, 0.12);
    b(g, 0.07, 0.34, 0.38, C.crema, 0.48, 0.58, 0.12);
    b(g, 0.22, 0.10, 0.12, C.dorado, 0.40, 0.91, 0.12);
    b(g, 0.22, 0.10, 0.12, C.dorado, 0.56, 0.91, 0.12);
    return g;
  }

  function rackServidores() {
    const g = grupo();
    b(g, 1.14, 1.91, 0.88, C.oscuro, 0, 0.05, 0);
    b(g, 1.20, 0.08, 0.94, C.metal, 0, 0, 0);
    b(g, 1.20, 0.08, 0.94, C.metalClaro, 0, 1.96, 0);
    for (const x of [-0.50, 0.50]) {
      b(g, 0.09, 1.77, 0.04, C.metalClaro, x, 0.12, 0.465);
      for (let y = 0.22; y < 1.78; y += 0.36) b(g, 0.045, 0.055, 0.045, C.dorado, x, y, 0.50);
    }
    for (let i = 0; i < 5; i++) {
      const y = 0.20 + i * 0.34;
      b(g, 0.88, 0.055, 0.70, C.metal, 0, y, 0.02);
      b(g, 0.77, 0.22, 0.60, i % 2 ? '#303c4a' : '#394655', 0, y + 0.06, 0.04);
      for (let k = 0; k < 3; k++) {
        const color = [C.verdeClaro, '#56b8f0', C.rojo][(i + k) % 3];
        b(g, 0.075, 0.055, 0.035, color, -0.28 + k * 0.20, y + 0.14, 0.35, glow(color, 1.4));
      }
      b(g, 0.09, 0.09, 0.12, C.metalClaro, 0.39, y + 0.09, 0.38);
    }
    // Cables de colores por el costado derecho y etiqueta de turno nocturno.
    for (let i = 0; i < 4; i++) {
      const color = [C.rojo, C.dorado, C.verdeClaro, '#56b8f0'][i];
      b(g, 0.055, 0.66, 0.06, color, 0.57, 0.26 + i * 0.34, 0.26);
    }
    sign(g, 'NO APAGAR', { ancho: 0.76, alto: 0.20, color: '#ffe5a5', fondo: '#4b3030', brillo: 0.9 }, 0, 1.72, 0.52);
    b(g, 0.12, 0.12, 0.06, C.rojo, -0.42, 1.76, 0.52, glow(C.rojo, 1.2));
    return g;
  }

  function tendedero() {
    const g = grupo();
    for (const x of [-3.72, 3.72]) {
      b(g, 0.16, 3.80, 0.16, C.madera, x, 0, 0);
      b(g, 0.28, 0.14, 0.28, C.metalOscuro, x, 0, 0);
      b(g, 0.18, 0.13, 1.42, C.maderaClara, x, 3.58, 0);
    }
    b(g, 7.48, 0.055, 0.055, C.blanco, 0, 3.60, -0.48);
    b(g, 7.48, 0.055, 0.055, C.blanco, 0, 3.60, 0.48);
    const prendas = [];
    const colores = ['#56b8f0', C.rojo, C.crema, C.verde, C.dorado, C.rosa, '#8b78c8', '#73b5a0', '#e98d56', '#6d8bc7', C.blanco, '#cf6876'];
    for (let i = 0; i < 12; i++) {
      const prenda = grupo();
      const x = -3.25 + i * 0.59;
      const z = i % 2 ? 0.48 : -0.48;
      const color = colores[i];
      if (i === 3 || i === 8) {
        // Gorritos navideños en dos tallas, con vuelta clara y pompón.
        b(prenda, 0.38, 0.11, 0.08, C.crema, 0, -0.12, 0);
        b(prenda, 0.28, 0.32, 0.075, C.rojo, 0, -0.43, 0);
        b(prenda, 0.16, 0.15, 0.075, C.rojo, 0.06, -0.64, 0);
        sp(prenda, 0.055, C.blanco, 0.10, -0.67, 0.015);
      } else if (i === 5 || i === 10) {
        // Medias rayadas, colgadas de a pares.
        for (const sx of [-0.11, 0.11]) {
          b(prenda, 0.13, 0.37, 0.08, color, sx, -0.55, 0);
          b(prenda, 0.22, 0.12, 0.08, color, sx + 0.045, -0.72, 0.02);
          b(prenda, 0.14, 0.07, 0.09, C.crema, sx, -0.25, 0);
        }
      } else if (i === 1 || i === 7) {
        b(prenda, 0.34, 0.58, 0.09, color, 0, -0.66, 0);
        b(prenda, 0.52, 0.24, 0.09, color, 0, -0.25, 0);
        b(prenda, 0.12, 0.20, 0.10, C.crema, 0, -0.48, 0.055);
      } else {
        b(prenda, 0.36, 0.55, 0.09, color, 0, -0.63, 0);
        b(prenda, 0.58, 0.24, 0.09, color, 0, -0.25, 0);
        b(prenda, 0.10, 0.08, 0.11, C.dorado, -0.16, -0.18, 0.04);
        b(prenda, 0.10, 0.08, 0.11, C.dorado, 0.16, -0.18, 0.04);
      }
      b(prenda, 0.16, 0.09, 0.12, C.metalClaro, 0, -0.055, 0.01);
      prenda.position.set(x, 3.60, z);
      g.add(prenda);
      prendas.push(prenda);
    }
    g.userData.prendas = prendas;
    return g;
  }

  function cruzFarmacia() {
    const g = grupo();
    b(g, 0.18, 1.15, 0.18, C.metalOscuro, 0, 0, 0);
    b(g, 0.82, 3.48, 0.36, C.verde, 0, 0.18, 0, glow(C.verde, 1.3));
    b(g, 2.08, 0.90, 0.36, C.verde, 0, 1.47, 0, glow(C.verde, 1.3));
    // Marco en dos tonos, incrustado bajo el neón.
    b(g, 0.98, 3.62, 0.10, C.verdeClaro, 0, 0.11, -0.20);
    b(g, 2.20, 1.00, 0.10, C.verdeClaro, 0, 1.42, -0.20);
    b(g, 0.57, 3.28, 0.08, '#44ff9a', 0, 0.28, 0.22, glow('#44ff9a', 1.5));
    b(g, 1.86, 0.56, 0.08, '#44ff9a', 0, 1.64, 0.22, glow('#44ff9a', 1.5));
    b(g, 0.24, 0.18, 0.13, C.metalClaro, 0, 3.58, 0);
    return g;
  }

  function casetaEscalera() {
    const g = grupo();
    b(g, 3.02, 2.46, 2.78, '#6e7788', 0, 0, 0);
    b(g, 3.18, 0.16, 2.94, C.metalOscuro, 0, 2.46, 0);
    b(g, 2.96, 0.12, 2.72, C.metalClaro, 0, 2.62, 0);
    // Puerta en la cara +X; sus jambas miran hacia el borde derecho del cuarto.
    b(g, 0.06, 2.08, 0.96, '#473b36', 1.54, 0.15, 0);
    b(g, 0.13, 2.20, 0.12, C.crema, 1.50, 0.10, -0.56);
    b(g, 0.13, 2.20, 0.12, C.crema, 1.50, 0.10, 0.56);
    b(g, 0.13, 0.12, 1.24, C.crema, 1.50, 2.20, 0);
    b(g, 0.05, 0.12, 0.10, C.dorado, 1.57, 0.98, 0.35);
    b(g, 0.14, 0.16, 0.22, C.metalClaro, 1.60, 2.38, 0);
    b(g, 0.07, 0.10, 0.16, C.luz, 1.56, 2.32, 0.15, glow(C.luz, 1.3));
    // Extractor y medidor en la fachada de calle (+Z).
    b(g, 0.48, 0.48, 0.14, C.metalOscuro, 0.70, 1.82, 1.31);
    b(g, 0.34, 0.34, 0.055, C.metal, 0.70, 1.89, 1.41);
    b(g, 0.26, 0.035, 0.08, C.metalClaro, 0.70, 2.04, 1.44);
    b(g, 0.10, 0.22, 0.07, C.metalClaro, 0.70, 1.92, 1.45);
    b(g, 0.34, 0.48, 0.11, C.metalOscuro, -0.86, 0.42, 1.30);
    b(g, 0.24, 0.34, 0.055, C.crema, -0.86, 0.49, 1.37);
    b(g, 0.035, 0.22, 0.065, C.rojo, -0.86, 0.54, 1.41);
    b(g, 0.055, 0.12, 0.07, C.verdeClaro, -0.86, 0.47, 1.41, glow(C.verdeClaro, 1.0));
    // Corona hecha con hojas cúbicas y frutos rojos.
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      sp(g, 0.095, i % 2 ? C.verdeClaro : C.verde, 0.10 + Math.cos(a) * 0.24, 1.28 + Math.sin(a) * 0.24, 1.38);
    }
    for (const [x, y] of [[0.31, 1.37], [0.02, 1.07], [-0.10, 1.40]]) sp(g, 0.055, C.rojo, x, y, 1.48);
    b(g, 0.12, 0.07, 0.12, C.dorado, 0.10, 1.58, 1.49);
    return g;
  }

  function pesebre() {
    const g = grupo();
    // Suelo, pesebrera abierta y techo de palma de motacú en escalones.
    b(g, 1.70, 0.12, 1.02, C.ladrilloSombra, 0, 0, 0);
    for (const x of [-0.72, 0.72]) {
      b(g, 0.10, 0.90, 0.10, C.madera, x, 0.12, -0.36);
      b(g, 0.10, 0.90, 0.10, C.maderaClara, x, 0.12, 0.36);
    }
    b(g, 0.42, 0.12, 0.86, C.maderaClara, 0, 0.42, 0);
    b(g, 0.50, 0.13, 0.25, C.madera, 0, 0.54, 0.34);
    b(g, 1.74, 0.12, 0.22, '#80603e', 0, 1.04, 0);
    b(g, 1.34, 0.12, 0.24, '#9a7447', 0, 1.15, 0);
    b(g, 0.80, 0.12, 0.26, '#b48a52', 0, 1.26, 0);
    for (let i = 0; i < 7; i++) b(g, 0.20, 0.045, 0.30, i % 2 ? '#6e8c52' : '#809d5c', -0.72 + i * 0.24, 1.00, 0.12);
    // Figuras sencillas y estrella en el caballete.
    b(g, 0.22, 0.38, 0.20, '#4778a8', -0.42, 0.12, 0.05);
    sp(g, 0.14, C.piel, -0.42, 0.59, 0.06);
    b(g, 0.24, 0.42, 0.22, C.crema, 0.40, 0.12, -0.06);
    sp(g, 0.14, '#b97853', 0.40, 0.62, -0.06);
    b(g, 0.30, 0.19, 0.22, C.crema, 0, 0.21, 0.16);
    sp(g, 0.10, C.piel, 0, 0.42, 0.18);
    b(g, 0.36, 0.055, 0.06, C.dorado, 0, 1.18, 0.56, glow(C.dorado, 1.2));
    b(g, 0.06, 0.32, 0.06, C.dorado, 0, 1.03, 0.56, glow(C.dorado, 1.2));
    sp(g, 0.09, C.dorado, 0, 1.20, 0.56, glow(C.dorado, 1.1));
    return g;
  }

  function maceta() {
    const g = grupo();
    b(g, 0.48, 0.42, 0.48, '#a9563f', 0, 0, 0);
    b(g, 0.62, 0.14, 0.62, '#d27850', 0, 0.38, 0);
    b(g, 0.48, 0.07, 0.48, '#553b31', 0, 0.50, 0);
    b(g, 0.12, 0.56, 0.12, '#47834e', 0, 0.54, 0);
    // Hojas tropicales en abanico, con nervaduras claras y flores pequeñas.
    const hojas = [
      [-0.21, 0.70, 0.00, 0.28, 0.09, 0.17], [0.21, 0.70, 0.00, 0.28, 0.09, 0.17],
      [0.00, 0.74, -0.21, 0.17, 0.09, 0.32], [0.00, 0.74, 0.21, 0.17, 0.09, 0.32],
      [-0.18, 0.91, -0.15, 0.25, 0.09, 0.18], [0.18, 0.91, 0.15, 0.25, 0.09, 0.18],
      [0.00, 1.00, 0.00, 0.16, 0.24, 0.16]
    ];
    hojas.forEach(([x, y, z, w, h, d], i) => {
      b(g, w, h, d, i % 2 ? '#27844d' : '#43a75b', x, y, z);
      if (i < 4) b(g, w * 0.72, 0.035, d * 0.48, '#83c96a', x, y + h, z);
    });
    for (const [x, y, z, color] of [[-0.21, 1.02, 0.12, C.rosa], [0.22, 1.08, -0.10, C.rojo], [0.02, 1.15, 0.16, C.dorado]]) {
      b(g, 0.045, 0.18, 0.045, C.verde, x, y - 0.17, z);
      for (let i = 0; i < 4; i++) sp(g, 0.060, color, x + (i % 2 ? 0.05 : -0.05), y + (i > 1 ? 0.045 : -0.02), z + (i % 2 ? 0.04 : -0.04));
      sp(g, 0.045, C.dorado, x, y + 0.01, z);
    }
    return g;
  }

  function gato(color = '#777f8b') {
    const g = grupo();
    // Sentado y mirando hacia +Z, con patas delanteras juntas.
    b(g, 0.38, 0.34, 0.38, color, 0, 0.06, -0.08);
    b(g, 0.15, 0.18, 0.16, color, -0.11, 0, 0.15);
    b(g, 0.15, 0.18, 0.16, color, 0.11, 0, 0.15);
    sp(g, 0.15, color, 0, 0.43, 0.16);
    b(g, 0.10, 0.09, 0.10, color, -0.12, 0.52, 0.13);
    b(g, 0.10, 0.09, 0.10, color, 0.12, 0.52, 0.13);
    sp(g, 0.032, '#f5db74', -0.065, 0.44, 0.295);
    sp(g, 0.032, '#f5db74', 0.065, 0.44, 0.295);
    b(g, 0.055, 0.045, 0.035, C.rosa, 0, 0.38, 0.308);
    b(g, 0.11, 0.05, 0.035, C.blanco, 0, 0.31, 0.305);
    // Bigotes en tres rayitas cortas de cada lado.
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) b(g, 0.10, 0.018, 0.018, C.crema, sx * (0.14 + i * 0.015), 0.36 - i * 0.035, 0.30);
    // Gorro navideño con vuelta, caída lateral y pompón.
    b(g, 0.36, 0.07, 0.34, C.crema, 0, 0.55, 0.12);
    b(g, 0.29, 0.07, 0.28, C.rojo, 0, 0.62, 0.11);
    b(g, 0.20, 0.055, 0.20, C.rojo, 0.08, 0.66, 0.08);
    sp(g, 0.035, C.blanco, 0.18, 0.665, 0.08);
    const cola = grupo();
    b(cola, 0.10, 0.10, 0.12, color, 0.13, 0.02, -0.20);
    b(cola, 0.10, 0.10, 0.12, color, 0.22, 0.11, -0.30);
    b(cola, 0.10, 0.10, 0.12, color, 0.24, 0.21, -0.38);
    b(cola, 0.10, 0.10, 0.12, color, 0.16, 0.30, -0.38);
    g.add(cola);
    g.userData.cola = cola;
    return g;
  }

  return {
    tanqueAgua, aireAcondicionado, antenaParabolica, antenaTorre, parrilla,
    mesaFiesta, quiosco, piscina, sombrilla, telescopio, bancoMirador,
    rackServidores, tendedero, cruzFarmacia, casetaEscalera, pesebre,
    maceta, gato
  };
}
