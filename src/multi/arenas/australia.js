// Navidad de verano: toma los regalos antes de que la marea los vuelva a llevar.
import { crearTorpeza, crearCierre, crearMarca, guia, jugado } from '../ayudas.js';
export default {
  id: 'australia', pais: 'Australia', titulo: 'Navidad en la playa', lugar: [134, -25],
  regla: 'Junta los regalos de la orilla y esquiva la ola grande.',
  botones: ['Saltar', 'Zambullir'],
  controles: { a: 'Saltar', b: 'Zambullida: alcanza lejos y te deja en el suelo' },
  puntos: ['Regalo normal: 1. Dorado: 3.', 'La espuma avisa antes de la ola grande.', 'Últimos 15 segundos: puntos dobles.'],
  dato: 'En Australia, la Navidad cae en verano y es común celebrarla al aire libre, incluso en la playa.',
  segundos: 65, musica: 'vuelo',
  crear(ctx) {
    const torpe = crearTorpeza(ctx, { demora: [0.72, 0.45, 0.02], velocidad: [0.5, 0.7, 1], error: [0.38, 0.22, 0.01] });
    const cierre = crearCierre(ctx, 65);
    const { THREE, escena, kit, jugadores, colisiones, audio, hud } = ctx, azar = kit.azar(13425);
    kit.vestir({ tierra: ['#e8c987'], madera: ['#a46b42', '#79533a'] });
    kit.noche(escena, { arriba: '#538bb1', abajo: '#f4bd83', niebla: '#b7d4d5', cerca: 38, lejos: 120, estrellas: 0, luna: false, nubes: 0.65, luz: '#ffe3b4', fuerza: 2.1, ambiente: '#b7e0ed', piso: '#9db8a7', relleno: 1.4 });
    kit.horizonte(escena, { dentro: 0, y: -0.36, suelo: '#398ba1', textura: 'liso', tipo: 'mar', color: '#4a9bb3', alto: 3, cerca: 60, lejos: 110, cuantos: 28 });
    const fijo = new THREE.Group(), pon = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; fijo.add(o); return o; };
    // Arena seca y una franja de arena mojada antes del mar abierto.
    fijo.add(kit.caja(110, 0.7, 40, '#e8c987', { y: -0.85, z: 10.5, textura: 'tierra' }), kit.caja(110, 0.08, 3, '#c09a68', { y: -0.21, z: -8.05, textura: 'tierra' }));
    // Suelo físico continuo bajo el agua para que una zambullida no saque del mundo.
    colisiones.push(kit.colision(0, -0.85, -5, 42, 0.7, 70));
    // Agua azul continua hasta el horizonte, con franjas de espuma en movimiento.
    const agua = kit.caja(180, 0.18, 70, '#2f9bb0', { y: -0.47, z: -44.4, rugosidad: 0.26, sombra: false }); fijo.add(agua);
    // La espuma son tramos cortos y desparejos, no rayas de lado a lado.
    const franjas = Array.from({ length: 5 }, (_, i) => {
      const f = new THREE.Group(), r = kit.azar(40 + i);
      for (let x = -34; x < 34;) { const w = 1.6 + r() * 4.2; f.add(kit.caja(w, 0.05, 0.16 + r() * 0.22, '#e6fff8', { x: x + w / 2, z: (r() - 0.5) * 0.9, emisivo: '#bceee8', intensidad: 0.35, sombra: false })); x += w + (i ? 1.5 + r() * 5 : 0.1); }
      kit.fusionar(f); f.position.set(0, -0.3 + i * 0.004, -9.6 - i * 4.1); return f;
    });
    // Sombrillas, tablas y toallas en los extremos, con el centro despejado.
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {
      const x = s * (14.6 + i * 1.6), z = 3.5 + i * 6, c = i ? '#e55c54' : '#2d91a4', g = new THREE.Group();
      g.add(kit.cilindro(0.08, 2.6, '#f3e5c4'));
      for (let k = 0; k < 8; k++) { const cono = new THREE.Mesh(new THREE.ConeGeometry(1.9, 0.8, 3, 1, false, k * Math.PI / 4, Math.PI / 4), kit.mat(k % 2 ? '#fff4dc' : c)); cono.position.y = 2.75; cono.castShadow = true; g.add(cono); }
      g.add(kit.caja(1.3, 0.06, 2.5, i ? '#49a4a6' : '#ef795f', { x: -s * 1.9, y: -0.14, z: 0.6 }), kit.caja(1.3, 0.07, 0.35, '#fff4dc', { x: -s * 1.9, y: -0.14, z: 1.2 }), kit.caja(0.8, 0.2, 0.45, '#fff4dc', { x: -s * 1.9, y: -0.08, z: -0.4 }));
      pon(g, x, 0, z, s * 0.12);
      const tabla = new THREE.Group(); tabla.add(kit.caja(0.75, 2.2, 0.14, i ? '#f6bd54' : '#e96a59', { y: -0.3 }), kit.caja(0.5, 0.35, 0.14, i ? '#f6bd54' : '#e96a59', { y: 1.9 }), kit.caja(0.14, 2.2, 0.16, '#fff4dc', { y: -0.3 }));
      tabla.rotation.x = -0.12; pon(tabla, x + s * 2.2, 0, z - 2.2, s * -0.3);
    }
    // Detalles chatos sobre la arena: estrellas de mar, conchas y huellas. No estorban el paso.
    const rd = kit.azar(77);
    for (let k = 0; k < 26; k++) { const x = (rd() - 0.5) * 34, z = -5 + rd() * 17, c = ['#f08a6a', '#fff4dc', '#f5c9a0'][k % 3]; if (k % 3) pon(kit.caja(0.24, 0.07, 0.18, c), x, -0.15, z, rd() * 6); else for (let q = 0; q < 5; q++) { const b = new THREE.Group(); b.add(kit.caja(0.12, 0.07, 0.34, c, { z: 0.17 })); pon(b, x, -0.15, z, q * Math.PI * 0.4); } }
    for (let k = 0; k < 14; k++) pon(kit.caja(0.2, 0.015, 0.34, '#cfae72', { sombra: false }), 3.5 + (k % 2) * 0.4 + Math.sin(k * 0.4) * 1.5, -0.15, 9 - k * 0.75);
    // Pelota de playa, palmeras a los lados y la Ópera de Sídney en su islote.
    for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.55, 4, 8, k * Math.PI / 3, Math.PI / 3), kit.mat(['#e64749', '#fff4dc', '#2d91a4'][k % 3])); m.castShadow = true; pon(m, -7.5, 0.4, 8.5); }
    for (const [x, z, a] of [[-20.5, -3, 5.5], [21.5, -4.5, 6], [-20, 9, 5], [20.5, 3.5, 5]]) pon(kit.palmera(a), x, -0.1, z, x);
    const opera = new THREE.Group(); opera.add(kit.caja(15, 1.1, 6, '#b98f6d', { y: -0.4 }), kit.caja(13, 0.5, 5, '#d8b48e', { y: 0.7 }));
    for (const [x, h, rad] of [[-4.6, 3, 1.5], [-2, 4.4, 2], [1.4, 5, 2.2], [4.6, 3.4, 1.6]]) { const vela = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 4, 1, false, 0, Math.PI * 2), kit.mat('#fbf7ee')); vela.scale.z = 0.8; vela.position.set(x, 1.2 + h * 0.42, 0); vela.rotation.z = 0.42; vela.castShadow = true; opera.add(vela); }
    opera.scale.setScalar(0.85); pon(opera, -11, 0, -24.5, 0.25);
    for (let k = 0; k < 9; k++) pon(kit.caja(0.5, 0.4, 0.5, k % 2 ? '#fff4dc' : '#e64749'), -20 + k * 5, -0.35, -18);
    // Árbol cónico de conchas y estrella marina, colocado en la orilla lateral.
    const arbol = new THREE.Group(); arbol.add(kit.cilindro(0.28, 0.75, '#8a6041'));
    for (let k = 0; k < 5; k++) {
      const h = 1.2, r = 2.15 - k * 0.37, capa = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), kit.mat(k % 2 ? '#278a75' : '#319b82'));
      capa.position.y = 0.75 + k * 0.72; arbol.add(capa);
      for (let q = 0; q < 9; q++) { const a = q * Math.PI * 2 / 9, s = kit.caja(0.33, 0.12, 0.22, q % 2 ? '#f5dfb0' : '#f4a779', { x: Math.cos(a) * r * 0.77, y: 0.45, z: Math.sin(a) * r * 0.77 }); capa.add(s); }
    }
    arbol.add(kit.caja(0.58, 0.58, 0.16, '#ffd166', { y: 4.55, emisivo: '#ffd166', intensidad: 1.1 })); pon(arbol, -16.2, 0, -1.2, -0.18);
    // Canguro de perfil, con cola, patas, brazos, orejas y gorro navideño.
    const roo = new THREE.Group(), piel = '#a77c59', crema = '#d4b493';
    roo.add(kit.caja(0.95, 1.55, 0.72, piel, { y: 0.55 }), kit.caja(0.7, 0.66, 0.65, piel, { y: 2.05, z: 0.14 }), kit.caja(0.46, 0.3, 0.38, crema, { y: 1.95, z: 0.52 }), kit.caja(0.18, 0.78, 0.18, piel, { x: -0.22, y: 2.72 }), kit.caja(0.18, 0.78, 0.18, piel, { x: 0.2, y: 2.72 }), kit.caja(0.18, 0.72, 0.18, piel, { x: -0.58, y: 0.28, z: -0.16 }), kit.caja(0.18, 0.72, 0.18, piel, { x: 0.58, y: 0.28, z: -0.16 }), kit.caja(0.58, 0.2, 0.2, piel, { x: 0.58, y: 0.42, z: 0.32 }), kit.caja(0.3, 0.24, 2.5, piel, { x: 0, y: 0.16, z: -1.5 }), kit.caja(0.9, 0.2, 0.48, '#e64749', { y: 2.55 }), kit.caja(0.96, 0.14, 0.5, '#f5f1e5', { y: 2.5 }), kit.caja(0.18, 0.62, 0.18, '#e64749', { y: 2.94, x: 0.2 }));
    roo.rotation.y = -0.5; pon(roo, 16, 0, -1.8, -0.9);

    // Tres castillos bajos con torres, almenas y banderines; el centro queda abierto.
    const seguros = [[-11, -1.8], [0, -1.8], [11, -1.8]];
    seguros.forEach(([x, z], i) => {
      const g = new THREE.Group(), arena = '#d4b477', torre = '#dfc58d';
      g.add(kit.caja(3.5, 0.3, 3.1, arena, { y: 0.05 }), kit.caja(2.6, 0.2, 0.25, '#f0d69d', { y: 0.31, z: 1.32 }), kit.caja(2.6, 0.2, 0.25, '#f0d69d', { y: 0.31, z: -1.32 }), kit.caja(0.25, 0.2, 2.5, '#f0d69d', { y: 0.31, x: -1.18 }), kit.caja(0.25, 0.2, 2.5, '#f0d69d', { y: 0.31, x: 1.18 }));
      for (const [tx, tz] of [[-1.35, -1.15], [1.35, -1.15], [-1.35, 1.15], [1.35, 1.15]]) {
        g.add(kit.caja(0.62, 0.95, 0.62, torre, { x: tx, y: 0.3, z: tz }), kit.caja(0.8, 0.18, 0.8, '#f2dcae', { x: tx, y: 1.25, z: tz }));
        for (let q = -1; q <= 1; q++) g.add(kit.caja(0.18, 0.22, 0.18, '#f2dcae', { x: tx + q * 0.22, y: 1.43, z: tz }));
      }
      g.add(kit.caja(0.08, 1.6, 0.08, '#775334', { x: 0, y: 0.45 }), kit.caja(0.7, 0.4, 0.08, i === 1 ? '#ffc53d' : '#e64749', { x: 0.32, y: 1.48 }));
      g.position.set(x, 0, z); fijo.add(g); colisiones.push(kit.colision(x, 0, z, 3.5, 0.3, 3.1));
    });
    kit.fusionar(fijo); escena.add(fijo, ...franjas);

    // Regalos sobre la superficie del mar: suben y bajan y la marea los devuelve al fondo.
    const regalos = Array.from({ length: 7 }, (_, i) => {
      const dorado = i === 3, m = kit.regalo(dorado ? '#ffc53d' : ['#d84c4c', '#2f91a5', '#6bb36a'][i % 3], '#fff0c9', 0.52); escena.add(m);
      return { m, dorado, x: -8.4 + i * 2.8, z: -12 - (i % 3) * 1.05, fase: i * 0.8, espera: i * 0.27, tomado: false };
    });
    const marcas = jugadores.map((j) => crearMarca(ctx, j, 0, 0, 0.9));
    const espumaOla = kit.caja(90, 0.32, 0.75, '#e5fff8', { emisivo: '#c9f3ed', intensidad: 0.75, sombra: false });
    const paredOla = kit.caja(90, 4.4, 0.9, '#2786a0', { emisivo: '#2786a0', intensidad: 0.45, sombra: false });
    const sombraOla = kit.caja(90, 0.025, 4.4, '#245767', { sombra: false }); escena.add(paredOla, espumaOla, sombraOla); paredOla.visible = espumaOla.visible = sombraOla.visible = false;
    const estado = jugadores.map((j) => { j.poner(azar() * 18 - 9, 0, 4.4 + azar() * 3.2, Math.PI); return { buceo: 0, recarga: 0, caido: 0, ruta: new THREE.Vector3(), cambio: azar() * 0.5, gatillo: 0.4 + azar() }; });
    const dist = (x, z, p) => Math.hypot(x - p.x, z - p.z), zonaMojada = (j) => j.pos.z < -5.7;
    let grande = 15, faseOla = 0, olaT = 0;
    function pensar(j, dt) {
      guia(ctx, faseOla === 1 || faseOla === 2 ? '¡Sube a la roca!' : 'Agarra un regalo', j);
      const e = estado[j.i], m = j.mando; e.cambio -= dt; e.gatillo -= dt;
      let objetivo = null, menor = Infinity;
      for (const r of regalos) if (!r.tomado && r.espera < 0.8) { const d = dist(j.pos.x, j.pos.z, r); if (d < menor) { menor = d; objetivo = r; } }
      if (!objetivo) objetivo = { x: azar() * 14 - 7, z: -1 + azar() * 3 };
      if (e.cambio <= 0) { e.cambio = 0.5 + azar() * 0.75; e.ruta.set(objetivo.x + (azar() - 0.5) * 0.9, 0, objetivo.z + (azar() - 0.5) * 1.2); }
      const dx = e.ruta.x - j.pos.x, dz = e.ruta.z - j.pos.z, d = Math.hypot(dx, dz); if (d > 0.35) { m.x = dx / d; m.y = -dz / d; }
      if (faseOla === 1 && zonaMojada(j) && j.enSuelo && e.gatillo < 0 && azar() < 0.72) { m.a = true; e.gatillo = 1.1; }
      if (menor > 2.5 && menor < 8 && e.gatillo < 0 && azar() < 0.28) { m.b = true; e.gatillo = 1.45; }
      if (j.enSuelo && azar() < dt * 0.08) m.a = true;
      torpe(j, dt);
    }
    function update(dt, t, jugando) {
      cierre.update(t);
      grande -= dt;
      if (faseOla === 0 && grande <= 2) { faseOla = 1; olaT = 2; hud.aviso('¡Ola grande! ¡A la arena alta!', 2); }
      if (faseOla === 1) {
        const avance = (2 - olaT) / 2; paredOla.position.set(0, -0.26, -13 + avance * 7.3); espumaOla.position.set(0, 4.14, paredOla.position.z + 0.6); sombraOla.position.set(0, -0.365, paredOla.position.z + 2.9); paredOla.visible = espumaOla.visible = sombraOla.visible = true;
        olaT -= dt; if (olaT <= 0) { faseOla = 2; olaT = 0.65; audio.efecto('choque'); }
      } else if (faseOla === 2) {
        paredOla.position.z = -5.7; espumaOla.position.z = -5.1; sombraOla.position.z = -2.8; olaT -= dt;
        if (olaT <= 0) {
          if (jugando && jugado(ctx, t) >= 8) for (const j of jugadores) if (zonaMojada(j) && !seguros.some(([x, z]) => dist(j.pos.x, j.pos.z, { x, z }) < 2.1) && j.aturdido <= 0) { const pts = -cierre.puntos(1, t); j.sumar(pts); j.empujar(0, 1.2, 4.2, 0.2); ctx.flotante(`${pts} te mojó la ola`, j.pos, '#9ce7ee'); }
          faseOla = 0; grande = 13 + azar() * 4; paredOla.visible = espumaOla.visible = sombraOla.visible = false;
        }
      }
      for (let i = 0; i < franjas.length; i++) { franjas[i].position.z = -9.6 - i * 4.1 + Math.sin(t * 1.1 + i) * 0.7; }
      for (const j of jugadores) {
        const e = estado[j.i], m = j.mando; e.buceo = Math.max(0, e.buceo - dt); e.recarga = Math.max(0, e.recarga - dt); e.caido = Math.max(0, e.caido - dt);
        guia(ctx, faseOla === 1 || faseOla === 2 ? '¡Sube a la roca!' : 'Agarra un regalo', j);
        const marca = marcas[j.i]; if (faseOla === 1 || faseOla === 2) marca.seguir(seguros, ([x, z]) => ({ x, z })); else marca.seguir(regalos.filter((r) => !r.tomado && r.espera <= 0));
        marca.update(t);
        if (jugando && j.aturdido <= 0) {
          if (m.a && j.enSuelo && e.caido <= 0) j.saltar();
          if (m.b && e.recarga <= 0 && e.caido <= 0) { e.recarga = 1.25; e.buceo = 0.5; e.caido = 0.5; j.vel.x += Math.sin(j.mira) * 8; j.vel.z += Math.cos(j.mira) * 8; j.vel.y = 2; }
        }
        j.velocidad = e.caido > 0 ? 0 : 6; j.mover(dt, colisiones);
        j.grupo.rotation.x += ((e.caido > 0 ? 1.25 : 0) - j.grupo.rotation.x) * Math.min(1, dt * 12);
      }
      ctx.separar();
      if (jugando) for (const r of regalos) if (!r.tomado && r.espera <= 0) {
        let quien = null, cerca = Infinity;
        for (const j of jugadores) if (j.aturdido <= 0) { const d = dist(j.pos.x, j.pos.z, r), alcance = estado[j.i].buceo > 0 ? 2.5 : (j.humano ? 1.25 : 1.05); if (d < alcance && d < cerca) { quien = j; cerca = d; } }
          if (quien) { r.tomado = true; const pts = cierre.puntos(r.dorado ? 3 : 1, t); quien.sumar(pts); ctx.flotante(`+${pts} regalo${r.dorado ? ' dorado' : ''}`, quien.pos, r.dorado ? '#ffc53d' : quien.color); audio.efecto('regalo'); }
      }
      for (const r of regalos) {
        if (r.tomado) { r.espera = 3.2 + azar() * 2.2; r.tomado = false; r.x = azar() * 16 - 8; r.z = -12 - azar() * 3; r.m.visible = false; }
        else if (r.espera > 0) { r.espera -= dt; if (r.espera <= 0) r.m.visible = true; }
        else { r.z += dt * (0.22 + (faseOla === 2 ? 3 : 0)); if (r.z > -7.5) { r.z = -14.5; r.x = azar() * 16 - 8; r.espera = 0.2 + azar() * 0.8; r.m.visible = false; } r.m.position.set(r.x, -0.12 + Math.sin(t * 2 + r.fase) * 0.08, r.z); r.m.rotation.y = Math.sin(t + r.fase) * 0.18; }
      }
      ctx.camaraGrupo(dt, { altura: 0.85, distancia: 0.86, min: 23, max: 31, centro: [0, 0, -1.5] });
    }
    return { update, pensar, prueba: { ver(j) { return { regalos: regalos.filter((r) => !r.tomado && r.espera <= 0).map((r) => ({ x: r.x, z: r.z, dorado: r.dorado })), ola: { fase: faseOla, z: paredOla.position.z }, seguros: seguros.map(([x, z]) => ({ x, z })) }; } }, dispose() { marcas.forEach((m) => m.quitar()); paredOla.removeFromParent(); espumaOla.removeFromParent(); sombraOla.removeFromParent(); } };
  }
};
