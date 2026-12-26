// Juego en línea: todos corren la misma partida con los mismos botones y la misma semilla.
// El servidor (servidor/sala.js) solo reparte los botones. 30 cuadros por segundo, dos pasos de 1/60 cada uno.
import { crearDispositivos } from './luchador.js';

const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ', PASO = 1 / 60;
export const codigoNuevo = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => LETRAS[b % LETRAS.length]).join('');
const azarReal = Math.random;
function sembrado(a) { return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// Pregunta al servidor en qué sala pública hay lugar
export async function buscarSala(no = '') { const r = await fetch(`/sala/rapida?no=${no}`, { cache: 'no-store' }); if (!r.ok) throw new Error('sin sala'); return (await r.json()).codigo; }

// modo: 'crear', 'rapida' o '' para entrar con un código
export function conectar(codigo, modo, { alCambiar, alEmpezar, alCaer }) {
  const ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/sala/${codigo}${modo ? `?${modo}` : ''}`);
  const locales = crearDispositivos();
  const puestos = [0, 1, 2, 3].map((i) => ({ i, bot: true, tu: false, nombre: 'En línea', teclas: locales.lista[0].teclas, estado: vacio() }));
  let cola = [], abierta = false, n = 0, corriendo = false, buscando = null, acum = 0, tic = 0, semilla = 0, ultimo = '', toque = 0, proximo = 0, pasoActual = null, muestras = new Map(), ajustes = [], cerrada = false;
  function vacio() { return { x: 0, y: 0, a: false, b: false, aSost: false, bSost: false }; }
  const mandar = (o) => { if (ws.readyState === 1) ws.send(JSON.stringify(o)); };

  const red = {
    codigo, yo: 0, jefe: 0, ocupados: [false, false, false, false], jugadores: 0, publica: false, inicia: 0, chispas: null, puestos, desfases: 0, vigia: null,
    get enPartida() { return n > 0 || buscando !== null; }, get corriendo() { return corriendo; }, get cerrada() { return cerrada; }, get atraso() { return cola.length; }, get n() { return n; },
    // Lo que el torneo ve como controles: el estado lo pone la red en cada paso
    dispositivos: { lista: puestos, leer() {}, cerrar() {} },
    empezar() { mandar({ t: 'empezar' }); },
    terminar() { mandar({ t: 'fin', n }); n = 0; corriendo = false; cola = []; buscando = null; },
    cortar() { corriendo = false; },
    // Avisa que la escena cargó y espera a los demás
    lista(chispas) {
      n++; mandar({ t: 'listo', n, chispas });
      return new Promise((ok) => { buscando = ok; buscar(); });
    },
    // Crea la escena con el mismo azar en todas partes
    sembrar(f) { Math.random = sembrado(1234 + n); try { return f(); } finally { Math.random = azarReal; } },
    // Una vez por cuadro de pantalla: manda mis botones y avanza lo que haya llegado
    correr(dt, paso) {
      enviarLocal();
      if (!corriendo) return;
      const pasos = cola.length * 2;
      acum += dt * (pasos > 12 ? 1.5 : pasos > 7 ? 1.12 : pasos < 3 ? 0.9 : 1);
      const hasta = performance.now() + 14; if (pasos > 16) acum = Math.max(acum, (pasos - 6) * PASO); // equipo lento o pestaña que vuelve: se pone al día
      while (corriendo && acum >= PASO) {
        if (!tocar(paso)) { acum = Math.min(acum, PASO); break; }
        acum -= PASO; if (performance.now() > hasta) { acum = Math.min(acum, PASO); break; }
      }
    },
    cerrar() { if (cerrada) return; cerrada = true; corriendo = false; buscando = null; locales.cerrar(); ws.close(); }
  };

  function buscar() {
    if (!buscando) return;
    while (cola.length) {
      const m = cola.shift();
      if (m.t !== 'va' || m.n < n) continue;
      n = m.n; semilla = m.semilla; red.chispas = m.chispas; tic = 0; acum = 0; pasoActual = null; muestras.clear(); ajustes = []; corriendo = true;
      const ok = buscando; buscando = null; ok(); return;
    }
  }
  function tocar(paso) {
    if (!pasoActual) {
      const c = cola[0]; if (!Array.isArray(c)) return false; // sin datos, o ya empezó otra escena
      cola.shift(); pasoActual = c;
      c.forEach((v, i) => {
        const p = puestos[i], e = p.estado; p.bot = !v;
        if (!v) { Object.assign(e, vacio()); return; }
        e.x = v[0] / 10; e.y = v[1] / 10; e.aSost = !!(v[2] & 1); e.bSost = !!(v[2] & 2); e.a = !!(v[2] & 4); e.b = !!(v[2] & 8);
      });
    } else { for (const p of puestos) p.estado.a = p.estado.b = false; pasoActual = null; }
    Math.random = sembrado(semilla + Math.imul(tic, 7919));
    try { paso(PASO); } finally { Math.random = azarReal; }
    tic++; comparar();
    return true;
  }
  // Cada segundo el anfitrión manda posiciones y puntos. Si un navegador redondeó distinto, se corrige.
  function comparar() {
    const js = red.vigia?.(); if (!js || !corriendo) return;
    const foto = js.map((j) => [j.pos.x, j.pos.y, j.pos.z, j.puntos].map((v) => Math.round(v * 1000) / 1000));
    if (tic % 60 === 0) { muestras.set(tic, foto); muestras.delete(tic - 1200); if (red.yo === red.jefe) mandar({ t: 'ajuste', n, k: tic, f: foto }); }
    if (red.yo !== red.jefe) ajustes = ajustes.filter((m) => {
      if (m.n < n) return false; const mia = muestras.get(m.k); if (m.n > n || !mia) return m.n > n || m.k > tic;
      let mal = false;
      m.f.forEach((f, i) => { const d = f.map((v, q) => v - mia[i][q]); if (d.some((v) => Math.abs(v) > 0.02)) { mal = true; const j = js[i]; j.pos.x += d[0]; j.pos.y += d[1]; j.pos.z += d[2]; j.puntos += d[3]; } });
      if (mal) { red.desfases++; for (const [k, v] of muestras) if (k > m.k) muestras.set(k, v.map((g, i) => g.map((x, q) => x + (m.f[i][q] - mia[i][q])))); }
      return false;
    });
  }
  function enviarLocal() {
    locales.leer(); let x = 0, y = 0, s = 0;
    for (const { estado: e } of locales.lista) { if (Math.abs(e.x) > Math.abs(x)) x = e.x; if (Math.abs(e.y) > Math.abs(y)) y = e.y; s |= +e.aSost | (+e.bSost << 1); toque |= +e.a | (+e.b << 1); }
    x = Math.round(x * 10); y = Math.round(y * 10);
    const k = `${x},${y},${s}`, ahora = performance.now();
    if ((k === ultimo && !toque) || ahora < proximo || !red.enPartida) return;
    mandar({ t: 'e', x, y, s, p: toque }); ultimo = k; toque = 0; proximo = ahora + 24;
  }

  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (Array.isArray(m)) { if (n) cola.push(m); return; }
    if (m.t === 'sala') { abierta = true; red.yo = m.yo; red.jefe = m.jefe; red.ocupados = m.puestos; red.publica = !!m.publica; red.inicia = m.faltan == null ? 0 : performance.now() + m.faltan; puestos.forEach((p, i) => { p.tu = i === m.yo; p.nombre = p.tu ? 'Tú' : 'En línea'; }); alCambiar(red); }
    else if (m.t === 'empieza') { red.jugadores = m.jugadores; puestos.forEach((p, i) => { p.bot = i >= m.jugadores; }); n = 0; cola = []; alEmpezar(red); }
    else if (m.t === 'va') { cola.push(m); buscar(); }
    else if (m.t === 'ajuste') { if (ajustes.length < 20 && Array.isArray(m.f) && m.f.length === 4 && m.f.every((f) => Array.isArray(f) && f.length === 4 && f.every(Number.isFinite))) ajustes.push(m); }
    else if (m.t === 'no') { const c = cerrada; red.cerrar(); if (!c) alCaer(m.motivo); }
  });
  const caer = () => { if (cerrada) return; red.cerrar(); alCaer(abierta ? 'Se cortó la conexión con la sala.' : 'No se pudo conectar. Revisa tu internet e intenta de nuevo.'); };
  window.__red = red; // para pruebas
  ws.addEventListener('close', caer); ws.addEventListener('error', caer);
  return red;
}
