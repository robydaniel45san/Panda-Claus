// Fiesta navideña cruceña y carrera del palo encebado.
export default {
  id: 'bolivia', pais: 'Bolivia', titulo: 'El palo encebado', lugar: [-63, -18],
  regla: 'Trepa el palo engrasado al ritmo y llega al regalo de la punta.',
  controles: { a: 'Trepar', b: 'Ponerte ceniza en las manos' }, quieto: true,
  puntos: ['Aprieta cuando la raya clara cruza la franja verde. Fuera de ella, resbalas.', 'Con ceniza, tus 3 siguientes trepadas suben más, pero te detiene un momento.', 'Cada 3 metros vale 1 punto. Llegar a la punta, 5, y empiezas otra vez.'],
  dato: 'El cuñapé y el somó son sabores muy queridos del oriente boliviano.',
  segundos: 70, musica: 'camino',
  crear(ctx) {
    const { THREE, escena, kit, jugadores } = ctx, C = kit.COLORES;
    kit.noche(escena, { arriba: '#101a38', abajo: '#ac5360', niebla: '#473642', cerca: 40, lejos: 150, estrellas: 360 });
    const fijo = new THREE.Group(), colisiones = ctx.colisiones, r = kit.azar(93);
    // Plaza amplia y edificios al fondo.
    fijo.add(kit.caja(62, 0.5, 34, '#c28b68', { y: -0.5 }), kit.caja(62, 0.2, 34, '#583c37', { y: -0.76 }));
    colisiones.push(kit.colision(0, -0.5, 0, 62, 0.5, 34));
    fijo.add(kit.caja(25, 9, 4, '#b96345', { x: 0, y: 0, z: -16 }));
    fijo.add(kit.caja(27, 0.65, 4.5, '#e2b277', { x: 0, y: 9, z: -16 }));
    // Catedral de ladrillo, dos torres, campanas y cruces.
    for (const x of [-8, 8]) {
      fijo.add(kit.caja(5, 13, 5, '#a84f3b', { x, y: 0, z: -16 }));
      fijo.add(kit.caja(5.8, 0.55, 5.8, '#d08a58', { x, y: 13, z: -16 }));
      fijo.add(kit.caja(3.4, 2.8, 3.4, '#b96748', { x, y: 13.55, z: -16 }));
      fijo.add(kit.caja(4.3, 0.35, 4.3, '#e0b276', { x, y: 16.3, z: -16 }));
      fijo.add(kit.caja(0.22, 1.2, 0.22, '#f0d398', { x, y: 16.6, z: -16 }), kit.caja(0.8, 0.2, 0.2, '#f0d398', { x, y: 16.8, z: -16 }));
      fijo.add(kit.caja(0.8, 1.6, 0.18, '#422e2b', { x, y: 14.1, z: -13.4 }));
    }
    fijo.add(kit.caja(4, 6, 0.25, '#724735', { y: 0, z: -13.7 }), kit.caja(3, 4.6, 0.3, '#ffcf85', { z: -13.65, emisivo: '#ffb45a', intensidad: 0.9 }), kit.esfera(1.1, '#ffd98a', { y: 7.4, z: -14.3, emisivo: '#ffc05a', intensidad: 0.9 }));
    for (const x of [-8, 8]) for (const y of [3, 8]) fijo.add(kit.caja(1.3, 2.4, 0.2, '#ffcf85', { x, y, z: -13.45, emisivo: '#ffb45a', intensidad: 0.8 }));
    fijo.add(kit.guirnalda([-13, 14, -13], [-3, 9.4, -13], 16), kit.guirnalda([3, 9.4, -13], [13, 14, -13], 16));
    { const a = kit.arbolNavidad(7); a.position.set(0, 0, -8); fijo.add(a); }
    for (const x of [-23, 23]) {
      const pal = kit.palmera(8); pal.position.set(x * 0.72, 0, -3); fijo.add(pal);
    }
    // Reubica toborochis y completa la plaza con puestos de comida.
    // Los árboles se añaden explícitamente para mantener posiciones claras.
    for (const [x, z] of [[-23, -5], [23, -5], [-24, 9], [24, 9]]) { const a = kit.toborochi(6); a.position.set(x, 0, z); fijo.add(a); }
    for (const [x, color, rotulo] of [[-23, '#a44b36', 'CUÑAPÉ'], [23, '#df9b35', 'SOMÓ']]) {
      fijo.add(kit.caja(6.2, 2.7, 3, color, { x, y: 0, z: 10 }));
      fijo.add(kit.caja(6.6, 0.35, 3.4, '#e9bd74', { x, y: 2.7, z: 10 }));
      const l = kit.letrero(rotulo, { ancho: 3.2, alto: 0.75, color: '#fff5d4', fondo: '#70402e', brillo: 0.8 }); l.position.set(x, 2.75, 11.56); fijo.add(l);
      for (let k = 0; k < 4; k++) fijo.add(kit.caja(0.5, 0.7, 0.5, k % 2 ? '#f4dfbd' : '#b46b43', { x: x - 2 + k * 1.3, y: 0.35, z: 8.2 }));
    }
    // Faroles y decoración navideña de la plaza.
    for (const x of [-27, 27, -13, 13]) {
      fijo.add(kit.caja(0.18, 4, 0.18, '#58372f', { x, y: 0, z: 2 }));
      fijo.add(kit.esfera(0.4, '#ffd273', { x, y: 3.9, z: 2, emisivo: '#ffb63d', intensidad: 1.8 }));
    }
    kit.fusionar(fijo); escena.add(fijo);

    const xP = [-9, -3, 3, 9], posteH = 14.5, posteG = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const x = xP[i], col = jugadores[i].color;
      posteG.add(kit.cilindro(0.29, posteH, i % 2 ? '#8c5a37' : '#a86a3e', { x, y: 0, z: 0 }));
      posteG.add(kit.caja(1.05, 0.22, 1.05, '#edc276', { x, y: posteH, z: 0 }));
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4, g = kit.caja(0.14, 0.85, 0.14, ['#ef4b50', '#f4ce43', '#3bb991', '#4f94dd'][k % 4]);
        g.position.set(x + Math.cos(a) * 0.48, posteH - 0.85 + Math.sin(a) * 0.25, Math.sin(a) * 0.48); posteG.add(g);
      }
      posteG.add(kit.regalo(col, '#ffd34f', 0.85)); posteG.children[posteG.children.length - 1].position.set(x, posteH + 0.22, 0);
    }
    kit.fusionar(posteG); escena.add(posteG);

    // Vecinas y vecinos celebran junto al mercado, cada uno con ropa distinta.
    const gente = [];
    for (let i = 0; i < 6; i++) {
      const colores = ['#e44948', '#3e9c76', '#e7b343', '#536bb6', '#d47b42'];
      const p = ctx.crearPanda({ sudadera: colores[i % colores.length], orejas: '#342b2b', sombrero: i % 2 ? '#e9c24d' : null, delantal: i % 3 === 0 ? '#fff0d4' : null });
      p.grupo.position.set(-19 + (i % 5) * 9.5, 0, i < 5 ? 8.5 : -7.5); p.grupo.rotation.y = i < 5 ? Math.PI : 0;
      // Público de fondo: cada panda se funde en pocas mallas (sin lo oculto) y salta entero
      p.animar('quieto', 0.016); const ocultos = []; p.grupo.traverse((o) => { if (!o.visible) ocultos.push(o); }); ocultos.forEach((o) => o.removeFromParent());
      kit.fusionar(p.grupo); escena.add(p.grupo); gente.push(p.grupo);
    }
    // Fuegos artificiales lejanos, reutilizables y con estallidos espaciados.
    const fuegos = [-1, 1].map((s) => ({ x: s * 20, z: -9, t: 1.4 + (s + 1) * 1.1 }));
    const estados = jugadores.map((j, i) => {
      j.poner(xP[i], 0, 1.7, Math.PI);
      j.panda.ponerTraje(true);
      const marca = new THREE.Group(), base = new THREE.Group();
      // Zona verde fija fusionada y cursor brillante que recorre la escala.
      const placa = kit.caja(1.65, 2.1, 0.16, '#18212d'); base.add(placa); placa.position.z = -0.12;
      const zona = kit.caja(1.42, 0.42, 0.2, '#27c981', { emisivo: '#1aff9a', intensidad: 1.8 }); base.add(zona); zona.position.y = 0.24; zona.position.z = 0.03;
      base.add(kit.caja(1.25, 0.23, 0.12, '#31e58a', { emisivo: '#31e58a', intensidad: 1.6 }));
      kit.fusionar(base); marca.add(base);
      const cursor = kit.caja(1.5, 0.16, 0.18, '#fff5bf', { emisivo: '#fff3a0', intensidad: 2.2 }); marca.add(cursor);
      cursor.position.z = 0.16; marca.position.set(xP[i], 2.65, 1.7); escena.add(marca);
      const premio = kit.regalo(j.color, '#fff0a0', 0.48); escena.add(premio);
      return { fase: i * 1.47 + 0.5, ceniza: 0, bonus: 0, puntosAltura: 0, resbaloso: 0, marca, cursor, premio, bot: kit.azar(150 + i * 19), accion: 0, tramo: 0 };
    });

    return {
      pensar(j, dt, t) {
        const e = estados[j.i];
        const u = (Math.sin(e.fase) + 1) / 2;
        // Los bots esperan la franja verde; una pausa breve distinta les da ritmo propio.
        e.accion -= dt;
        const espera = [0.48, 0.58, 0.82, 0.67][j.i];
        if (e.accion <= 0 && u > 0.44 && u < 0.6) {
          j.mando.a = true; e.accion = espera + e.bot() * 0.12;
        } else if (e.accion <= 0 && u > 0.36 && u < 0.66 && e.bot() < 0.04) {
          j.mando.b = true; e.accion = 1.5;
        }
      },
      update(dt, t, jugando) {
        for (const f of fuegos) {
          f.t -= dt;
          if (f.t <= 0) { kit.estallido(escena, [f.x + (r() - 0.5) * 4, 11 + r() * 5, f.z], ['#ffbd4a', '#ff6179', '#7de4c0'][Math.floor(r() * 3)], 30, 7); f.t = 2.3 + r() * 2.8; }
        }
        gente.forEach((g, i) => { g.position.y = Math.max(0, Math.sin(t * 2 + i) - 0.25) * Math.abs(Math.sin(t * 9 + i)) * 0.7; });
        for (const j of jugadores) {
          const e = estados[j.i], m = j.mando; e.fase += dt * (2.25 + j.i * 0.055);
          const u = (Math.sin(e.fase) + 1) / 2;
          e.cursor.position.y = -0.76 + u * 1.52;
          e.marca.position.set(j.pos.x, j.pos.y + 2.85, j.pos.z);
          e.premio.position.set(xP[j.i], posteH + 0.22, 0);
          if (jugando) {
            if (m.b && e.ceniza <= 0) { e.ceniza = 0.8; e.bonus = 3; }
            if (e.ceniza > 0) e.ceniza = Math.max(0, e.ceniza - dt);
            if (m.a && e.ceniza <= 0) {
              if (u > 0.36 && u < 0.66) {
                const perfecto = u > 0.485 && u < 0.535;
                const sube = (perfecto ? 1.8 : 1.1) + (e.bonus > 0 ? 0.3 : 0);
                j.pos.y = Math.min(posteH + 0.3, j.pos.y + sube); e.bonus = Math.max(0, e.bonus - 1);
                const nuevo = Math.floor(j.pos.y / 3);
                if (nuevo > e.puntosAltura) { j.sumar(nuevo - e.puntosAltura); e.puntosAltura = nuevo; ctx.flotante(`+${nuevo - e.puntosAltura || 1}`, j.pos, j.color); }
                if (j.pos.y >= posteH) {
                  j.sumar(5); ctx.flotante('+5 premio', j.pos, '#ffd34f'); kit.estallido(escena, [xP[j.i], posteH, 0], '#ffd34f', 36, 6);
                  j.pos.y = 0; e.puntosAltura = 0; e.resbaloso = Math.min(0.75, e.resbaloso + 0.12);
                }
              } else { j.pos.y = Math.max(0, j.pos.y - 1); e.bonus = Math.max(0, e.bonus - 1); }
            } else if (!m.a && e.ceniza <= 0) j.pos.y = Math.max(0, j.pos.y - dt * (0.26 + e.resbaloso));
          } else j.pos.y = Math.max(0, j.pos.y - dt * 0.12);
          j.pos.x = xP[j.i]; j.pos.z = 1.7; j.vel.set(0, 0, 0);
          j.panda.animar(j.pos.y > 0.1 ? (m.a ? 'correr' : 'quieto') : 'quieto', dt, 0);
        }
        ctx.camara.position.set(0, 9.3, Math.max(35, 19.5 / ctx.camara.aspect)); // más lejos en pantallas verticales
        ctx.camara.lookAt(0, 7.6, 0);
      }
    };
  }
};
