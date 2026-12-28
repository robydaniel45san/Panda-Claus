import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const casos = [];
function caso(nombre, fn) { casos.push([nombre, fn]); }
const exigir = (x, m) => { if (!x) throw new Error(m); };

// Timers y reloj virtuales: las salas se ejercitan sin esperar los plazos reales.
let ahora = 1000, nextTimer = 1;
const timers = new Map();
const relojReal = { DateNow: Date.now, setTimeout: globalThis.setTimeout, clearTimeout: globalThis.clearTimeout, setInterval: globalThis.setInterval, clearInterval: globalThis.clearInterval };
Date.now = () => ahora;
globalThis.setTimeout = (fn, ms = 0) => { const id = nextTimer++; timers.set(id, { fn, at: ahora + ms, interval: 0 }); return id; };
globalThis.setInterval = (fn, ms = 0) => { const id = nextTimer++; timers.set(id, { fn, at: ahora + ms, interval: ms || 1 }); return id; };
globalThis.clearTimeout = globalThis.clearInterval = (id) => timers.delete(id);
function avanzar(ms) { const hasta = ahora + ms; let guard = 0; while (true) { let elegido = null; for (const [id, t] of timers) if (t.at <= hasta && (!elegido || t.at < elegido[1].at)) elegido = [id, t]; if (!elegido) break; if (++guard > 10000) throw new Error('bucle de temporizadores'); const [id, t] = elegido; ahora = t.at; if (t.interval) t.at += t.interval; else timers.delete(id); t.fn(); } ahora = hasta; }
function limpiarTimers() { timers.clear(); }

class Endpoint {
  listeners = new Map(); sent = []; peer = null; closed = false;
  accept() {}
  addEventListener(k, fn) { const a = this.listeners.get(k) ?? []; a.push(fn); this.listeners.set(k, a); }
  send(data) { if (this.closed) throw new Error('socket cerrado'); this.sent.push(data); this.peer?.dispatch('message', { data }); }
  close(code = 1000, reason = '') { if (this.closed) return; this.closed = true; this.dispatch('close', { code, reason }); }
  dispatch(k, e) { for (const fn of this.listeners.get(k) ?? []) fn(e); }
  receive(data) { this.dispatch('message', { data }); }
}
globalThis.WebSocketPair = class { constructor() { const a = new Endpoint(), b = new Endpoint(); a.peer = b; b.peer = a; this[0] = a; this[1] = b; } };
globalThis.Response = class { constructor(body, init = {}) { this.body = body; Object.assign(this, init); } static json(value, init = {}) { return { status: 200, json: async () => value, headers: init.headers }; } };
globalThis.crypto ??= (await import('node:crypto')).webcrypto;

const source = await fs.readFile(path.join(ROOT, 'servidor/sala.js'), 'utf8');
const salaMod = await import(`data:text/javascript;base64,${Buffer.from(source.replace("import { DurableObject } from 'cloudflare:workers';", 'class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }')).toString('base64')}#${Date.now()}`);
const Sala = salaMod.Sala;
function nuevaSala() {
  const storage = new Map();
  const ctx = { storage: { get: (k) => storage.get(k), put: (k, v) => storage.set(k, v) } };
  const obj = new Sala(ctx, { SALAS: { get: () => ({ hayLugar: async () => false }) } });
  const conecta = async (query = '') => {
    const r = await obj.fetch({ url: `https://juego.test/sala/ABCD${query}`, headers: { get: () => null } });
    const cliente = r.webSocket;
    return { cliente, server: cliente.peer, response: r };
  };
  return { obj, conecta };
}
function enviar(c, o) { c.server.receive(typeof o === 'string' ? o : JSON.stringify(o)); }

caso('crear sala', async () => { const { obj, conecta } = nuevaSala(); await conecta('?crear'); exigir(obj.fase === 'sala' && obj.vivos.length === 1, 'no creó sala con un jugador'); });
caso('entrar con código', async () => { const { obj, conecta } = nuevaSala(); await conecta('?crear'); await conecta(); exigir(obj.vivos.length === 2, 'no aceptó el segundo jugador'); });
caso('sala inexistente', async () => { const { conecta } = nuevaSala(); const c = await conecta(); exigir(c.server.closed && c.server.sent.some((x) => x.includes('no existe')), 'no rechazó sala inexistente'); });
caso('sala llena', async () => { const { obj, conecta } = nuevaSala(); for (let i = 0; i < 4; i++) await conecta(i ? '' : '?crear'); const c = await conecta(); exigir(obj.vivos.length === 4 && c.server.closed, 'aceptó el quinto jugador'); });
caso('código ya ocupado', async () => { const { conecta } = nuevaSala(); await conecta('?crear'); const c = await conecta('?crear'); exigir(c.server.closed && c.server.sent.some((x) => x.includes('ocupada')), 'no rechazó crear sobre sala ocupada'); });
caso('entrar con partida empezada', async () => { const { obj, conecta } = nuevaSala(); const a = await conecta('?crear'); await conecta(); enviar(a, { t: 'empezar' }); const c = await conecta(); exigir(obj.fase === 'juego' && c.server.closed, 'aceptó entrada durante partida'); });
caso('anfitrión sale en sala', async () => { const { obj, conecta } = nuevaSala(); const a = await conecta('?crear'), b = await conecta(); a.server.close(); exigir(obj.vivos.length === 1 && obj.vivos[0].i === 1 && JSON.parse(b.server.sent.at(-1)).jefe === 1, 'no pasó jefatura al siguiente'); });
caso('anfitrión sale a mitad de partida', async () => { const { obj, conecta } = nuevaSala(); const a = await conecta('?crear'), b = await conecta(); enviar(a, { t: 'empezar' }); a.server.close(); exigir(obj.fase === 'juego' && obj.vivos[0] === obj.puestos[1], 'se detuvo la partida o no cambió jefe'); enviar(b, { t: 'listo', n: 1, chispas: [4, 3, 2, 1] }); exigir(obj.n === 1 && obj.chispas[0] === 4, 'el nuevo jefe no hace avanzar la partida'); const antes = b.server.sent.length; avanzar(1000); exigir(b.server.sent.length - antes >= 29, 'dejaron de llegar los cuadros'); });
caso('todos salen y sala reutilizable', async () => { const { obj, conecta } = nuevaSala(); const a = await conecta('?crear'), b = await conecta(); a.server.close(); b.server.close(); avanzar(45000); exigir(obj.fase === 'vacia' && obj.vivos.length === 0 && !timers.has(obj.reloj) && !timers.has(obj.limite) && !timers.has(obj.carga) && !timers.has(obj.arranca), 'dejó temporizadores vivos'); await conecta('?crear'); exigir(obj.vivos.length === 1, 'no se pudo reutilizar'); });
caso('partida rápida: dos arrancan y uno cancela', async () => { const { obj, conecta } = nuevaSala(); await conecta('?rapida'); const b = await conecta('?rapida'); const inicio = obj.inicia; exigir(inicio > ahora, 'no programó arranque con dos'); b.server.close(); exigir(obj.inicia === 0, 'no canceló al quedar uno'); avanzar(30000); exigir(obj.fase === 'sala', 'arrancó con uno solo'); await conecta('?rapida'); avanzar(20000); exigir(obj.fase === 'juego', 'no arrancó sola con dos'); });
caso('partida rápida con cuatro acorta espera', async () => { const { obj, conecta } = nuevaSala(); for (let i = 0; i < 4; i++) await conecta('?rapida'); exigir(obj.inicia - ahora === 4000, `espera restante ${obj.inicia - ahora} ms`); });
caso('jugador no carga: continúa en 20 s', async () => { const { obj, conecta } = nuevaSala(); const a = await conecta('?crear'); await conecta(); enviar(a, { t: 'empezar' }); enviar(a, { t: 'listo', n: 1, chispas: [0, 0, 0, 0] }); avanzar(20000); exigir(obj.n === 1, `fase=${obj.fase}, n=${obj.n}, carga=${obj.carga}, timers=${[...timers.values()].map((x) => x.at - ahora)}`); });
caso('clave privada y vuelta antes de 45 s', async () => { const { obj, conecta } = nuevaSala(); const a = await conecta('?crear'), b = await conecta(); const ma = JSON.parse(a.server.sent.find((x) => x.includes('"t":"sala"'))), mb = JSON.parse(b.server.sent.find((x) => x.includes('"t":"sala"'))); exigir(ma.clave && ma.clave !== mb.clave, 'clave ausente o compartida'); a.server.close(); avanzar(44000); const r = await conecta(`?clave=${ma.clave}`); exigir(!r.server.closed && obj.puestos[0].ws === r.server && obj.puestos[0].clave === ma.clave, 'no recuperó el puesto'); });
caso('vuelta tarde libera puesto', async () => { const { obj, conecta } = nuevaSala(); const a = await conecta('?crear'), b = await conecta(); const m = JSON.parse(a.server.sent.find((x) => x.includes('"t":"sala"'))); enviar(a, { t: 'empezar' }); a.server.close(); avanzar(45001); exigir(obj.puestos[0] === null, 'puesto no expiró'); const c = await conecta(`?clave=${m.clave}`); exigir(c.server.closed, 'aceptó clave vencida'); });
caso('clave falsa no revela puesto', async () => { const { obj, conecta } = nuevaSala(); const a = await conecta('?crear'), secreto = JSON.parse(a.server.sent.find((x) => x.includes('\"t\":\"sala\"'))).clave; const n = obj.vivos.length, r = await conecta('?clave=incorrecta'); exigir(obj.vivos.length === n && r.server.closed && !r.server.sent.some((x) => x.includes(secreto)), 'clave falsa aceptada o respuesta reveló una clave'); });
caso('la misma clave releva a la conexión vieja', async () => { const { obj, conecta } = nuevaSala(); const a = await conecta('?crear'), k = JSON.parse(a.server.sent.find((x) => x.includes('"t":"sala"'))).clave; const r = await conecta(`?clave=${k}`); exigir(!r.server.closed && a.server.closed && obj.vivos.length === 1, 'no relevó la conexión vieja'); a.server.dispatch('close', { reason: '' }); exigir(obj.vivos.length === 1, 'el cierre tardío de la vieja tumbó a la nueva'); });
caso('quien vuelve no adelanta la escena de los demás', async () => { const { obj, conecta } = nuevaSala(); const a = await conecta('?crear'), b = await conecta(), c = await conecta(), k = JSON.parse(b.server.sent.find((x) => x.includes('"t":"sala"'))).clave; enviar(a, { t: 'empezar' }); for (const x of [a, b, c]) enviar(x, { t: 'listo', n: 1, chispas: [0, 0, 0, 0] }); b.server.close(); await conecta(`?clave=${k}`); avanzar(60000); exigir(obj.n === 1, 'forzó la escena siguiente con los demás jugando'); obj.cuadro(); exigir(JSON.parse(a.server.sent.at(-1))[1] === 0, 'le devolvió el puesto antes de tiempo'); enviar(a, { t: 'listo', n: 2, chispas: [1, 0, 0, 0] }); enviar(c, { t: 'listo', n: 2, chispas: [1, 0, 0, 0] }); exigir(obj.n === 2 && obj.vivos.length === 3, 'no avanzó con los que jugaban'); obj.cuadro(); exigir(JSON.parse(a.server.sent.at(-1))[1] !== 0, 'no le devolvió el puesto'); });
caso('el anfitrión se cae al cambiar de escena sin perder puntos', async () => { const { obj, conecta } = nuevaSala(); const a = await conecta('?crear'), b = await conecta(); enviar(a, { t: 'empezar' }); enviar(b, { t: 'listo', n: 1, chispas: [4, 3, 2, 1] }); a.server.close(); exigir(obj.n === 1 && obj.chispas[0] === 4, `chispas ${obj.chispas}`); });
caso('la jefatura no pasa a quien espera para volver', async () => { const { obj, conecta } = nuevaSala(); const a = await conecta('?crear'), b = await conecta(), c = await conecta(), k = JSON.parse(b.server.sent.find((x) => x.includes('"t":"sala"'))).clave; enviar(a, { t: 'empezar' }); for (const x of [a, b, c]) enviar(x, { t: 'listo', n: 1, chispas: [0, 0, 0, 0] }); b.server.close(); await conecta(`?clave=${k}`); a.server.close(); exigir(obj.jefe === 2, `jefe ${obj.jefe}`); });
caso('volver a una sala pública retoma la cuenta', async () => { const { obj, conecta } = nuevaSala(); await conecta('?rapida'); const b = await conecta('?rapida'), k = JSON.parse(b.server.sent.find((x) => x.includes('"t":"sala"'))).clave; b.server.close(); exigir(!obj.inicia, 'siguió la cuenta con uno'); await conecta(`?clave=${k}`); exigir(obj.inicia > ahora, 'no retomó la cuenta'); });
caso('salir a propósito mientras carga no hace esperar', async () => { const { obj, conecta } = nuevaSala(); const a = await conecta('?crear'), b = await conecta(); enviar(a, { t: 'empezar' }); enviar(a, { t: 'listo', n: 1, chispas: [0, 0, 0, 0] }); b.server.close(1000, 'salida'); exigir(obj.n === 1, 'esperó a quien ya salió'); });
caso('caída durante carga conserva escena', async () => { const { obj, conecta } = nuevaSala(); const a = await conecta('?crear'), b = await conecta(); enviar(a, { t: 'empezar' }); enviar(a, { t: 'listo', n: 1, chispas: [3, 2, 1, 0] }); a.server.close(); enviar(b, { t: 'listo', n: 1, chispas: [0, 0, 0, 0] }); exigir(obj.n === 1 && obj.fase === 'juego', 'la caída detuvo la carga de escena'); });
caso('todos caídos limpian reservas y temporizadores', async () => { const { obj, conecta } = nuevaSala(); const a = await conecta('?crear'), b = await conecta(); enviar(a, { t: 'empezar' }); a.server.close(); b.server.close(); avanzar(45001); exigir(obj.fase === 'vacia' && obj.puestos.every((p) => !p) && !obj.reloj && !obj.limite && !obj.carga && !obj.arranca, 'quedaron recursos activos'); });
caso('sala rápida caída no se ofrece y puede volver el anfitrión', async () => { const { obj, conecta } = nuevaSala(); const a = await conecta('?rapida'); const k = JSON.parse(a.server.sent.find((x) => x.includes('"t":"sala"'))).clave; a.server.close(); exigir(!obj.hayLugar() && obj.fase === 'sala', 'ofreció una sala sin jugadores o la limpió antes de tiempo'); const r = await conecta(`?clave=${k}`); exigir(!r.server.closed && obj.jefe === 0, 'el anfitrión no recuperó su jefatura'); });
caso('partida rápida no ofrece la última sala ya usada y vacía', async () => { const { obj, conecta } = nuevaSala(); const a = await conecta('?rapida'); a.server.close(); const almacen = new Map([['ultima', { codigo: 'ABCD', hora: ahora }]]); const rapidas = new Sala({ storage: { get: (k) => almacen.get(k), put: (k, v) => almacen.set(k, v) } }, { SALAS: { idFromName: (x) => x, get: () => obj } }); exigir(await rapidas.elegir('') !== 'ABCD', 'ofreció una sala guardada sin conectados'); });
caso('salida voluntaria libera el puesto enseguida', async () => { const { obj, conecta } = nuevaSala(); const a = await conecta('?crear'); a.server.close(1000, 'salida'); exigir(obj.puestos[0] === null && ![...timers.values()].some((t) => t.at === ahora + 45000), 'reservó un puesto al salir'); });
caso('compacta humanos, reservas y jefatura al empezar', async () => { const { obj, conecta } = nuevaSala(); const a = await conecta('?crear'), b = await conecta(), c = await conecta(), clave = JSON.parse(a.server.sent.find((x) => x.includes('"t":"sala"'))).clave; a.server.close(); const reserva = obj.puestos[0]; enviar(b, { t: 'empezar' }); const inicio = JSON.parse(b.server.sent.findLast((x) => x.includes('"t":"empieza"'))); exigir(obj.puestos[0].ws === b.server && obj.puestos[1].ws === c.server && obj.puestos[2] === reserva && reserva.i === 2 && b.server.sent.some((x) => x.includes('"yo":0')) && obj.jefe === 0 && inicio.jugadores === 2, 'no compactó los puestos ni actualizó yo/jefatura'); const vuelve = await conecta(`?clave=${clave}`), sala = JSON.parse(vuelve.server.sent.find((x) => x.includes('"t":"sala"'))); exigir(!vuelve.server.closed && sala.yo === 2 && obj.puestos[2].ws === vuelve.server && obj.jefe === 0, 'la reserva no volvió al puesto compactado'); });
caso('la escena espera solo a conectados listos', async () => { const { obj, conecta } = nuevaSala(); const a = await conecta('?crear'), b = await conecta(); enviar(a, { t: 'empezar' }); enviar(a, { t: 'listo', n: 1, chispas: [0, 0, 0, 0] }); a.server.close(); exigir(obj.n === 0, 'avanzó sin que cargue el jugador conectado'); enviar(b, { t: 'listo', n: 1, chispas: [0, 0, 0, 0] }); exigir(obj.n === 1, 'no avanzó al estar listo el único conectado'); });
caso('caída del último pendiente vuelve a revisar la escena', async () => { const { obj, conecta } = nuevaSala(); const a = await conecta('?crear'), b = await conecta(), c = await conecta(); enviar(a, { t: 'empezar' }); enviar(a, { t: 'listo', n: 1, chispas: [0, 0, 0, 0] }); enviar(b, { t: 'listo', n: 1, chispas: [0, 0, 0, 0] }); c.server.close(); exigir(obj.n === 1, 'no avanzó al caerse el único que faltaba'); });
caso('cada caída renueva los 45 segundos', async () => { const { obj, conecta } = nuevaSala(); const a = await conecta('?crear'), b = await conecta(); const k = JSON.parse(a.server.sent.find((x) => x.includes('"t":"sala"'))).clave; a.server.close(); avanzar(30000); const r = await conecta(`?clave=${k}`); r.server.close(); avanzar(30000); const q = await conecta(`?clave=${k}`); exigir(!q.server.closed && obj.puestos[0].ws === q.server, 'heredó el vencimiento anterior'); });
caso('mensajes inválidos y límite por segundo', async () => { const { obj, conecta } = nuevaSala(); const a = await conecta('?crear'), b = await conecta(); const errores = []; for (const x of ['{', 'null', '3', '[]', 'x'.repeat(401), JSON.stringify({ t: 'e', x: {}, y: [], s: {}, p: null })]) { try { enviar(a, x); } catch (e) { errores.push(e); } } for (let i = 0; i < 100; i++) { try { enviar(a, { t: 'e', x: i, y: 0, s: 0, p: 0 }); } catch (e) { errores.push(e); } } exigir(!errores.length, `esperaba descartar todos sin excepción; pasó ${errores[0]?.name}: ${errores[0]?.message}`); exigir(obj.vivos.length === 2 && obj.puestos[1] === obj.vivos[1], 'afectó al otro jugador'); });

// Banco sin gráficos, con el mismo paso de azar que red.js y controles deterministas.
caso('ruta y nivel llegan iguales a todos y elección exige anfitrión', async () => { const { obj, conecta } = nuevaSala(); const a = await conecta('?crear'), b = await conecta(); enviar(b, { t: 'elegir', modo: 'completo', nivel: 2, pais: 'bolivia' }); exigir(obj.modo === 'corto' && obj.nivel === 0, 'no anfitrión eligió'); enviar(a, { t: 'elegir', modo: 'pais', nivel: 9, pais: 'falso' }); exigir(obj.modo === 'corto', 'aceptó elección inválida'); enviar(a, { t: 'elegir', modo: 'corto', nivel: 2, pais: 'mexico' }); enviar(a, { t: 'empezar' }); const x = JSON.parse(a.server.sent.findLast((v) => v.includes('"t":"empieza"'))), y = JSON.parse(b.server.sent.findLast((v) => v.includes('"t":"empieza"'))); exigir(x.nivel === 2 && JSON.stringify(x.ruta) === JSON.stringify(y.ruta) && x.ruta.length === 3 && new Set(x.ruta).size === 3 && x.ruta[2] === 'bolivia', 'ruta o nivel no coinciden'); });
caso('país elegido es una ruta de una sola escena', async () => { const { conecta } = nuevaSala(); const a = await conecta('?crear'); enviar(a, { t: 'elegir', modo: 'pais', nivel: 1, pais: 'japon' }); enviar(a, { t: 'empezar' }); const x = JSON.parse(a.server.sent.findLast((v) => v.includes('"t":"empieza"'))); exigir(x.nivel === 1 && x.ruta.length === 1 && x.ruta[0] === 'japon', 'no respetó país o nivel'); });
caso('elegir una cosa no pisa las demás', async () => { const { obj, conecta } = nuevaSala(); const a = await conecta('?crear'); for (const m of [{ modo: 'pais' }, { pais: 'australia' }, { nivel: 2 }, { nivel: 7 }, { pais: null }]) enviar(a, { t: 'elegir', ...m }); exigir(obj.modo === 'pais' && obj.pais === 'australia' && obj.nivel === 2, 'se perdió una elección'); });
caso('mensaje de elección malo no rompe la sala', async () => { const { obj, conecta } = nuevaSala(); const a = await conecta('?crear'); for (const m of [null, [], { t: 'elegir', modo: 'corto', nivel: 99, pais: 'mexico' }]) enviar(a, m); exigir(obj.fase === 'sala' && obj.modo === 'corto', 'estado corrupto'); });

const pincel = new Proxy({}, { get: (_, k) => k === 'measureText' ? (s) => ({ width: String(s).length * 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : () => {}, set: () => true });
globalThis.document = { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => pincel, addEventListener() {} }), createElementNS: () => ({ style: {}, addEventListener() {} }) };
globalThis.window ??= globalThis; globalThis.addEventListener ??= () => {}; globalThis.removeEventListener ??= () => {};
const vite = await createServer({ root: ROOT, configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
try {
  const THREE = await vite.ssrLoadModule('three');
  const { crearKit } = await vite.ssrLoadModule('/src/core/kit.js');
  const { Luchador } = await vite.ssrLoadModule('/src/multi/luchador.js');
  const { conectar: conectarRed } = await vite.ssrLoadModule('/src/multi/red.js');
  const { crearPanda, crearSanta } = await vite.ssrLoadModule('/src/core/personajes.js');
  const files = (await fs.readdir(path.join(ROOT, 'src/multi/arenas'))).filter((f) => f.endsWith('.js')).sort();
  function sembrar(a) { return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function ejecutar(def, relevo) {
    const azarOriginal = Math.random;
    Math.random = sembrar(919);
    const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(58, 16 / 9, 0.1, 900), kit = crearKit();
    const jugadores = [0, 1, 2, 3].map((i) => new Luchador(i, { humano: true, escena }));
    const ctx = { THREE, escena, camara, kit, jugadores, colisiones: [], crearPanda, crearSanta, audio: { efecto() {}, musica() {} }, hud: { aviso() {}, reloj() {} }, separar() {}, camaraGrupo() {}, flotante() {} };
    const nivel = def.crear(ctx); Math.random = azarOriginal; let t = 0;
    for (let k = 0; k < 1800; k++) {
      if (relevo && k === 900) jugadores[1].humano = false;
      const rand = sembrar(1234 + Math.floor(k / 2) + 1);
      Math.random = rand;
      try {
        for (const j of jugadores) {
          j.cero();
          if (j.humano) { j.mando.x = (k % 120 < 60 ? 1 : -1) * (j.i % 2 ? -1 : 1); j.mando.y = k % 80 < 40 ? 0.65 : -0.4; j.mando.a = k % 47 === 0; j.mando.b = k % 113 === 0; }
          else nivel.pensar?.(j, 1 / 60, t);
        }
        nivel.update(1 / 60, t, true);
      } finally { Math.random = azarOriginal; }
      t += 1 / 60;
    }
    const foto = jugadores.map((j) => [...j.pos.toArray(), j.puntos].map((v) => Math.round(v * 1e6) / 1e6));
    nivel.dispose?.(); return foto;
  }
  const azarOriginal = Math.random;
  for (const f of files) for (const relevo of [false, true]) caso(`${f.slice(0, -3)}: determinismo ${relevo ? 'con relevo a bot' : 'normal'}`, () => {
    Math.random = azarOriginal;
    return undefined;
  });
  // Cargar arenas de forma explícita. Se registra el resultado de cada réplica para poder reportar fallos reales.
  const defs = new Map();
  for (const f of files) defs.set(f, (await vite.ssrLoadModule(`/src/multi/arenas/${f}`)).default);
  for (let i = casos.length - files.length * 2; i < casos.length; i++) {
    const [nombre] = casos[i], f = `${nombre.split(':')[0]}.js`, relevo = nombre.includes('relevo');
    casos[i][1] = () => { const original = Math.random; try { const a = ejecutar(defs.get(f), relevo), b = ejecutar(defs.get(f), relevo); exigir(JSON.stringify(a) === JSON.stringify(b), 'posiciones o puntos distintos'); } finally { Math.random = original; } };
  }
  caso('red real: tres jugadores, corte, vuelta y simulación pareja', async () => {
    const { obj } = nuevaSala(), salaFuera = nuevaSala().obj, sockets = [];
    globalThis.location = { protocol: 'https:', host: 'juego.test' };
    globalThis.matchMedia = () => ({ matches: false });
    const datos = new Map(); globalThis.sessionStorage = { getItem: (k) => datos.get(k) ?? null, setItem: (k, v) => datos.set(k, v), removeItem: (k) => datos.delete(k) };
    globalThis.WebSocket = class {
      constructor(url) { this.url = url; this.readyState = 0; this.listeners = new Map(); sockets.push(this); queueMicrotask(async () => { if (globalThis.bloquearRed) { this.readyState = 3; this.emit('error', {}); this.emit('close', { reason: 'corte' }); return; } const sala = url.includes('/WXYZ') ? salaFuera : obj; const r = await sala.fetch({ url, headers: { get: () => null } }); this.par = r.webSocket; this.par.readyState = 1; this.par.addEventListener('message', (e) => this.emit('message', e)); this.par.addEventListener('close', (e) => { this.readyState = 3; this.emit('close', e); }); this.readyState = 1; for (const data of this.par.peer.sent) this.emit('message', { data }); }); }
      addEventListener(k, f) { const a = this.listeners.get(k) ?? []; a.push(f); this.listeners.set(k, a); }
      emit(k, e) { for (const f of this.listeners.get(k) ?? []) f(e); }
      send(x) { this.par.send(x); }
      close(code = 1000, reason = '') { if (code !== 1000 && (code < 3000 || code > 4999)) throw new Error('InvalidAccessError'); this.readyState = 3; this.par?.peer?.close(code, reason); this.par?.close(code, reason); }
      caer() { this.readyState = 3; this.par?.peer?.close(1006, 'corte'); this.par?.close(1006, 'corte'); }
    };
    globalThis.performance = { now: () => ahora };
    const estados = Array.from({ length: 3 }, () => ({ x: [0, 0, 0, 0], puntos: [0, 0, 0, 0], chispas: [0, 0, 0, 0] })), configs = [];
    const rojos = estados.map((_, i) => conectarRed('ABCD', i ? '' : 'crear', { alCambiar() {}, alEmpezar: (r) => configs.push({ ruta: [...r.ruta], nivel: r.nivel }), alReincorporar: ({ chispas }) => { configs.push({ ruta: [...rojos[i].ruta], nivel: rojos[i].nivel }); estados[i] = { x: [0, 0, 0, 0], puntos: [0, 0, 0, 0], chispas: [...chispas] }; }, alCaer() {} }));
    const micro = async () => { for (let i = 0; i < 4; i++) await new Promise((ok) => setImmediate(ok)); };
    await micro(); rojos[0].elegir({ modo: 'corto', nivel: 2, pais: 'mexico' }); rojos[0].empezar(); await micro(); exigir(configs.length === 3 && configs.every((c) => c.nivel === 2 && c.ruta.length === 3 && c.ruta[2] === 'bolivia'), 'clientes no recibieron la misma ruta/nivel');
    const inicioEscena = Promise.all(rojos.map((r) => r.lista([2, 1, 0, 0]))); await micro(); await inicioEscena;
    const paso = (r, i) => (dt) => { for (let j = 0; j < 4; j++) { estados[i].x[j] += r.puestos[j].estado.x * dt; estados[i].puntos[j] += dt * (j + 1); } };
    for (let k = 0; k < 6; k++) { obj.cuadro(); for (let i = 0; i < 3; i++) rojos[i].correr(1 / 30, paso(rojos[i], i)); }
    sockets[1].emit('error', {}); sockets[1].caer(); avanzar(500); await micro(); exigir(obj.puestos[1]?.ws && sockets.length === 4, 'error y close abrieron más de una reconexión');
    const reiniciar = (i) => { estados[i] = { x: [0, 0, 0, 0], puntos: [0, 0, 0, 0], chispas: [2, 1, 0, 0] }; };
    const antesDeCrear = rojos[0].sembrar(() => Math.random()); exigir(rojos[1].fuera, 'no sabe que está fuera de la escena');
    const siguientes = [rojos[0].lista([2, 1, 0, 0]).then(() => reiniciar(0)), rojos[2].lista([2, 1, 0, 0]).then(() => reiniciar(2))]; await micro(); await Promise.all(siguientes); await micro();
    exigir(!rojos[1].corriendo, 'empezó a correr antes de cargar la escena');
    const semillas = rojos.map((r) => r.sembrar(() => Math.random())); await rojos[1].lista([0, 0, 0, 0], 0); exigir(!rojos[1].corriendo, 'una carga vieja ocupó el turno de la nueva'); await rojos[1].lista([2, 1, 0, 0]); exigir(rojos[1].corriendo, 'quedó congelado al volver');
    exigir(semillas[1] === antesDeCrear, 'creó la escena con otra semilla');
    for (let k = 0; k < 12; k++) { obj.cuadro(); for (let i = 0; i < 3; i++) rojos[i].correr(1 / 30, paso(rojos[i], i)); }
    estados.forEach((e) => { e.chispas = [...rojos[0].chispas]; });
    exigir(rojos.every((r) => r.n === 2 && !r.puestos[1].bot) && JSON.stringify(estados[0]) === JSON.stringify(estados[1]) && JSON.stringify(estados[1]) === JSON.stringify(estados[2]), 'posiciones, puntos, chispas o humanos divergieron tras volver');
    exigir(datos.has('sala:ABCD'), 'no guardó la clave recibida');
    const erroresIniciales = [], antes = sockets.length; conectarRed('WXYZ', '', { alCambiar() {}, alEmpezar() {}, alCaer: (m) => erroresIniciales.push(m) }); await micro(); exigir(sockets.length === antes + 1 && erroresIniciales.some((m) => m.includes('no existe')), 'el primer intento fallido no avisó o reintentó');
    datos.set('sala:ABCD', 'falsa'); const rechazos = []; conectarRed('ABCD', '', { alCambiar() {}, alEmpezar() {}, alCaer: (m) => rechazos.push(m) }); await micro(); exigir(!datos.has('sala:ABCD') && rechazos.some((m) => m.includes('reserva venció')), 'no borró la clave rechazada');
    globalThis.bloquearRed = true; sockets[0].caer(); const intentos = sockets.length; for (let i = 0; i < 8; i++) { avanzar(8000); await micro(); } exigir(rojos[0].cerrada && sockets.length > intentos && sockets.length < intentos + 10 && datos.has('sala:ABCD'), 'siguió reintentando después de 45 segundos o borró la clave sin rechazo'); globalThis.bloquearRed = false;
    rojos[1].cerrar(); rojos[2].cerrar(); exigir(!datos.has('sala:ABCD'), 'no borró la clave al salir a propósito'); rojos[0].cerrar();
  });
} catch (e) {
  casos.push(['carga del banco de arenas', () => { throw e; }]);
} finally { await vite.close(); }

// Ejecuta y emite exactamente una línea por caso.
let fallos = 0;
for (const [nombre, fn] of casos) {
  try { limpiarTimers(); await fn(); console.log(`OK ${nombre}`); }
  catch (e) { fallos++; console.log(`FALLA ${nombre}: esperaba que pasara; pasó ${e?.message ?? e}`); }
}
limpiarTimers();
Date.now = relojReal.DateNow; globalThis.setTimeout = relojReal.setTimeout; globalThis.clearTimeout = relojReal.clearTimeout; globalThis.setInterval = relojReal.setInterval; globalThis.clearInterval = relojReal.clearInterval;
process.exitCode = fallos ? 1 : 0;
