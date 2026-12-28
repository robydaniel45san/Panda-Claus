import { crearTorpeza, guia } from '../ayudas.js';
import { crearLeyenda } from '../../modelos/leyendas.js';
import { crearCampanario, crearCatedral, crearCristo, crearCruceno, crearMision, crearPerezoso } from '../../modelos/crucenos.js';
// Fiesta navideña cruceña y carrera del palo encebado.
export default {
  id: 'bolivia', pais: 'Bolivia', titulo: 'El palo encebado', lugar: [-63, -18],
  regla: 'Trepa el palo engrasado al ritmo y llega al regalo de la punta.',
  controles: { a: 'Trepar', b: 'Ponerte ceniza en las manos' }, quieto: true,
  puntos: ['Aprieta cuando la raya clara cruza la franja verde. Fuera de ella, resbalas.', 'Con ceniza, tus 3 siguientes trepadas suben más, pero te detiene un momento.', 'Cada 3 metros vale 1 punto. Llegar a la punta, 5, y empiezas otra vez.'],
  dato: 'El cuñapé y el somó son sabores muy queridos del oriente boliviano.',
  segundos: 70, musica: 'camino',
  crear(ctx) {
    const nivel = Math.max(0, Math.min(2, ctx.nivel ?? 0)), torpe = crearTorpeza(ctx, { demora: [0.5, 0.03, 0.01], velocidad: [0.7, 0.98, 1], error: [0.5, 0.03, 0.02] });
    const { THREE, escena, kit, jugadores } = ctx, C = kit.COLORES;
    kit.noche(escena, { arriba: '#131c45', abajo: '#d9694f', niebla: '#7a4350', cerca: 45, lejos: 165, estrellas: 360, nubes: 0.7, luz: '#ffdcb0', fuerza: 2.3, ambiente: '#b9b4f0', piso: '#7a4a38', relleno: 1.35 });
    kit.horizonte(escena, { dentro: 16, y: -0.62, suelo: '#7d5a48', tipo: 'ciudad', color: '#5a3b4e', alto: 9, semilla: 11 });
    kit.motas(escena, { n: 70, color: '#ffd46a', tam: 0.2, alto: 9 });
    const fijo = new THREE.Group(), colisiones = ctx.colisiones, r = kit.azar(93);
    const fusionarColorido = (grupo, rugosidadUnica = false) => {
      grupo.updateMatrixWorld(true);
      const inversa = grupo.matrixWorld.clone().invert(), lotes = new Map(), quitar = [];
      grupo.traverse((o) => {
        if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material)) return;
        const m = o.material;
        if (m.map || m.emissiveMap || m.emissive?.r || m.emissive?.g || m.emissive?.b) return;
        const rugosidad = rugosidadUnica ? 0.85 : m.roughness, clave = `${rugosidad}|${o.castShadow}`;
        if (!lotes.has(clave)) lotes.set(clave, { rugosidad, sombra: o.castShadow, posicion: [], normal: [], color: [], clase: [] });
        const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(inversa.clone().multiply(o.matrixWorld));
        const l = lotes.get(clave), color = m.color, vertexColor = g.attributes.color, clases = g.attributes.clase, clase = kit.claseDe(m);
        for (let i = 0; i < g.attributes.position.count; i++) {
          l.posicion.push(g.attributes.position.getX(i), g.attributes.position.getY(i), g.attributes.position.getZ(i));
          l.normal.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i));
          l.color.push(color.r * (vertexColor?.getX(i) ?? 1), color.g * (vertexColor?.getY(i) ?? 1), color.b * (vertexColor?.getZ(i) ?? 1)); l.clase.push(clases?.getX(i) ?? clase);
        }
        quitar.push(o); g.dispose();
      });
      for (const o of quitar) { o.removeFromParent(); o.geometry.dispose(); }
      for (const l of lotes.values()) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(l.posicion, 3));
        g.setAttribute('normal', new THREE.Float32BufferAttribute(l.normal, 3));
        g.setAttribute('color', new THREE.Float32BufferAttribute(l.color, 3)); g.setAttribute('clase', new THREE.Uint8BufferAttribute(l.clase, 1)); // conserva baldosa, ladrillo, teja...
        const m = new THREE.Mesh(g, kit.colores({ roughness: l.rugosidad }));
        m.castShadow = l.sombra; m.receiveShadow = true; grupo.add(m);
      }
      return grupo;
    };
    // Plaza amplia y edificios al fondo.
    fijo.add(kit.caja(62, 0.5, 34, '#c28b68', { y: -0.5, textura: 'baldosa' }), kit.caja(62, 0.2, 34, '#583c37', { y: -0.76 }));
    colisiones.push(kit.colision(0, -0.5, 0, 62, 0.5, 34));
    fijo.add(kit.guirnalda([-13, 14, -13], [-3, 9.4, -13], 16), kit.guirnalda([3, 9.4, -13], [13, 14, -13], 16));
    { const a = kit.arbolNavidad(5.4); a.position.set(0, 0, -8); fijo.add(a); }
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
    escena.add(kit.charcos([[-27, 2, 5], [27, 2, 5], [-13, 2, 5], [13, 2, 5], [0, -8, 7], [0, -11.5, 6]], '#ffb45a', 0.5, 0.02));

    // Santa Cruz alrededor de la plaza: la catedral, el Cristo, la misión de Concepción y el perezoso en su toborochi
    // Todo en un grupo fundido: comparten colores y salen en pocos dibujos.
    const lugares = new THREE.Group(), lugar = (o, x, y, z, ry = 0, t = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(t); lugares.add(o); };
    lugar(crearCatedral(kit), 0, 0, -16); lugar(crearCristo(kit), -31, -0.6, -27, 0, 1.35);
    lugar(crearMision(kit), 33, -0.6, -27, -0.35); lugar(crearCampanario(kit), 33, -0.6, -27, -0.35);
    lugar(crearPerezoso(kit), 21.2, 4.3, -3.4, -0.3, 1.7);
    fijo.add(lugares);
    fusionarColorido(fijo); escena.add(fijo);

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
    fijo.add(posteG); fusionarColorido(fijo);

    // Vecinas y vecinos celebran junto al mercado, cada uno con ropa distinta.
    const gente = [];
    // Don Percy y los personajes de siempre, de cara a quien juega
    for (const [id, x, z, ry] of [['percy', 0, 11.5, 0], ['cunapes', -18, 10.5, 0.35], ['camba', -12, 9.5, 0.2], ['tipoy', -6, 10.5, 0.1], ['abuelo', 6, 10.5, -0.1], ['tamborita', 12, 9.5, -0.2]]) {
      const p = crearCruceno(kit, ctx.crearPanda, id, { escala: id === 'percy' ? 1.45 : 1.25 });
      const l = kit.letrero(p.nombre, { ancho: id === 'percy' ? 2.6 : 2.5, alto: 0.48, color: id === 'percy' ? '#ffc53d' : '#f5f5f2', fondo: '#1b222c', brillo: 0.9 }); l.position.set(0, id === 'percy' ? 3.2 : 3.35, 0); p.grupo.add(l);
      p.grupo.position.set(x, 0, z); p.grupo.rotation.y = ry;
      // Cada panda se funde en pocas mallas (sin lo oculto) y salta entero
      p.animar('quieto', 0.016); const ocultos = []; p.grupo.traverse((o) => { if (!o.visible) ocultos.push(o); }); ocultos.forEach((o) => o.removeFromParent());
      fusionarColorido(p.grupo, true); escena.add(p.grupo); gente.push(p.grupo);
    }
    // Las leyendas: el Duende entre la gente y la Viudita, que flota aparte bajo el toborochi
    const [duende, viudita] = [['duende', 18, 10.5, -0.35], ['viudita', -19.4, 5, 0.45]].map(([id, x, z, ry]) => {
      const { grupo, nombre } = crearLeyenda(kit, id), l = kit.letrero(nombre, { ancho: 2.5, alto: 0.48, color: '#d9b8ff', fondo: '#1b222c', brillo: 0.9 });
      l.position.y = id === 'duende' ? 3.1 : 3.85; grupo.add(l); grupo.position.set(x, 0, z); grupo.rotation.y = ry; escena.add(grupo); return grupo;
    });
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
      prueba: { ver(j) { const e = estados[j.i]; return { franja: (Math.sin(e.fase) + 1) / 2 }; } },
      pensar(j, dt, t) {
        guia(ctx, 'Mantente en verde', j);
        const e = estados[j.i];
        const demoraBot = [0.4, 0.03, 0.01][Math.max(0, Math.min(2, ctx.nivel ?? 0))];
        const u = (Math.sin(e.fase + demoraBot * (2.25 + j.i * 0.055)) + 1) / 2;
        // Los bots esperan la franja verde; una pausa breve distinta les da ritmo propio.
        e.accion -= dt;
        const espera = [0.48, 0.58, 0.82, 0.67][j.i] * [1.25, 0.65, 0.1][nivel], ancho = [0.15, 0.28, 0.3][nivel];
        if (e.accion <= 0 && u > 0.52 - ancho / 2 && u < 0.52 + ancho / 2) {
          j.mando.a = true; e.accion = espera + e.bot() * 0.12;
        } else if (e.accion <= 0 && u > 0.36 && u < 0.66 && e.bot() < 0.04) {
          j.mando.b = true; e.accion = 1.5;
        }
        torpe(j, dt);
      },
      update(dt, t, jugando) {
        for (const f of fuegos) {
          f.t -= dt;
          if (f.t <= 0) { kit.estallido(escena, [f.x + (r() - 0.5) * 4, 11 + r() * 5, f.z], ['#ffbd4a', '#ff6179', '#7de4c0'][Math.floor(r() * 3)], 30, 7); f.t = 2.3 + r() * 2.8; }
        }
        // Con el teléfono parado se verían cortados: pasan al frente, a los lados de don Percy
        const parado = ctx.camara.aspect < 1; duende.position.x = parado ? 3 : 18; duende.position.z = parado ? 14 : 10.5; viudita.position.x = parado ? -3 : -19.4; viudita.position.z = parado ? 14 : 5;
        duende.position.y = Math.abs(Math.sin(t * 5)) * 0.35; duende.rotation.y = -0.35 + Math.sin(t * 2.5) * 0.3;
        viudita.position.y = 0.3 + Math.sin(t * 1.3) * 0.14; viudita.rotation.y = 0.45 + Math.sin(t * 0.6) * 0.25;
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
                if (nuevo > e.puntosAltura) { const max = Math.max(...jugadores.map((k) => k.puntos)), min = Math.min(...jugadores.map((k) => k.puntos)); j.sumar(nuevo - e.puntosAltura + (j.puntos < max ? 1 : 0) + (j.puntos <= min ? [4, 2, 1][nivel] : 0)); e.puntosAltura = nuevo; ctx.flotante(`+${nuevo - e.puntosAltura || 1}`, j.pos, j.color); }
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
