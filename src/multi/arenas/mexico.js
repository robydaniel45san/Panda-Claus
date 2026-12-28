import { decorarMexico } from '../decorado.js';
import { vidaMexico } from '../vida.js';
import { crearTorpeza, crearCierre, crearMarca, guia } from '../ayudas.js';
// Posada en el patio: romper la piñata y juntar la fruta.
export default {
  id: 'mexico', pais: 'México', titulo: 'La piñata', lugar: [-99, 19],
  regla: 'Acércate y pega a la piñata; recoge lo que cae cuando se rompe.',
  botones: ['Saltar', 'Pegar'],
  controles: { a: 'Saltar', b: 'Pegarle a la piñata' },
  puntos: ['Cada golpe vale 1 punto.', 'Dulce común: 1. Dorado: 3.', 'Últimos 15 segundos: todo vale doble.'],
  dato: 'Las piñatas de estrella de siete picos son una tradición de las posadas mexicanas.',
  segundos: 60, musica: 'posada',
  crear(ctx) {
    const torpe = crearTorpeza(ctx, { demora: [0.5, 0.43, 0.02], velocidad: [0.66, 0.72, 1], error: [0.2, 0.15, 0.01] });
    const cierre = crearCierre(ctx, 60);
    const { THREE, escena, kit, jugadores, colisiones } = ctx;
    kit.vestir({ teja: '#b5532f', revoque: ['#f0c89a', '#e8b78a', '#9b593a', '#c9704a'], madera: ['#754535', '#6b3d2c', '#5e3b2a', '#a8733f', '#4b3028'] });
    kit.noche(escena, { arriba: '#11152e', abajo: '#753b51', niebla: '#5b3650', cerca: 42, lejos: 150, nubes: 0.5, luz: '#ffe8cc', fuerza: 2.1, ambiente: '#b4a6ea', piso: '#6b5560', relleno: 1.3 });
    kit.horizonte(escena, { dentro: 15, y: -0.95, suelo: '#6d4a3c', tipo: 'ciudad', color: '#5d3450', alto: 12, semilla: 31 });
    kit.motas(escena, { n: 60, color: '#ffc05a', tam: 0.17, ancho: 30, alto: 8, fondo: 26 });
    escena.add(kit.charcos([-11, 0, 11].flatMap((z) => [[-12, z, 5], [12, z, 5]]), '#ffa048', 0.55, 0.02));
    const fijo = new THREE.Group(), C = kit.COLORES, r = kit.azar(41);
    const poner = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; fijo.add(o); return o; };
    fijo.add(kit.caja(38, 0.6, 32, '#c9a07c', { y: -0.62, textura: 'baldosa' }), kit.caja(38, 0.25, 32, '#513b38', { y: -0.9 }));
    colisiones.push(kit.colision(0, -0.62, 0, 38, 0.6, 32));
    // Muros y arcos de la casona colonial.
    for (const z of [-15.5, 15.5]) {
      poner(kit.caja(38, 5.5, 0.7, '#cf8a5c', { textura: 'ladrillo' }), 0, 0, z);
      for (let x = -15; x <= 15; x += 5) {
        poner(kit.caja(2.3, 3.3, 0.85, '#f0c89a'), x, 0, z - Math.sign(z) * 0.25);
        poner(kit.caja(1.5, 2.5, 0.85, x % 10 ? '#4a2530' : '#ffcf85', x % 10 ? {} : { emisivo: '#ffb45a', intensidad: 0.7 }), x, 0, z - Math.sign(z) * 0.32);
        poner(kit.caja(2.6, 0.28, 1, '#754535'), x, 3.3, z - Math.sign(z) * 0.35);
      }
      poner(kit.caja(38, 0.5, 1, '#e8b78a'), 0, 5.5, z);
    }
    for (const x of [-18.5, 18.5]) poner(kit.caja(0.7, 5.5, 32, '#cf8a5c', { textura: 'ladrillo' }), x, 0, 0);
    // Arcos, papel picado, faroles y macetas.
    for (const z of [-11, 0, 11]) {
      poner(kit.caja(0.35, 5.5, 0.35, '#6b3d2c'), -12, 0, z); poner(kit.caja(0.35, 5.5, 0.35, '#6b3d2c'), 12, 0, z);
      poner(kit.caja(24.4, 0.32, 0.32, '#6b3d2c'), 0, 5.15, z);
      for (let k = 0; k < 17; k++) {
        const x = -11.5 + k * 1.44, c = ['#e83f55', '#39c7b2', '#f6c945', '#7b61c9'][k % 4];
        poner(kit.caja(0.72, 0.42, 0.08, c, { emisivo: c, intensidad: 0.35 }), x, 4.45 + Math.sin(k * 0.7) * 0.18, z);
      }
      for (const x of [-12, 12]) {
        poner(kit.caja(0.32, 1.2, 0.32, '#4b3028'), x, 4.1, z);
        poner(kit.esfera(0.4, '#ffb64a', { emisivo: '#ff9e32', intensidad: 1.8 }), x, 3.3, z);
      }
    }
    for (const [x, z] of [[-15, -11], [15, -11], [-15, 11], [15, 11], [-8, 13], [8, 13]]) {
      poner(kit.cilindro(0.85, 0.7, '#9b593a'), x, 0, z);
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3;
        poner(kit.caja(0.7, 0.22, 0.26, k % 2 ? '#f04b55' : '#d92648'), x + Math.cos(a) * 0.38, 0.75, z + Math.sin(a) * 0.38, a);
      }
    }
    // Nacimiento bajo el muro del fondo.
    poner(kit.caja(5.5, 1.6, 2, '#5e3b2a'), 0, 0, -12.5);
    for (const [x, c] of [[-1.7, '#d1a45c'], [0, '#f4dfbd'], [1.7, '#79995d']]) {
      poner(kit.caja(0.9, 1.7, 0.7, c), x, 1.6, -12.4); poner(kit.esfera(0.34, '#efc38f'), x, 3.3, -12.4);
    }
    decorarMexico(kit, fijo);
    const vida = vidaMexico(kit, escena);
    kit.fusionar(fijo); escena.add(fijo);

    // Piñata móvil de siete picos, con cuerda y flecos de papel.
    const pi = new THREE.Group(), cuerda = kit.caja(0.12, 3.5, 0.12, '#d9c49a'), cuerpo = kit.esfera(0.92, '#e83b45');
    pi.add(cuerda); cuerda.position.y = 2.7; pi.add(cuerpo); cuerpo.position.y = 0.9;
    const picos = [];
    for (let k = 0; k < 7; k++) {
      const a = k * Math.PI * 2 / 7, g = new THREE.Group(), color = ['#ffd338', '#3ac7c1', '#f24153', '#8e65d4', '#f39734', '#32a565', '#ff6fa9'][k];
      g.add(kit.caja(0.34, 1.55, 0.34, color, { emisivo: color, intensidad: 0.25 }));
      g.add(kit.caja(0.52, 0.14, 0.5, '#fff0a3', { y: 0.18 }));
      g.position.set(Math.cos(a) * 1.05, 0.9 + Math.sin(a) * 0.52, Math.sin(a) * 1.05); g.rotation.z = -Math.cos(a) * 0.62; g.rotation.x = Math.sin(a) * 0.62; pi.add(g); picos.push(g);
    }
    pi.position.set(0, 4, 0); escena.add(pi);
    const estado = jugadores.map((j, i) => {
      const a = i * Math.PI / 2 + Math.PI / 4; j.poner(Math.cos(a) * 7, 0, Math.sin(a) * 7);
      return { cd: 0, bot: 0.2 + r() * 0.35, fase: i * 0.8, salto: 0 };
    });
    const dulces = Array.from({ length: 24 }, (_, i) => {
      const m = kit.esfera(0.22, ['#ff9d32', '#d83d4b', '#ffc53d', '#6bd078'][i % 4], { emisivo: i % 7 === 0 ? '#ffd247' : null, intensidad: 1.6 });
      m.visible = false; escena.add(m); return { m, valor: i % 7 === 0 ? 3 : 1, v: new THREE.Vector3(), vivo: 0 };
    });
    let golpes = 0, espera = 0, ciclo = 0;
    const soltar = () => {
      kit.estallido(escena, pi.position, '#ffcc46', 48, 8);
      for (const d of dulces) if (!d.m.visible) {
        d.m.visible = true; d.m.position.copy(pi.position).add(new THREE.Vector3((r() - 0.5) * 2, 0.7 + r(), (r() - 0.5) * 2));
        d.v.set((r() - 0.5) * 4, 2.5 + r() * 3, (r() - 0.5) * 4); d.vivo = 7;
      }
      espera = 3; golpes = 0; ciclo++;
    };
    const marcas = jugadores.map((j) => crearMarca(ctx, j, pi.position.x, pi.position.z, 1.1));
    return {
      prueba: { ver() { return { pinata: pi.position, dulces: dulces.filter((d) => d.m.visible).map((d) => d.m.position) }; } },
      pensar(j, dt) {
        guia(ctx, golpes < 8 ? 'Pega a la piñata' : 'Junta los dulces', j);
        const e = estado[j.i], m = j.mando;
        let objetivo = pi.position, premio = Infinity;
        for (const d of dulces) if (d.m.visible) { const q = Math.hypot(j.pos.x - d.m.position.x, j.pos.z - d.m.position.z); if (q < premio) { premio = q; objetivo = d.m.position; } }
        const dx = objetivo.x - j.pos.x, dz = objetivo.z - j.pos.z, d = Math.hypot(dx, dz);
        if (d > 0.45) { m.x = dx / d; m.y = -dz / d; }
        e.bot -= dt; if (e.bot <= 0) { m.b = true; const f = [0.84, 0.66, 0.42][Math.max(0, Math.min(2, ctx.nivel ?? 0))]; e.bot = f + r() * f * 0.25 + j.i * 0.025; }
        if (j.i === 2 && r() < dt * 0.45) m.a = true;
        torpe(j, dt);
      },
      update(dt, t, jugando) {
        cierre.update(t);
        vida(t);
        const balance = Math.sin(t * (0.8 + ciclo * 0.08)) * (0.42 + Math.min(1.1, golpes * 0.075));
        pi.position.set(Math.sin(t * (0.55 + ciclo * 0.06)) * (0.45 + golpes * 0.08), 4 + Math.sin(t * 1.25 + ciclo) * 0.38, Math.sin(t * 0.7) * 0.5);
        pi.rotation.z = balance; pi.rotation.x = Math.sin(t * 0.9) * 0.17;
        if (espera > 0) espera -= dt;
        for (const j of jugadores) {
          const e = estado[j.i], m = j.mando; e.cd = Math.max(0, e.cd - dt); e.fase += dt * (0.45 + j.i * 0.035);
          const marca = marcas[j.i], a_la_vista = dulces.filter((v) => v.m.visible); marca.seguir(a_la_vista.length ? a_la_vista : [pi], (v) => (v.m ?? v).position);
          marca.update(t);
          if (jugando && m.a && j.enSuelo) j.saltar();
          j.mover(dt, colisiones);
          const cercaPiñata = Math.hypot(j.pos.x - pi.position.x, j.pos.z - pi.position.z) < 3.1;
          guia(ctx, dulces.some((d) => d.m.visible) ? 'Junta los dulces' : cercaPiñata ? 'Pega a la piñata' : 'Acércate a la piñata', j);
          if (jugando && m.b && e.cd <= 0 && Math.hypot(j.pos.x - pi.position.x, j.pos.z - pi.position.z) < 3.1 && Math.abs(j.pos.y + 1 - pi.position.y) < 4 && espera <= 0) {
            e.cd = 0.6; golpes++; const pts = cierre.puntos(1, t); j.sumar(pts); ctx.flotante(`+${pts} golpe a la piñata`, j.pos, j.color); kit.estallido(escena, pi.position, '#ffdc6b', 10, 2); if (golpes >= 8) soltar();
          }
          for (const d of dulces) if (d.m.visible) {
            d.v.y -= 8 * dt; d.m.position.addScaledVector(d.v, dt); d.v.multiplyScalar(Math.max(0, 1 - dt * 0.65)); d.vivo -= dt;
            if (d.m.position.y < 0.23) { d.m.position.y = 0.23; d.v.y = Math.abs(d.v.y) * 0.35; }
            if (Math.hypot(j.pos.x - d.m.position.x, j.pos.z - d.m.position.z) < 1.65 && Math.abs(j.pos.y + 0.8 - d.m.position.y) < 1.6) { const pts = cierre.puntos(d.valor, t); j.sumar(pts); ctx.flotante(`+${pts} dulce`, j.pos, d.valor === 3 ? '#ffd247' : j.color); d.m.visible = false; }
            else if (d.vivo <= 0) d.m.visible = false;
          }
        }
        ctx.separar(); ctx.camaraGrupo(dt, { altura: 0.72, distancia: 1.2, min: 12, max: 19, centro: [0, 1.5, 0] });
      }, dispose() { marcas.forEach((m) => m.quitar()); }
    };
  }
};
