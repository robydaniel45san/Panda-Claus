// Servidor de "Vuelta al Mundo" en línea. No calcula el juego: junta los botones de todos y
// los reparte 30 veces por segundo en el mismo orden. Cada navegador corre la misma partida.
import { DurableObject } from 'cloudflare:workers';

const CUADRO = 1000 / 30, MAX = 4, ESPERA_CARGA = 20000, SALA_QUIETA = 15 * 60000, PARTIDA_MAX = 40 * 60000, CUENTA = 20000, CUENTA_LLENA = 4000, RESERVA = 45000, LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const eje = (v) => Math.max(-10, Math.min(10, Math.round(+v || 0)));

export default {
  async fetch(pedido, env) {
    const url = new URL(pedido.url);
    // Partida rápida: dice en qué sala pública hay lugar. "no" es la que ya no sirvió.
    if (url.pathname === '/sala/rapida') return Response.json({ codigo: await env.SALAS.get(env.SALAS.idFromName('~rapida')).publicar(url.searchParams.get('no')) }, { headers: { 'cache-control': 'no-store' } });
    const m = url.pathname.match(/^\/sala\/([A-Z]{4})$/);
    if (!m) return env.ASSETS.fetch(pedido);
    if (pedido.headers.get('Upgrade') !== 'websocket') return new Response('Aquí solo se juega.', { status: 426 });
    const origen = pedido.headers.get('Origin');
    if (origen && new URL(origen).host !== url.host) return new Response('Origen no permitido.', { status: 403 });
    return env.SALAS.get(env.SALAS.idFromName(m[1])).fetch(pedido);
  }
};

// En el orden del viaje, igual que RUTA en src/multi/torneo.js
const PAISES = ['alaska', 'silicon', 'mexico', 'venezuela', 'alemania', 'japon', 'australia', 'bolivia'];

export class Sala extends DurableObject {
  puestos = Array(MAX).fill(null); fase = 'vacia'; reloj = null; limite = null; n = 0; chispas = [0, 0, 0, 0]; publica = false; arranca = null; inicia = 0; turno = Promise.resolve(); jefe = null; preparada = 0; ruta = []; nivel = 0; modo = 'corto'; pais = 'mexico';

  // Solo la usa la instancia "~rapida": recuerda la última sala pública y la ofrece mientras tenga lugar
  publicar(no) { return (this.turno = this.turno.catch(() => {}).then(() => this.elegir(no))); }
  async elegir(no) {
    const a = await this.ctx.storage.get('ultima');
    if (a && a.codigo !== no && await this.env.SALAS.get(this.env.SALAS.idFromName(a.codigo)).hayLugar()) return a.codigo;
    const codigo = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => LETRAS[b % LETRAS.length]).join('');
    await this.env.SALAS.get(this.env.SALAS.idFromName(codigo)).prepararRapida?.();
    await this.ctx.storage.put('ultima', { codigo, hora: Date.now() }); return codigo;
  }
  hayLugar() { return this.publica && ((this.fase === 'vacia' && this.preparada > Date.now()) || (this.fase === 'sala' && this.vivos.length > 0 && this.puestos.includes(null))); }
  prepararRapida() { this.publica = true; this.preparada = Date.now() + 5000; }

  async fetch(pedido) {
    const q = new URL(pedido.url).searchParams, crear = q.has('crear'), rapida = q.has('rapida');
    const { 0: cliente, 1: ws } = new WebSocketPair();
    ws.accept();
    const no = (motivo) => { ws.send(JSON.stringify({ t: 'no', motivo })); ws.close(1000, 'no'); return new Response(null, { status: 101, webSocket: cliente }); };
    // Quien trae la clave de un puesto lo recupera. Si su conexión vieja todavía parece viva (pasa al perder el wifi), se cierra.
    const clave = q.get('clave'), dueno = clave && this.puestos.find((p) => p?.clave === clave);
    if (clave && !dueno) return no('No se pudo reconectar.');
    if (dueno) {
      const p = dueno, vieja = p.ws; clearTimeout(p.expira);
      Object.assign(p, { ws, expira: null, hasta: 0, desde: Date.now(), cuenta: 0, x: 0, y: 0, sost: 0, toque: 0, listo: 0, vuelve: this.fase === 'juego' });
      if (vieja) try { vieja.send(JSON.stringify({ t: 'no', motivo: 'La partida se abrió en otra pestaña.' })); vieja.close(1000, 'relevo'); } catch { /* ya estaba muerta */ }
      this.jefe ??= p.i; this.oir(p, ws); this.contar(); this.avisar(); this.revisar();
      return new Response(null, { status: 101, webSocket: cliente });
    }
    const i = this.puestos.indexOf(null);
    if (crear && this.fase !== 'vacia') return no('ocupada');
    if (rapida && this.fase !== 'vacia' && !this.hayLugar()) return no('ocupada');
    if (!crear && !rapida && this.fase === 'vacia') return no('Esa sala no existe. Revisa el código.');
    if (this.fase === 'juego') return no('Esa partida ya empezó. Espera a que termine.');
    if (i < 0) return no('La sala está llena: ya hay 4 jugadores.');
    const p = { i, ws, clave: Array.from(crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(16).padStart(2, '0')).join(''), x: 0, y: 0, sost: 0, toque: 0, listo: 0, cuenta: 0, desde: Date.now(), hasta: 0, vuelve: false };
    if (this.fase === 'vacia') this.publica = rapida;
    this.puestos[i] = p; this.fase = 'sala'; this.plazo(SALA_QUIETA);
    this.oir(p, ws); this.contar(); this.avisar();
    return new Response(null, { status: 101, webSocket: cliente });
  }

  // Los avisos de una conexión ya reemplazada no cuentan
  oir(p, ws) {
    ws.addEventListener('message', (e) => { if (p.ws === ws) this.leer(p, e.data); });
    ws.addEventListener('close', (e) => { if (p.ws === ws) this.sale(p, e.reason === 'salida'); }); ws.addEventListener('error', () => { if (p.ws === ws) this.sale(p); });
  }
  heredero() { const v = this.vivos; return (v.find((p) => !p.vuelve) ?? v[0])?.i ?? null; }
  get vivos() { return this.puestos.filter((p) => p?.ws); }
  mandar(p, o) { try { p.ws.send(typeof o === 'string' ? o : JSON.stringify(o)); } catch { this.sale(p); } }
  todos(o) { const s = JSON.stringify(o); for (const p of this.vivos) this.mandar(p, s); }
  avisar() { this.jefe ??= this.heredero(); const jefe = this.jefe; for (const p of this.vivos) this.mandar(p, { t: 'sala', yo: p.i, jefe, puestos: this.puestos.map(Boolean), fase: this.fase, publica: this.publica, faltan: this.inicia ? Math.max(0, this.inicia - Date.now()) : null, clave: p.clave, reingreso: p.vuelve, ruta: this.ruta, nivel: this.nivel, modo: this.modo, pais: this.pais}); }
  // En una sala pública nadie se conoce: con dos o más, el viaje arranca solo
  contar() {
    const v = this.vivos.length, debe = this.publica && this.fase === 'sala' && v > 1;
    if (!debe) { clearTimeout(this.arranca); this.inicia = 0; return; }
    const hora = Date.now() + (v === MAX ? CUENTA_LLENA : CUENTA);
    if (this.inicia && this.inicia <= hora) return;
    clearTimeout(this.arranca); this.inicia = hora; this.arranca = setTimeout(() => { if (this.fase === 'sala' && this.vivos.length) this.empezar(); }, hora - Date.now());
  }
  plazo(ms) { clearTimeout(this.limite); this.limite = setTimeout(() => { for (const p of this.vivos) { this.mandar(p, { t: 'no', motivo: 'La sala se cerró por falta de actividad.' }); p.ws.close(1000, 'fin'); this.sale(p); } }, ms); }

  sale(p, voluntaria = false) {
    if (this.puestos[p.i] !== p || !p.ws) return;
    p.ws = null; Object.assign(p, { x: 0, y: 0, sost: 0, toque: 0, listo: 0, vuelve: false });
    if (voluntaria) this.puestos[p.i] = null;
    else { p.hasta = Date.now() + RESERVA; p.expira = setTimeout(() => { if (this.puestos[p.i] === p && !p.ws) { this.puestos[p.i] = null; this.avisar(); this.vaciarSiNadie(); } }, RESERVA); }
    if (this.jefe === p.i) this.jefe = this.heredero();
    this.contar();
    if (this.vivos.length) { this.avisar(); this.revisar(); } else { this.parar(); clearTimeout(this.carga); this.carga = null; this.vaciarSiNadie(); }
  }
  vaciarSiNadie() {
    if (this.vivos.length || this.puestos.some((p) => p && !p.ws && p.hasta > Date.now())) return;
    for (const p of this.puestos) if (p?.expira) clearTimeout(p.expira);
    this.puestos = Array(MAX).fill(null); this.parar(); clearTimeout(this.limite); clearTimeout(this.carga); clearTimeout(this.arranca); this.limite = this.carga = this.arranca = null; this.fase = 'vacia'; this.publica = false; this.jefe = null; this.inicia = 0; this.n = 0; this.chispas = [0, 0, 0, 0];
  }
  parar() { clearInterval(this.reloj); this.reloj = null; }

  leer(p, dato) {
    if (this.puestos[p.i] !== p || typeof dato !== 'string' || dato.length > 400) return;
    const ahora = Date.now(); if (ahora - p.desde > 1000) { p.desde = ahora; p.cuenta = 0; }
    if (++p.cuenta > 90) return;
    let m; try { m = JSON.parse(dato); } catch { return; }
    if (!m) return; // "null" es JSON válido
    const jefe = this.jefe === p.i;
    if (m.t === 'e') { p.x = eje(m.x); p.y = eje(m.y); p.sost = m.s & 3; p.toque |= m.p & 3; }
    else if (m.t === 'elegir' && jefe && this.fase === 'sala') {
      // Puede venir solo lo que cambió
      const { modo = this.modo, nivel = this.nivel, pais = this.pais } = m;
      if (['corto', 'completo', 'pais'].includes(modo) && [0, 1, 2].includes(nivel) && PAISES.includes(pais)) { Object.assign(this, { modo, nivel, pais }); this.avisar(); }
    }
    else if (m.t === 'empezar' && jefe && this.fase === 'sala') this.empezar();
    else if (m.t === 'listo' && this.fase === 'juego') {
      p.listo = Math.max(p.listo, m.n | 0);
      if (m.n === this.n + 1 && Array.isArray(m.chispas) && m.chispas.length === MAX) p.chispas = { n: m.n, v: m.chispas.map((c) => Math.max(0, Math.min(99, c | 0))) };
      this.revisar();
    } else if (m.t === 'ajuste' && jefe && this.fase === 'juego') { for (const q of this.vivos) if (q !== p) this.mandar(q, dato); }
    else if (m.t === 'fin' && this.fase === 'juego' && m.n === this.n) { this.parar(); clearTimeout(this.carga); this.fase = 'sala'; this.plazo(SALA_QUIETA); this.contar(); this.avisar(); }
  }
  empezar() {
    if (this.publica) { this.modo = 'corto'; this.pais = 'mexico'; this.nivel = 0; }
    if (this.modo === 'pais') this.ruta = [this.pais];
    else if (this.modo === 'completo') this.ruta = [...PAISES];
    else { const opciones = PAISES.slice(0, -1); for (let i = opciones.length - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [opciones[i], opciones[j]] = [opciones[j], opciones[i]]; } this.ruta = [...opciones.slice(0, 2), 'bolivia']; }
    // Los humanos van primero; las reservas mantienen su orden detrás de ellos.
    const jefePuesto = this.puestos[this.jefe], vivos = this.vivos, reservas = this.puestos.filter((p) => p && !p.ws && p.hasta > Date.now()), compactos = [...vivos, ...reservas].slice(0, MAX);
    const mapeo = new Map(compactos.map((p, i) => [p, i])); this.puestos = Array.from({ length: MAX }, (_, i) => compactos[i] ?? null);
    compactos.forEach((p, i) => { p.i = i; p.listo = 0; p.vuelve = false; p.chispas = null; }); this.jefe = mapeo.get(jefePuesto) ?? vivos[0]?.i ?? null;
    this.fase = 'juego'; this.contar(); this.n = 0; this.chispas = [0, 0, 0, 0]; this.plazo(PARTIDA_MAX);
    this.avisar(); this.todos({ t: 'empieza', jugadores: vivos.length, ruta: this.ruta, nivel: this.nivel, modo: this.modo, pais: this.pais }); this.esperar();
  }

  // La siguiente escena arranca cuando todos la cargaron, o a los 20 segundos sin los que faltan
  esperar() { clearTimeout(this.carga); this.carga = setTimeout(() => this.revisar(true), ESPERA_CARGA); }
  revisar(forzar = false) {
    if (this.fase !== 'juego') return;
    // Quien volvió a mitad de escena no apura ni frena a los que están jugando: entra con ellos en la siguiente
    const jugando = this.vivos.filter((p) => !p.vuelve), v = jugando.length ? jugando : this.vivos, sig = this.n + 1, listos = v.filter((p) => p.vuelve || p.listo >= sig);
    if (!listos.length) { if (forzar) this.esperar(); return; }
    if (listos.length < v.length && !forzar) { if (listos.length === 1) this.esperar(); return; }
    // Valen las chispas del anfitrión; si se cayó antes de mandarlas, las de otro que haya terminado la escena
    const cuenta = [this.puestos[this.jefe], ...listos].find((p) => p?.ws && p.chispas?.n === sig); if (cuenta) this.chispas = cuenta.chispas.v;
    clearTimeout(this.carga); this.n = sig;
    for (const p of this.vivos) { p.toque = 0; p.vuelve = false; }
    const humanos = this.puestos.map((p) => !!p?.ws);
    this.todos({ t: 'va', n: sig, semilla: crypto.getRandomValues(new Uint32Array(1))[0], chispas: this.chispas, humanos });
    if (!this.reloj) this.reloj = setInterval(() => this.cuadro(), CUADRO);
  }
  // Un cuadro: [x, y, botones] por puesto. Botones: 1 y 2 sostenidos, 4 y 8 recién apretados. 0 es un bot.
  cuadro() {
    const s = JSON.stringify(this.puestos.map((p) => (p?.ws && !p.vuelve ? [p.x, p.y, p.sost | (p.toque << 2)] : 0)));
    for (const p of this.vivos) { p.toque = 0; this.mandar(p, s); }
  }
}
