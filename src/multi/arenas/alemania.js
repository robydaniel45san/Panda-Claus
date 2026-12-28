// Mercadito navideño: cada encargo vuelve a la caseta que lo pidió.
import { crearTorpeza, crearMarca, guia, jugado } from '../ayudas.js';
export default {
  id: 'alemania', pais: 'Alemania', titulo: 'Mercadito de Navidad', lugar: [10, 51],
  regla: 'Lleva cada adorno a la caseta que lo pide.',
  botones: ['Saltar', 'Empujar'],
  controles: { a: 'Saltar', b: 'Empujar y soltar carga rival' },
  puntos: ['Toca un objeto de la mesa y llévalo al dibujo igual.', 'Entrega normal: 2 puntos. Caseta dorada: 4.', 'Cada 20 segundos el piso resbala durante 5.'],
  dato: 'En muchos mercados navideños alemanes se venden adornos hechos a mano y pan de especias.',
  segundos: 65, musica: 'azotea',
  crear(ctx) {
    const torpe = crearTorpeza(ctx, { demora: [0.7, 0.55, 0.02], velocidad: [0.56, 0.65, 1], error: [0.32, 0.3, 0.01] });
    const { THREE, escena, kit, jugadores, colisiones, audio, hud } = ctx, azar = kit.azar(610);
    kit.vestir({ nieve: ['#edf3f5', '#dce7ec'], madera: ['#70452d', '#96613b', '#b47a4a'], revoque: ['#e9d7b5', '#d4c19e'] });
    kit.noche(escena, { arriba: '#0f1a3a', abajo: '#4a5a92', niebla: '#33406c', cerca: 34, lejos: 110, estrellas: 90, luna: false, luz: '#ffe5bd', fuerza: 1.15, ambiente: '#93a9e0', piso: '#4a4a66', relleno: 0.85 });
    kit.horizonte(escena, { dentro: 25, y: -0.6, suelo: '#c9d6ea', tipo: 'ciudad', color: '#39456c', alto: 8, semilla: 12 });
    const fijo = new THREE.Group(), pon = (o, x, y, z) => { o.position.set(x, y, z); fijo.add(o); return o; };
    fijo.add(kit.caja(42, 0.8, 36, '#dce7ec', { y: -0.85, textura: 'nieve' }), kit.caja(30, 0.14, 25, '#a39a92', { y: -0.17, z: -0.5, textura: 'adoquin' }));
    colisiones.push(kit.colision(0, -0.85, 0, 42, 0.8, 36));

    // Casas entramadas atrás y a los extremos, siempre con la fachada hacia +Z.
    const casa = (color, dorada = false) => {
      const g = new THREE.Group(), frente = 2.25, madera = '#593b2d', vidrio = '#ffe3a1';
      g.add(kit.caja(5.4, 3.8, 4.5, color, { textura: 'revoque' }), kit.caja(5.7, 0.28, 4.8, madera, { y: 3.8 }));
      // Techo a dos aguas: cada faldón baja desde la cumbrera, con nieve encima.
      for (const q of [-1, 1]) for (const [largo, grosor, fondo, tono, textura, alza] of [[3.75, 0.24, 5.5, '#7a4033', 'teja', 0], [3.45, 0.16, 5.2, '#edf3f5', 'nieve', 0.22]]) {
        const faldon = new THREE.Group(); faldon.add(kit.caja(largo, grosor, fondo, tono, { x: q * largo / 2, y: alza, textura }));
        faldon.position.y = 5.5; faldon.rotation.z = -q * 0.575; g.add(faldon);
      }
      g.add(kit.caja(0.75, 1.5, 0.75, '#8a5a48', { x: 1.5, y: 4.7, z: -0.9 }), kit.caja(0.9, 0.18, 0.9, '#edf3f5', { x: 1.5, y: 6.2, z: -0.9 }));
      for (const z of [-frente, frente]) { const forma = new THREE.Shape(); forma.moveTo(-2.7, 3.8); forma.lineTo(0, 5.55); forma.lineTo(2.7, 3.8); forma.closePath(); const tri = new THREE.Mesh(new THREE.ShapeGeometry(forma), kit.mat(dorada ? '#c99a31' : '#70452d')); tri.position.z = z; g.add(tri); }
      // Puerta, dintel y dos ventanas cálidas con cruz de madera.
      g.add(kit.caja(1.15, 2.1, 0.16, '#583a2d', { y: 0, z: frente + 0.09 }), kit.caja(0.8, 1.75, 0.08, dorada ? '#a87028' : '#875638', { x: 0.12, y: 0.04, z: frente + 0.18 }), kit.caja(0.1, 0.1, 0.1, '#ffd36b', { x: 0.38, y: 1.02, z: frente + 0.24, emisivo: '#ffd36b' }));
      for (const x of [-1.65, 1.65]) {
        g.add(kit.caja(1.05, 1.18, 0.09, '#573b31', { x, y: 2.05, z: frente + 0.08 }), kit.caja(0.82, 0.94, 0.06, vidrio, { x, y: 2.17, z: frente + 0.14, emisivo: '#ffce78', intensidad: 0.8 }), kit.caja(0.09, 0.96, 0.08, madera, { x, y: 2.17, z: frente + 0.18 }), kit.caja(0.82, 0.09, 0.08, madera, { x, y: 2.17, z: frente + 0.18 }));
      }
      for (const x of [-2.5, 0, 2.5]) g.add(kit.caja(0.17, 3.7, 0.14, madera, { x, z: frente + 0.08 }));
      for (const y of [0.5, 1.45, 2.75, 3.65]) g.add(kit.caja(5.1, 0.17, 0.14, madera, { y, z: frente + 0.08 }));
      return g;
    };
    const casas = ['#e8d8bc', '#d9c7a9', '#eadfc9', '#d5c7b3', '#e1d1b2', '#e8d8bc', '#d9c7a9', '#eadfc9'];
    [[-12, -17], [-4, -17], [4, -17], [12, -17], [-20, -10], [-20, -2], [20, -10], [20, -2]].forEach(([x, z], i) => pon(casa(casas[i]), x, 0, z));

    // Las casetas son mostradores bajos; los carteles con pedidos quedan arriba y a los lados.
    const destinos = [{ x: -5.8, z: -6.5 }, { x: 5.8, z: -6.5 }, { x: -5.8, z: 6.5 }, { x: 5.8, z: 6.5 }];
    const colores = ['#a85b35', '#f2c94c', '#f5e6bf', '#d94b43'], tipos = ['galleta', 'estrella', 'vela', 'cascanueces'];
    const estrella = (color, radio) => {
      const f = new THREE.Shape(); for (let q = 0; q < 10; q++) { const a = Math.PI / 2 + q * Math.PI / 5, l = q % 2 ? radio * 0.45 : radio; f[q ? 'lineTo' : 'moveTo'](Math.cos(a) * l, Math.sin(a) * l); } f.closePath();
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: 0.18, bevelEnabled: false }).translate(0, 0, -0.06), kit.mat(color)); m.castShadow = true; return m;
    };
    const cartel = (tipo, color, oro) => {
      const g = new THREE.Group(), base = kit.caja(2.5, 2.1, 0.18, oro ? '#d8aa37' : '#fff0d2');
      base.position.set(0, 0, 0); g.add(base, kit.caja(2.72, 0.16, 0.2, oro ? '#f5d768' : '#70452d', { y: 2.1 }));
      const c = oro ? '#c22f3c' : color, dibujo = new THREE.Group(); dibujo.position.set(0, tipo === 1 ? 0.85 : 0.98, 0.14); dibujo.scale.setScalar(1.25); g.add(dibujo);
      if (tipo === 0) {
        dibujo.add(kit.caja(0.74, 0.66, 0.2, c, { y: -0.4 }), kit.caja(0.25, 0.44, 0.2, c, { x: -0.29, y: 0.18 }), kit.caja(0.25, 0.44, 0.2, c, { x: 0.29, y: 0.18 }), kit.caja(0.18, 0.18, 0.22, '#fff6df', { x: -0.17, y: -0.38 }), kit.caja(0.18, 0.18, 0.22, '#fff6df', { x: 0.17, y: -0.38 }));
      } else if (tipo === 1) {
        dibujo.add(estrella(c, 0.62));
      } else if (tipo === 2) {
        dibujo.add(kit.cilindro(0.34, 0.95, c, { x: 0, y: -0.67, z: 0.12 }), kit.cilindro(0.42, 0.1, '#fff2d0', { x: 0, y: 0.23, z: 0.12 }), kit.caja(0.18, 0.32, 0.18, '#ff9d45', { x: 0, y: 0.45, z: 0.12, emisivo: '#ff9d45' }));
      } else {
        dibujo.add(kit.caja(0.56, 0.76, 0.22, c, { y: -0.7 }), kit.caja(0.66, 0.42, 0.26, '#e8c189', { y: -0.08 }), kit.caja(0.6, 0.42, 0.28, '#2f3f73', { y: 0.34 }), kit.caja(0.66, 0.1, 0.3, '#ffd34f', { y: 0.34 }), kit.caja(0.4, 0.14, 0.12, '#ffffff', { y: -0.06, z: 0.14 }), kit.caja(0.09, 0.09, 0.1, '#211d1a', { x: -0.16, y: 0.16, z: 0.14 }), kit.caja(0.09, 0.09, 0.1, '#211d1a', { x: 0.16, y: 0.16, z: 0.14 }), kit.caja(0.12, 0.7, 0.12, '#ffd34f', { y: -0.68, z: 0.1 }));
      }
      return g;
    };
    const casetas = destinos.map((p, i) => {
      const g = new THREE.Group(), oro = i === 1, m = kit.caja(3.6, 0.78, 1.65, oro ? '#b18431' : '#805236', { textura: 'madera' });
      g.add(m, kit.caja(3.9, 0.16, 1.8, oro ? '#f3cd5b' : '#60402d', { y: 0.78 }), kit.caja(0.14, 0.8, 0.14, '#593b2d', { x: -1.55 }), kit.caja(0.14, 0.8, 0.14, '#593b2d', { x: 1.55 }));
      for (let q = 0; q < 8; q++) g.add(kit.caja(0.45, 0.5, 0.06, q % 2 ? '#f7f1e6' : oro ? '#d8aa37' : '#c8414b', { x: -1.58 + q * 0.45, y: 0.3, z: 0.86 }));
      const letrero = cartel(i, colores[i], oro); letrero.position.set(p.x, 1.45, p.z - 0.9); letrero.rotation.x = -0.22; fijo.add(letrero);
      g.position.set(p.x, 0, p.z); fijo.add(g);
      // El mostrador bloquea el paso; su frente queda libre para acercarse y entregar.
      colisiones.push(kit.colision(p.x, 0, p.z, 3.6, 0.78, 1.65));
      for (const x of [-1.55, 1.55]) for (const z of [-0.62, 0.62]) colisiones.push(kit.colision(p.x + x, 0, p.z + z, 0.18, 0.78, 0.18));
      return { ...p, oro, letrero, tipo: i };
    });

    // Mesa baja y accesible. La pirámide ocupa la esquina posterior izquierda.
    const mesaPos = { x: 0, z: 0 }, mesa = kit.caja(3.2, 0.3, 2.6, '#815437', { textura: 'madera' });
    mesa.position.set(mesaPos.x, 0, mesaPos.z); escena.add(mesa); colisiones.push(kit.colision(0, 0, 0, 3.2, 0.3, 2.6));
    const pir = new THREE.Group();
    pir.add(kit.cilindro(1.8, 0.38, '#70452d'), kit.cilindro(1.35, 0.36, '#a56e3d', { y: 0.85 }), kit.cilindro(0.9, 0.34, '#70452d', { y: 1.65 }));
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; pir.add(kit.caja(0.28, 0.72, 0.24, '#b47a4a', { x: Math.cos(a) * 1.18, y: 0.38, z: Math.sin(a) * 1.18 })); }
    const aspas = new THREE.Group(); for (let i = 0; i < 6; i++) { const b = kit.caja(0.16, 0.12, 2.15, i % 2 ? '#e2c27a' : '#805236', { z: 1.08 }); b.rotation.y = i * Math.PI / 3; aspas.add(b); }
    pir.position.set(-13, 0, -7); fijo.add(pir); colisiones.push(kit.colision(-13, 0, -7, 3.8, 2.2, 3.8));
    const arbol = kit.arbolNavidad(5.4); arbol.position.set(0, 0, -14); fijo.add(arbol);
    fijo.add(kit.guirnalda([-10, 5.1, -10], [10, 5.1, -10], 20));
    // Faroles, abetos, muñecos de nieve y pilas de regalos: llenan los bordes sin tapar la plaza.
    const FAROLES = [[-11, -10], [11, -10], [-12.5, 3], [12.5, 3], [-12.5, 11], [12.5, 11]];
    for (const [x, z] of FAROLES) { const f = new THREE.Group(); f.add(kit.caja(0.55, 0.3, 0.55, '#2c2f3a'), kit.caja(0.2, 3, 0.2, '#2c2f3a'), kit.caja(0.55, 0.65, 0.55, '#ffe3a1', { y: 3, emisivo: '#ffcf70', intensidad: 1.6 }), kit.caja(0.75, 0.16, 0.75, '#2c2f3a', { y: 3.65 }), kit.caja(0.6, 0.12, 0.6, '#edf3f5', { y: 3.81 })); pon(f, x, 0, z); }
    for (const [x, z, a] of [[-8, -14, 3.4], [8, -14, 3.4], [-16.5, 3.5, 4.2], [16.5, 3.5, 4.2], [-16, 9, 3.2], [16, 9, 3.2], [-15.5, -13, 3.8], [15.5, -13, 3.8]]) pon(kit.arbolNavidad(a), x, 0, z);
    for (const [x, z, ry] of [[-10.5, 7.5, 0.5], [10.8, -6.8, -0.4]]) {
      const m = new THREE.Group(); m.add(kit.caja(1.3, 1, 1.3, '#f4f8fb'), kit.caja(1, 0.8, 1, '#f4f8fb', { y: 0.95 }), kit.caja(0.75, 0.7, 0.75, '#f4f8fb', { y: 1.7 }), kit.caja(1.08, 0.2, 1.08, '#c8414b', { y: 1.62 }), kit.caja(0.12, 0.12, 0.4, '#f08a3c', { y: 1.98, z: 0.5 }), kit.caja(0.1, 0.1, 0.06, '#1f2430', { x: -0.18, y: 2.15, z: 0.38 }), kit.caja(0.1, 0.1, 0.06, '#1f2430', { x: 0.18, y: 2.15, z: 0.38 }), kit.caja(0.95, 0.1, 0.95, '#2c2f3a', { y: 2.4 }), kit.caja(0.6, 0.45, 0.6, '#2c2f3a', { y: 2.5 }));
      m.rotation.y = ry; pon(m, x, 0, z); colisiones.push(kit.colision(x, 0, z, 1.3, 2.9, 1.3));
    }
    for (const [x, z, k] of [[-9.6, 11.6, 0], [9.6, 11.6, 1], [2.6, -11.8, 2], [-2.6, -11.8, 3]]) for (let q = 0; q < 3; q++) pon(kit.regalo(['#c8414b', '#2f7d5b', '#3d6fb0', '#d8aa37'][(k + q) % 4], '#fff0d2', 0.9 - q * 0.15), x + (q - 1) * 0.85, 0, z + (q % 2) * 0.5);
    for (const s of [-1, 1]) for (let q = 0; q < 2; q++) { const b = new THREE.Group(); b.add(kit.cilindro(0.5, 1.1, '#7a4b2f'), kit.cilindro(0.54, 0.12, '#2c2f3a', { y: 0.25 }), kit.cilindro(0.54, 0.12, '#2c2f3a', { y: 0.75 }), kit.cilindro(0.46, 0.1, '#edf3f5', { y: 1.1 })); pon(b, s * (9.4 + q * 1.1), 0, -9.6 + q * 0.4); }
    fijo.add(kit.guirnalda([-12.5, 3.6, 3], [-11, 3.6, -10], 14), kit.guirnalda([12.5, 3.6, 3], [11, 3.6, -10], 14));
    escena.add(kit.charcos([...FAROLES.map(([x, z]) => [x, z, 4.2]), [0, 0, 4], [0, -13, 5], [-5.8, -5.4, 3.4], [5.8, -5.4, 3.4], [-5.8, 7.6, 3.4], [5.8, 7.6, 3.4]], '#ffb45a', 0.5, 0.0));
    kit.fusionar(fijo); escena.add(fijo); aspas.position.set(-13, 2.15, -7); escena.add(aspas); colisiones.push(kit.colision(-13, 1.95, -7, 4.4, 0.18, 4.4));

    const articulo = (tipo) => {
      const g = new THREE.Group(), c = colores[tipo];
      if (tipo === 0) g.add(kit.caja(0.66, 0.62, 0.2, c), kit.caja(0.22, 0.36, 0.2, c, { x: -0.25, y: 0.58 }), kit.caja(0.22, 0.36, 0.2, c, { x: 0.25, y: 0.58 }), kit.caja(0.14, 0.14, 0.22, '#fff2cf', { x: -0.15, y: 0.19 }), kit.caja(0.14, 0.14, 0.22, '#fff2cf', { x: 0.15, y: 0.19 }));
      else if (tipo === 1) {
        const e = estrella(c, 0.6); e.position.y = 0.5; g.add(e);
      } else if (tipo === 2) g.add(kit.cilindro(0.28, 0.72, c), kit.caja(0.2, 0.28, 0.18, '#ff9d45', { y: 0.72, emisivo: '#ff9d45' }));
      else g.add(kit.caja(0.52, 0.7, 0.28, c), kit.caja(0.62, 0.34, 0.3, '#e8c189', { y: 0.7 }), kit.caja(0.56, 0.36, 0.28, '#2f3f73', { y: 1.04 }), kit.caja(0.38, 0.12, 0.12, '#ffffff', { y: 0.72, z: 0.14 }), kit.caja(0.12, 0.6, 0.1, '#ffd34f', { y: 0.05, z: 0.12 }));
      return g;
    };
    const items = tipos.map((_, i) => { const m = articulo(i); m.position.set((i % 2 ? 0.58 : -0.58), 0.32, i < 2 ? -0.42 : 0.42); escena.add(m); return { m, tipo: i, libre: true, fase: i * 1.4 }; });
    const estado = jugadores.map((j) => { j.poner(azar() * 8 - 4, 0, 6.3 + azar() * 3, Math.PI); return { carga: -1, bloqueo: 0, ultimaVictima: -1, ruta: new THREE.Vector3(), cambio: 0.4 + azar(), gatillo: azar() * 0.8 }; });
    const marcas = jugadores.map((j) => crearMarca(ctx, j, casetas[0].x, casetas[0].z + 2.15, 0.9));
    const dist = (x, z, p) => Math.hypot(x - p.x, z - p.z);
    let resbala = 0, proxima = 20, aviso = 0;
    function pensar(j, dt, t) {
      const e = estado[j.i], m = j.mando; e.cambio -= dt; e.gatillo -= dt;
      guia(ctx, e.carga >= 0 ? 'Entrega en su caseta' : 'Agarra un adorno', j);
      let target;
      if (e.carga >= 0) { const p = casetas[e.carga]; target = { x: p.x, z: p.z + 2.15 }; }
      else { let mejor = null, dmin = Infinity; for (const it of items) if (it.libre) { const d = dist(j.pos.x, j.pos.z, it.m.position); if (d < dmin) { mejor = it; dmin = d; } } target = mejor ? { x: mejor.m.position.x, z: mejor.m.position.z } : mesaPos; }
      if (e.cambio <= 0) { e.cambio = 0.55 + azar() * 0.65; e.ruta.set(target.x + (azar() - 0.5) * 0.7, 0, target.z + (azar() - 0.5) * 0.7); }
      const dx = e.ruta.x - j.pos.x, dz = e.ruta.z - j.pos.z, d = Math.hypot(dx, dz); if (d > 0.32) { m.x = dx / d; m.y = -dz / d; }
      if (e.carga >= 0 && dist(j.pos.x, j.pos.z, { x: casetas[e.carga].x, z: casetas[e.carga].z + 2.15 }) < 2.5 && e.gatillo <= 0) e.gatillo = 0.45 + azar() * 0.7;
      if (e.carga < 0 && e.gatillo <= 0 && d < 1.3) { e.gatillo = 0.55 + azar(); if (azar() < 0.8) m.a = true; }
      const rival = jugadores.find((k) => k !== j && estado[k.i].carga >= 0 && ((ctx.nivel ?? 0) !== 0 || k.i !== e.ultimaVictima) && dist(j.pos.x, j.pos.z, k.pos) < 1.5); if (jugado(ctx, t) >= 8 && rival && e.gatillo < 0 && azar() < 0.3) m.b = true;
      if (j.enSuelo && azar() < dt * 0.08) m.a = true;
      torpe(j, dt);
    }
    function update(dt, t, jugando) {
      proxima -= dt; aviso -= dt;
      if (proxima <= 2 && aviso <= 0 && proxima > 0) { hud.aviso('¡La pirámide va a girar! Piso resbaloso', 2); aviso = 8; }
      if (proxima <= 0) { resbala = 5; proxima = 20; }
      resbala = Math.max(0, resbala - dt); aspas.rotation.y += dt * (resbala ? 7 : 0.65);
      for (const it of items) { it.m.rotation.y += dt * 0.8; it.m.position.y = 0.32 + Math.sin(t * 2 + it.fase) * 0.04; }
      for (const j of jugadores) {
        const e = estado[j.i], m = j.mando; e.bloqueo = Math.max(0, e.bloqueo - dt); j.agarre = resbala ? 1.8 : 12;
        guia(ctx, e.carga >= 0 ? 'Entrega en su caseta' : 'Agarra un adorno', j);
        const marca = marcas[j.i]; if (e.carga >= 0) marca.seguir([casetas[e.carga]], (c) => ({ x: c.x, z: c.z + 2.15 })); else marca.seguir(items.filter((it) => it.libre), (it) => it.m.position);
        marca.update(t);
        if (jugando && j.aturdido <= 0) {
          if (m.a && j.enSuelo) j.saltar();
          if (jugado(ctx, t) >= 8 && m.b && e.bloqueo <= 0) { e.bloqueo = 0.8; for (const k of jugadores) if (k !== j && estado[k.i].carga >= 0 && dist(j.pos.x, j.pos.z, k.pos) < 1.45) { e.ultimaVictima = k.i; estado[k.i].carga = -1; k.empujar((k.pos.x - j.pos.x) * 3, 1.1, (k.pos.z - j.pos.z) * 3, 0.25); audio.efecto('golpe'); ctx.flotante('Carga caída por empujón', k.pos, '#ffc53d'); } }
        }
        j.mover(dt, colisiones);
        if (jugando && j.aturdido <= 0) {
        if (e.carga >= 0 && dist(j.pos.x, j.pos.z, casetas[e.carga]) < 2.6) { const pts = casetas[e.carga].oro ? 4 : 2; j.sumar(pts); ctx.flotante(casetas[e.carga].oro ? '+4 caseta dorada' : '+2 entrega', j.pos, casetas[e.carga].oro ? '#ffc53d' : j.color); audio.efecto('exito'); e.carga = -1; }
          if (e.carga < 0) for (const it of items) if (it.libre && dist(j.pos.x, j.pos.z, it.m.position) < 1.65) { it.libre = false; it.m.visible = false; e.carga = it.tipo; break; }
        }
        if (e.carga >= 0) { const it = items[e.carga]; it.m.visible = true; it.m.position.set(j.pos.x, j.pos.y + 1.95, j.pos.z); }
      }
      ctx.separar();
      for (const it of items) if (!it.libre && !jugadores.some((j) => estado[j.i].carga === it.tipo)) { it.libre = true; it.m.visible = true; it.m.position.set((azar() - 0.5) * 1.1, 0.32, (azar() - 0.5) * 0.9); }
      ctx.camaraGrupo(dt, { altura: 0.9, distancia: 0.82, min: ctx.camara.aspect < 1 ? 35 : 25, max: ctx.camara.aspect < 1 ? 40 : 32, centro: [0, 0, 0] });
    }
    return { update, pensar, prueba: { ver(j) { const e = estado[j.i]; return { carga: e.carga, objetos: items.filter((it) => it.libre).map((it) => ({ tipo: it.tipo, x: it.m.position.x, z: it.m.position.z })), casetas: casetas.map((c) => ({ x: c.x, z: c.z + 2.15, tipo: c.tipo })) }; } }, dispose() { marcas.forEach((m) => m.quitar()); } };
  }
};
