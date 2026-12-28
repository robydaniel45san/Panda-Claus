import { decorarSilicon } from '../decorado.js';
import { crearTorpeza, crearCierre, crearMarca, guia, jugado } from '../ayudas.js';
// Deploy de viernes: una entrega navideña en un garaje de startups.
import { vidaSilicon } from '../vida.js';
export default {
  id: 'silicon', pais: 'Silicon Valley', titulo: 'Deploy de viernes', lugar: [-122, 37],
  regla: 'Junta cubos de código y llévalos o lánzalos a PRODUCCIÓN. ¡Ojo con los bugs!',
  botones: ['Lanzar', 'Empujar'],
  controles: { a: 'Lanzar un cubo', b: 'Empujar: el rival pierde su carga' },
  puntos: ['Verde: 1. Dorado: 3.', 'Entrega en la plataforma verde.', 'Últimos 15 segundos: entrega doble.'],
  dato: 'Silicon Valley debe su nombre al silicio usado para fabricar semiconductores.',
  segundos: 70, musica: 'tech',
  crear(ctx) {
    const torpe = crearTorpeza(ctx, { demora: [0.38, 0.3, 0.02], velocidad: [0.7, 0.78, 1], error: [0.24, 0.18, 0.01] });
    const cierre = crearCierre(ctx, 70);
    const { THREE, escena, kit, audio, hud, jugadores, colisiones } = ctx, C = kit.COLORES;
    kit.vestir({ madera: ['#b07852', '#70462e', '#c9a271'], revoque: ['#c9a56b', '#b98f56', '#25313a'] });
    kit.noche(escena, { arriba: '#071525', abajo: '#3a5a86', niebla: '#2a4460', cerca: 34, lejos: 130, estrellas: 220, luna: false, nubes: 0.4, luz: '#ffe6c8', fuerza: 1.7, ambiente: '#9fb8ff', piso: '#3d3a52', relleno: 1.3 });
    kit.horizonte(escena, { dentro: 13, y: -0.9, suelo: '#2b3a40', tipo: 'ciudad', color: '#2c4058', alto: 13, semilla: 41 });
    escena.add(kit.charcos([[0, 0, 6.5]], '#2ee8a0', 0.5, -0.04), kit.charcos([[-8, -5, 4], [8, -5, 4], [6.1, 2.2, 4]], '#ffb45a', 0.3, -0.04));
    const fijo = new THREE.Group(), alea = kit.azar(37), poner = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; fijo.add(o); return o; };
    // Garaje, portón, luces y utilería de startup; todo lo quieto se fusiona aquí.
    fijo.add(kit.caja(34, 0.8, 28, '#25313a', { y: -0.86 }), kit.caja(20.6, 0.35, 14.6, '#6f7280', { y: -0.4, textura: 'baldosa' }));
    colisiones.push(kit.colision(0, -0.8, 0, 34, 0.8, 28));
    for (const s of [-1, 1]) {
      poner(kit.caja(0.55, 5.8, 14.8, '#7b6f78', { textura: 'ladrillo' }), s * 10.15, 0, 0);
      colisiones.push(kit.colision(s * 10.15, 0, 0, 0.55, 5.8, 14.8));
      // La pared de adelante es solo un bordillo: si no, tapa la partida
      poner(kit.caja(20.2, s > 0 ? 0.35 : 5.8, 0.55, '#7b6f78', { textura: 'ladrillo' }), 0, 0, s * 7.15);
      colisiones.push(kit.colision(0, 0, s * 7.15, 20.2, 5.8, 0.55));
    }
    poner(kit.caja(20.8, 0.6, 0.55, '#69747b'), 0, 5.7, -7.15);
    colisiones.push(kit.colision(0, 5.7, -7.15, 20.8, 0.6, 0.55));
    // Portón enrollable y sus franjas.
    poner(kit.caja(11, 4.8, 0.18, '#7a858a'), 0, 0.25, -7.02);
    for (let y = 0.65; y < 4.8; y += 0.55) poner(kit.caja(11, 0.07, 0.22, '#9ca4a5'), 0, y, -6.88);
    fijo.add(kit.guirnalda([-9.8, 5.5, -6.6], [9.8, 5.5, -6.6], 30));
    for (const s of [-1, 1]) fijo.add(kit.guirnalda([s * 9.7, 5.4, -6.6], [s * 9.7, 5.4, 6.6], 22));
    // Racks con luces, pizarra, puf, futbolín, patineta y cafetera.
    for (const x of [-8.8, 8.8]) {
      poner(kit.caja(1.5, 4.8, 2.1, '#18242c'), x, 0, -4.7);
      for (let y = 0.35; y < 4.5; y += 1.05) {
        poner(kit.caja(1.62, 0.12, 2.2, '#52616a'), x, y, -4.7);
        for (let k = 0; k < 4; k++) { const c = ['#2ee87a', '#3ab7ff', '#ffc53d', '#ed4764'][k]; poner(kit.caja(0.13, 0.13, 0.13, c, { emisivo: c, intensidad: 2 }), x - 0.5 + k * 0.32, y + 0.16, -3.55); }
      }
    }
    poner(kit.caja(4.4, 2.4, 0.18, '#17252a'), -4.4, 2.6, -6.82);
    poner(kit.letrero('Funciona en mi máquina', { ancho: 4.1, alto: 0.75, color: '#70edac', fondo: '#15231d' }), -4.4, 3.9, -6.68);
    poner(kit.letrero('No es bug, es feature', { ancho: 3.6, alto: 0.7, color: '#ffc53d', fondo: '#272116' }), 4.2, 4.7, -6.68);
    poner(kit.caja(2.2, 0.7, 1.5, '#b07852'), -6.7, 0, 2.4); poner(kit.caja(1.9, 0.52, 1.3, '#8468a0'), -6.7, 0.7, 2.4);
    // Futbolín en geometría sencilla.
    poner(kit.caja(3.1, 0.25, 1.6, '#23865a'), 6.1, 1, 2.2); poner(kit.caja(3.4, 0.18, 1.9, '#70462e'), 6.1, 0.82, 2.2);
    for (const z of [1.65, 2.2, 2.75]) {
      poner(kit.cilindro(0.045, 3.2, '#c4cbd0', { x: 6.1, y: 1.05, z, rotation: { z: Math.PI / 2 } }), 6.1, 1.05, z);
      for (const x of [5.3, 6.9]) poner(kit.caja(0.2, 0.45, 0.18, alea() > 0.5 ? '#f5f5f2' : '#e6584e'), x, 1.08, z);
    }
    poner(kit.caja(0.45, 0.12, 1.8, '#2b333a'), -3.1, 0.16, 3.7, 0.35);
    poner(kit.caja(0.7, 0.95, 0.65, '#d9d3c4'), 8, 0, 5.2); poner(kit.caja(0.5, 0.35, 0.5, '#323a40'), 8, 0.95, 5.2);
    poner(kit.caja(0.6, 0.15, 0.6, '#22292d', { emisivo: '#ffb34a', intensidad: 1.2 }), 8, 1.3, 5.2);
    // Arbolito de placas y cables.
    poner(kit.caja(0.35, 0.5, 0.35, '#9a714d'), 0, 0, 5.5);
    for (let k = 0; k < 5; k++) {
      const w = 2.3 - k * 0.34, c = k % 2 ? '#156a58' : '#208569';
      poner(kit.caja(w, 0.38, w, c, { y: k * 0.58 }), 0, 0.48 + k * 0.58, 5.5);
      for (let n = 0; n < 4; n++) poner(kit.caja(0.12, 0.1, 0.12, ['#3ab7ff', '#ffc53d', '#ed4764', '#f5f5f2'][n], { y: 0.75 + k * 0.58, emisivo: ['#3ab7ff', '#ffc53d', '#ed4764', '#f5f5f2'][n], intensidad: 1.6 }), -0.72 + n * 0.48, 0, 4.65 + (k % 2) * 0.22);
    }
    for (let i = 0; i < 7; i++) {
      const x = -24 + i * 8, h = 5 + alea() * 5;
      poner(kit.caja(7.4, h, 5, i % 2 ? '#31485a' : '#3c5261'), x, -0.2, -19 - alea() * 4);
      if (i % 2) poner(kit.palmera(h + 2), x + (i % 3 - 1) * 2, 0, -15);
    }
    decorarSilicon(kit, fijo);
    const vida = vidaSilicon(kit, escena);
    kit.fusionar(fijo); escena.add(fijo);

    // Plataforma activa: su posición puede cambiar durante el conflicto de merge.
    const prod = new THREE.Group();
    prod.add(kit.caja(4.2, 0.3, 3.2, '#1d5e54', { emisivo: '#20d99a', intensidad: 1.8 }));
    prod.add(kit.caja(3.6, 0.06, 2.6, '#41f4ba', { y: 0.3, emisivo: '#41f4ba', intensidad: 2.5 }));
    const letrero = kit.letrero('PRODUCCIÓN', { ancho: 3.3, alto: 0.65, color: '#eafff8', fondo: '#07513c', brillo: 1.7 });
    letrero.position.set(0, 0.34, 1.65); prod.add(letrero); escena.add(prod);
    const zona = { x: 0, z: 0 }; const fijarZona = (x, z) => { zona.x = x; zona.z = z; prod.position.set(x, 0, z); };
    fijarZona(0, 0);
    const estado = jugadores.map((j, i) => {
      const a = i * Math.PI / 2 + Math.PI / 4; j.poner(Math.cos(a) * 7.1, 0, Math.sin(a) * 5.1, Math.atan2(-Math.cos(a), -Math.sin(a)));
      const iconos = [0, 1, 2].map(() => { const m = kit.caja(0.38, 0.38, 0.38, '#2ee87a', { emisivo: '#2ee87a', intensidad: 0.7 }); escena.add(m); m.visible = false; return m; });
      return { carga: [], iconos, ruta: new THREE.Vector3(), cambio: 0, gatillo: 0.5 + alea(), aturdido: 0, ultimaVictima: -1 };
    });
    const marcas = jugadores.map((j) => crearMarca(ctx, j, zona.x, zona.z, 1));
    const cubos = [], bugs = [];
    const nuevoCubo = () => {
      const feature = alea() < 0.28, color = feature ? '#ffc53d' : '#2ee87a';
      const x = (alea() - 0.5) * 15, z = (alea() - 0.5) * 9;
      let c = cubos.find((v) => !v.vivo);
      if (!c) {
        if (cubos.length >= 22) return;
        const m = kit.caja(0.58, 0.58, 0.58, color, { emisivo: color, intensidad: 1.1 }); escena.add(m);
        const sombra = new THREE.Mesh(new THREE.CircleGeometry(0.42, 12), new THREE.MeshBasicMaterial({ color: '#10161c', transparent: true, opacity: 0.55, depthWrite: false })); sombra.rotation.x = -Math.PI / 2; sombra.position.y = 0.025; escena.add(sombra);
        c = { m, sombra }; cubos.push(c);
      }
      c.feature = feature; c.m.material = kit.mat(color, { emisivo: color, intensidad: 1.1 });
      c.m.position.set(x, 6.8, z); c.m.rotation.set(0, 0, 0); c.sombra.position.set(x, 0.025, z);
      c.vy = 0; c.vx = 0; c.vz = 0; c.vivo = true; c.lanzado = false; c.thrower = null; c.m.visible = c.sombra.visible = true;
    };
    for (let i = 0; i < 5; i++) nuevoCubo();
    for (let i = 0; i < 4; i++) {
      const m = kit.caja(0.58, 0.52, 0.58, '#ed3348', { emisivo: '#ed3348', intensidad: 1.3 }); escena.add(m);
      bugs.push({ m, x: -7 + i * 4.7, z: i % 2 ? -4.8 : 4.8, t: alea() * 6 });
    }
    let spawn = 1.2, evento = 18, tipoEvento = -1, activoEvento = 0, zonaFuego = null, cambioZona = 0;
    const dist = (x, z, p) => Math.hypot(x - p.x, z - p.z);
    const cargar = (j, e, c) => {
      if (e.carga.length >= 3) return;
      e.carga.push(c.feature ? 3 : 1); c.vivo = false; c.m.visible = false; c.sombra.visible = false;
      audio.efecto('moneda'); if (ctx.verMarca?.(j.i)) ctx.flotante(c.feature ? 'Carga dorada: 3' : 'Carga verde: 1', j.pos, c.feature ? '#ffc53d' : '#2ee87a');
    };
    const puntuar = (j, n, pos, t) => {
      const total = cierre.puntos(n, t);
      {
      }
      j.sumar(total); ctx.flotante(`+${total} entrega`, pos, '#48f0b4'); audio.efecto('exito');
    };
    function lanzar(j, e) {
      if (!e.carga.length) return;
      const valor = e.carga.shift(), ang = j.mira, x = Math.sin(ang), z = Math.cos(ang);
      const c = cubos.find((v) => !v.vivo); if (!c) { e.carga.unshift(valor); return; }
      c.feature = valor === 3; c.vivo = true; c.m.visible = true; c.sombra.visible = true; c.m.position.set(j.pos.x + x * 0.75, j.pos.y + 1.5, j.pos.z + z * 0.75); c.vy = 3.5; c.vx = x * 9; c.vz = z * 9; c.thrower = j; c.lanzado = true;
    }
    function pensar(j, dt, t) {
      guia(ctx, estado[j.i].carga.length ? 'Llévalo a lo verde' : 'Agarra un cubo', j);
      const e = estado[j.i], m = j.mando; e.cambio -= dt; e.gatillo -= dt;
      let objetivo = null;
      if (e.carga.length) { objetivo = zona; }
      else {
        let menor = 1e9;
        for (const c of cubos) if (c.vivo && !c.lanzado) {
          let costo = dist(j.pos.x, j.pos.z, c.m.position);
          for (const k of jugadores) if (k !== j) { const dk = dist(k.pos.x, k.pos.z, c.m.position); if (dk < 2.2) costo += (2.2 - dk) * 2.4; }
          if (costo < menor) { objetivo = c.m.position; menor = costo; }
        }
        if (!objetivo) objetivo = zona;
      }
      if (e.carga.length) e.ruta.set(zona.x + (alea() - 0.5) * 0.35, 0, zona.z + (alea() - 0.5) * 0.35);
      else if (e.cambio <= 0) { e.cambio = 0.5 + alea() * 0.55; e.ruta.set(objetivo.x + (alea() - 0.5) * 1.5, 0, objetivo.z + (alea() - 0.5) * 1.5); }
      const dx = e.ruta.x - j.pos.x, dz = e.ruta.z - j.pos.z, d = Math.hypot(dx, dz);
      if (d > 0.35) { m.x = dx / d; m.y = -dz / d; }
      if (e.carga.length && dist(j.pos.x, j.pos.z, zona) < 3.0 && e.gatillo < 0 && alea() < 0.68) { m.a = true; e.gatillo = 0.7 + alea() * 1.1; }
      if (e.carga.length && e.gatillo < 0 && alea() < 0.12) { m.a = true; e.gatillo = 0.7; }
      const rival = jugadores.find((k) => k !== j && estado[k.i].carga.length && ((ctx.nivel ?? 0) !== 0 || k.i !== e.ultimaVictima) && dist(j.pos.x, j.pos.z, k.pos) < 2);
      if (jugado(ctx, t) >= 8 && rival && e.gatillo < 0 && alea() < 0.25) m.b = true;
      torpe(j, dt);
    }
    function update(dt, t, jugando) {
      cierre.update(t);
      vida(t);
      spawn -= dt;
      if (spawn <= 0) { if (cubos.filter((c) => c.vivo && !c.lanzado).length < 12) nuevoCubo(); spawn = 0.55 + alea() * 0.45; }
      evento -= dt;
      if (evento <= 0) {
        tipoEvento = (tipoEvento + 1) % 3; activoEvento = tipoEvento === 2 ? 5 : tipoEvento === 1 ? 2 : 7;
        if (tipoEvento === 0) {
          fijarZona(alea() < 0.5 ? -4.2 : 4.2, alea() < 0.5 ? -1.2 : 1.2); hud.aviso('Conflicto de merge: ¡se movió PRODUCCIÓN!', 2.4);
        } else if (tipoEvento === 1) {
          zonaFuego = { x: (alea() - 0.5) * 11, z: (alea() - 0.5) * 7 }; hud.aviso('Servidor en llamas: ¡aléjense del piso rojo!', 2.2);
        } else { hud.aviso('Llegó el café: ¡todos corren más rápido!', 2.1); }
        evento = 18;
      }
      if (activoEvento > 0) { activoEvento -= dt; if (tipoEvento === 1 && activoEvento <= 0) zonaFuego = null; }
      if (zonaFuego) {
        const fuego = zonaFuego;
        if (!fuego.m) { fuego.m = kit.caja(4, 0.05, 3, '#e52c31', { y: 0.04, emisivo: '#ff1717', intensidad: 2.4 }); fuego.m.position.set(fuego.x, 0, fuego.z); escena.add(fuego.m); }
        if (activoEvento <= 0 && !fuego.empujo) { fuego.empujo = true; for (const j of jugadores) if (dist(j.pos.x, j.pos.z, fuego) < 2.4) { j.empujar((j.pos.x - fuego.x) * 3, 2.5, (j.pos.z - fuego.z) * 3, 0.25); ctx.flotante('Te empujó el fuego', j.pos, '#ff6b45'); } fuego.m.removeFromParent(); zonaFuego = null; }
      }
      for (const j of jugadores) {
        const e = estado[j.i], m = j.mando; e.aturdido = Math.max(0, e.aturdido - dt);
        guia(ctx, e.carga.length ? 'Llévalo a lo verde' : 'Agarra un cubo', j);
        const marca = marcas[j.i]; if (e.carga.length) marca.seguir([zona]); else marca.seguir(cubos.filter((c) => c.vivo && !c.lanzado), (c) => c.m.position); marca.update(t);
        if (jugando && j.aturdido <= 0) {
          if (m.a) lanzar(j, e);
          if (m.b && jugado(ctx, t) >= 8) for (const k of jugadores) if (k !== j && dist(j.pos.x, j.pos.z, k.pos) < 1.55 && estado[k.i].carga.length && (j.humano || (ctx.nivel ?? 0) !== 0 || k.i !== e.ultimaVictima)) {
            e.ultimaVictima = k.i;
            const rival = estado[k.i]; rival.carga.length = 0; rival.aturdido = 0.35; k.empujar((k.pos.x - j.pos.x) * 3, 1.1, (k.pos.z - j.pos.z) * 3, 0.2); audio.efecto('golpe'); ctx.flotante('Carga suelta por empujón', k.pos, '#ffc53d');
          }
        }
        j.velocidad = (e.carga.includes(3) ? 4.4 : 6) * (!j.humano ? 1.22 : 1) * (tipoEvento === 2 && activoEvento > 0 ? 1.45 : 1);
        j.mover(dt, colisiones);
        if (jugando && j.aturdido <= 0) {
          if (dist(j.pos.x, j.pos.z, zona) < 3.2 && e.carga.length) { const n = e.carga.reduce((a, b) => a + b, 0); e.carga.length = 0; puntuar(j, n, j.pos, t); }
          for (const c of cubos) if (c.vivo && !c.lanzado && e.carga.length < 3 && Math.hypot(j.pos.x - c.m.position.x, j.pos.z - c.m.position.z) < 1.8 && c.m.position.y < 1.1) cargar(j, e, c);
        }
        e.iconos.forEach((m, i) => { m.visible = i < e.carga.length; if (m.visible) { m.position.set(j.pos.x + (i - (e.carga.length - 1) / 2) * 0.34, j.pos.y + 1.95 + i * 0.28, j.pos.z); m.rotation.y += dt * 0.8; } });
      }
      ctx.separar();
      for (const c of cubos) if (c.vivo) {
        if (c.lanzado) { // las paredes no los dejan salir
          c.vy -= 10 * dt; c.m.position.y += c.vy * dt; c.m.position.x = Math.max(-9.2, Math.min(9.2, c.m.position.x + c.vx * dt)); c.m.position.z = Math.max(-6.2, Math.min(6.2, c.m.position.z + c.vz * dt));
        }
        else { c.vy -= 12 * dt; c.m.position.y += c.vy * dt; }
        c.sombra.position.set(c.m.position.x, 0.025, c.m.position.z);
        if (c.m.position.y <= 0.35) {
          c.m.position.y = 0.35; c.vy = 0;
          if (c.lanzado && dist(c.m.position.x, c.m.position.z, zona) < 2.25) { if (c.thrower) puntuar(c.thrower, c.feature ? 3 : 1, c.m.position, t); c.vivo = false; c.m.visible = c.sombra.visible = false; }
          c.lanzado = false;
        }
        if (c.m.position.y < 0.35) c.m.position.y = 0.35;
        c.m.rotation.x += dt * 0.7; c.m.rotation.y += dt;
        if (c.lanzado) for (const b of bugs) if (dist(c.m.position.x, c.m.position.z, b.m.position) < 0.7 && c.m.position.y < 1.1) {
          if (c.thrower) puntuar(c.thrower, 1, b.m.position, t); c.vivo = false; c.m.visible = c.sombra.visible = false; b.x = alea() * 16 - 8; b.z = alea() * 10 - 5; break;
        }
      }
      for (const b of bugs) {
        const victima = jugadores.reduce((a, j) => dist(j.pos.x, j.pos.z, b) < dist(a.pos.x, a.pos.z, b) ? j : a, jugadores[0]);
        const dx = victima.pos.x - b.x, dz = victima.pos.z - b.z, d = Math.hypot(dx, dz) || 1;
        if (d > 3) b.avisado = false;
        if (jugando && jugado(ctx, t) >= 8 && d < 2.4 && !b.avisado) { b.avisado = true; b.avisando = 0.95; if (ctx.verMarca?.(victima.i)) hud.aviso('¡Bug cerca, aléjate!', 1); }
        b.avisando = Math.max(0, (b.avisando || 0) - dt);
        b.x += dx / d * dt * 1.15; b.z += dz / d * dt * 1.15; b.t += dt * 4; b.m.position.set(b.x, 0.1 + Math.abs(Math.sin(b.t)) * 0.07, b.z); b.m.rotation.y = Math.atan2(dx, dz);
        if (jugando && jugado(ctx, t) >= 8 && d < 0.85 && b.avisando <= 0 && victima.aturdido <= 0) { const e = estado[victima.i], carga = e.carga.reduce((a, b) => a + b, 0); e.carga.length = 0; victima.aturdido = 0.6; victima.empujar(-dx / d * 2.2, 0.8, -dz / d * 2.2, 0.6); audio.efecto('error'); ctx.flotante(carga ? 'Bug: perdiste la carga' : '¡Un bug!', victima.pos, '#ff4954'); b.x = -8 + alea() * 16; b.z = -5 + alea() * 10; b.avisado = false; }
      }
      ctx.camaraGrupo(dt, { altura: 0.72, distancia: 1.08, min: 15, max: 22, centro: [0, 0, 0] });
    }
    return { update, pensar, prueba: { ver(j) { return { carga: estado[j.i].carga.length, cubos: cubos.filter((c) => c.vivo && !c.lanzado).map((c) => c.m.position), zona: { x: zona.x, z: zona.z } }; } }, dispose() { marcas.forEach((m) => m.quitar()); for (const c of cubos) { c.m.removeFromParent(); c.sombra.removeFromParent(); } for (const b of bugs) b.m.removeFromParent(); for (const e of estado) e.iconos.forEach((m) => m.removeFromParent()); prod.removeFromParent(); } };
  }
};
