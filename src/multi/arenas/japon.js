import { decorarJapon } from '../decorado.js';
import { vidaJapon } from '../vida.js';
import { crearTorpeza, crearMarca, guia, jugado } from '../ayudas.js';
// Daruma-san ga koronda: avanza por la calle cuando Daruma mira al otro lado.
export default {
  id: 'japon', pais: 'Japón', titulo: 'Daruma-san ga koronda', lugar: [139, 36],
  regla: 'Avanza cuando Daruma canta; si te pilla moviéndote, vuelves al inicio.',
  botones: ['Saltar', 'Empujar'],
  controles: { a: 'Saltar', b: 'Empujar al que está cerca' },
  puntos: ['Avanza cuando Daruma canta.', 'Suelta al girarse; si te pilla, reinicias.', 'Cada tramo: +1. Pastel: +5.', 'El último suma +1 por tramo.'],
  dato: 'En Japón, las iluminaciones de invierno llenan de luz azul y blanca las noches frías.',
  segundos: 70, musica: 'matsuri',
  crear(ctx) {
    const torpe = crearTorpeza(ctx, { demora: [0.37, 0.31, 0.01], velocidad: [0.84, 0.87, 1], error: [0.18, 0.15, 0.01] });
    const { THREE, escena, kit, jugadores, colisiones, audio, hud } = ctx;
    kit.vestir({ teja: '#26354c', nieve: '#eef4fb', madera: ['#5a3a30', '#6d463e', '#735044', '#a8733f'], ladrillo: '#9aa3b8' });
    kit.noche(escena, { arriba: '#101d49', abajo: '#6d6bb0', niebla: '#565a92', cerca: 42, lejos: 140, estrellas: 220, luna: false, nubes: 0.6, luz: '#ffe3c2', fuerza: 1.7, ambiente: '#a9b2f5', piso: '#5b4560', relleno: 1.35 });
    kit.horizonte(escena, { dentro: 14, y: -0.45, suelo: '#3b4460', tipo: 'ciudad', color: '#3c4070', alto: 17, cuantos: 84, semilla: 21 });
    kit.motas(escena, { n: 130, color: '#eaf4ff', tam: 0.13, ancho: 30, alto: 12, fondo: 46, caida: 0.7, vaiven: 0.6, titila: 0 });
    const fijo = new THREE.Group(), poner = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; fijo.add(o); return o; };
    fijo.add(kit.caja(30, 0.35, 58, '#5f6880', { y: -0.37, textura: 'adoquin' }), kit.caja(9.2, 0.2, 38, '#b9b6c4', { y: -0.18, textura: 'baldosa' }));
    colisiones.push(kit.colision(0, -0.55, 0, 30, 0.35, 58));
    // Calle comercial, tiendas con cortinas noren y faroles.
    for (const s of [-1, 1]) {
      for (let n = 0; n < 5; n++) {
        const z = -22 + n * 10, c = ['#b64d50', '#d5a85f', '#536c8a', '#80668f', '#49817c'][n];
        poner(kit.caja(5.6, 4.2, 6.7, c, { textura: 'madera' }), s * 8.8, 0, z);
        poner(kit.caja(5.9, 0.45, 7, '#26354c'), s * 8.8, 4.2, z);
        poner(kit.caja(3.8, 1.7, 0.18, '#e8e1d1', { emisivo: '#f7e7ba', intensidad: 0.55 }), s * 8.8, 1.6, z + 3.45);
        for (let k = -1; k <= 1; k++) poner(kit.caja(0.85, 1.55, 0.12, k === 0 ? '#243a59' : '#344d69', { x: s * 8.8 + k * 0.9, y: 2.05, z: z + 3.58 }), s * 8.8 + k * 0.9, 2.05, z + 3.58);
        poner(kit.caja(4.2, 0.18, 0.5, '#f4e9d4', { emisivo: '#fff0cf', intensidad: 0.45 }), s * 8.8, 4.55, z + 3.5);
      }
      for (let z = -23; z <= 16; z += 9) {
        poner(kit.caja(0.22, 3.5, 0.22, '#344457'), s * 5.8, 0, z);
        poner(kit.caja(0.85, 1.05, 0.75, '#d9bd83', { x: s * 5.8, y: 3.5, z, emisivo: '#ffe1a2', intensidad: 1.4 }), s * 5.8, 3.5, z);
        poner(kit.caja(0.9, 0.16, 0.8, '#f1d493', { x: s * 5.8, y: 4.48, z, emisivo: '#ffe1a2', intensidad: 1.1 }), s * 5.8, 4.48, z);
      }
      for (let z = -18; z <= 14; z += 16) {
        poner(kit.caja(0.35, 3.2, 0.35, '#6d463e'), s * 12.5, 0, z);
        const rama = new THREE.Group(); rama.add(kit.caja(2.5, 0.3, 0.35, '#735044', { y: 2.7 }));
        for (let k = 0; k < 10; k++) { const x = (k % 5 - 2) * 0.48, y = 2.55 + Math.floor(k / 5) * 0.45; rama.add(kit.caja(0.19, 0.19, 0.19, k % 2 ? '#dff8ff' : '#8edcff', { x, y, z: 0.2, emisivo: k % 2 ? '#dff8ff' : '#8edcff', intensidad: 1.8 })); }
        poner(rama, s * 12.5, 0, z);
      }
    }
    // Torii en la entrada y pastel navideño de fresas.
    const torii = new THREE.Group();
    torii.add(kit.caja(0.8, 5, 0.8, '#c72d3a', { x: -4.2 }), kit.caja(0.8, 5, 0.8, '#c72d3a', { x: 4.2 }), kit.caja(10.5, 0.75, 1.1, '#d8323e', { y: 5 }), kit.caja(8.6, 0.5, 0.95, '#9f2632', { y: 5.65 }));
    torii.scale.setScalar(1.35); poner(torii, 0, 0, -22.5);
    const puesto = new THREE.Group();
    puesto.add(kit.caja(3.2, 1.2, 1.6, '#9d553b'), kit.caja(3.5, 0.22, 1.8, '#f0dfbd', { y: 1.2 }), kit.caja(2.1, 0.55, 1.15, '#fff3e8', { x: 0.2, y: 1.42, emisivo: '#fff0e7', intensidad: 0.5 }));
    for (const [x, z] of [[-0.45, -0.2], [0.2, -0.15], [0.8, -0.25], [-0.1, 0.35], [0.55, 0.35]]) puesto.add(kit.esfera(0.16, '#d92f3a', { x, y: 2.05, z }));
    poner(puesto, -7.2, 0, -26);
    // Gran Daruma: su giro es lo único animado de la escenografía.
    const daruma = new THREE.Group();
    const ROJO = '#d92f3a', ORO = '#ffc53d', CREMA = '#fbe6c8', NEGRO = '#211b20';
    [[4, 0.7], [5, 1], [5.6, 2.3], [5, 1], [3.8, 0.7]].reduce((y, [w, h]) => { daruma.add(kit.caja(w, h, w * 0.86, ROJO, { y })); return y + h; }, 0);
    daruma.add(kit.caja(3.9, 2.5, 0.3, CREMA, { y: 2, z: 2.36 }));
    for (const s of [-1, 1]) daruma.add(kit.caja(1.15, 1.15, 0.2, '#ffffff', { x: s * 0.95, y: 2.7, z: 2.5 }), kit.caja(0.55, 0.55, 0.2, NEGRO, { x: s * 0.95, y: 3, z: 2.6 }), kit.caja(1.4, 0.32, 0.25, NEGRO, { x: s * 0.98, y: 4, z: 2.55 }), kit.caja(0.3, 1.5, 0.25, NEGRO, { x: s * 1.75, y: 2.2, z: 2.5 }), kit.caja(0.3, 2.4, 0.25, ORO, { x: s * 2.35, y: 1.4, z: 2.4, emisivo: ORO, intensidad: 0.4 }));
    daruma.add(kit.caja(1.1, 0.24, 0.2, NEGRO, { y: 2.2, z: 2.55 }), kit.caja(1.6, 0.8, 0.25, ORO, { y: 0.7, z: 2.2, emisivo: ORO, intensidad: 0.4 }), kit.caja(1.8, 1.4, 0.2, ORO, { y: 2.2, z: -2.45, emisivo: ORO, intensidad: 0.3 }));
    // Va fuera de "fijo": tiene que poder darse vuelta
    kit.fusionar(daruma); daruma.position.set(0, 0, -28); daruma.scale.setScalar(1.35); daruma.rotation.y = Math.PI; escena.add(daruma);
    decorarJapon(kit, fijo);
    const vida = vidaJapon(kit, escena);
    kit.fusionar(fijo); escena.add(fijo);

    const inicioZ = 20, metaZ = -22, largo = inicioZ - metaZ, random = kit.azar(29);
    const estado = jugadores.map((j, i) => {
      j.poner((i - 1.5) * 1.45, 0, inicioZ + (i % 2) * 0.45, Math.PI);
      j.velocidad = 7.1; j.agarre = 10;
      return { max: 0, ronda: 0, atrapado: 0, empuje: 0, cooldown: 0, aviso: 0, runa: 0, reversa: 0, pausaReversa: 0, ultimaVictima: -1 };
    });
    const marcas = jugadores.map((j) => crearMarca(ctx, j, j.pos.x, metaZ, 0.9));
    let camZ = inicioZ + 9, fase = 'canta', relojFase = 1.3, silaba = 0, siguiente = 0.38, avisoCambio = false;
    const silabas = ['Da', 'ru', 'ma', 'san', 'ga', 'ko', 'ron', 'da'];
    function nuevaFase() {
      // 0 canta con Daruma de espaldas; 1 mira y comprueba movimiento.
      if (fase === 'canta') { fase = 'mira'; relojFase = 1.2 + random() * 0.8; hud.aviso('¡Daruma se da vuelta!', 0.8); }
      else { fase = 'canta'; relojFase = 1.35 + random() * 1.05; silaba = 0; siguiente = 0.22; }
      avisoCambio = false;
    }
    function reiniciar(j, e, porAtrapado = false) {
      j.poner((j.i - 1.5) * 1.45, 0, inicioZ + (j.i % 2) * 0.45, Math.PI);
      e.max = 0; e.ronda = 0; e.atrapado = porAtrapado ? 0.75 : 0;
      if (porAtrapado) { j.modo = 'saltar'; j.empujar((j.i % 2 ? 1 : -1) * 2.4, 5.2, 1.2, 0.28); ctx.flotante('¡Te pilló! Al inicio', j.pos, '#ff9d71'); audio.efecto('error'); }
    }
    return {
      prueba: { ver() { return { canta: fase === 'canta', mira: fase === 'mira' }; } },
      pensar(j, dt, t) {
        guia(ctx, fase === 'canta' ? 'Avanza cuando canta' : 'Suelta todo', j);
        const e = estado[j.i], m = j.mando; e.aviso -= dt; e.cooldown -= dt;
        const puede = fase === 'canta' && e.atrapado <= 0;
        if (puede) {
          const nervio = Math.sin(t * 1.7 + j.i * 3) > 0.77;
          m.y = nervio ? 0.24 : 0.82;
          if (random() < dt * 0.16) m.a = true;
          if (random() < dt * 0.025 && e.cooldown <= 0) { m.b = true; e.cooldown = 3; }
        } else if ((ctx.nivel ?? 0) === 0 && fase === 'mira' && e.atrapado <= 0) {
          e.pausaReversa -= dt; e.reversa = Math.max(0, e.reversa - dt);
          if (e.pausaReversa <= 0 && random() < dt * 0.15) { e.reversa = 0.18; e.pausaReversa = 1.4 + random() * 1.8; }
          if (e.reversa > 0) m.y = -0.3;
        }
        torpe(j, dt);
      },
      update(dt, t, jugando) {
        vida(t);
        if (jugando) {
          if (fase === 'canta' && relojFase <= 0.9 && !avisoCambio) { hud.aviso('¡Daruma se voltea pronto!', 1); avisoCambio = true; }
          relojFase -= dt;
          if (fase === 'canta') {
            siguiente -= dt;
            if (siguiente <= 0) {
              if (random() < 0.16) { hud.aviso('…', 0.35); siguiente = 0.18 + random() * 0.22; }
              else { hud.aviso(silabas[silaba % silabas.length], 0.46); silaba++; siguiente = (silaba > 5 ? 0.25 : 0.4) + random() * (silaba > 5 ? 0.48 : 0.22); }
            }
          }
          if (relojFase <= 0) nuevaFase();
        }
        for (const j of jugadores) {
          const e = estado[j.i], m = j.mando, x0 = j.pos.x, z0 = j.pos.z;
          guia(ctx, fase === 'canta' ? 'Avanza cuando canta' : 'Suelta todo', j);
          marcas[j.i].mover(j.pos.x, metaZ); marcas[j.i].update(t);
          e.atrapado = Math.max(0, e.atrapado - dt); e.cooldown = Math.max(0, e.cooldown - dt);
          if (jugando && j.aturdido <= 0) {
            if (jugado(ctx, t) >= 8 && m.b && e.cooldown <= 0) {
              e.cooldown = 1.1;
              for (const k of jugadores) if (k !== j && (j.humano || (ctx.nivel ?? 0) !== 0 || k.i !== e.ultimaVictima) && Math.hypot(k.pos.x - j.pos.x, k.pos.z - j.pos.z) < 1.65) {
                const dx = k.pos.x - j.pos.x || (k.i % 2 ? 1 : -1), dz = k.pos.z - j.pos.z;
                e.ultimaVictima = k.i;
                k.empujar(Math.sign(dx) * 2.2, 2.8, Math.sign(dz || 0.1) * 1.5, 0.35); ctx.flotante('Empujón de panda', k.pos, j.color);
              }
              audio.efecto('golpe');
            }
            if (m.a) j.saltar();
          }
          j.velocidad = e.atrapado > 0 ? 0 : 7.1;
          j.mover(dt, colisiones);
          if (jugando && jugado(ctx, t) >= 8 && fase === 'mira' && e.atrapado <= 0) {
            // El margen inicial perdona el movimiento residual del giro.
            const trans = relojFase;
            if (trans < 1.2 - 0.25 && Math.hypot(j.pos.x - x0, j.pos.z - z0) > 0.075) { reiniciar(j, e, true); }
          }
          const avance = Math.max(0, Math.min(1, (inicioZ - j.pos.z) / largo));
          const cuartos = Math.floor(avance * 4 + 1e-5);
          if (jugando && cuartos > e.max) { const min = Math.min(...jugadores.map((k) => k.puntos)), base = cuartos - e.max, bono = j.puntos <= min ? 1 : 0, sube = base + bono; j.sumar(sube); e.max = cuartos; ctx.flotante(`+${sube} avance${bono ? ' remontada' : ''}`, j.pos, j.color); }
          if (jugando && j.pos.z <= metaZ + 0.8) {
            const premio = 5;
            j.sumar(premio); ctx.flotante(`+${premio} pastel`, j.pos, '#ffb6c8'); audio.efecto('regalo');
            reiniciar(j, e); hud.aviso(`${j.nombre}: ¡pastel de fresas!`, 1);
          }
        }
        ctx.separar();
        daruma.rotation.y += ((fase === 'mira' ? 0 : Math.PI) - daruma.rotation.y) * Math.min(1, dt * 16);
        // La cámara sigue al último jugador humano para que nadie quede fuera de cuadro
        let atras = -99; for (const j of jugadores) if (j.humano) atras = Math.max(atras, j.pos.z); if (atras < -90) atras = inicioZ;
        camZ += (atras + 9 - camZ) * Math.min(1, dt * 3);
        ctx.camara.position.set(0, 6.6, camZ); ctx.camara.lookAt(0, 1.6, camZ - 17);
      }, dispose() { marcas.forEach((m) => m.quitar()); }
    };
  }
};
