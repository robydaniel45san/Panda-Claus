import { armarOficina } from '../core/oficina.js';
import { amueblarOficina } from './comun/ambiente.js';

// Capítulo 1: la guardia. La esquina del escritorio es el modelo original del artefacto;
// el resto de la oficina crece alrededor con la misma escala y colores.
const ANCHO = 26, FONDO = 20; // la oficina va de x -13..13 y z -10..10
const ESQ = { x: -11.15, z: -8.15 }; // centro del diorama, pegado a la esquina trasera izquierda
const SERVIDORES = [[-4.5, -8.6, 0], [3.5, -8.6, 0], [11.4, -3, -Math.PI / 2], [11.4, 5.2, -Math.PI / 2], [-11.9, 6.6, Math.PI / 2]];

export default {
  id: 'oficina',
  titulo: 'La guardia',
  ayuda: { titulo: 'La guardia', meta: 'Reinicia los 5 servidores antes de que caiga producción.',
    teclas: [['Moverte', 'W A S D'], ['Reiniciar un servidor', 'E'], ['Saltar', 'Espacio'], ['Correr', 'Shift'], ['Girar la cámara', 'Mouse']],
    puntos: ['Párate frente a un servidor y mantén apretado hasta que se llene la barra.', 'Salta encima de los bugs para resolverlos. Si te tocan, pierdes tiempo.', 'Con cada servidor que arreglas, los bugs que quedan corren más.', 'Al terminar, toma el ascensor a la azotea.'] },
  hora: '21:00',
  metas: ['Salva producción', 'Resuelve los 5 bugs', 'Que ningún bug te toque'],
  crear(ctx) {
    const { THREE, escena, camara, input, hud, audio, kit, estado } = ctx;
    const C = kit.COLORES;
    kit.vestir({ parquet: C.madera, panel: '#6b7c93', ladrillo: '#9a5a45', alfombra: ['#4a6a86', '#577a99', '#7a2f3a', '#a8434f', '#d9a55a'] });
    kit.noche(escena, { niebla: '#1a2146', abajo: '#6a4f8c', cerca: 30, lejos: 120, relleno: 1.7 });
    const calida = (x, z, i = 34) => { const l = new THREE.PointLight('#ffd0a0', i, 17); l.position.set(x, 4.6, z); escena.add(l); return l; };
    const luces = [calida(-7, -3), calida(5, -4), calida(3, 5)];

    // --- Oficina ---
    const fijo = new THREE.Group();
    const pon = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; fijo.add(o); return o; };
    fijo.add(kit.caja(ANCHO, 0.3, FONDO, C.madera, { y: -0.1 }));
    const pared = '#6b7c93';
    fijo.add(kit.caja(ANCHO, 5, 0.4, pared, { z: -10.2 }), kit.caja(0.4, 5, FONDO, '#9a5a45', { x: -13.2 }), kit.caja(0.4, 1.1, FONDO, pared, { x: 13.2 }), kit.caja(ANCHO, 0.6, 0.4, pared, { z: 10.2 }));
    fijo.add(kit.caja(ANCHO, 0.24, 0.1, C.verde, { y: 1.1, z: -9.96 }));

    const esquina = armarOficina(kit, { conBase: false });
    esquina.grupo.position.set(ESQ.x, 0, ESQ.z);
    escena.add(esquina.grupo);

    // Escritorios de los colegas que sí se fueron a festejar
    const cols = [];
    const mesas = [[-2.5, -2.6], [4.2, -2.6], [-2.5, 3.2], [4.2, 3.2]];
    mesas.forEach(([x, z], i) => {
      const m = new THREE.Group();
      m.add(kit.caja(3.4, 0.14, 1.5, C.madera, { y: 0.98 }), kit.caja(0.14, 0.8, 1.3, '#3f4a57', { x: -1.55, y: 0.2 }), kit.caja(0.14, 0.8, 1.3, '#3f4a57', { x: 1.55, y: 0.2 }));
      m.add(kit.caja(1.2, 0.76, 0.1, C.oscuro, { y: 1.36, z: -0.3 }), kit.caja(0.12, 0.3, 0.1, '#3f4a57', { y: 1.1, z: -0.3 }), kit.caja(0.8, 0.05, 0.3, C.gris, { y: 1.12, z: 0.3 }));
      m.add(kit.caja(0.9, 0.14, 0.9, '#3f4a57', { y: 0.72, z: 1.4 }), kit.caja(0.9, 0.9, 0.14, '#3f4a57', { y: 0.8, z: 1.85 }), kit.caja(0.14, 0.5, 0.14, '#3f4a57', { y: 0.2, z: 1.4 }));
      m.add(kit.caja(0.24, 0.26, 0.24, [C.rojo, C.verde, C.dorado, C.rosa][i], { x: 1.1, y: 1.12, z: 0.1 }));
      pon(m, x, 0, z);
      cols.push(kit.colision(x, 0.2, z, 3.4, 0.92, 1.5), kit.colision(x, 0.2, z + 1.4, 0.9, 0.66, 0.9), kit.colision(x, 0.2, z + 1.85, 0.9, 1.5, 0.14));
    });
    pon(kit.regalo(C.rojo, C.blanco, 0.45), 4.9, 1.12, -2.5, 0.4);
    pon(kit.regalo(C.verde, C.rojo, 0.4), -3.3, 1.12, 3.2, 0.7);

    // Árbol y regalos de utilería
    pon(kit.arbolNavidad(3.6), 0.8, 0.2, -8.3);
    pon(kit.regalo(C.dorado, C.rojo, 0.7), 1.9, 0.2, -7.4, 0.3);
    pon(kit.regalo(C.rojo, C.verde, 0.55), -0.3, 0.2, -7.2, 0.8);
    cols.push(kit.colision(0.8, 0.2, -8.3, 1.9, 3.4, 1.9), kit.colision(1.9, 0.2, -7.4, 0.8, 0.6, 0.8), kit.colision(-0.3, 0.2, -7.2, 0.7, 0.5, 0.7));

    // Cafetería
    pon(kit.caja(3, 1.1, 0.9, '#2b3440'), -9.5, 0.2, 9.2); pon(kit.caja(3.1, 0.1, 1, C.blanco), -9.5, 1.3, 9.2);
    pon(kit.caja(0.6, 0.8, 0.5, C.rojo), -10.2, 1.4, 9.2); pon(kit.caja(0.5, 0.3, 0.3, C.dorado), -9, 1.4, 9.2);
    cols.push(kit.colision(-9.5, 0.2, 9.2, 3, 1.2, 0.9));

    for (const [a, b] of [[[-7.4, 4.5, -9.9], [-0.5, 4.5, -9.9]], [[-0.5, 4.5, -9.9], [6, 4.5, -9.9]], [[6, 4.5, -9.9], [12.9, 4.5, -9.9]], [[-12.9, 4.5, -4], [-12.9, 4.5, 3]], [[-12.9, 4.5, 3], [-12.9, 4.5, 9.8]]]) fijo.add(kit.guirnalda(a, b, 14));
    pon(kit.letrero('CORPORACIÓN PANDA', { ancho: 5.6, alto: 0.8, brillo: 0.9 }), -4.4, 3.1, -9.94);
    pon(kit.letrero('Días sin incidentes: 0', { ancho: 3.6, alto: 0.7, color: '#ffc53d', brillo: 0.7 }), 8.6, 2.3, -9.94);
    pon(kit.letrero('Fiesta de fin de año\n24 dic, 20:00\nVan todos (menos guardia)', { ancho: 2.4, alto: 1.5, color: '#161b22', fondo: '#f5f5f2', brillo: 0.35 }), -12.94, 1.5, 1.2, Math.PI / 2);

    // Ascensor a la azotea
    const PX = 8.4, ascensor = new THREE.Group();
    ascensor.add(kit.caja(2.8, 3.3, 0.5, '#4a5563', { y: 0.2 }), kit.caja(2.2, 2.7, 0.14, C.oscuro, { y: 0.2, z: 0.24 }));
    pon(ascensor, PX, 0, -9.8);
    const hojas = [-1, 1].map((s) => { const h = kit.caja(1.06, 2.6, 0.1, '#a9b4bf', { x: PX + s * 0.54, y: 0.22, z: -9.44 }); escena.add(h); return h; });
    const flecha = kit.letrero('AZOTEA', { ancho: 1.8, alto: 0.4, color: '#ff5a64', brillo: 1.2 }); flecha.position.set(PX, 3.06, -9.5); escena.add(flecha);
    cols.push(kit.colision(PX, 0.2, -9.7, 2.8, 3.3, 0.7));

    // Santa Cruz detrás de las ventanas bajas
    const r = kit.azar(21);
    for (let i = 0; i < 34; i++) {
      const lado = i % 2, h = 12 + r() * 26;
      const e = kit.edificio(6 + r() * 6, h, 6 + r() * 6, { color: ['#3b4458', '#4a4258', '#2f3b52'][i % 3], semilla: i });
      e.position.set(lado ? 34 + r() * 50 : -46 + r() * 92, -24, lado ? -46 + r() * 92 : 30 + r() * 50);
      fijo.add(e);
    }
    amueblarOficina(ctx, fijo, cols);
    kit.fusionar(fijo); escena.add(fijo);

    // --- Servidores ---
    const servidores = SERVIDORES.map(([x, z, ry], i) => {
      const g = new THREE.Group(), base = new THREE.Group();
      base.add(kit.caja(1.5, 3, 1.1, '#2b3440'));
      for (let k = 0; k < 6; k++) base.add(kit.caja(1.25, 0.34, 0.08, C.gris, { y: 0.35 + k * 0.42, z: 0.55 }));
      kit.fusionar(base);
      const mala = new THREE.Group(), buena = new THREE.Group();
      for (let k = 0; k < 6; k++) for (let j = 0; j < 3; j++) {
        const p = { x: -0.45 + j * 0.2, y: 0.47 + k * 0.42, z: 0.6 };
        mala.add(kit.caja(0.12, 0.1, 0.04, '#ff3b47', { ...p, emisivo: '#ff3b47', intensidad: 1.6 }));
        buena.add(kit.caja(0.12, 0.1, 0.04, C.verde, { ...p, emisivo: C.verde, intensidad: 1.2 }));
      }
      kit.fusionar(mala); kit.fusionar(buena);
      const marca = kit.caja(0.36, 0.36, 0.36, '#ff3b47', { y: 3.5, emisivo: '#ff3b47', intensidad: 1.4 });
      mala.visible = marca.visible = false;
      g.add(base, mala, buena, marca); g.position.set(x, 0.2, z); g.rotation.y = ry; escena.add(g);
      const girado = Math.abs(Math.sin(ry)) > 0.5;
      cols.push(kit.colision(x, 0.2, z, girado ? 1.2 : 1.5, 3, girado ? 1.5 : 1.2));
      const frente = new THREE.Vector3(x + Math.sin(ry) * 1.4, 0.2, z + Math.cos(ry) * 1.4);
      return { i, mala, buena, marca, frente, caido: false, avance: 0 };
    });

    // --- Bugs: cubitos rojos con patas que patrullan ---
    const bugs = [];
    const rutas = [[[0.8, -5.3], [7.5, -5.3]], [[7.6, -1], [7.6, 6.6]], [[0.8, 5.8], [0.8, -0.8]], [[-6.4, 7.4], [-6.4, 0]], [[-8.5, -3], [-5.4, -3]]];
    function soltarBug(i) {
      const g = new THREE.Group();
      g.add(kit.caja(0.62, 0.42, 0.8, '#c81e3a', { y: 0.16 }), kit.caja(0.44, 0.3, 0.3, C.oscuro, { y: 0.2, z: 0.5 }), kit.caja(0.1, 0.1, 0.06, C.blanco, { x: -0.12, y: 0.36, z: 0.66 }), kit.caja(0.1, 0.1, 0.06, C.blanco, { x: 0.12, y: 0.36, z: 0.66 }));
      for (const s of [-1, 1]) for (const z of [-0.25, 0, 0.25]) g.add(kit.caja(0.26, 0.08, 0.08, C.oscuro, { x: s * 0.4, y: 0.06, z }));
      kit.fusionar(g);
      const [a, b] = rutas[i]; g.position.set(a[0], 0.2, a[1]); escena.add(g);
      bugs.push({ g, a, b, t: 0, dir: 1, largo: Math.hypot(b[0] - a[0], b[1] - a[1]), vivo: true });
    }

    // --- Jugador ---
    const jugador = new ctx.Jugador(ctx, { pos: [ESQ.x + 0.9, 0.2, ESQ.z + 3], camara: { distancia: 6.6, altura: 3.9 } });
    jugador.colisiones.push(...cols,
      kit.colision(0, -0.8, 0, ANCHO, 1, FONDO), kit.colision(0, 0, -10.3, ANCHO, 9, 0.6), kit.colision(0, 0, 10.3, ANCHO, 0.9, 0.6), kit.colision(0, 1.7, 10.4, ANCHO, 8, 0.4),
      kit.colision(-13.3, 0, 0, 0.6, 9, FONDO), kit.colision(13.3, 0, 0, 0.6, 9, FONDO),
      // muebles del diorama
      kit.colision(ESQ.x - 0.4, 0.2, ESQ.z + 0.75, 2.8, 0.85, 1.05), kit.colision(ESQ.x - 1.42, 0.2, ESQ.z - 0.4, 0.7, 0.85, 2.2),
      kit.colision(ESQ.x, 0.2, ESQ.z - 0.45, 0.9, 1.1, 0.9), kit.colision(ESQ.x + 1.35, 0.2, ESQ.z - 1.35, 0.8, 1.7, 0.8), kit.colision(ESQ.x + 1.45, 0.2, ESQ.z + 0.65, 0.4, 0.45, 0.4));
    const panda = jugador.panda.grupo;

    // --- Guion ---
    let fase = 'inicio', tiempo = 0, temblor = 0, arreglados = 0, invulnerable = 0, abrir = 0, liberado = false, cerca = null;
    const vista = new THREE.Vector3(), mira = new THREE.Vector3();
    audio.musica('oficina');
    jugador.activo = jugador.seguirCamara = false;
    const sentar = () => { panda.position.set(ESQ.x + esquina.asiento.x, esquina.asiento.y, ESQ.z + esquina.asiento.z); panda.rotation.y = 0; };
    sentar();

    const TOTAL = Math.round(100 * ctx.dificultad.tiempo), CASTIGO = Math.round(4 * ctx.dificultad.golpe);
    let resueltos = 0, tocado = 0;
    const aMeta = new THREE.Vector3();
    async function intro() {
      if (!ctx.reintento) await hud.dialogo([
        { quien: 'Panda', texto: 'Nueve de la noche, 24 de diciembre, 38 grados. Todos en la fiesta y yo con la guardia. Tercer año seguido.' },
        { quien: 'Mamá', texto: '"Hijito, la picana sale a las 12. Este año sí venís, ¿no ve?"' },
        { quien: 'Panda', texto: '"Sí, ma. Este año sí. Te lo prometo."' },
        { quien: 'Panda', texto: 'Ya, puej. ¿Qué puede fallar en tres horas?' }
      ]);
      if (liberado) return;
      audio.efecto('alarma'); audio.musica('azotea');
      servidores.forEach((s) => { s.caido = true; s.mala.visible = s.marca.visible = true; s.buena.visible = false; });
      rutas.forEach((_, i) => soltarBug(i));
      await hud.dialogo(ctx.reintento ? [{ quien: 'Panda', texto: 'Otra vez, con calma. Primero los bugs de cerca, después los servidores.' }] : [{ quien: 'Panda', texto: '¡Qué macana! ¿Los cinco servidores? ¿En Nochebuena? Y encima con bugs sueltos.' },
        { quien: 'Panda', texto: 'Hay hospitales colgados de esto. A ver... como decía mamá: un paso más. Solo uno más.' }]);
      if (liberado) return;
      jugador.teletransportar(ESQ.x + 0.9, 0.2, ESQ.z + 2.2);
      jugador.activo = jugador.seguirCamara = true;
      jugador.giroCamara = 0.55;
      fase = 'servidores'; tiempo = TOTAL;
      hud.objetivo('Reinicia los 5 servidores antes de que caiga producción');
      hud.contador('srv', 'Servidores 0/5');
      hud.aviso('Mantén E frente a cada servidor. Salta sobre los bugs.', 5);
    }

    async function estruendo() {
      fase = 'estruendo'; jugador.activo = false; hud.quitar('prod'); hud.interaccion(null); hud.objetivo(null);
      bugs.forEach((b) => { if (b.vivo) { b.vivo = false; kit.estallido(escena, b.g.position, '#c81e3a', 12, 3); b.g.visible = false; } });
      audio.efecto('exito'); audio.musica(null);
      await hud.dialogo([{ quien: 'Panda', texto: 'Listo. Producción arriba, cero bugs. Las 21:38. ¿Ves, ma? Si salgo ahora, llego hasta a poner la mesa.' }]);
      if (liberado) return;
      temblor = 1.8; audio.efecto('choque'); abrir = 0.0001;
      for (let i = 0; i < 6; i++) kit.estallido(escena, [-8 + i * 3.2, 4.8, -4 + (i % 3) * 4], '#a9b4bf', 14, 2);
      await hud.dialogo([
        { quien: 'Panda', texto: '¿QUÉ FUE ESO?' },
        { quien: 'Panda', texto: 'Eso no fue un cohetillo. Algo cayó en la azotea... y está diciendo "jo, jo, ay".' }
      ]);
      if (liberado) return;
      audio.musica('oficina');
      jugador.activo = true; fase = 'azotea'; hud.guia(aMeta.set(PX, 3.6, -8.6));
      hud.objetivo('Toma el ascensor a la azotea');
    }
    intro();

    return {
      desde: panda.position,
      dispose() { liberado = true; },
      update(dt, t) {
        invulnerable -= dt;
        if (fase === 'inicio') {
          jugador.panda.animar('sentado', dt); jugador.panda.mirar(Math.sin(t * 0.8) * 0.2);
          // Empieza en el plano del artefacto y se acerca
          const k = Math.min(1, t / 14), a = 0.55 - k * 0.2, d = 6.2 - k * 1.8;
          vista.set(ESQ.x + Math.sin(a) * d, 3.2 - k * 0.7, ESQ.z + Math.cos(a) * d); mira.set(ESQ.x, 1.45, ESQ.z);
          camara.position.copy(vista); camara.lookAt(mira);
        } else {
          jugador.panda.mirar(0); jugador.update(dt);
        }

        for (const s of servidores) if (s.caido) { s.marca.position.y = 3.5 + Math.sin(t * 4 + s.i) * 0.14; s.marca.rotation.y = t * 2; s.mala.visible = Math.sin(t * 9 + s.i) > -0.4; }

        for (const b of bugs) {
          if (!b.vivo) continue;
          b.t += (b.dir * dt * (2.1 + arreglados * 0.35)) / b.largo;
          if (b.t > 1 || b.t < 0) { b.dir *= -1; b.t = Math.max(0, Math.min(1, b.t)); }
          const p = b.g.position;
          p.x = b.a[0] + (b.b[0] - b.a[0]) * b.t; p.z = b.a[1] + (b.b[1] - b.a[1]) * b.t; p.y = 0.2 + Math.abs(Math.sin(t * 12)) * 0.07;
          b.g.rotation.y = Math.atan2((b.b[0] - b.a[0]) * b.dir, (b.b[1] - b.a[1]) * b.dir);
          const dx = panda.position.x - p.x, dz = panda.position.z - p.z, dy = panda.position.y - p.y;
          if (dx * dx + dz * dz > 0.72 || dy > 0.9) continue;
          if (jugador.vel.y < -1 && dy > 0.15) {
            b.vivo = b.g.visible = false; kit.estallido(escena, p, '#c81e3a', 18, 4); audio.efecto('moneda');
            jugador.vel.y = 6; resueltos++; hud.aviso(resueltos === 5 ? '¡Cero bugs! Eso no pasa nunca' : `Bug resuelto: ${resueltos} de 5`, 1.4);
          } else if (invulnerable <= 0 && fase === 'servidores') {
            const n = Math.hypot(dx, dz) || 1; jugador.empujar((dx / n) * 7, 4.5, (dz / n) * 7);
            invulnerable = 1.3; tiempo -= CASTIGO; tocado++; audio.efecto('golpe'); hud.destello(); hud.aviso(`¡Un bug! Menos ${CASTIGO} segundos`, 1.4);
          }
        }

        if (fase === 'servidores' && !hud.enDialogo) {
          tiempo -= dt;
          hud.barra('prod', `Producción: ${Math.max(0, Math.ceil(tiempo))} s`, tiempo / TOTAL);
          cerca = null;
          for (const s of servidores) if (s.caido && s.frente.distanceToSquared(panda.position) < 2.6) cerca = s;
          if (cerca) {
            if (input.sostenido('accion')) cerca.avance += dt / 1.6; else cerca.avance = Math.max(0, cerca.avance - dt);
            hud.interaccion('Mantén para reiniciar', cerca.avance);
            if (cerca.avance >= 1) {
              cerca.caido = cerca.mala.visible = cerca.marca.visible = false; cerca.buena.visible = true;
              arreglados++; hud.contador('srv', `Servidores ${arreglados}/5`); hud.interaccion(null);
              kit.estallido(escena, cerca.marca.getWorldPosition(vista), C.verde, 26, 4); audio.efecto('regalo');
              if (arreglados === 5) estruendo(); else hud.aviso(['¡Arriba!', '¿Probaste apagar y prender?', 'Ya casi, ya casi', 'Falta uno'][arreglados - 1], 1.6);
            }
          } else hud.interaccion(null);
          let menor = Infinity; for (const s of servidores) { const d = s.frente.distanceToSquared(panda.position); if (s.caido && d < menor) { menor = d; aMeta.set(s.frente.x, 3.4, s.frente.z); } }
          hud.guia(menor < Infinity ? aMeta : null);
          if (tiempo <= 0 && fase === 'servidores') { fase = 'fin'; jugador.activo = false; hud.guia(null); ctx.fallar('Producción se cayó y sonaron los teléfonos de toda la empresa. En plena cena.'); }
        }

        if (abrir > 0) {
          abrir = Math.min(1, abrir + dt * 0.8);
          hojas[0].position.x = PX - 0.54 - abrir * 0.85; hojas[1].position.x = PX + 0.54 + abrir * 0.85;
          hojas[0].scale.x = hojas[1].scale.x = 1 - abrir * 0.7;
        }
        if (fase === 'azotea') {
          const enPuerta = Math.abs(panda.position.x - PX) < 1.7 && panda.position.z < -7.4;
          hud.interaccion(enPuerta ? 'Subir a la azotea' : null);
          if (enPuerta && input.pulsado('accion')) { fase = 'fin'; hud.interaccion(null); jugador.activo = false; audio.efecto('campana'); ctx.completar({ metas: [true, resueltos === 5, tocado === 0], datos: [['Bugs resueltos', `${resueltos} de 5`], ['Tiempo de sobra', `${Math.ceil(tiempo)} s`]] }); }
        }

        if (temblor > 0) {
          temblor -= dt;
          camara.position.x += (Math.random() - 0.5) * temblor * 0.35; camara.position.y += (Math.random() - 0.5) * temblor * 0.35;
          luces.forEach((l) => { l.intensity = Math.random() > 0.45 ? 34 : 3; });
          if (temblor <= 0) luces.forEach((l) => { l.intensity = 34; });
        }
      }
    };
  }
};
