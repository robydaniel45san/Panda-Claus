import { casaColonial, decorarVenezuela } from '../decorado.js';
import { vidaVenezuela } from '../vida.js';
import { crearTorpeza, crearMarca, guia } from '../ayudas.js';
// La patinata: vuelta navideña alrededor de una plaza caraqueña.
const RX = 15, RZ = 9, CONTROLES = 8;

export default {
  id: 'venezuela', pais: 'Venezuela', titulo: 'La patinata', lugar: [-67, 10],
  regla: 'Patina alrededor de la plaza y pasa por todos los arcos de globos.',
  botones: ['Impulso', 'Saltar'],
  controles: { a: 'Impulso; se recarga en 1,5 s', b: 'Saltar' },
  puntos: ['Cada arco en orden vale 1.', 'La primera persona en cerrar vuelta gana +2.', 'Los charcos te hacen patinar.'],
  dato: 'En Caracas, las patinatas navideñas cierran calles para que la gente patine rumbo a las misas de aguinaldo.',
  segundos: 75, musica: 'gaita',
  crear(ctx) {
    const torpe = crearTorpeza(ctx, { demora: [0.43, 0.43, 0.02], velocidad: [0.59, 0.63, 1], error: [0.28, 0.23, 0.01] });
    const { THREE, escena, kit, jugadores, colisiones, audio } = ctx, azar = kit.azar(7801);
    kit.vestir({ teja: ['#c4633f', '#b4532f'], revoque: ['#f0bd69', '#d87568', '#7e9aa3', '#e4d2a0', '#b9787a', '#8ba778', '#f4eee2', '#fff8ee', '#cbb38d'], pasto: ['#4b805e', '#5e9164'], madera: ['#a66b43', '#9c5542', '#704b3e', '#2f7a52'] });
    kit.noche(escena, { arriba: '#ed9b9b', abajo: '#f7c7a2', niebla: '#efb6a5', cerca: 60, lejos: 175, estrellas: 0, luna: false, nubes: 0.75, luz: '#ffd9a0', fuerza: 2.6, ambiente: '#ffd9d0', piso: '#8f7a6a', relleno: 1.3 });
    kit.horizonte(escena, { dentro: 19, y: -0.6, suelo: '#8fa572', tipo: 'montes', color: '#5b8a63', alto: 13, cerca: 66, lejos: 95, cuantos: 26 });
    const fijo = new THREE.Group(), poner = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; fijo.add(o); return o; };
    fijo.add(kit.caja(52, 0.5, 40, '#d3b896', { y: -0.55, textura: 'baldosa' }), kit.caja(35, 0.16, 23, '#857a76', { y: -0.195, textura: 'adoquin' }), kit.caja(11, 0.18, 7, '#e0cba9', { y: -0.12, textura: 'baldosa' }));
    colisiones.push(kit.colision(0, -0.8, 0, 52, 0.5, 40));
    // Plaza central y casas de colores alrededor del circuito.
    poner(kit.caja(8.5, 0.35, 5.5, '#cbb38d'), 0, 0, 0);
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, x = Math.cos(a) * 23, z = Math.sin(a) * 16, c = ['#f0bd69', '#d87568', '#7e9aa3', '#e4d2a0', '#b9787a', '#8ba778'][i % 6];
      const casa = casaColonial(kit, c, 4 + (i % 3) * 0.5, i);
      // Las casas del lado de la cámara se omiten para que no tapen la pista
      if (z < 9) poner(casa, x * 1.04, 0, z, Math.atan2(-x, -z));
    }
    // Iglesia blanca, vendedores de hallacas y chocolate.
    const iglesia = new THREE.Group();
    iglesia.add(kit.caja(8, 7, 6, '#f4eee2'), kit.caja(10, 0.8, 7.8, '#fff8ee', { y: 7 }), kit.caja(2.1, 4, 0.25, '#d8c5aa', { y: 0, z: 3.12 }), kit.caja(2.2, 0.25, 0.25, '#d8c5aa', { y: 2.1, z: 3.28 }), kit.caja(0.22, 2, 0.22, '#d8c5aa', { x: 5.1, y: 7.6 }), kit.caja(2.2, 0.22, 0.22, '#d8c5aa', { x: 5.1, y: 8.5 }), kit.caja(0.22, 1.5, 0.22, '#d8c5aa', { x: 5.1, y: 8.5 }));
    iglesia.scale.setScalar(0.6); { const c = new THREE.Group(); c.add(iglesia); const m = kit.fusionar(c); m.position.set(0, 0.3, -0.6); escena.add(m); }
    for (let i = 0; i < 3; i++) {
      const v = new THREE.Group(), x = -4 + i * 4;
      v.add(kit.caja(2.8, 1.5, 1.5, i % 2 ? '#9c5542' : '#a66b43'), kit.caja(3, 0.18, 1.7, '#f0d8ad', { y: 1.5 }), kit.caja(3.1, 0.15, 1.8, i % 2 ? '#c4493e' : '#5c8b68', { y: 2.6 }));
      v.add(kit.letrero(i === 1 ? 'CHOCOLATE' : 'HALLACAS', { ancho: 2.6, alto: 0.55, color: '#fff4d7', fondo: i === 1 ? '#744439' : '#586d47', brillo: 0.6 })); v.children[v.children.length - 1].position.set(0, 2.65, 0.86);
      poner(v, x, 0, 5.8);
    }
    // Cerros verdes al fondo y cruz encendida en el Ávila.
    for (let i = 0; i < 9; i++) poner(kit.caja(10 + (i % 3) * 3, 7 + (i % 4) * 2, 7, i % 2 ? '#4b805e' : '#5e9164'), -42 + i * 10.5, -1, -36 - (i % 2) * 4);
    const cruz = new THREE.Group(); cruz.add(kit.caja(0.65, 5, 0.65, '#fff0a8', { y: 0, emisivo: '#ffe58a', intensidad: 2 }), kit.caja(3.2, 0.65, 0.65, '#fff0a8', { y: 3.4, emisivo: '#ffe58a', intensidad: 2 })); poner(cruz, 0, 13, -42);
    for (const [x, z] of [[-17, -10], [17, -10], [-17, 10], [17, 10]]) {
      poner(kit.caja(0.24, 4.2, 0.24, '#584e47'), x, 0, z);
      poner(kit.caja(0.78, 1.05, 0.72, '#ffe3a1', { y: 4.2, emisivo: '#ffdb83', intensidad: 1.3 }), x, 4.2, z);
      poner(kit.caja(0.95, 0.15, 0.86, '#f3d18d', { y: 5.15, emisivo: '#ffdc8e', intensidad: 0.8 }), x, 5.15, z);
    }
    // Ocho arcos de globos y flechas geométricas en el pavimento.
    const puntos = Array.from({ length: CONTROLES }, (_, i) => {
      const a = (i / CONTROLES) * Math.PI * 2;
      return new THREE.Vector3(RX * Math.cos(a), 0, RZ * Math.sin(a));
    });
    puntos.forEach((p, i) => {
      const a = (i / CONTROLES) * Math.PI * 2, arco = new THREE.Group(), co = i % 2 ? '#f0a6a7' : '#ffe08a';
      arco.add(kit.caja(0.25, 3.2, 0.25, '#f3eee0', { x: -1.5 }), kit.caja(0.25, 3.2, 0.25, '#f3eee0', { x: 1.5 }), kit.caja(3.25, 0.25, 0.25, '#f3eee0', { y: 3.1 }));
      for (let k = 0; k < 7; k++) arco.add(kit.esfera(0.34, k % 2 ? co : '#91c6d4', { x: -1.5 + k * 0.5, y: k === 0 || k === 6 ? 2.9 : 3.5 + Math.sin(k / 6 * Math.PI) * 0.25, z: 0.12, emisivo: k % 2 ? co : '#91c6d4', intensidad: 0.45 }));
      poner(arco, p.x, 0, p.z, -a - Math.PI / 2);
      const flecha = new THREE.Group(); flecha.add(kit.caja(0.35, 0.04, 1.2, '#f7f0dd'), kit.caja(1, 0.04, 0.35, '#f7f0dd', { z: -0.45 }), kit.caja(0.35, 0.04, 0.75, '#f7f0dd', { x: -0.35, z: -0.28 }), kit.caja(0.35, 0.04, 0.75, '#f7f0dd', { x: 0.35, z: -0.28 }));
      poner(flecha, p.x, 0.02, p.z, -a - Math.PI / 2);
    });
    // Conos y topes son decorativos y se pueden sortear por cualquiera de los lados.
    for (let i = 0; i < 10; i++) {
      const a = (i * 2.37) % (Math.PI * 2), x = Math.cos(a) * (12.3 + (i % 3) * 0.7), z = Math.sin(a) * (6.8 + (i % 3) * 0.4);
      poner(kit.caja(0.52, 0.75, 0.52, '#ed713d'), x, 0, z); poner(kit.caja(0.62, 0.12, 0.62, '#fff0db', { y: 0.42 }), x, 0, z);
      if (i % 2 === 0) poner(kit.caja(1.8, 0.32, 0.65, '#d7c5a5'), x + 1.8, 0, z + 0.7);
    }
    decorarVenezuela(kit, fijo);
    const vida = vidaVenezuela(kit, escena);
    kit.fusionar(fijo); escena.add(fijo);
    // Hallacas que reaparecen: el modelo se mantiene reutilizable.
    const hallacas = Array.from({ length: 4 }, (_, i) => {
      const a = 0.45 + i * Math.PI / 2, p = new THREE.Vector3(Math.cos(a) * 11.8, 0.5, Math.sin(a) * 7.5), g = new THREE.Group();
      g.add(kit.caja(0.75, 0.18, 0.42, '#b4a15e'), kit.caja(0.18, 0.08, 0.5, '#d6c887', { y: 0.1 })); g.position.copy(p); escena.add(g); return { g, p, activa: true, espera: 0 };
    });
    // Charcos de rocío: atraviesan la línea y reducen temporalmente la tracción.
    const charcos = Array.from({ length: 5 }, (_, i) => {
      const a = 0.7 + i * 1.12, m = new THREE.Mesh(new THREE.CircleGeometry(0.9, 12), new THREE.MeshBasicMaterial({ color: '#a9d7df', transparent: true, opacity: 0.62, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.position.set(Math.cos(a) * 12.7, -0.015, Math.sin(a) * 7.2); escena.add(m); return m;
    });
    const estado = jugadores.map((j, i) => {
      const a = -0.18 + i * 0.045; j.poner(RX * Math.cos(a), 0, RZ * Math.sin(a) + (i - 1.5) * 0.58, Math.PI / 2);
      j.agarre = 2.1; j.velocidad = 9;
      return { cp: 0, sinControl: 0, impulso: 0, patin: 0, charco: 0, vuelta: 0, offset: (i - 1.5) * 0.28, error: 0 };
    });
    let primeroVuelta = -1;
    const marcas = jugadores.map((j) => crearMarca(ctx, j, puntos[0].x, puntos[0].z, 0.9));
    const angulo = (x, z) => { let a = Math.atan2(z / RZ, x / RX); if (a < 0) a += Math.PI * 2; return a; };
    function resetear(j, e) {
      const p = puntos[(e.cp + CONTROLES - 1) % CONTROLES], a = ((e.cp + CONTROLES - 1) % CONTROLES) / CONTROLES * Math.PI * 2 - 0.12;
      j.poner(p.x + Math.cos(a) * 1.2, 0, p.z + Math.sin(a) * 1.2, Math.atan2(-Math.sin(a) * RZ, -Math.cos(a) * RX));
      e.sinControl = 0; e.patin = 0.6;
    }
    return {
      prueba: { ver(j) { return { arco: puntos[estado[j.i].cp % CONTROLES], cp: estado[j.i].cp }; } },
      pensar(j, dt, t) {
        guia(ctx, hallacas.some((h) => h.activa && Math.hypot(j.pos.x - h.p.x, j.pos.z - h.p.z) < 4) ? 'Toma la hallaca' : 'Cruza el arco', j);
        const e = estado[j.i], m = j.mando, a = e.cp / CONTROLES * Math.PI * 2, tx = RX * Math.cos(a + 0.12) + e.offset, tz = RZ * Math.sin(a + 0.12);
        const dx = tx - j.pos.x, dz = tz - j.pos.z, d = Math.hypot(dx, dz);
        if (d > 0.5) { m.x = Math.max(-1, Math.min(1, dx / d)); m.y = Math.max(-1, Math.min(1, -dz / d)); }
        e.impulso -= dt; if (e.impulso <= 0.08 && d > 2.2) m.a = true;
        if (azar() < dt * 0.05 && j.enSuelo) m.b = true;
        if (azar() < dt * 0.055) { m.x += (azar() - 0.5) * 0.5; m.y += (azar() - 0.5) * 0.4; }
        torpe(j, dt);
      },
      update(dt, t, jugando) {
        vida(t);
        for (const j of jugadores) {
          const e = estado[j.i], m = j.mando;
          guia(ctx, hallacas.some((h) => h.activa && Math.hypot(j.pos.x - h.p.x, j.pos.z - h.p.z) < 4) ? 'Toma la hallaca' : 'Cruza el arco', j);
          const arco = puntos[e.cp % CONTROLES], marca = marcas[j.i]; marca.mover(arco.x, arco.z); marca.update(t);
          e.impulso = Math.max(0, e.impulso - dt); e.patin = Math.max(0, e.patin - dt); e.charco = Math.max(0, e.charco - dt);
          j.agarre = e.charco > 0 ? 0.65 : 2.1; j.velocidad = e.patin > 0 ? 5.5 : 9;
          if (jugando && j.aturdido <= 0) {
            if (m.a && e.impulso <= 0) { e.impulso = 1.5; j.vel.x += Math.sin(j.mira) * 5.4; j.vel.z += Math.cos(j.mira) * 5.4; audio.efecto('cohete'); }
            if (m.b) j.saltar();
          }
          j.mover(dt, colisiones);
          const cerca = Math.hypot(j.pos.x, j.pos.z);
          if (jugando && cerca < 25 && cerca > 3.5) {
            const a = angulo(j.pos.x, j.pos.z), esperado = e.cp / CONTROLES * Math.PI * 2;
            let dif = Math.abs(a - esperado); dif = Math.min(dif, Math.PI * 2 - dif);
            if (dif < (j.humano ? 0.35 : 0.34)) {
              e.cp++; e.sinControl = 0; j.sumar(1); ctx.flotante('+1 arco', j.pos, j.color); audio.efecto('moneda');
              if (e.cp >= CONTROLES) {
                e.cp = 0; e.vuelta++;
                if (primeroVuelta !== e.vuelta) { primeroVuelta = e.vuelta; j.sumar(2); ctx.flotante('+2 primera vuelta', j.pos, '#ffc53d'); }
              }
            } else if (jugando) e.sinControl += dt;
          } else if (jugando) e.sinControl += dt;
          if (jugando && e.sinControl >= 8) { resetear(j, e); }
          if (jugando) for (const h of hallacas) {
            if (!h.activa) { h.espera -= dt; if (h.espera <= 0) { h.activa = true; h.g.visible = true; } }
            else if (Math.hypot(j.pos.x - h.p.x, j.pos.z - h.p.z) < (j.humano ? 1.25 : 1.15)) {
              h.activa = false; h.espera = 4.5; h.g.visible = false; e.impulso = 0;
              j.vel.x += Math.sin(j.mira) * 8; j.vel.z += Math.cos(j.mira) * 8; ctx.flotante('¡Hallaca turbo!', j.pos, '#ffd36b'); audio.efecto('regalo');
            }
          }
          if (jugando) for (const c of charcos) if (Math.hypot(j.pos.x - c.position.x, j.pos.z - c.position.z) < 1.05) e.charco = 1.1;
          // Fuera de la plaza, reubicar cerca del último control para mantener la carrera fluida.
          if (jugando && (Math.abs(j.pos.x) > 21 || Math.abs(j.pos.z) > 14)) resetear(j, e);
        }
        ctx.separar();
        ctx.camaraGrupo(dt, { angulo: 0, altura: 0.86, distancia: 0.72, min: 31, max: 37, centro: [0, 0, 0] });
      }, dispose() { marcas.forEach((m) => m.quitar()); }
    };
  }
};
