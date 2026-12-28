// Apoyos visuales y torpeza determinista de bots.
export function crearTorpeza(ctx, { demora = [0, 0, 0], velocidad = [1, 1, 1], error = [0, 0, 0] } = {}) {
  const nivel = Math.max(0, Math.min(2, Number.isFinite(ctx.nivel) ? ctx.nivel | 0 : 0));
  const sinTorpeza = !!ctx.pruebaSinTorpeza;
  const espera = sinTorpeza ? 0 : Math.max(0, demora[nivel] ?? 0), lento = sinTorpeza ? 1 : Math.max(0.15, Math.min(1, velocidad[nivel] ?? 1));
  const equivocacion = sinTorpeza ? 0 : Math.max(0, error[nivel] ?? 0), colas = Array.from({ length: 4 }, () => []);
  const azar = Array.from({ length: 4 }, (_, i) => {
    let s = (0x9e3779b9 ^ Math.imul(i + 1, 0x85ebca6b) ^ (ctx.semilla ?? 0)) >>> 0;
    return () => { s = (s + 0x6d2b79f5) | 0; let v = Math.imul(s ^ (s >>> 15), 1 | s); v = (v + Math.imul(v ^ (v >>> 7), 61 | v)) ^ v; return ((v ^ (v >>> 14)) >>> 0) / 4294967296; };
  });
  const marcos = Math.round(espera * 60), errorT = new Float32Array(4), giro = new Float32Array(4), retenido = Array.from({ length: 4 }, () => ({ a: false, b: false }));
  return (j, dt) => {
    if (j.humano) return;
    const m = j.mando, cola = colas[j.i];
    cola.push({ x: m.x, y: m.y, a: !!m.a, b: !!m.b, aSost: !!m.aSost, bSost: !!m.bSost });
    const viejo = cola.length > marcos ? cola.shift() : { x: 0, y: 0, a: false, b: false, aSost: false, bSost: false };
    let x = viejo.x, y = viejo.y, mag = Math.hypot(x, y);
    if (mag > 0) { x = x / mag * lento; y = y / mag * lento; }
    const r = azar[j.i]; errorT[j.i] -= dt;
    if (errorT[j.i] <= 0 && r() < equivocacion * dt) { errorT[j.i] = 0.16 + r() * 0.18; giro[j.i] = (r() - 0.5) * 1.05; }
    if (errorT[j.i] > 0 && mag > 0) { const c = Math.cos(giro[j.i]), s = Math.sin(giro[j.i]), a = x; x = (a * c - y * s); y = (a * s + y * c); }
    if (errorT[j.i] > 0) { retenido[j.i].a ||= viejo.a; retenido[j.i].b ||= viejo.b; viejo.a = viejo.b = false; }
    else if (retenido[j.i].a || retenido[j.i].b) { viejo.a ||= retenido[j.i].a; viejo.b ||= retenido[j.i].b; retenido[j.i].a = retenido[j.i].b = false; }
    m.x = x; m.y = y; m.a = viejo.a; m.b = viejo.b; m.aSost = viejo.aSost; m.bSost = viejo.bSost;
  };
}

export function crearMarca(ctx, j, x, z, radio = 0.85) {
  const g = new ctx.THREE.Group();
  const aro = new ctx.THREE.Mesh(new ctx.THREE.RingGeometry(radio * 0.68, radio, 32), new ctx.THREE.MeshBasicMaterial({ color: j.color, transparent: true, opacity: 0.88, side: ctx.THREE.DoubleSide, depthWrite: false }));
  aro.rotation.x = -Math.PI / 2; aro.position.y = 0.06; g.add(aro);
  const flecha = new ctx.THREE.Mesh(new ctx.THREE.ConeGeometry(0.5, 0.9, 4), new ctx.THREE.MeshBasicMaterial({ color: j.color, depthTest: false, depthWrite: false, transparent: true }));
  flecha.rotation.x = Math.PI; flecha.renderOrder = 5; flecha.position.y = 2.9; g.add(flecha); g.position.set(x, 0, z); ctx.escena.add(g);
  let objetivo = null;
  const visible = () => !!ctx.verMarca?.(j.i);
  return { g, update(t) { g.visible = visible(); aro.material.opacity = 0.72 + Math.sin(t * 4 + j.i) * 0.16; flecha.position.y = 2.9 + Math.sin(t * 5) * 0.22; }, mover(a, b) { g.position.set(a, 0, b); },
    // Va a la opción más cercana y se queda en ella mientras exista: solo cambia si otra está bastante más cerca
    seguir(opciones, donde = (o) => o) {
      const lejos = (o) => { const p = donde(o); return Math.hypot(p.x - j.pos.x, p.z - j.pos.z); };
      let cerca = null, d = Infinity; for (const o of opciones) { const q = lejos(o); if (q < d) { d = q; cerca = o; } }
      if (!cerca) return; if (!opciones.includes(objetivo) || lejos(objetivo) - d > 1.25) objetivo = cerca;
      const p = donde(objetivo); g.position.set(p.x, 0, p.z);
    }, quitar() { g.removeFromParent(); } };
}

export function guia(ctx, texto, j) { if (j.humano) ctx.guia?.(texto, j.i); }

// Segundos de juego de verdad: "t" también cuenta lo que se tarda en leer las reglas
export const jugado = (ctx, t) => ctx.jugado ?? t;

export function crearCierre(ctx, segundos) {
  let avisado = false;
  return {
    puntos(n, t) { return jugado(ctx, t) >= segundos - 15 ? n * 2 : n; },
    update(t) { if (!avisado && jugado(ctx, t) >= segundos - 15) { ctx.hud?.aviso('Últimos 15 s: puntos dobles', 2); avisado = true; } }
  };
}
