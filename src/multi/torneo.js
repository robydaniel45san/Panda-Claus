import * as THREE from 'three';
import './multi.css';
import { Luchador, PANDAS, crearDispositivos } from './luchador.js';
import { crearMapa, enMapa } from './mapa.js';
import { crearEscenaSala, crearEscenaMapa, crearEscenaPodio } from './escenas.js';
import { cuerpo, nombreTecla, TORNEO } from '../core/ayuda.js';
import { buscarSala, conectar, codigoNuevo } from './red.js';
import { avance, guardar, premiarCon } from '../core/avance.js';
import { PRENDAS, RECUERDOS } from '../core/premios.js';
import { evaluarLogros } from '../core/logros.js';

const modulos = import.meta.glob('./arenas/*.js');
// Orden del viaje. Los archivos que no existan todavía se saltan.
const RUTA = ['alaska', 'silicon', 'mexico', 'venezuela', 'alemania', 'japon', 'australia', 'bolivia'];
// Dónde va el letrero de cada país en el mapa, respecto de su parada
const LETREROS = { alaska: [-1.6, -1.05], silicon: [1.7, -0.8], mexico: [-1.7, 0.85], venezuela: [1.8, 0.9], alemania: [1.5, -1.1], japon: [1.5, -1.25], australia: [-1.5, 1.25], bolivia: [-1.5, 1.25] };
const PREMIO = [4, 3, 2, 1];
// Al salir, la escena sigue viva mientras baja la cortina: necesita unos controles que no hagan nada
const SIN_CONTROLES = { lista: [], leer() {}, cerrar() {} };
const RESERVA = { nieve: 'azotea', tech: 'oficina', posada: 'cena', gaita: 'camino', matsuri: 'azotea' };
const nodo = (tag, clase, padre, texto) => { const e = document.createElement(tag); e.className = clase; if (texto != null) e.textContent = texto; padre?.append(e); return e; };

function tituloGanador(orden, pais) {
  const n = orden.filter((o) => !o.lugar).map((o) => o.j.nombre);
  return n.length === 4 ? `Empate total en ${pais}` : `${n.length > 1 ? `${n.slice(0, -1).join(', ')} y ${n.at(-1)} ganan` : `${n[0]} gana`} en ${pais}`;
}

function clasificar(jugadores, campo) {
  const orden = [...jugadores].sort((a, b) => b[campo] - a[campo]);
  return orden.map((j) => ({ j, lugar: orden.findIndex((k) => k[campo] === j[campo]) }));
}

export function crearTorneo({ abrir, salir }) {
  const raiz = document.getElementById('multi');
  // todas: los países cargados. arenas: la ruta de este viaje
  const todas = new Map();
  let dispositivos = SIN_CONTROLES, puestos = [], chispas = [0, 0, 0, 0], arenas = [], parada = 0, red = null, carga = Promise.resolve(), corte = null;
  let modoActual = 'corto', nivelActual = 0, viajeActivo = false, repetir = false;
  // Viaje corto: dos países al azar y Bolivia al final
  const rutaLocal = () => { const o = RUTA.slice(0, -1); for (let i = o.length - 1; i > 0; i--) { const k = (Math.random() * (i + 1)) | 0; [o[i], o[k]] = [o[k], o[i]]; } return [...o.slice(0, 2), RUTA.at(-1)]; };

  const limpiar = () => raiz.replaceChildren();
  // Fuera de #multi, para que ninguna escena lo borre al cargar
  function avisarCorte(texto) { corte ??= nodo('div', 'corte', document.body); corte.textContent = texto; corte.hidden = !texto; }
  function terminarTodo() { limpiar(); enViaje(false); if (corte) avisarCorte(''); dispositivos.cerrar(); dispositivos = SIN_CONTROLES; red?.cerrar(); red = null; }
  const nombreDe = (i) => `${PANDAS[i].nombre}${red && puestos[i]?.tu ? ' (tú)' : ''}`;
  const comoJugar = (d) => ({ titulo: d.titulo, meta: d.regla, teclas: [...(d.quieto ? [] : [['Moverte', 'W A S D', 'mover']]), [d.controles.a, 'Espacio', 'a'], ...(d.controles.b ? [[d.controles.b, 'E', 'b']] : [])], puntos: d.puntos });
  // En una sola pantalla, salir a mitad de un viaje lleva a la sala; en línea deja la partida, como siempre
  const botonSalir = document.querySelector('#pausa #salir');
  function enViaje(si) { viajeActivo = si; if (botonSalir) botonSalir.textContent = si && !red ? 'Volver a la sala' : 'Volver a la portada'; }
  botonSalir?.addEventListener('click', (e) => { if (!viajeActivo || red) return; e.stopImmediatePropagation(); document.getElementById('seguir').click(); aLaSala(); }, true);
  const ESPERA_REGLAS = 16; // segundos, solo en línea
  // En pantalla táctil los botones dicen lo que hacen en este minijuego; al salir vuelven a como estaban
  function rotularBotones(def = null) {
    ['Space', 'KeyE'].forEach((k, i) => {
      const b = document.querySelector(`.pulsables [data-k="${k}"]`); if (!b) return;
      b.antes ??= b.innerHTML; b.classList.toggle('con-nombre', !!def?.botones); if (def?.botones) b.textContent = def.botones[i]; else b.innerHTML = b.antes;
    });
    const p = document.querySelector('.palanca'); if (p) p.style.display = def?.quieto ? 'none' : '';
  }
  const algunoAprieta = (b = 'a') => dispositivos.lista.some((d) => d.estado?.[b]);

  // ---------- Sala ----------
  // La prenda es de quien juega en este navegador: el primer puesto, o el propio en línea
  const prendaDe = (i) => (i === (red ? red.yo : 0) ? avance.prenda : null);
  function ropero(caja, js, escena, pintar) {
    js.forEach((j, i) => {
      if (j.prenda === prendaDe(i)) return;
      const n = js[i] = new Luchador(i, { humano: false, escena, prenda: prendaDe(i) }); n.poner(...j.pos.toArray(), 0); n.vel.copy(j.vel); n.enSuelo = j.enSuelo; j.grupo.removeFromParent();
    });
    if (!avance.prendas.length) return;
    const d = nodo('div', 'decision', caja); nodo('strong', '', d, 'Tu prenda');
    const lista = [null, ...avance.prendas], k = lista.indexOf(avance.prenda), b = nodo('button', 'segundo prenda', d, `${PRENDAS.find((p) => p.id === avance.prenda)?.nombre ?? 'Ninguna'}  ›`); b.dataset.k = 'prenda'; b.setAttribute('aria-label', `Cambiar prenda. Ahora: ${b.textContent}`);
    b.addEventListener('click', () => { avance.prenda = lista[(k + 1) % lista.length]; guardar(); pintar(); });
  }
  function escenario({ escena, camara, kit, audio }) {
    const { update: animar } = crearEscenaSala(kit, escena);
    // Los pandas arriba y el panel abajo. En un teléfono parado es al revés, y más lejos para que entren los cuatro
    if (camara.aspect < 0.75) { camara.position.set(0, 5, 24); camara.lookAt(0, 7.2, 0); } else { camara.position.set(0, 3, 11); camara.lookAt(0, -2.6, 0); }
    audio.musica('vuelo'); limpiar();
    return { js: PANDAS.map((_, i) => { const j = new Luchador(i, { humano: false, escena, prenda: prendaDe(i) }); j.poner(-4.5 + i * 3, 0, 0, 0); return j; }), animar };
  }
  const LLAVE = 'vuelta-mundo', MODOS = [['pais', 'Elegir país'], ['corto', 'Viaje corto'], ['completo', 'Viaje completo']], NIVELES = [[0, 'Tranquilos'], [1, 'Normales'], [2, 'Expertos']];
  const leerGuardado = () => { try { const x = JSON.parse(localStorage.getItem(LLAVE)); return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; } catch { return {}; } };
  const guardarEn = (x) => { try { localStorage.setItem(LLAVE, JSON.stringify(x)); } catch { /* sin espacio o sin permiso */ } };
  // Lo último que se eligió en este navegador. En línea manda lo que diga la sala
  const plan = { modo: 'corto', nivel: 0, pais: 'mexico' };
  function recordarPlan() { const x = leerGuardado(); if (MODOS.some(([m]) => m === x.modo)) plan.modo = x.modo; if ([0, 1, 2].includes(x.nivel)) plan.nivel = x.nivel; if (RUTA.includes(x.pais)) plan.pais = x.pais; }
  const mejorMarca = (id, nivel) => { const m = leerGuardado().marcas?.[id]?.[nivel]; return Number.isFinite(m) ? m : null; };
  function anotarMarca(id, puntos) {
    if ((mejorMarca(id, nivelActual) ?? 0) >= puntos) return false;
    const x = leerGuardado(); if (!x.marcas || typeof x.marcas !== 'object') x.marcas = {}; if (!Array.isArray(x.marcas[id])) x.marcas[id] = [null, null, null];
    x.marcas[id][nivelActual] = puntos; guardarEn(x); return true;
  }
  const rotulo = ({ modo, pais }) => (modo === 'pais' ? `Jugar ${todas.get(pais).pais}` : `Empezar viaje de ${modo === 'corto' ? 3 : todas.size} países`);

  // Vuelve a dibujar sin perder el foco: cada botón se reconoce por su data-k
  function conFoco(caja, dibujar) { const k = caja.contains(document.activeElement) ? document.activeElement.dataset.k : null; dibujar(); if (k) caja.querySelector(`[data-k="${k}"]`)?.focus({ preventScroll: true }); }
  // Las decisiones, iguales en una pantalla y en línea. Quien no es anfitrión las ve apagadas
  function decisiones(caja, ver, puede, elegir) {
    const boton = (padre, k, texto, elegido, cambio) => { const b = nodo('button', 'segundo', padre, texto); b.dataset.k = k; b.setAttribute('aria-pressed', String(elegido)); b.disabled = !puede; b.addEventListener('click', () => elegir(cambio)); return b; };
    const grupo = (titulo) => { const d = nodo('div', 'decision', caja); nodo('strong', '', d, titulo); return nodo('div', 'opciones-sala', d); };
    const g = grupo('Qué se juega'); for (const [m, texto] of MODOS) boton(g, m, texto, ver.modo === m, { modo: m });
    if (ver.modo === 'pais') {
      const l = nodo('div', 'paises-sala', caja), a = todas.get(ver.pais), marca = mejorMarca(ver.pais, ver.nivel);
      for (const p of todas.values()) { const b = boton(l, p.id, null, p.id === ver.pais, { pais: p.id }); nodo('strong', '', b, p.pais); nodo('span', '', b, p.titulo); }
      const d = nodo('p', 'detalle-pais', caja, a.regla); if (marca != null) nodo('b', '', d, ` Tu mejor marca: ${marca}.`);
    }
    const n = grupo('Rivales'); for (const [v, texto] of NIVELES) boton(n, `nivel${v}`, texto, ver.nivel === v, { nivel: v });
  }

  // Flechas y mando en la sala y en los resultados
  const cajaActiva = () => (document.querySelector('.capa:not(.oculto)') ? null : raiz.querySelector('.sala, .resultado-pais'));
  function moverFoco(dx, dy, caja) {
    const lista = [...caja.querySelectorAll('button:not(:disabled), input')].filter((e) => e.offsetParent), de = document.activeElement;
    if (!lista.includes(de)) { lista[0]?.focus(); return; }
    const a = de.getBoundingClientRect(); let mejor = null, menor = Infinity;
    for (const e of lista) {
      if (e === de) continue; const r = e.getBoundingClientRect(), x = r.left + r.width / 2 - a.left - a.width / 2, y = r.top + r.height / 2 - a.top - a.height / 2;
      if (dx ? x * dx <= 4 || Math.abs(y) > a.height : y * dy <= 4) continue;
      const d = dx ? Math.abs(x) : Math.abs(y) * 3 + Math.abs(x); if (d < menor) { menor = d; mejor = e; }
    }
    if (mejor) { mejor.focus({ preventScroll: true }); mejor.scrollIntoView({ block: 'nearest' }); }
  }
  addEventListener('keydown', (e) => {
    // El juego se queda con la barra espaciadora para que no baje la página: aquí también aprieta botones
    if (e.code === 'Space' && !e.repeat && e.target.tagName === 'BUTTON' && cajaActiva()?.contains(e.target)) { e.preventDefault(); e.target.click(); return; }
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.code], caja = d && cajaActiva(); if (!caja || (e.target.tagName === 'INPUT' && d[0])) return;
    e.preventDefault(); moverFoco(...d, caja);
  });
  let mandosAntes = [], repite = 0;
  // alA(n): el mando n apretó A; si devuelve true, el botón enfocado no se aprieta
  function leerMandos(dt, alA) {
    const caja = cajaActiva(), ahora = [...(navigator.getGamepads?.() ?? [])].map((p) => p && { a: p.buttons[0]?.pressed, b: p.buttons[1]?.pressed, x: p.buttons[14]?.pressed ? -1 : p.buttons[15]?.pressed ? 1 : Math.abs(p.axes[0]) > 0.6 ? Math.sign(p.axes[0]) : 0, y: p.buttons[12]?.pressed ? -1 : p.buttons[13]?.pressed ? 1 : Math.abs(p.axes[1]) > 0.6 ? Math.sign(p.axes[1]) : 0 });
    const antes = mandosAntes; mandosAntes = ahora; if (!caja) return;
    const m = ahora.find((p) => p && (p.x || p.y)); repite -= dt; if (!m) repite = 0; else if (repite <= 0) { repite = 0.22; moverFoco(m.y ? 0 : m.x, m.y, caja); }
    for (const [n, p] of ahora.entries()) {
      if (p?.a && antes[n] && !antes[n].a && !alA?.(n)) { (caja.contains(document.activeElement) ? document.activeElement : caja.querySelector('button:not(:disabled)'))?.click(); return; }
      if (p?.b && antes[n] && !antes[n].b) { caja.querySelector('[data-volver]')?.click(); return; }
    }
  }

  const sala = {
    id: 'sala', titulo: 'Vuelta al Mundo', ayuda: TORNEO,
    crear(ctx) {
      const { escena, kit, audio } = ctx, { js, animar } = escenario(ctx);
      const caja = nodo('div', 'sala', raiz); let usado = false; // ¿ya se tocó el teclado, el ratón o la pantalla en esta sala?
      nodo('h2', '', caja, 'Vuelta al Mundo');
      const fila = nodo('div', 'fila puestos-sala', caja), cuerpoSala = nodo('div', '', caja), pie = nodo('div', 'fila pie-sala', caja);
      const libre = () => dispositivos.lista.find((d) => !puestos.includes(d) && (d.id === 'teclado1' ? !matchMedia('(pointer: coarse)').matches : d.id.startsWith('mando') && navigator.getGamepads?.()[+d.id.slice(5)]));
      const fichas = PANDAS.map((p, i) => {
        const f = nodo('button', 'puesto', fila); f.dataset.k = `puesto${i}`; f.style.setProperty('--c', p.color); nodo('strong', '', f, p.nombre); nodo('span', '', f);
        f.addEventListener('click', () => { if (!i) return; if (i < puestos.length) puestos.splice(i, 1); else { const d = libre(); if (!d) { ctx.hud.aviso('Conecta un mando para sumar a alguien más', 2); return; } sumar(d); } pintarPuestos(); });
        return f;
      });
      function sumar(d) { const n = puestos.push(d) - 1; js[n].saltar(); js[n].vel.y = 7; audio.efecto('regalo'); kit.estallido(escena, [js[n].pos.x, 1.5, 0], js[n].color, 18, 4); }
      function pintarPuestos() { fichas.forEach((f, i) => { const d = puestos[i]; f.classList.toggle('dentro', !!d); f.lastChild.textContent = d ? d.nombre : i === puestos.length ? 'Bot. Toca para sumar a alguien' : 'Bot'; f.disabled = i > puestos.length; }); }
      const pintar = () => conFoco(cuerpoSala, () => { cuerpoSala.replaceChildren(); decisiones(cuerpoSala, plan, true, (c) => { Object.assign(plan, c); guardarEn({ ...leerGuardado(), ...plan }); pintar(); });
        ropero(cuerpoSala, js, escena, pintar); b.textContent = rotulo(plan); });
      const b = nodo('button', '', pie), v = nodo('button', 'segundo', pie, 'Volver a la portada'); v.dataset.volver = '';
      b.addEventListener('click', () => { audio.arrancar(); limpiar(); ctx.completar(); });
      v.addEventListener('click', () => { terminarTodo(); salir(); });
      for (const e of ['keydown', 'pointerdown']) caja.addEventListener(e, () => { usado = true; });
      if (!puestos.length) puestos = [dispositivos.lista[0]];
      pintarPuestos(); pintar(); b.focus({ preventScroll: true });
      const piso = [kit.colision(0, -1, 0, 40, 1, 30)];
      return { update(dt, t) {
        animar(dt, t); dispositivos.leer();
        leerMandos(dt, (n) => {
          const d = dispositivos.lista.find((x) => x.id === `mando${n}`); if (puestos.includes(d) || puestos.length > 3) return false;
          if (!usado && puestos.length === 1) puestos = []; // llegó con el mando: el primer puesto es suyo
          usado = true; sumar(d); pintarPuestos(); return true;
        });
        js.forEach((j, i) => { j.modo = i < puestos.length ? 'celebrar' : null; j.mover(dt, piso); });
      } };
    }
  };
  const aLaSala = () => { enViaje(false); abrir(sala, { etiqueta: '1 a 4 jugadores', breve: true, seguir: () => salirDeViaje(plan.modo, plan.nivel, plan.modo === 'pais' ? [plan.pais] : plan.modo === 'corto' ? rutaLocal() : RUTA) }); };
  function ponerRuta(modo, nivel, ids) { modoActual = modo; nivelActual = nivel; arenas = ids.map((id) => todas.get(id)); parada = 0; chispas = [0, 0, 0, 0]; }
  function salirDeViaje(modo, nivel, ids) { ponerRuta(modo, nivel, ids); enViaje(true); modo === 'pais' ? jugar() : viajar(); }

  // ---------- Sala en línea ----------
  // codigo: la invitación con la que se abrió la página, si hay
  const salaEnLinea = (codigo = null) => ({
    id: 'sala-en-linea', titulo: 'Jugar en línea', ayuda: TORNEO,
    crear(ctx) {
      const { escena, kit, audio } = ctx, { js, animar } = escenario(ctx);
      const caja = nodo('div', 'sala sala-red', raiz);
      let antes = [false, false, false, false], intentos = 0, nota = null, dicho = '', propuesto = false;
      const enlace = () => `${location.origin}${location.pathname}?sala=${red.codigo}`;
      function volver() { history.replaceState(null, '', location.pathname); terminarTodo(); salir(); }
      async function rapida(no = '') {
        caja.replaceChildren(); nodo('h2', '', caja, 'Buscando jugadores…');
        let c; try { c = await buscarSala(no); } catch { if (caja.isConnected && !red) inicio('No se pudo conectar. Revisa tu internet e intenta de nuevo.'); return; }
        if (caja.isConnected && !red) unir(c, 'rapida');
      }
      function unir(c, modo) {
        caja.replaceChildren(); nodo('h2', '', caja, modo === 'crear' ? 'Creando la sala…' : modo === 'rapida' ? 'Buscando jugadores…' : `Entrando a la sala ${c}…`);
        const propia = conectar(c, modo, {
          alCambiar() { if (red !== propia) return; avisarCorte(red.fuera ? 'Conexión recuperada. Entras cuando empiece la siguiente parada.' : ''); if (caja.isConnected && !red.enPartida) pintar(); },
          alEmpezar() { if (red !== propia) return; dispositivos = red.dispositivos; puestos = red.puestos.slice(); limpiar(); salirDeViaje(red.modo, red.nivel, red.ruta); },
          alReincorporar({ n, chispas: suyas }) {
            if (red !== propia) return; avisarCorte('');
            // La partida terminó mientras no estaba: de vuelta a la sala, cuando acabe de cargar lo que hubiera
            const solo = red.modo === 'pais', escenas = solo ? 1 : red.ruta.length * 2 + 1;
            if (!n || n > escenas) { if (n) red.terminar(); carga.then(() => { if (red === propia) acabarViaje(); }); return; }
            ponerRuta(red.modo, red.nivel, red.ruta); enViaje(true); dispositivos = red.dispositivos; puestos = red.puestos.slice(); chispas = [...suyas]; if (!solo) parada = Math.min(arenas.length - 1, (n - 1) >> 1);
            if (solo) jugar(); else if (n === escenas) premiar(); else if (n % 2) viajar(); else jugar();
          },
          alCaer(motivo) {
            if (motivo === 'Reconectando…') { if (red === propia) avisarCorte(motivo); return; }
            avisarCorte('');
            if (red !== propia) return; red = null;
            if (modo && motivo === 'ocupada' && ++intentos < 5) { if (modo === 'crear') unir(codigoNuevo(), 'crear'); else rapida(c); return; }
            if (caja.isConnected) { inicio(motivo === 'ocupada' ? 'No se pudo abrir la sala. Intenta de nuevo.' : motivo); return; }
            dispositivos = SIN_CONTROLES; ctx.hud.aviso(motivo, 3); setTimeout(() => { terminarTodo(); salir(); }, 2200);
          }
        });
        red = propia;
      }
      function inicio(error = '') {
        antes = [false, false, false, false]; caja.replaceChildren();
        nodo('h2', '', caja, 'Jugar en línea'); nodo('p', error ? 'error' : '', caja, error || 'Partida rápida te junta con quien esté conectado. Para jugar con tus amigos, crea una sala y comparte el código.');
        const fila = nodo('div', 'fila', caja), b = nodo('button', '', fila, 'Partida rápida'); b.addEventListener('click', () => { audio.arrancar(); intentos = 0; rapida(); });
        const cs = nodo('button', 'segundo', fila, 'Crear sala'); cs.addEventListener('click', () => { audio.arrancar(); intentos = 0; unir(codigoNuevo(), 'crear'); });
        const f = nodo('form', 'entrar', fila), c = nodo('input', '', f); c.maxLength = 4; c.placeholder = 'CÓDIGO'; c.autocomplete = 'off'; c.setAttribute('aria-label', 'Código de la sala');
        const e = nodo('button', 'segundo', f, 'Entrar');
        c.addEventListener('input', () => { c.value = c.value.toUpperCase().replace(/[^A-Z]/g, ''); });
        f.addEventListener('submit', (ev) => { ev.preventDefault(); if (c.value.length === 4) { audio.arrancar(); unir(c.value, ''); } else c.focus(); });
        const v = nodo('button', 'segundo', caja, 'Volver a la portada'); v.dataset.volver = ''; v.addEventListener('click', volver); b.focus();
      }
      const pintar = () => conFoco(caja, dibujar);
      function dibujar() {
        caja.replaceChildren(); history.replaceState(null, '', `?sala=${red.codigo}`);
        const cab = nodo('div', 'codigo', caja); nodo('span', '', cab, 'Código de la sala'); nodo('strong', '', cab, red.codigo);
        const fila = nodo('div', 'fila puestos-sala', caja), cuantos = red.ocupados.filter(Boolean).length;
        PANDAS.forEach((p, i) => {
          const f = nodo('div', `puesto${red.ocupados[i] ? ' dentro' : ''}`, fila); f.style.setProperty('--c', p.color); nodo('strong', '', f, p.nombre);
          nodo('span', '', f, i === red.yo ? 'Tú' : red.ocupados[i] ? 'En línea' : 'Bot');
          if (red.ocupados[i] && !antes[i]) { js[i].saltar(); js[i].vel.y = 7; audio.efecto('regalo'); kit.estallido(escena, [js[i].pos.x, 1.5, 0], js[i].color, 18, 4); }
        });
        antes = [...red.ocupados];
        const jefe = red.yo === red.jefe;
        // La sala recién creada toma lo último que eligió el anfitrión. En partida rápida siempre es viaje corto con rivales tranquilos
        if (jefe && !red.publica && !propuesto) { propuesto = true; if (['modo', 'nivel', 'pais'].some((k) => red[k] !== plan[k])) red.elegir({ modo: plan.modo, nivel: plan.nivel, pais: plan.pais }); }
        if (!red.publica) decisiones(caja, red, jefe, (c) => { Object.assign(plan, c); guardarEn({ ...leerGuardado(), ...plan }); red.elegir(c); });
        ropero(caja, js, escena, pintar);
        const botones = nodo('div', 'fila pie-sala', caja);
        if (jefe) { const b = nodo('button', '', botones, red.publica ? (cuantos > 1 ? `Empezar con ${cuantos}` : 'Empezar contra bots') : rotulo(red)); b.dataset.k = 'empezar'; b.addEventListener('click', () => { b.disabled = true; red.empezar(); }); if (!caja.contains(document.activeElement)) b.focus({ preventScroll: true }); }
        const inv = nodo('button', 'segundo', botones, 'Invitar'); inv.addEventListener('click', async () => {
          try { if (matchMedia('(pointer: coarse)').matches && navigator.share) await navigator.share({ title: 'Panda Claus', text: '¡Entra a mi sala!', url: enlace() }); else { await navigator.clipboard.writeText(enlace()); inv.textContent = 'Enlace copiado'; } } catch (e) { if (e.name !== 'AbortError') nota.textContent = enlace(); }
        });
        const v = nodo('button', 'segundo', botones, 'Salir'); v.dataset.volver = ''; v.dataset.k = 'salir'; v.addEventListener('click', volver); inv.dataset.k = 'invitar';
        dicho = ''; nota = nodo('p', 'nota', caja, red.publica ? 'Buscando jugadores… Puedes esperar o empezar contra bots.' : jefe ? 'Comparte el código o el enlace. Empieza cuando estén todos.' : `Esperando a que ${PANDAS[red.jefe].nombre} empiece el viaje.`);
      }
      if (red) pintar(); else if (codigo) unir(codigo, ''); else inicio();
      const piso = [kit.colision(0, -1, 0, 40, 1, 30)];
      return { update(dt, t) { animar(dt, t); leerMandos(dt); if (red?.inicia && nota) { const s = `¡Hay rivales! Empieza en ${Math.max(0, Math.ceil((red.inicia - performance.now()) / 1000))} s`; if (s !== dicho) nota.textContent = dicho = s; } js.forEach((j, i) => { j.modo = red?.ocupados[i] ? 'celebrar' : null; j.mover(dt, piso); }); } };
    }
  });

  // ---------- Mapamundi ----------
  const mapa = () => ({
    id: 'mapa', titulo: arenas[parada].pais, ayuda: TORNEO,
    crear(ctx) {
      const { escena, camara, kit, audio } = ctx, destino = arenas[parada];
      kit.noche(escena, { cerca: 60, lejos: 220 });
      escena.add(crearMapa(kit));
      const { update: animar } = crearEscenaMapa(kit, escena, arenas, parada);
      const paradas = new THREE.Group();
      arenas.forEach((a, i) => {
        const p = enMapa(a.lugar, 0.3), c = i < parada ? '#2ee87a' : i === parada ? '#ff5a64' : '#f5f5f2';
        const marca = kit.caja(0.22, i === parada ? 1.1 : 0.5, 0.22, c, { emisivo: c, intensidad: 0.9 }); marca.position.copy(p); paradas.add(marca);
        const l = kit.letrero(a.pais, { ancho: 2.2, alto: 0.5, color: c }); const [ox, oz] = LETREROS[a.id] ?? [1.6, 0.9]; l.position.set(p.x + ox, 1.6, p.z + oz); l.rotation.x = -0.6; paradas.add(l);
      });
      kit.fusionar(paradas); escena.add(paradas);
      const nave = new THREE.Group(); nave.add(kit.trineo()); nave.scale.setScalar(0.5); escena.add(nave);
      const aves = ['#2b5fe3', '#2b5fe3'].map((c, i) => { const v = kit.paraba(c); v.position.set(i ? 0.6 : -0.6, 0.4, 3); nave.add(v); return v; });
      const a = enMapa(parada ? arenas[parada - 1].lugar : [-63, -18], 1), b = enMapa(destino.lugar, 1);
      const p = new THREE.Vector3(), q = new THREE.Vector3(), mira = a.clone();
      const punto = (k, o) => { o.lerpVectors(a, b, k); o.y += Math.sin(k * Math.PI) * 2.4 + 0.5; return o; };
      audio.musica('vuelo'); limpiar();
      const t0 = nodo('div', 'tarjeta', raiz); nodo('strong', '', t0, `Parada ${parada + 1} de ${arenas.length}: ${destino.pais}`); nodo('span', '', t0, destino.dato);
      marcador(raiz);
      let fin = false;
      return { update(dt, t) {
        animar(dt, t);
        dispositivos.leer();
        const k = Math.min(1, Math.max(0, (t - 1.2) / 3)), s = k * k * (3 - 2 * k);
        punto(s, p); punto(Math.min(1, s + 0.02), q); nave.position.copy(p); if (s < 0.97) { q.y = p.y + (q.y - p.y) * 0.6; nave.lookAt(q); }
        aves.forEach((v, i) => v.userData.alas(t + i));
        mira.lerp(p, 1 - Math.exp(-dt * 4));
        camara.position.set(mira.x * 0.82, 11 - s * 2, mira.z * 0.6 + 10.5 - s * 2); camara.lookAt(mira.x, 0, mira.z);
        if (!fin && (t > 7.5 || (t > 1.5 && algunoAprieta()))) { fin = true; limpiar(); ctx.completar(); }
      } };
    }
  });

  function marcador(padre) {
    const m = nodo('div', 'marcador', padre);
    PANDAS.forEach((p, i) => { const f = nodo('div', 'marca', m); f.style.setProperty('--c', p.color); nodo('span', '', f, nombreDe(i)); nodo('b', '', f, `${chispas[i]}`); });
    return m;
  }

  // ---------- Arena ----------
  const partida = (def) => ({
    id: def.id, titulo: def.titulo, ayuda: comoJugar(def),
    crear(base) {
      const { escena, camara, kit, audio, hud } = base;
      // Si el tema del país todavía no existe en audio.js, suena uno que sí
      const poner = (tema) => { try { audio.musica(tema); } catch { audio.musica(RESERVA[tema] ?? 'azotea'); } };
      const jugadores = PANDAS.map((_, i) => new Luchador(i, { humano: i < puestos.length && !puestos[i].bot, escena, prenda: prendaDe(i) }));
      const mayor = Math.max(...chispas);
      if (mayor > 0) jugadores.forEach((j, i) => { if (chispas[i] === mayor) j.panda.ponerTraje(true); });
      let fase = 'reglas', reloj = def.segundos, cuenta = 3.2, ultimo = 4, espera = 0;
      const flotantes = [], guias = new Map(), v = new THREE.Vector3(), centro = new THREE.Vector3(), meta = new THREE.Vector3(); let primera = true, tabla = null;
      // La guía dice qué hacer ahora. Una sola persona frente a la pantalla la ve grande; si hay más, cada una en su ficha
      const mio = red ? puestos.findIndex((d) => d.tu) : 0, sola = !!red || puestos.length === 1;
      function guia(texto, i) { for (const n of i == null ? [0, 1, 2, 3] : [i]) if (guias.get(n) !== texto) { guias.set(n, texto); pintarGuia(n); } }
      function pintarGuia(n) {
        if (!tabla?.isConnected || !puestos[n] || puestos[n].bot || (red && n !== mio)) return;
        const donde = sola ? tabla : tabla.children[n]; let e = donde.querySelector('.guia-juego'); e ??= nodo('div', 'guia-juego', donde); e.textContent = guias.get(n) ?? ''; e.hidden = !e.textContent;
      }
      const ctx = { ...base, jugadores, nivel: nivelActual, get jugado() { return def.segundos - reloj; }, guia, verMarca: (i) => (red ? !!puestos[i]?.tu : !!puestos[i] && !puestos[i].bot), colisiones: [], terminar() { if (fase === 'juego') acabar(); },
        separar() {
          for (let i = 0; i < 4; i++) for (let k = i + 1; k < 4; k++) {
            const a = jugadores[i], b = jugadores[k], dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d = Math.hypot(dx, dz) || 0.01, m = a.radio + b.radio;
            if (d >= m || Math.abs(a.pos.y - b.pos.y) > 1.5) continue;
            const e = ((m - d) / 2) / d; a.pos.x -= dx * e; a.pos.z -= dz * e; b.pos.x += dx * e; b.pos.z += dz * e;
          }
        },
        camaraGrupo(dt, { angulo = 0, altura = 0.8, distancia = 1.25, min = 13, max = 30, centro: fijo = null } = {}) {
          let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
          for (const j of jugadores) { x0 = Math.min(x0, j.pos.x); x1 = Math.max(x1, j.pos.x); z0 = Math.min(z0, j.pos.z); z1 = Math.max(z1, j.pos.z); }
          meta.set((x0 + x1) / 2, 0.8, (z0 + z1) / 2); if (fijo) meta.lerp(v.set(...fijo), 0.6);
          let d = Math.max(min, Math.min(max, Math.max((x1 - x0) / Math.max(1, camara.aspect * 0.75), (z1 - z0) * 1.15) * distancia + 7)), k = primera ? 1 : 1 - Math.exp(-dt * 3);
          centro.lerp(meta, k);
          // Pantalla vertical: se aleja lo necesario para que los cuatro quepan de lado a lado
          if (camara.aspect < 1) { const ancho = Math.tan((camara.fov * Math.PI) / 360) * camara.aspect; for (const j of jugadores) d = Math.max(d, Math.min(80, (Math.abs(j.pos.x - centro.x) + 1.6) / ancho + (j.pos.z - centro.z) * Math.cos(altura))); }
          v.set(centro.x + Math.sin(angulo) * d * Math.cos(altura), centro.y + Math.sin(altura) * d, centro.z + Math.cos(angulo) * d * Math.cos(altura));
          camara.position.lerp(v, k); camara.lookAt(centro); primera = false;
        },
        flotante(texto, pos, color = '#f5f5f2') { const e = nodo('div', 'flotante', raiz, texto); e.style.color = color; flotantes.push({ e, p: new THREE.Vector3().copy(pos).setY(pos.y + 2.2), t: 0 }); }
      };
      if (red) red.vigia = () => jugadores;
      limpiar();
      const nivel = def.crear(ctx);
      poner(def.musica ?? 'azotea');

      const reglas = nodo('div', 'reglas', raiz);
      nodo('h2', '', reglas, def.titulo); nodo('p', '', reglas, def.regla);
      // Los controles salen con las teclas de cada persona; en línea, con las tuyas
      const personas = puestos.map((d, i) => ({ ...PANDAS[i], i, teclas: d.teclas, bot: d.bot, tu: d.tu })).filter((d) => !d.bot && (!red || d.tu));
      cuerpo(reglas, comoJugar(def), personas.length ? personas : null);
      const tecla = [...new Set(personas.map((d) => nombreTecla(d.teclas.a)[0]))].join(' o ') || 'el primer botón';
      const cs = red ? nodo('div', 'fila', reglas) : null, listos = new Set(), vistos = [], quien = [];
      if (red) puestos.forEach((d, i) => { const f = nodo('div', 'puesto dentro', cs); f.style.setProperty('--c', PANDAS[i].color); nodo('strong', '', f, PANDAS[i].nombre); quien[i] = nodo('span', '', f, d.tu ? 'Tú' : d.bot ? 'Bot' : d.nombre); vistos[i] = nodo('em', '', f, ''); });
      const pista = nodo('p', 'listo', reglas, `Aprieta ${tecla} para empezar`); let dicho = '';
      let cifras = [], botones = null;

      function empezar() {
        fase = 'cuenta'; reglas.remove(); rotularBotones(def);
        tabla = nodo('div', 'marcador', raiz);
        cifras = jugadores.map((j) => { const f = nodo('div', 'marca', tabla); f.style.setProperty('--c', j.color); nodo('span', '', f, nombreDe(j.i)); return nodo('b', '', f, '0'); });
        for (const n of guias.keys()) pintarGuia(n);
      }
      function acabar() {
        fase = 'fin'; espera = 1.6; hud.reloj(null); audio.efecto('campana'); hud.aviso('¡Tiempo!', 1.4);
      }
      function resultados() {
        fase = 'resultados'; tabla.remove();
        const orden = clasificar(jugadores, 'puntos');
        orden.forEach(({ j, lugar }) => { chispas[j.i] += PREMIO[lugar]; j.modo = lugar === 0 ? 'celebrar' : null; });
        const mio = (i) => (red ? !!puestos[i]?.tu : i < puestos.length), premios = [];
        if (orden.some(({ j, lugar }) => !lugar && mio(j.i))) { const x = premiarCon('recuerdos', RECUERDOS.find((q) => q.id === def.id)); if (x) premios.push(x.nombre); }
        if (modoActual === 'completo' && parada === RUTA.length - 1 && !avance.gorroClaus && chispas.some((c, i) => c === Math.max(...chispas) && mio(i))) { avance.gorroClaus = true; premios.push('gorro de Panda Claus'); }
        if (premios.length) guardar();
        evaluarLogros();
        audio.efecto('exito');
        const solo = modoActual === 'pais', mejores = jugadores.filter((j) => (red ? puestos[j.i]?.tu : j.humano)).map((j) => Math.floor(j.puntos)), record = mejores.length && Math.max(...mejores) > 0 && anotarMarca(def.id, Math.max(...mejores));
        const r = nodo('div', `reglas${solo && !red ? ' resultado-pais' : ''}`, raiz); nodo('h2', '', r, tituloGanador(orden, def.pais));
        if (record) nodo('p', 'listo', r, `Nueva mejor marca: ${Math.max(...mejores)}`);
        if (premios.length) nodo('p', 'listo', r, `Nuevo en tu oficina: ${premios.join(' y ')}`);
        for (const { j, lugar } of orden) { const f = nodo('div', 'renglon', r); f.style.setProperty('--c', j.color); nodo('b', '', f, `${lugar + 1}.`); nodo('strong', '', f, j.nombre); nodo('span', '', f, `${Math.floor(j.puntos)} ${Math.floor(j.puntos) === 1 ? 'punto' : 'puntos'}`); nodo('em', '', f, solo ? '' : `+${PREMIO[lugar]}, van ${chispas[j.i]} chispas`); }
        if (!solo) nodo('p', '', r, parada + 1 < arenas.length ? `Sigue ${arenas[parada + 1].pais}, parada ${parada + 2} de ${arenas.length}.` : 'Era la última parada. ¡Al podio!');
        if (solo && !red) {
          const pie = nodo('div', 'fila pie-sala', r), otra = nodo('button', '', pie, 'Otra vez'), elegir = nodo('button', 'segundo', pie, 'Elegir otro'); elegir.dataset.volver = '';
          otra.disabled = elegir.disabled = true; botones = [otra, elegir];
          [otra, elegir].forEach((b, i) => b.addEventListener('click', () => { if (fase !== 'resultados') return; fase = 'listo'; repetir = !i; limpiar(); base.completar(); }));
        } else nodo('p', 'listo', r, `Aprieta ${tecla} para seguir`);
        espera = 1.2;
      }

      return {
        dispose() { nivel.dispose?.(); rotularBotones(); if (red) red.vigia = null; },
        update(dt, t) {
          dispositivos.leer(); if (botones) leerMandos(dt);
          if (red) for (const j of jugadores) { // un bot reemplaza al que se fue, y le devuelve el puesto si vuelve
            j.humano = !!puestos[j.i] && !puestos[j.i].bot;
            const s = puestos[j.i]?.tu ? 'Tú' : j.humano ? 'En línea' : 'Bot'; if (fase === 'reglas' && quien[j.i].textContent !== s) quien[j.i].textContent = s;
          }
          jugadores.forEach((j) => j.cero());
          const jugando = fase === 'juego';
          if (jugando) for (const j of jugadores) { if (j.humano) Object.assign(j.mando, puestos[j.i].estado); else nivel.pensar(j, dt, t); }
          nivel.update(dt, t, jugando);
          if (fase === 'reglas') {
            // En línea nadie puede dejar trabada la sala: las reglas pasan solas
            if (red) { const s = `Empieza en ${Math.max(0, Math.ceil(ESPERA_REGLAS - t))} s. Aprieta ${tecla} si ya estás listo`; if (s !== dicho) pista.textContent = dicho = s; }
            // En línea empieza cuando todos dicen que están listos, para que nadie le quite las reglas a otro
            if (red && t > 0.6) puestos.forEach((d, i) => { if (!d.bot && d.estado?.a && !listos.has(i)) { listos.add(i); vistos[i].textContent = 'Listo'; audio.efecto('moneda'); } });
            if (red ? t > ESPERA_REGLAS || puestos.every((d, i) => d.bot || listos.has(i)) : t > 0.6 && algunoAprieta()) empezar();
          }
          else if (fase === 'cuenta') {
            cuenta -= dt; const n = Math.ceil(cuenta);
            if (n !== ultimo) { ultimo = n; if (n > 0) { hud.aviso(`${n}`, 0.8); audio.efecto('moneda'); } }
            if (cuenta <= 0) { fase = 'juego'; hud.aviso('¡Ya!', 0.8); audio.efecto('regalo'); }
          } else if (jugando) {
            reloj -= dt; hud.reloj(`${Math.max(0, Math.ceil(reloj))}`);
            jugadores.forEach((j, i) => { const s = `${Math.floor(j.puntos)}`; if (cifras[i].textContent !== s) cifras[i].textContent = s; });
            if (reloj <= 0) acabar();
          } else if (fase === 'fin') { espera -= dt; if (espera <= 0) resultados(); }
          else if (fase === 'resultados') {
            espera -= dt;
            if (botones) { if (espera <= 0 && botones[0].disabled) { botones.forEach((b) => { b.disabled = false; }); botones[0].focus({ preventScroll: true }); } }
            else if ((espera <= 0 && algunoAprieta()) || (red && espera < -8)) { fase = 'listo'; limpiar(); base.completar(); }
          }
          for (let i = flotantes.length - 1; i >= 0; i--) {
            const f = flotantes[i]; f.t += dt; f.p.y += dt * 1.3; v.copy(f.p).project(camara);
            f.e.style.transform = `translate(${((v.x + 1) / 2) * innerWidth}px, ${((1 - v.y) / 2) * innerHeight}px) translate(-50%, -50%)`; f.e.style.opacity = `${1 - f.t}`;
            if (f.t >= 1) { f.e.remove(); flotantes.splice(i, 1); }
          }
        }
      };
    }
  });

  // ---------- Podio ----------
  const podio = {
    id: 'podio', titulo: 'El nuevo Panda Claus',
    crear(ctx) {
      const { escena, camara, kit, audio } = ctx;
      const { update: animar } = crearEscenaPodio(kit, escena);
      const total = PANDAS.map((p, i) => ({ i, puntos: chispas[i] })), orden = clasificar(total, 'puntos');
      const X = [0, -3.2, 3.2, 6.4], H = [2.2, 1.5, 1, 0.5], cajas = [kit.colision(0, -1, 0, 44, 1, 30)];
      const js = orden.map(({ j: { i }, lugar }, n) => {
        const h = H[lugar]; escena.add(kit.caja(2.6, h, 2.4, ['#ffc53d', '#cfd8e0', '#c08a55', '#64717f'][lugar], { x: X[n] })); cajas.push(kit.colision(X[n], 0, 0, 2.6, h, 2.4));
        const j = new Luchador(i, { humano: true, escena, prenda: prendaDe(i) }); j.poner(X[n], h, 0, 0); if (!lugar) j.panda.ponerTraje(true); j.modo = lugar === 3 ? null : 'celebrar'; return j;
      });
      audio.musica('vuelo'); audio.efecto('exito');
      limpiar(); const r = nodo('div', 'tarjeta', raiz);
      nodo('strong', '', r, `${orden.filter((o) => !o.lugar).map((o) => PANDAS[o.j.i].nombre).join(' y ')}: Panda Claus de este año`);
      nodo('span', '', r, `La Navidad del mundo quedó a salvo. Aprieta ${nombreTecla((puestos.find((d) => d.tu) ?? puestos[0])?.teclas?.a ?? 'Espacio')[0]} para volver.`); marcador(raiz);
      let prox = 0, fin = false;
      return { update(dt, t) {
        animar(dt, t);
        dispositivos.leer(); js.forEach((j) => j.mover(dt, cajas));
        const a = Math.sin(t * 0.3) * 0.3; camara.position.set(1.4 + Math.sin(a) * 12, 4.2, Math.cos(a) * 12); camara.lookAt(1.4, 2.6, 0);
        if (t > prox) { prox = t + 2.8; audio.efecto('cohete'); }
        if (!fin && ((t > 3 && algunoAprieta()) || (red && t > 20))) { fin = true; ctx.completar(); }
      } };
    }
  };

  // En línea, cada escena espera a que todos la carguen y toma las chispas del anfitrión
  const ir = (def, op) => { const r = red, turno = r?.turno; carga = abrir(def, r ? { ...op, enLinea: { cortar: r.cortar, sembrar: r.sembrar, correr: r.correr, get cerrada() { return r.cerrada; }, async lista() { await r.lista(chispas, turno); if (r.chispas) chispas = [...r.chispas]; } } } : op); };
  const acabarViaje = () => { if (!red) { limpiar(); aLaSala(); return; } enViaje(false); red.terminar(); limpiar(); dispositivos = SIN_CONTROLES; abrir(salaEnLinea(), { etiqueta: 'Otra vuelta', breve: true, seguir() {} }); };
  const premiar = () => ir(podio, { etiqueta: 'Fin del viaje', seguir: acabarViaje });
  const jugar = () => ir(partida(arenas[parada]), { etiqueta: arenas[parada].pais, seguir: () => {
    if (modoActual === 'pais') { if (red) acabarViaje(); else if (repetir) { chispas = [0, 0, 0, 0]; jugar(); } else aLaSala(); return; }
    parada++; parada < arenas.length ? viajar() : premiar();
  } });
  const viajar = () => ir(mapa(), { etiqueta: `Parada ${parada + 1} de ${arenas.length}`, breve: true, seguir: jugar });

  async function cargarArenas(ids) { for (const id of ids) { const m = modulos[`./arenas/${id}.js`]; if (m && !todas.has(id)) todas.set(id, (await m()).default); } }
  return {
    cerrar: terminarTodo,
    async enLinea(codigo = null) { terminarTodo(); recordarPlan(); await cargarArenas(RUTA); abrir(salaEnLinea(codigo), { etiqueta: 'Hasta 4 pantallas', breve: true, seguir() {} }); },
    // solo: id de una arena para probarla directo, con un humano en el teclado 1. &nivel-rival=0|1|2 elige los bots
    async empezar(solo = null) {
      terminarTodo(); dispositivos = crearDispositivos(); puestos = []; recordarPlan();
      if (!solo) { await cargarArenas(RUTA); aLaSala(); return; }
      if (!RUTA.includes(solo)) { terminarTodo(); salir(); return; }
      await cargarArenas([solo]); const q = new URLSearchParams(location.search), nivel = +q.get('nivel-rival');
      puestos = [dispositivos.lista[0]]; puestos[0].bot = q.has('bots');
      ponerRuta('viaje', [0, 1, 2].includes(nivel) ? nivel : 0, [solo]); abrir(partida(arenas[0]), { etiqueta: arenas[0].pais, seguir: () => { terminarTodo(); salir(); } });
    }
  };
}
