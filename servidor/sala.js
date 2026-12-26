// Servidor de "Vuelta al Mundo" en línea. No calcula el juego: junta los botones de todos y
// los reparte 30 veces por segundo en el mismo orden. Cada navegador corre la misma partida.
import { DurableObject } from 'cloudflare:workers';

const CUADRO = 1000 / 30, MAX = 4, ESPERA_CARGA = 20000, SALA_QUIETA = 15 * 60000, PARTIDA_MAX = 40 * 60000, CUENTA = 20000, CUENTA_LLENA = 4000, LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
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

export class Sala extends DurableObject {
  puestos = Array(MAX).fill(null); fase = 'vacia'; reloj = null; limite = null; n = 0; chispas = [0, 0, 0, 0]; publica = false; arranca = null; inicia = 0; turno = Promise.resolve();

  // Solo la usa la instancia "~rapida": recuerda la última sala pública y la ofrece mientras tenga lugar
  publicar(no) { return (this.turno = this.turno.catch(() => {}).then(() => this.elegir(no))); }
  async elegir(no) {
    const a = await this.ctx.storage.get('ultima');
    if (a && a.codigo !== no && (Date.now() - a.hora < 5000 || await this.env.SALAS.get(this.env.SALAS.idFromName(a.codigo)).hayLugar())) return a.codigo;
    const codigo = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => LETRAS[b % LETRAS.length]).join('');
    await this.ctx.storage.put('ultima', { codigo, hora: Date.now() }); return codigo;
  }
  hayLugar() { return this.publica && this.fase === 'sala' && this.puestos.includes(null); }

  async fetch(pedido) {
    const q = new URL(pedido.url).searchParams, crear = q.has('crear'), rapida = q.has('rapida');
    const { 0: cliente, 1: ws } = new WebSocketPair();
    ws.accept();
    const no = (motivo) => { ws.send(JSON.stringify({ t: 'no', motivo })); ws.close(1000, 'no'); return new Response(null, { status: 101, webSocket: cliente }); };
    const i = this.puestos.indexOf(null);
    if (crear && this.fase !== 'vacia') return no('ocupada');
    if (rapida && this.fase !== 'vacia' && !this.hayLugar()) return no('ocupada');
    if (!crear && !rapida && this.fase === 'vacia') return no('Esa sala no existe. Revisa el código.');
    if (this.fase === 'juego') return no('Esa partida ya empezó. Espera a que termine.');
    if (i < 0) return no('La sala está llena: ya hay 4 jugadores.');
    const p = { i, ws, x: 0, y: 0, sost: 0, toque: 0, listo: 0, cuenta: 0, desde: Date.now() };
    if (this.fase === 'vacia') this.publica = rapida;
    this.puestos[i] = p; this.fase = 'sala'; this.plazo(SALA_QUIETA);
    ws.addEventListener('message', (e) => this.leer(p, e.data));
    ws.addEventListener('close', () => this.sale(p)); ws.addEventListener('error', () => this.sale(p));
    this.contar(); this.avisar();
    return new Response(null, { status: 101, webSocket: cliente });
  }

  get vivos() { return this.puestos.filter(Boolean); }
  mandar(p, o) { try { p.ws.send(typeof o === 'string' ? o : JSON.stringify(o)); } catch { this.sale(p); } }
  todos(o) { const s = JSON.stringify(o); for (const p of this.vivos) this.mandar(p, s); }
  avisar() { const jefe = this.vivos[0]?.i; for (const p of this.vivos) this.mandar(p, { t: 'sala', yo: p.i, jefe, puestos: this.puestos.map((q) => !!q), fase: this.fase, publica: this.publica, faltan: this.inicia ? Math.max(0, this.inicia - Date.now()) : null }); }
  // En una sala pública nadie se conoce: con dos o más, el viaje arranca solo
  contar() {
    const v = this.vivos.length, debe = this.publica && this.fase === 'sala' && v > 1;
    if (!debe) { clearTimeout(this.arranca); this.inicia = 0; return; }
    const hora = Date.now() + (v === MAX ? CUENTA_LLENA : CUENTA);
    if (this.inicia && this.inicia <= hora) return;
    clearTimeout(this.arranca); this.inicia = hora; this.arranca = setTimeout(() => { if (this.fase === 'sala' && this.vivos.length) this.empezar(); }, hora - Date.now());
  }
  plazo(ms) { clearTimeout(this.limite); this.limite = setTimeout(() => { for (const p of this.vivos) { this.mandar(p, { t: 'no', motivo: 'La sala se cerró por falta de actividad.' }); p.ws.close(1000, 'fin'); this.sale(p); } }, ms); }

  sale(p) {
    if (this.puestos[p.i] !== p) return;
    this.puestos[p.i] = null;
    if (!this.vivos.length) { this.parar(); clearTimeout(this.limite); clearTimeout(this.carga); this.fase = 'vacia'; this.contar(); this.publica = false; return; }
    this.contar(); this.avisar(); this.revisar();
  }
  parar() { clearInterval(this.reloj); this.reloj = null; }

  leer(p, dato) {
    if (this.puestos[p.i] !== p || typeof dato !== 'string' || dato.length > 400) return;
    const ahora = Date.now(); if (ahora - p.desde > 1000) { p.desde = ahora; p.cuenta = 0; }
    if (++p.cuenta > 90) return;
    let m; try { m = JSON.parse(dato); } catch { return; }
    const jefe = this.vivos[0] === p;
    if (m.t === 'e') { p.x = eje(m.x); p.y = eje(m.y); p.sost = m.s & 3; p.toque |= m.p & 3; }
    else if (m.t === 'empezar' && jefe && this.fase === 'sala') this.empezar();
    else if (m.t === 'listo' && this.fase === 'juego') {
      p.listo = Math.max(p.listo, m.n | 0);
      if (jefe && m.n === this.n + 1 && Array.isArray(m.chispas) && m.chispas.length === MAX) this.chispas = m.chispas.map((c) => Math.max(0, Math.min(99, c | 0)));
      this.revisar();
    } else if (m.t === 'ajuste' && jefe && this.fase === 'juego') { for (const q of this.vivos) if (q !== p) this.mandar(q, dato); }
    else if (m.t === 'fin' && this.fase === 'juego' && m.n === this.n) { this.parar(); clearTimeout(this.carga); this.fase = 'sala'; this.plazo(SALA_QUIETA); this.contar(); this.avisar(); }
  }
  empezar() {
    // Los puestos se compactan para que los bots ocupen siempre los últimos
    const vivos = this.vivos; this.puestos = Array.from({ length: MAX }, (_, i) => vivos[i] ?? null); vivos.forEach((q, i) => { q.i = i; q.listo = 0; });
    this.fase = 'juego'; this.contar(); this.n = 0; this.chispas = [0, 0, 0, 0]; this.plazo(PARTIDA_MAX);
    this.avisar(); this.todos({ t: 'empieza', jugadores: vivos.length }); this.esperar();
  }

  // La siguiente escena arranca cuando todos la cargaron, o a los 20 segundos sin los que faltan
  esperar() { clearTimeout(this.carga); this.carga = setTimeout(() => this.revisar(true), ESPERA_CARGA); }
  revisar(forzar = false) {
    if (this.fase !== 'juego') return;
    const v = this.vivos, sig = this.n + 1, listos = v.filter((p) => p.listo >= sig);
    if (!listos.length) { if (forzar) this.esperar(); return; }
    if (listos.length < v.length && !forzar) { if (listos.length === 1) this.esperar(); return; }
    clearTimeout(this.carga); this.n = sig;
    for (const p of v) p.toque = 0;
    this.todos({ t: 'va', n: sig, semilla: crypto.getRandomValues(new Uint32Array(1))[0], chispas: this.chispas });
    if (!this.reloj) this.reloj = setInterval(() => this.cuadro(), CUADRO);
  }
  // Un cuadro: [x, y, botones] por puesto. Botones: 1 y 2 sostenidos, 4 y 8 recién apretados. 0 es un bot.
  cuadro() {
    const s = JSON.stringify(this.puestos.map((p) => (p ? [p.x, p.y, p.sost | (p.toque << 2)] : 0)));
    for (const p of this.vivos) { p.toque = 0; this.mandar(p, s); }
  }
}
