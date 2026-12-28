// Las tomas del tráiler. prep corre en la página antes de filmar; ahí se dejan listas window.toma (cámara) y window.alCuadro (piloto).
// v = cuánto abre el lente en la versión vertical (1.35 si no se dice).
const mezcla = `const lerp = (a, b, k) => a + (b - a) * k, v3 = (a, b, k) => a.map((x, i) => lerp(x, b[i], k)), suave = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  const viaje = (p0, p1, m0, m1, seg, f, v) => (t) => { const k = suave(t / seg); return { p: v3(p0, p1, k), m: v3(m0, m1, k), f, v }; };
  const J = __juego, listo = async (s) => { for (let k = 0; k < 900 && !__juego.hud.enDialogo && s; k++) await correr(0.1); };
  const correrRecto = () => { tecla('KeyW', true); tecla('ShiftLeft', true); };
  const saltarDialogos = async (max = 60) => { await correr(max, (k) => { if (!J.hud.enDialogo && !linea && k > 20) return true; if (J.hud.enDialogo && k % 3 === 0) toque('Space'); }); };`;
export const prepara = (cuerpo) => `(async () => { ${mezcla} ${cuerpo} })()`;
const arena = (id, prep) => ({ q: `arena=${id}`, seg: 1.9, prep: `await correr(1); toque('Space'); await correr(3.6); ${prep}` });
const seguir = (dx, dy, dz, f = 42, v = 1.5) => `const c0 = () => { const n = __js.length; return __js.reduce((a, j) => [a[0] + j.pos.x / n, a[1] + j.pos.y / n, a[2] + j.pos.z / n], [0, 0, 0]); }; let c = c0(); window.toma = (t) => { c = v3(c, c0(), 0.12); return { p: [c[0] + ${dx} + t * 0.7, c[1] + ${dy}, c[2] + ${dz} - t * 0.5], m: [c[0], c[1] + 0.9, c[2]], f: ${f}, v: ${v} }; };`;

// Sigue a un jugador en vez del grupo, para arenas donde se separan
const cerca = (i, dx, dy, dz) => `const c1 = () => { const q = __js[${i}].pos; return [q.x, q.y, q.z]; }; let c = c1(); window.toma = (t) => { c = v3(c, c1(), 0.15); return { p: [c[0] + ${dx}, c[1] + ${dy}, c[2] + ${dz}], m: [c[0], c[1] + 0.9, c[2] - 1], f: 48, v: 1.5 }; };`;

export const TOMAS = {
  // ---------- La guardia ----------
  ciudad: { q: 'nivel=2', seg: 8, prep: `/* todavía no cayó nadie: se esconden Santa, el trineo, el humo y Panda */ const v = viaje([34, 33, 40], [17, 22, 24], [-4, 17, -20], [-2, 14, -6], 8, 44, 1.3); window.toma = (t) => { __jug.panda.grupo.visible = false; for (const o of J.escena.children) if (Math.hypot(o.position.x + 1.5, o.position.z + 3.3) < 2.6 && o.position.y > 11.5) o.visible = false; return v(t); };` },
  escritorio: { q: 'nivel=1', seg: 6.4, prep: `await hasta('"Hijito'); window.toma = viaje([-7.6, 2.6, -3.4], [-8.9, 2.05, -5.0], [-11.0, 1.35, -8.2], [-11.1, 1.45, -8.3], 6.4, 38, 1.5);` },
  promesa: { q: 'nivel=1', seg: 6.4, prep: `await hasta('"Sí, ma'); window.toma = viaje([-9.5, 2.0, -4.6], [-9.9, 1.9, -5.1], [-11.1, 1.5, -8.4], [-11.1, 1.55, -8.4], 6.4, 34, 1.4);` },
  caida: { q: 'nivel=1', seg: 3.2, prep: `await hasta('¡Qué macana'); window.toma = viaje([-0.6, 0.9, -1.6], [1.2, 1.1, -2.6], [2.4, 1.6, -8], [3.4, 1.7, -8.4], 3.2, 56);` },
  bicho: { q: 'nivel=1', seg: 1.5, prep: `await hasta('Hay hospitales'); await saltarDialogos(); await correr(1, (k) => { if (J.hud.enDialogo) toque('Space'); }); const b = __bugs[3]; let salto = false; __jug.teletransportar(-6.4, 0.05, 9); window.alCuadro = () => { __jug.giroCamara = 0; tecla('KeyW', true); const d = __jug.pos.z - b.g.position.z; if (!salto && d < 2.3) { salto = true; toque('Space'); } }; window.toma = () => { const j = __jug.pos; return { p: [j.x + 2.4, 1.0 + j.y * 0.4, j.z - 5], m: [j.x, 1.2 + j.y * 0.8, j.z], f: 58 }; };` },
  // ---------- El de rojo ----------
  azotea: { q: 'nivel=2', seg: 4.8, prep: `window.toma = viaje([13, 22, 19], [7, 16.5, 10.5], [-2, 13, -6], [-2, 12.8, -4], 4.8, 48);` },
  encuentro: { q: 'nivel=2', seg: 4.6, prep: `tecla('KeyW', true); await hasta('Señor'); soltar(); await correr(1); window.toma = viaje([4.2, 13.6, 2.6], [3.0, 13.3, 1.2], [-1.3, 12.9, -2.6], [-1.2, 12.9, -2.6], 4.6, 44, 1.75);` },
  mirada: { q: 'nivel=2', seg: 6.9, prep: `tecla('KeyW', true); await hasta('Entonces vete'); soltar(); const j = __jug.pos, g = __jug.panda.grupo.rotation.y, s = Math.sin(g), c = Math.cos(g); window.toma = viaje([j.x + s * 1.7 - c * 2.6, j.y + 1.7, j.z + c * 1.7 + s * 2.6], [j.x + s * 1.7 - c * 1.8, j.y + 1.55, j.z + c * 1.7 + s * 1.8], [j.x, j.y + 1.35, j.z], [j.x, j.y + 1.4, j.z], 6.9, 40, 1.3);` },
  santa: { q: 'nivel=2', seg: 4.8, prep: `tecla('KeyW', true); await hasta('Quedan millones'); soltar(); window.toma = viaje([2.3, 14.6, -5.2], [1.7, 14.2, -5.4], [-0.2, 12.5, -4.2], [-0.2, 12.5, -4.3], 4.8, 44);` },
  ...Object.fromEntries([
    ['saltoRosa', [3.4, 12.05, -2.2], -Math.PI / 2, [2.2, 1.0, 5.4], [1.4, 1.2, 0], 13],
    ['saltoTanque', [1.4, 13.25, -12.6], Math.PI / 2, [-4.6, 2.2, 3.6], [-0.6, 0.8, 0], 10],
    ['saltoAires', [13.8, 12.85, -2.2], 0, [3.2, 2.6, 6.2], [0, 0.9, -2.5], 9]
  ].map(([id, desde, giro, p, m, k0]) => [id, { q: 'nivel=2', seg: 1.3, prep: `tecla('KeyW', true); await hasta('...Mi mamá'); soltar(); await saltarDialogos(6); __jug.teletransportar(${desde}); __jug.giroCamara = ${giro}; window.alCuadro = (t, k) => { __jug.giroCamara = ${giro}; correrRecto(); if (k === ${k0}) toque('Space'); }; let c = [${desde}]; window.toma = () => { const j = __jug.pos; c = v3(c, [j.x, j.y, j.z], 0.22); return { p: [c[0] + ${p[0]}, c[1] + ${p[1]}, c[2] + ${p[2]}], m: [c[0] + ${m[0]}, c[1] + ${m[1]}, c[2] + ${m[2]}], f: 52 }; };` }])),
  traje: { q: 'nivel=2', seg: 7.4, prep: `window.toma = viaje([1.4, 13.5, 1.6], [1.75, 13.45, 0.6], [2.5, 13.2, -2.2], [2.5, 13.3, -2.2], 7.4, 40, 1.25);`, entrega: "El traje" },
  despega: { q: 'nivel=2', seg: 3.6, prep: `window.alCuadro = (t, k) => { if (k === 14) toque('Space'); if (k === 16) toque('Space'); }; let tr = null; J.escena.traverse((o) => { if (!tr && o.position.x === -2.6 && Math.abs(o.position.y - 12.05) < 0.6 && o.children.length) tr = o; }); window.toma = () => { const y = tr?.position.y ?? 12, z = tr?.position.z ?? -3; return { p: [4.2, 13.0 + (y - 12) * 0.55, 8.5 + Math.max(0, z + 3) * 0.8], m: [-2.2, y + 1.5, z + 1.6], f: 52 }; };`, entrega: "¡TRATO" },
  // ---------- El vuelo ----------
  ...Object.fromEntries([
    ['nubes', 150, `p: [n.x + 2.6, n.y + 2.0, n.z + 7.4 - t * 0.25], m: [n.x, n.y + 1.7, n.z], f: 44`, 5.6],
    ['titulo', 60, `p: [n.x + 7 - t * 1.2, n.y + 1.2, n.z + 13], m: [n.x - 1, n.y + 1.4, n.z + 1.5], f: 46`, 3.6],
    ['paris', 330, `p: [n.x + 5, n.y - 3.6, n.z - 9], m: [n.x, n.y + 4, n.z + 14], f: 62`, 2.4],
    ['tokio', 722, `p: [n.x - 4.5, n.y + 1.6, n.z - 10], m: [n.x, n.y + 1.2, n.z + 10], f: 60`, 2.4],
    ['nueva', 1010, `p: [n.x - 9, n.y + 2.4, n.z + 7], m: [n.x + 1, n.y + 0.6, n.z + 1], f: 56`, 2.4],
    ['reparto', 1330, `p: [n.x + 3, n.y + 6.5, n.z - 12], m: [n.x, n.y - 3, n.z + 12], f: 58`, 2.4]
  ].map(([id, z, cam, seg]) => [id, { q: 'nivel=3', seg, prep: `__vuelo.saltar(${z}); await correr(2.2); __vuelo.saltar(${z}); await correr(0.5); window.alCuadro = (t, k) => { tecla('KeyA', t < 0.8); tecla('KeyD', t > 1.1); if (k % 9 === 0 && ${id !== 'nubes'}) toque('Space'); ${id === 'nueva' ? "if (k === 22) toque('KeyE');" : ''} }; window.toma = (t) => { const n = __vuelo.nave.position; return { ${cam}, r: Math.sin(t) * 0.05 }; };` }])),
  apagon: { q: 'nivel=3', seg: 3.2, prep: `__vuelo.saltar(1530); await hasta('Si se apaga'); await correr(12, () => { if (J.hud.enDialogo) toque('Space'); return !linea && !J.hud.enDialogo; }); window.toma = (t) => { const n = __vuelo.nave.position; return { p: [n.x + 5, Math.max(2.5, n.y + 0.6), n.z + 11], m: [n.x, n.y + 1.2, n.z], f: 54, r: Math.sin(t * 9) * 0.03 }; };` },
  // ---------- A pie ----------
  estrellado: { q: 'nivel=4', seg: 3.4, prep: `await hasta('Aterrizaje'); window.toma = viaje([4.6, 1.3, -6.5], [3.4, 1.5, -5.2], [-1.4, 1.5, 0], [-1.2, 1.5, 0], 3.4, 44);` },
  ...Object.fromEntries([['micros', -38, 2.6, `p: [j.x + 3.4, 1.0, j.z - 6.2], m: [j.x, 1.7, j.z + 2], f: 54`], ['avenida', -108, 2.6, `p: [j.x - 5.4, 1.5, j.z + 1.2], m: [j.x + 0.6, 1.5, j.z - 1.2], f: 50`], ['corre', -118, 2.8, `p: [j.x - 2.6, 0.9, j.z - 5.4], m: [j.x, 1.8, j.z + 2], f: 52`], ['llegada', -214, 4.2, `p: [j.x + 1.5, 2.2, j.z + 6.5], m: [j.x, 2.4, j.z - 9], f: 56`]].map(([id, z, seg, cam]) =>
    [id, { q: 'nivel=4', seg, prep: `await hasta('Tres años'); await saltarDialogos(12); __jug.teletransportar(0.8, 0.06, ${z}); __jug.giroCamara = 0; window.alCuadro = (t, k) => { correrRecto(); if (k % 24 === 12) toque('Space'); }; window.toma = (t) => { const j = __jug.pos; return { ${cam} }; };` }])),
  // ---------- La vuelta al mundo ----------
  elegidos: { q: '', seg: 6.2, prep: `__torneo.empezar(); for (let k = 0; k < 200 && !(J.listo && J.nivel && k > 20); k++) await new Promise((r) => setTimeout(r, 50)); await correr(0.8); const c = J.camara, d = c.getWorldDirection(c.position.clone()), q = c.position.toArray(), m = [q[0] + d.x * 10, q[1] + d.y * 10 + 0.95, q[2] + d.z * 10]; window.toma = (t) => ({ p: q, m, f: 40 - t * 1.1, v: 2 });` },
  alaska: arena('alaska', seguir(4, 5, 10)), mexico: arena('mexico', seguir(-3, 4.6, 9)), silicon: arena('silicon', seguir(3, 5, 9)),
  japon: arena('japon', `const c1 = () => __js[1].pos; let c = [c1().x, 1, c1().z]; window.toma = (t) => { c = v3(c, [0, 1, c1().z], 0.2); return { p: [1.6, 2.3, c[2] + 6.5], m: [0, 1.2, c[2] - 2], f: 50, v: 1.5 }; };`),
  venezuela: arena('venezuela', cerca(1, -2, 6.2, 7.5)), alemania: arena('alemania', seguir(-2.5, 4.8, 8.5)), australia: arena('australia', cerca(1, 2.4, 3, 6.4)),
  bolivia: arena('bolivia', `window.toma = viaje([-3.5, 2.2, 9.5], [-0.5, 2.6, 8.5], [0, 3.4, -2], [0, 3.6, -2], 1.9, 56, 1.9);`),
  // ---------- La puerta ----------
  duda: { q: 'nivel=5', seg: 6.8, prep: `tecla('KeyW', true); await correr(60, () => { if (linea) return true; toque('KeyE'); }); soltar(); await hasta('¿Y si ya');` },
  puerta: { q: 'nivel=5', seg: 6.0, prep: `tecla('KeyW', true); await correr(60, () => { if (linea) return true; toque('KeyE'); }); soltar(); await hasta('Un paso más. Solo'); await correr(8, (k) => { if (J.hud.enDialogo) { if (k % 3 === 0) toque('Space'); return false; } return !linea; });` },
  fuegos: { q: 'nivel=5', seg: 8.5, prep: `tecla('KeyW', true); await correr(60, () => { if (linea) return true; toque('KeyE'); }); soltar(); await correr(200, (k) => { if (J.hud.enDialogo && k % 3 === 0) toque('Space'); else if (!J.hud.enDialogo) toque('KeyE'); return linea.startsWith('¡Ya van'); }); await correr(5, () => { if (J.hud.enDialogo) toque('Space'); return !linea; }); await correr(7.8);` },
  colega: { q: 'nivel=5', seg: 6.2, prep: `tecla('KeyW', true); await correr(60, () => { if (linea) return true; toque('KeyE'); }); soltar(); await correr(260, (k) => { if (J.hud.enDialogo && k % 3 === 0) toque('Space'); else if (!J.hud.enDialogo) toque('KeyE'); return linea.startsWith('Tranquilo'); });` }
};
// Las dos escenas que siguen a la entrega de piezas comparten el camino hasta ahí: se juntan las cinco y se vuelve con Santa
const ENTREGAR = (frase) => `tecla('KeyW', true); await hasta('...Mi mamá'); soltar(); await saltarDialogos(6);
  for (const [x, y, z] of [[14.6, 12.9, -2.6], [-14, 13.9, -11.6], [0, 11.5, 11.6], [15.6, 15.4, -24.6], [2, 18.1, -26.4], [1.6, 12.1, -1.6]]) { __jug.teletransportar(x, y, z); await correr(0.4); }
  await correr(0.5); toque('KeyE'); await hasta('${frase}');`;
for (const t of Object.values(TOMAS)) if (t.entrega) t.prep = ENTREGAR(t.entrega) + t.prep;
