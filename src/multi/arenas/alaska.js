import { decorarAlaska } from '../decorado.js';
import { vidaAlaska } from '../vida.js';
import { crearTorpeza, crearMarca, guia, jugado } from '../ayudas.js';
// Alaska: guerra de bolas de nieve bajo la aurora.
const R = 11.5, CARGA = 3;

export default {
  id: 'alaska', pais: 'Alaska', titulo: 'Guerra de nieve', lugar: [-150, 64],
  regla: 'Dale con bolas de nieve a los demás. Si le das a quien va primero, vale doble.',
  botones: ['Lanzar', 'Esquivar'],
  controles: { a: 'Lanzar; mantén para llegar más lejos', b: 'Tirarte de panza para esquivar' },
  puntos: ['Cada bola que acierta vale 1 punto. Al que va primero, 2.', 'Llevas hasta 3 bolas y recuperas una por segundo.', 'Los muros de nieve te cubren.'],
  dato: 'En North Pole, Alaska, las calles tienen nombres navideños y los postes parecen bastones de caramelo.',
  segundos: 60, musica: 'nieve',
  crear(ctx) {
    const torpe = crearTorpeza(ctx, { demora: [0.46, 0.38, 0.02], velocidad: [0.7, 0.74, 1], error: [0.3, 0.3, 0.01] });
    const { THREE, escena, kit, audio, jugadores, colisiones } = ctx, C = kit.COLORES;
    kit.vestir({ nieve: ['#eaf2fa', '#dbe8f4', '#dfeaf5'], madera: ['#5b3a22', '#6d4529', '#7a4b2a', '#4a2c18'], ladrillo: '#8a5a4a' });
    kit.noche(escena, { arriba: '#081230', abajo: '#1f5a6b', niebla: '#2b5870', cerca: 38, lejos: 135, nubes: 0.25, aurora: '#2fe39a', luz: '#fff0d8', fuerza: 1.9, ambiente: '#a9c4ff', piso: '#5d6f92', relleno: 1.25 });
    kit.horizonte(escena, { dentro: 43, y: -0.12, suelo: '#c4d6e8', textura: 'nieve', tipo: 'pinos', color: '#1c4a44', nieve: '#dfeaf5', cerca: 46, lejos: 60, cuantos: 46 });
    const NIEVE = '#eaf2fa', SOMBRA = '#c4d6e8', r = kit.azar(12), fijo = new THREE.Group();
    const pon = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; fijo.add(o); return o; };

    fijo.add(kit.caja(90, 1, 90, SOMBRA, { y: -1.06, textura: 'nieve' }), kit.caja(R * 2 + 1.4, 1, R * 2 + 1.4, NIEVE, { y: -1, textura: 'nieve' }));
    colisiones.push(kit.colision(0, -1, 0, 90, 1, 90));
    // Borde de bloques de nieve
    for (const s of [-1, 1]) {
      colisiones.push(kit.colision(s * (R + 0.9), 0, 0, 1, 4, R * 2 + 4), kit.colision(0, 0, s * (R + 0.9), R * 2 + 4, 4, 1));
      for (let k = -R; k <= R; k += 1.45) { const h = 0.45 + r() * 0.4; pon(kit.caja(1.35, h, 1, NIEVE), k, 0, s * (R + 0.9)); pon(kit.caja(1, h, 1.35, NIEVE), s * (R + 0.9), 0, k); }
    }
    // Muros para cubrirse
    for (const [x, z, w, d] of [[-5, -3.6, 3, 0.9], [5, 3.6, 3, 0.9], [4.6, -5, 0.9, 3], [-4.6, 5, 0.9, 3], [0, 0, 2.2, 2.2]]) {
      pon(kit.caja(w, 1.05, d, NIEVE), x, 0, z); pon(kit.caja(w * 0.8, 0.25, d * 0.8, '#ffffff'), x, 1.05, z); colisiones.push(kit.colision(x, 0, z, w, 1.3, d));
    }
    escena.add(kit.charcos([[0, 0, 4.6], [-8.2, -14, 3.6], [-3.8, -14, 3.6]], '#ffb45a', 0.42, 0.03));
    { const a = kit.arbolNavidad(2.8); a.position.set(0, 1.25, 0); escena.add(a); }

    // Paisaje: cabaña, pinos nevados, bastones de caramelo, montañas
    const cab = new THREE.Group();
    cab.add(kit.caja(7, 3, 5, '#7a4b2a', { textura: 'madera' }), kit.caja(1.3, 2.1, 0.1, '#4a2c18', { y: 0, z: 2.52 }));
    for (const x of [-2.2, 2.2]) cab.add(kit.caja(1.3, 1.1, 0.1, C.dorado, { x, y: 1, z: 2.52, emisivo: '#ffb84d', intensidad: 1 }));
    for (let i = 0; i < 5; i++) cab.add(kit.caja(8 - i * 1.6, 0.5, 5.8, i === 4 ? '#ffffff' : NIEVE, { y: 3 + i * 0.5 }));
    { const c = kit.fusionar(cab); c.position.set(-6, 0, -18); escena.add(c); } fijo.add(kit.guirnalda([-9.6, 3.1, -14.9], [-2.4, 3.1, -14.9], 14));
    for (let i = 0; i < 38; i++) {
      const a = r() * 6.28, d = 16.5 + r() * 24, x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (z > 11 || (Math.abs(x + 6) < 6 && z < -13 && z > -23) || (Math.abs(x - 7) < 9 && z < -11 && z > -24) || (Math.abs(x) < 21 && Math.abs(z) < 11)) continue;
      const h = 3 + r() * 3.5, p = new THREE.Group();
      p.add(kit.caja(0.4, h * 0.2, 0.4, '#5b3a22'));
      for (let k = 0; k < 4; k++) p.add(kit.caja(h * (0.55 - k * 0.12), h * 0.16, h * (0.55 - k * 0.12), '#1f5f47', { y: h * (0.18 + k * 0.2) }), kit.caja(h * (0.5 - k * 0.12), h * 0.05, h * (0.5 - k * 0.12), '#ffffff', { y: h * (0.33 + k * 0.2) }));
      pon(p, x, 0, z);
    }
    for (const [x, z] of [[-13.6, -13.6], [13.6, -13.6], [-13.6, 3], [13.6, 3]]) for (let k = 0; k < 7; k++) {
      const c = k % 2 ? C.rojo : '#ffffff'; pon(kit.caja(0.4, 0.5, 0.4, c), x, k * 0.5, z);
      if (k > 4) pon(kit.caja(0.4, 0.4, 0.4, k % 2 ? '#ffffff' : C.rojo), x - Math.sign(x) * (k - 4) * 0.4, 3.4, z);
    }
    for (let i = 0; i < 9; i++) { const h = 14 + r() * 16, x = -72 + i * 18; for (let k = 0; k < 4; k++) pon(kit.caja(22 - k * 5, h / 4, 14 - k * 3, k > 1 ? '#dfeaf5' : '#50657f'), x, (k * h) / 4 - 1, -62 - (i % 2) * 8); }
    const cartel = kit.letrero('NORTH POLE, ALASKA', { ancho: 5, alto: 0.8, color: '#f5f5f2', fondo: '#8f1f2a', brillo: 0.6 }); cartel.position.set(5.5, 1.5, -14); fijo.add(cartel, kit.caja(0.2, 1.6, 0.2, '#5b3a22', { x: 3.6, z: -14.1 }), kit.caja(0.2, 1.6, 0.2, '#5b3a22', { x: 7.4, z: -14.1 }));
    decorarAlaska(kit, fijo);
    const vida = vidaAlaska(kit, escena);
    kit.fusionar(fijo); escena.add(fijo);

    // Aurora: cortinas verdes que ondulan
    const aurora = [0, 1, 2].map((i) => {
      const g = new THREE.PlaneGeometry(150, 26, 60, 1), m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, c: { value: new THREE.Color(['#2ee87a', '#35c9c0', '#8f6bff'][i]) } },
        vertexShader: 'uniform float t; varying vec2 u; void main(){ u=uv; vec3 p=position; p.z+=sin(p.x*.07+t*.6)*7.; p.y+=sin(p.x*.045+t*.35)*5.; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }',
        fragmentShader: 'uniform vec3 c; uniform float t; varying vec2 u; void main(){ float b=pow(1.-u.y,1.6)*smoothstep(0.,.12,u.y)*(.6+.4*sin(u.x*70.+t*1.4)); gl_FragColor=vec4(c,b*.5*smoothstep(0.,.2,u.x)*smoothstep(1.,.8,u.x)); }' }));
      m.position.set(-10 + i * 14, 34 + i * 6, -78 - i * 8); escena.add(m); return m;
    });

    // Nevada
    const N = 500, copos = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), new THREE.MeshBasicMaterial({ color: '#ffffff' }), N), o = new THREE.Object3D();
    const cs = Array.from({ length: N }, () => ({ x: (r() - 0.5) * 44, y: r() * 16, z: (r() - 0.5) * 40, v: 1.4 + r() * 1.6 }));
    copos.frustumCulled = false; escena.add(copos);

    // Bolas de nieve: fondo común reutilizable
    const bolas = Array.from({ length: 40 }, () => { const m = kit.esfera(0.24, '#ffffff'); m.visible = false; escena.add(m); return { m, v: new THREE.Vector3(), de: null, t: 0 }; });
    const botAzar = jugadores.map((j) => kit.azar(944 + j.i));
    const estado = jugadores.map((j, i) => {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      j.poner(Math.cos(a) * 8, 0, Math.sin(a) * 8, Math.atan2(-Math.cos(a), -Math.sin(a)));
      j.agarre = 7;
      const b = kit.esfera(0.24, '#ffffff'); b.visible = false; escena.add(b);
      return { bola: b, balas: CARGA, recarga: 0, fuerza: -1, rodar: 0, pausa: 0, ruta: new THREE.Vector3(), cambio: 0, objetivo: null, ultimoObjetivo: -1, gatillo: 1 + r() };
    });
    const lider = () => { const m = Math.max(...jugadores.map((j) => j.puntos)); return m > 0 ? jugadores.filter((j) => j.puntos === m) : []; };
    const marcas = jugadores.map((j) => crearMarca(ctx, j, j.pos.x, j.pos.z, 0.9));
    const d2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

    function lanzar(j, e) {
      const b = bolas.find((x) => !x.m.visible); if (!b) return;
      const f = Math.min(1, e.fuerza / 0.7); e.fuerza = -1; e.balas--; e.recarga = 1; e.pausa = 0.22;
      // Ayuda de puntería: corrige hacia el rival más centrado
      let ang = j.mira, mejor = 0.42;
      for (const k of jugadores) { if (k === j) continue; const dx = k.pos.x - j.pos.x, dz = k.pos.z - j.pos.z; const q = Math.atan2(dx, dz) - j.mira, dif = Math.abs(Math.atan2(Math.sin(q), Math.cos(q))); if (dif < mejor && Math.hypot(dx, dz) < 15) { mejor = dif; ang = Math.atan2(dx + k.vel.x * 0.25, dz + k.vel.z * 0.25); } }
      const v = 12 + f * 8; b.m.position.set(j.pos.x + Math.sin(ang) * 0.7, j.pos.y + 1.4, j.pos.z + Math.cos(ang) * 0.7);
      b.v.set(Math.sin(ang) * v, 2.6 + f * 1.4, Math.cos(ang) * v); b.de = j; b.t = 0; b.m.visible = true; j.mira = ang; audio.efecto('salto');
    }

    return {
      prueba: { ver() { return { bolas: bolas.filter((b) => b.m.visible).map((b) => ({ x: b.m.position.x, z: b.m.position.z })) }; } },
      pensar(j, dt, t) {
        const e = estado[j.i], m = j.mando;
        e.cambio -= dt;
        if (e.cambio <= 0 || !e.objetivo) {
          e.cambio = 0.8 + botAzar[j.i]() * 1.2;
          let otros = jugadores.filter((k) => k !== j).sort((a, b) => d2(a.pos, j.pos) - d2(b.pos, j.pos));
          if ((ctx.nivel ?? 0) === 0 && otros.length > 1 && otros[0].i === e.ultimoObjetivo) otros = [otros[1], ...otros.slice(2), otros[0]];
          const ra = botAzar[j.i](); e.objetivo = ra < 0.7 ? otros[0] : otros[(ra * 3) | 0];
          e.ultimoObjetivo = e.objetivo.i;
          const a = botAzar[j.i]() * 6.28, d = 4 + botAzar[j.i]() * 3; e.ruta.set(e.objetivo.pos.x + Math.cos(a) * d, 0, e.objetivo.pos.z + Math.sin(a) * d).clampLength(0, R - 1);
        }
        e.gatillo -= dt;
        const dx = e.objetivo.pos.x - j.pos.x, dz = e.objetivo.pos.z - j.pos.z, d = Math.hypot(dx, dz);
        if (e.balas > 0 && e.gatillo < 0 && d < 10) {
          const error = Math.sin(t * 3 + j.i * 2) * [0.72, 0.48, 0.32][Math.max(0, Math.min(2, ctx.nivel ?? 0))], a = Math.atan2(dx, dz) + error;
          m.x = Math.sin(a); m.y = -Math.cos(a); m.aSost = e.fuerza < d / 18;
          if (!m.aSost) e.gatillo = 0.7 + botAzar[j.i]() * 1.1;
        } else { const rx = e.ruta.x - j.pos.x, rz = e.ruta.z - j.pos.z, q = Math.hypot(rx, rz); if (q > 0.6) { m.x = rx / q; m.y = -rz / q; } }
        for (const b of bolas) if (b.m.visible && b.de !== j && b.m.position.distanceTo(j.pos) < 3.6 && botAzar[j.i]() < dt * 2.2) m.b = true;
        torpe(j, dt);
      },
      update(dt, t, jugando) {
        vida(t);
        aurora.forEach((a, i) => { a.material.uniforms.t.value = t + i * 4; });
        cs.forEach((c, i) => { c.y -= c.v * dt; c.x += Math.sin(t + i) * dt * 0.5; if (c.y < 0) c.y = 16; o.position.set(c.x, c.y, c.z); o.updateMatrix(); copos.setMatrixAt(i, o.matrix); });
        copos.instanceMatrix.needsUpdate = true;
        const primeros = lider();
        for (const j of jugadores) {
          const e = estado[j.i], m = j.mando;
          const viene = bolas.some((b) => b.m.visible && b.de !== j && Math.hypot(b.m.position.x - j.pos.x, b.m.position.z - j.pos.z) < 4);
          guia(ctx, viene ? '¡Esquiva la bola!' : e.fuerza >= 0 ? 'Suelta para lanzar' : e.balas > 0 ? 'Mantén para cargar' : 'Espera otra bola', j);
          const otros = jugadores.filter((k) => k !== j), tope = Math.max(...otros.map((k) => k.puntos)), marca = marcas[j.i]; marca.seguir(otros.filter((k) => k.puntos === tope), (k) => k.pos); marca.update(t);
          e.pausa -= dt; e.rodar -= dt;
          if (e.balas < CARGA && (e.recarga -= dt) <= 0) { e.balas++; e.recarga = 1; }
          if (jugando && j.aturdido <= 0) {
            if (m.aSost && e.balas > 0 && e.pausa <= 0) e.fuerza = e.fuerza < 0 ? 0 : e.fuerza + dt;
            else if (e.fuerza >= 0) lanzar(j, e);
            if (m.b && e.rodar <= 0 && j.enSuelo) { e.rodar = 1.1; j.vel.x = Math.sin(j.mira) * 13; j.vel.z = Math.cos(j.mira) * 13; }
          } else e.fuerza = -1;
          j.velocidad = e.fuerza >= 0 ? 3.2 : 6;
          j.mover(dt, colisiones);
          // Se tira de panza sobre la nieve
          const girando = e.rodar > 0.6; j.grupo.rotation.x += ((girando ? 1.25 : 0) - j.grupo.rotation.x) * Math.min(1, dt * 16);
          const c = e.bola; c.visible = e.balas > 0 && j.aturdido <= 0 && !girando;
          c.scale.setScalar(e.fuerza >= 0 ? 1 + Math.min(1, e.fuerza / 0.7) * 0.8 : 0.8);
          c.position.set(j.pos.x + Math.sin(j.mira - 1.3) * 0.62, j.pos.y + (e.fuerza >= 0 ? 1.9 : 0.75), j.pos.z + Math.cos(j.mira - 1.3) * 0.62);
        }
        ctx.separar();
        for (const b of bolas) {
          if (!b.m.visible) continue;
          b.t += dt; b.v.y -= 9 * dt; b.m.position.addScaledVector(b.v, dt); const p = b.m.position;
          let fin = p.y < 0.1 || b.t > 3;
          for (const j of jugadores) {
            if (j === b.de || fin || Math.hypot(p.x - j.pos.x, p.z - j.pos.z) > (j.humano ? 1.15 : 0.78) || p.y < j.pos.y || p.y > j.pos.y + 2.1) continue;
            if (estado[j.i].rodar > 0.6) continue;
            fin = true;
            if (j.aturdido > 0 || !jugando || jugado(ctx, t) < 8) continue;
            const n = primeros.includes(j) && !primeros.includes(b.de) ? 2 : 1;
            b.de.sumar(n); estado[b.de.i].ultimoObjetivo = j.i; j.empujar(b.v.x * 0.35, 3.5, b.v.z * 0.35, 0.75); audio.efecto('golpe');
            ctx.flotante(n > 1 ? '+2 golpe al primero' : '+1 golpe', j.pos, b.de.color); kit.estallido(escena, p, '#ffffff', 26, 4);
          }
          if (!fin) for (let i = 1; i < colisiones.length; i++) if (colisiones[i].containsPoint(p)) { fin = true; kit.estallido(escena, p, '#ffffff', 8, 2); break; }
          if (fin) b.m.visible = false;
        }
        ctx.camaraGrupo(dt, { altura: 0.66, distancia: 1.05, min: 14, max: 24, centro: [0, 0, -0.5] });
      }, dispose() { marcas.forEach((m) => m.quitar()); }
    };
  }
};
