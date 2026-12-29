import './estilo.css';
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { leerPagina, PAGINAS } from './historia.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { crearKit } from './core/kit.js';
import { crearInput } from './core/input.js';
import { crearAudio } from './core/audio.js';
import { crearHud } from './core/hud.js';
import { crearPanda, crearSanta } from './core/personajes.js';
import { Jugador } from './core/jugador.js';
import { crearTorneo } from './multi/torneo.js';
import { crearAyuda, PORTADA } from './core/ayuda.js';
import { crearTactil } from './core/tactil.js';
import { crearCalidad } from './core/calidad.js';
import { crearMenus, listaMetas, estrellasTotales, CAPITULOS } from './core/menus.js';
import { avance, opciones, guardar, anotar, premiarCon, DIFICULTADES } from './core/avance.js';
import { PRENDAS } from './core/premios.js';
import { LOGROS, evaluarLogros } from './core/logros.js';
import crearRelevo from './core/relevo.js';

// Los niveles se cargan por número de archivo: 1-oficina.js, 2-azotea.js...
const modulos = import.meta.glob('./niveles/*.js');
const NIVELES = Object.keys(modulos).sort().map((k) => modulos[k]);

const lienzo = document.getElementById('juego');
let render;
try { render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' }); } catch (e) {
  // Sin WebGL no hay juego: se avisa en vez de dejar la pantalla negra
  document.getElementById('sin-webgl').classList.remove('oculto');
  document.getElementById('recargar').addEventListener('click', () => location.reload());
  throw e;
}
render.shadowMap.enabled = true;
render.toneMapping = THREE.ACESFilmicToneMapping;
render.toneMappingExposure = 1.02;
const camara = new THREE.PerspectiveCamera(58, 1, 0.1, 900);
const compositor = new EffectComposer(render, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
const pase = new RenderPass(new THREE.Scene(), camara);
compositor.addPass(pase);
const brillo = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.1, 0.3, 1);
compositor.addPass(brillo);
compositor.addPass(new OutputPass());

const calidad = crearCalidad({ render, compositor, brillo, camara, opciones });

const input = crearInput(lienzo, opciones), audio = crearAudio(opciones), hud = crearHud(input, audio, opciones);
const menus = crearMenus({ audio, input, alCambiar(k) {
  if (k === 'musica' || k === 'efectos' || k === 'voz') audio.mezclar();
  else if (k === 'graficos') calidad.aplicar();
  else if (k === 'avance') rotularPortada();
} });
const ayuda = crearAyuda();
const nuevoEstado = () => ({ regalos: 0, piezas: 0, errores: 0 });
let estado = nuevoEstado(), respaldo = { ...estado };
const sinLibro = /[?&]nivel=/.test(location.search) && !/[?&]libro/.test(location.search); // ?nivel=N va directo al juego; ?nivel=N&libro muestra la página
let punto = null; // último punto guardado del capítulo: { datos, estado, t }
let jugado = 0, facil = false; // segundos de juego del capítulo, sin contar diálogos ni cargas, y si en algún momento fue en Tranquila
let reintentos = 0, defActual = null;
let nivelAyuda = null, nivel = null, escena = null, kit = null, indice = -1, t = 0, cambiando = false, pausa = false, red = null, leyendo = false, porLeer = false;
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const $ = (id) => document.getElementById(id);

function liberar() {
  nivel?.dispose?.(); nivel = null; hud.limpiar(); ayuda.poner(null);
  escena?.traverse((o) => {
    o.geometry?.dispose();
    for (const m of [o.material].flat()) if (m && !m.userData.compartido) { m.map?.dispose(); m.emissiveMap?.dispose(); m.dispose(); }
  });
  escena = null;
}

// Historia: un capítulo tras otro. Al pasar el último se abre el relevo.
// modo: '' entra al capítulo, 'punto' reintenta desde el último punto guardado, 'cero' lo empieza de nuevo
async function cargar(i, modo = '') {
  if (cambiando) return;
  if (!NIVELES[i]) { volverAPortada(); return; }
  if (modo === true) modo = 'cero';
  if (modo === 'cero') punto = null;
  if (!modo) { punto = null; reintentos = 0; respaldo = { ...estado }; } else estado = { ...(punto?.estado ?? respaldo), errores: respaldo.errores };
  recordar(i);
  cambiando = true;
  let def;
  try { def = (await NIVELES[i]()).default; } catch (e) {
    console.error(e); cambiando = false; indice = i; mostrarFallo('No se pudo cargar el capítulo. Revisa tu conexión.', 'Sin conexión'); return;
  }
  cambiando = false; indice = i;
  abrir(def, {
    etiqueta: `Capítulo ${i + 1}  ${def.hora ?? ''}`, reintento: !!modo || !!punto, seguir: (r) => terminar(i, def, r),
    pagina: modo || sinLibro ? null : () => leerEnVoz(i, def)
  });
}
// La página del libro se lee en voz alta mientras está abierta
function leerEnVoz(i, def) {
  const { texto, frase } = PAGINAS[i], fin = leerPagina(i, def.titulo, def.hora ?? ''); let abierta = true;
  fin.then(() => { abierta = false; audio.callar(); });
  (async () => {
    for (const [quien, linea] of [...texto.map((x) => ['Narradora', x]), [/hijito/.test(frase) ? 'Mamá' : 'Narradora', frase]]) {
      await espera(500); if (!abierta) return; await audio.decir(quien, linea);
    }
  })();
  return fin;
}
// Guarda por dónde va la historia. Las pruebas con ?nivel=N no tocan el avance de nadie.
function recordar(i) {
  if (sinLibro) return;
  avance.abiertos = Math.max(avance.abiertos, Math.min(i + 1, NIVELES.length));
  avance.partida = { i, estado: respaldo, punto }; guardar();
}
// r: { metas: [bool, bool, bool], datos: [[nombre, valor]], regalos }
function terminar(i, def, r = {}) {
  const tiempo = jugado, logradas = r.metas ?? [];
  let nuevas = [], premio = null;
  if (!sinLibro) {
    nuevas = anotar(def.id, { metas: logradas, tiempo, regalos: r.regalos, elegible: !!def.metas && !facil });
    premio = premiarCon('prendas', PRENDAS.find((p) => p.capitulo === def.id));
    if (def.id === 'vuelo' && r.sellos >= 5) avance.pasaporte = true;
    if (i === NIVELES.length - 1) { avance.terminado = true; avance.partida = null; guardar(); } else { avance.partida = { i: i + 1, estado, punto: null }; avance.abiertos = Math.max(avance.abiertos, i + 2); guardar(); }
    evaluarLogros();
  }
  if (!def.metas) { cargar(i + 1); return; }
  input.bloqueado = true; hud.guia(null); hud.interaccion(null);
  const final = i === NIVELES.length - 1;
  const relevo = () => iniciarRelevo();
  menus.resultado({ n: i, titulo: def.titulo, metas: def.metas, logradas, nuevas, tiempo, facil, datos: [...(r.datos ?? []), ...(premio ? [['Prenda nueva', premio.nombre]] : [])], seguir: () => final && !avance.relevoVisto ? relevo() : cargar(i + 1), repetir: () => cargar(i, 'cero'), ...(final ? { relevo } : {}) });
}

async function iniciarRelevo() {
  avance.relevoVisto = true; guardar();
  let ocultar = () => {};
  await abrir({ titulo: 'El relevo', crear: (ctx) => crearRelevo(ctx) }, {
    etiqueta: '25 de diciembre', breve: true,
    seguir: () => { ocultar?.(); menus.finRelevo({ jugar: () => { indice = EN_MULTI; torneo.empezar(); }, portada: volverAPortada }); }
  });
  ocultar = menus.saltarRelevo(() => nivel?.saltar?.());
}
// Sigue la partida guardada, incluso a mitad de un capítulo
function continuar() {
  const p = avance.partida; if (!p) { estado = nuevoEstado(); cargar(0); return; }
  estado = { ...nuevoEstado(), ...p.estado }; respaldo = { ...estado }; reintentos = 0;
  if (p.punto?.datos) { punto = p.punto; cargar(p.i, 'punto'); } else cargar(p.i);
}

async function volverAPortada() {
  cambiando = true; indice = -1; red = null; torneo.cerrar();
  hud.cortina(true); await espera(450);
  liberar(); document.querySelectorAll('.pantalla').forEach((p) => p.classList.add('oculto'));
  audio.musica(null); audio.bajar(false); mostrarPortada(); hud.cortina(false); cambiando = false;
}

// Abre cualquier escena jugable: capítulos, sala, mapa o minijuegos
async function abrir(def, { etiqueta = '', seguir, reintento = false, breve = false, pagina = null, enLinea = null }) {
  // En Vuelta al Mundo la partida puede empezar mientras todavía se abre la sala: se espera el turno
  while ((enLinea || breve) && cambiando) { await espera(40); if (enLinea?.cerrada) return; }
  if (cambiando) return;
  cambiando = true; red?.cortar();
  hud.cortina(true); await espera(450);
  if (enLinea?.cerrada) return;
  liberar(); audio.bajar(false);
  document.querySelectorAll('.pantalla').forEach((p) => p.classList.add('oculto'));
  if (pagina) await pagina();
  $('capitulo').firstElementChild.textContent = etiqueta;
  $('capitulo').lastElementChild.textContent = def.titulo;
  $('capitulo').classList.remove('oculto');
  escena = new THREE.Scene(); kit = crearKit(); t = 0;
  camara.fov = 58; camara.up.set(0, 1, 0); camara.updateProjectionMatrix();
  let cerrado = false;
  const una = (f) => (...a) => { if (!cerrado) { cerrado = true; f(...a); } };
  jugado = punto?.t ?? 0; facil = !!punto?.facil;
  const ctx = {
    THREE, escena, camara, input, hud, audio, kit, estado, Jugador, crearPanda, crearSanta,
    completar: una(seguir), sinAyuda: () => ayuda.poner(null),
    fallar: una((motivo) => { estado.errores++; respaldo.errores++; reintentos++; audio.efecto('error'); mostrarFallo(motivo); }),
    reintento, punto: punto?.datos ?? null, get dificultad() { return DIFICULTADES[opciones.dificultad]; },
    // Desde aquí se sigue si el jugador pierde o cierra el juego. "datos" tiene que poder escribirse como JSON.
    guardarPunto(datos) { punto = { datos, estado: { ...estado }, t: jugado, facil }; recordar(indice); }
  };
  red = enLinea; defActual = def; nivelAyuda = def.ayuda ? { ...def.ayuda, metas: def.metas, ganadas: () => avance.marcas[def.id]?.metas ?? [] } : null;
  if (pagina) { porLeer = leyendo = true; audio.bajar(true); }
  nivel = red ? red.sembrar(() => def.crear(ctx)) : def.crear(ctx);
  pase.scene = escena; calidad.poner(escena);
  await espera(reintento || breve ? 500 : 1700);
  if (enLinea) {
    if (enLinea.cerrada) return;
    const aviso = setTimeout(() => { $('capitulo').firstElementChild.textContent = 'Esperando a los demás jugadores…'; }, 900);
    await enLinea.lista(); clearTimeout(aviso);
    if (enLinea.cerrada) return;
  }
  $('capitulo').classList.add('oculto');
  hud.cortina(false); cambiando = false;
  ayuda.poner(nivelAyuda); if (pagina) ayuda.abrir(); porLeer = false; // la primera vez que entras a un capítulo se abre sola
}

function mostrarPortada() { $('portada').classList.remove('oculto'); rotularPortada(); $('jugar').focus(); portada(); }
function rotularPortada() {
  const p = avance.partida, c = p && CAPITULOS[p.i], n = estrellasTotales();
  $('jugar-texto').textContent = p ? 'Continuar' : avance.terminado ? 'Jugar de nuevo' : 'Empezar la guardia';
  $('jugar-detalle').textContent = p ? `Capítulo ${p.i + 1}: ${c.titulo}` : 'La historia, en 5 capítulos';
  $('logros-detalle').textContent = `${avance.logros.length} de ${LOGROS.length}`;
  $('elegir-detalle').textContent = n ? `${n} de 12 estrellas` : '';
  $('elegir').classList.toggle('oculto', avance.abiertos < 2 && !n);
}

// Portada: Panda en su escritorio, el mismo modelo del artefacto
async function portada() {
  const { armarOficina } = await import('./core/oficina.js');
  if (indice !== -1) return;
  escena = new THREE.Scene(); kit = crearKit(); t = 0;
  kit.noche(escena, { luna: false, niebla: '#141a33' });
  const of = armarOficina(kit, { recuerdos: avance.recuerdos, gorroClaus: avance.gorroClaus, trofeoPlatino: avance.logros.includes('platino') }), p = crearPanda({ prenda: avance.prenda });
  p.grupo.position.copy(of.asiento); escena.add(of.grupo, p.grupo);
  const luz = new THREE.PointLight('#2ee87a', 2.2, 4); luz.position.set(-0.8, 2.6, -1.1); escena.add(luz);
  const calida = new THREE.PointLight('#ffc58a', 26, 10); calida.position.set(1.8, 3.4, 2.2); escena.add(calida);
  pase.scene = escena; calidad.poner(escena);
  nivel = { update(dt, t2) {
    p.mirar(Math.sin(t2 * 0.7) * 0.28); p.animar('sentado', dt);
    const a = 0.62 + Math.sin(t2 * 0.16) * 0.22;
    const lado = camara.aspect > 1 ? 1.5 : 0;
    camara.position.set(Math.sin(a) * 6.6, 3.5, Math.cos(a) * 6.6); camara.lookAt(-lado * Math.cos(a), 1.35, lado * Math.sin(a));
  } };
}

const torneo = crearTorneo({ abrir, salir: volverAPortada });
const EN_MULTI = 100; // indice mientras se juega Vuelta al Mundo
const alMenu = (id, f) => $(id).addEventListener('click', () => { if (cambiando) return; audio.arrancar(); input.limpiar(); f(); });
alMenu('jugar', continuar);
alMenu('elegir', () => menus.capitulos((i) => {
  estado = nuevoEstado(); if (i > 2) estado.regalos = avance.marcas.vuelo?.regalos ?? 0; if (i > 1) estado.piezas = 5;
  cargar(i);
}));
alMenu('viajar', () => { indice = EN_MULTI; torneo.empezar(); });
alMenu('en-linea', () => { indice = EN_MULTI; torneo.enLinea(); });
alMenu('abrir-opciones', () => menus.opciones());
alMenu('opciones-pausa', () => menus.opciones(true));
alMenu('como', () => ayuda.abrir(PORTADA));
alMenu('ver-logros', () => menus.logros());
alMenu('como-pausa', () => ayuda.abrir(nivelAyuda ?? PORTADA));
alMenu('seguir', () => ponerPausa(false));
alMenu('repetir', () => { ponerPausa(false); cargar(indice, 'cero'); });
alMenu('salir', () => { ponerPausa(false); volverAPortada(); });
alMenu('reintentar', () => cargar(indice, 'punto'));
alMenu('de-cero', () => cargar(indice, 'cero'));
alMenu('bajar', () => { opciones.dificultad = 'tranquila'; guardar(); cargar(indice, 'punto'); });
alMenu('fallo-salir', volverAPortada);

function mostrarFallo(motivo, titulo = 'Otra vez') {
  $('fallo-titulo').textContent = titulo; $('motivo').textContent = motivo ?? 'Esta vez no salió.';
  $('reintentar').textContent = punto ? 'Seguir desde el último punto' : 'Reintentar';
  $('de-cero').classList.toggle('oculto', !punto);
  const ofrecer = reintentos > 1 && opciones.dificultad !== 'tranquila';
  $('bajar').classList.toggle('oculto', !ofrecer); $('fallo-pista').textContent = ofrecer ? 'En Tranquila tienes más tiempo y los golpes duelen menos.' : '';
  $('fallo').classList.remove('oculto'); input.bloqueado = true; $('reintentar').focus();
}
const enHistoria = () => indice >= 0 && indice < EN_MULTI;
const sePuedePausar = () => indice >= 0 && !cambiando && ['fallo', 'resultado'].every((id) => $(id).classList.contains('oculto'));
function ponerPausa(si) {
  if (pausa === si) return; pausa = si; audio.bajar(si); input.limpiar();
  $('pausa').classList.toggle('oculto', !si); if (!si) return;
  $('pausa-titulo').textContent = red ? 'La partida sigue' : 'En pausa';
  $('repetir').classList.toggle('oculto', !enHistoria()); $('pausa-objetivo').textContent = enHistoria() ? hud.textoObjetivo : '';
  $('pausa-metas').replaceChildren(); if (enHistoria() && defActual?.metas) listaMetas($('pausa-metas'), defActual.metas, avance.marcas[defActual.id]?.metas);
  $('seguir').focus();
}
function alternarPausa() { if (pausa || (sePuedePausar() && !ayuda.abierta)) ponerPausa(!pausa); }
addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.repeat) return;
  if ((e.code === 'Escape' && performance.now() - soltado > 250) || e.code === 'KeyP') alternarPausa();
  if (e.code === 'KeyM') hud.aviso(audio.alternarSilencio() ? 'Sonido apagado' : 'Sonido encendido', 1.2);
});
// Si la persona cambia de ventana, la historia la espera. En línea no se puede detener a los demás.
let esperarAlVolver = true;
const alIrse = () => { if (esperarAlVolver && enHistoria() && sePuedePausar() && !ayuda.abierta) ponerPausa(true); };
addEventListener('blur', alIrse); document.addEventListener('visibilitychange', () => { if (document.hidden) alIrse(); });
addEventListener('pointerdown', () => audio.arrancar(), { once: true });

// El mouse se captura solo cuando sirve para mirar: nunca en menús, ventanas o páginas del libro
const VENTANAS = ['fallo', 'resultado', 'logros', 'opciones', 'capitulos', 'portada'];
function atenderMouse() {
  const camina = enHistoria() && !!nivel?.desde;
  document.body.classList.toggle('historia', enHistoria()); document.body.classList.toggle('con-camara', camina);
  input.mirar(camina && !pausa && !cambiando && !ayuda.abierta && VENTANAS.every((id) => $(id).classList.contains('oculto')));
}
// Esc suelta el mouse y el navegador no avisa de la tecla: por eso se pausa aquí
let soltado = 0;
input.alSoltarMouse = () => { soltado = performance.now(); if (sePuedePausar() && !ayuda.abierta) ponerPausa(true); };

function paso(dt) {
  input.antes();
  if (nivel && !pausa && !ayuda.abierta) {
    if (!cambiando && !hud.enDialogo) { jugado += dt; facil ||= opciones.dificultad === 'tranquila'; }
    t += dt; hud.actualizar(dt); nivel?.update(dt, t); kit?.actualizar(dt); hud.proyectar(camara, nivel?.desde);
  }
  input.despues();
}
// En línea los pasos llegan de la red, siempre de 1/60, y la pausa no detiene a los demás
function pasoEnLinea(dt) { t += dt; hud.actualizar(dt); nivel?.update(dt, t); kit?.actualizar(dt); }
let previo = performance.now(), roto = false;
render.setAnimationLoop((ahora) => {
  calidad.vigilar(ahora - previo, cambiando || document.hidden || pausa);
  const dt = Math.min(0.05, (ahora - previo) / 1000); previo = ahora;
  try {
    if (red) { input.antes(); red.correr(dt, pasoEnLinea); input.despues(); } else paso(dt);
    roto = false;
  } catch (e) {
    // Un error en un capítulo no debe dejar la pantalla congelada
    if (!roto) console.error(e); roto = true;
    if (enHistoria() && !cambiando && $('fallo').classList.contains('oculto')) { nivel = null; mostrarFallo('Algo se rompió en el capítulo. Tu avance está guardado.', 'Producción caída'); }
  }
  // Con la ayuda abierta la voz espera: si no, la primera frase se dice detrás de la ventana
  if (leyendo !== (enHistoria() && (porLeer || ayuda.abierta))) { leyendo = !leyendo; audio.bajar(leyendo || pausa); }
  atenderMouse(); menus.leerMando(dt, alternarPausa);
  if (escena) compositor.render();
});

// Atajos para pruebas: ?nivel=3 abre ese capítulo y ?arena=alaska ese minijuego. __juego.avanzar(s) simula segundos sin esperar.
const url = new URLSearchParams(location.search), pedido = +url.get('nivel'), arena = url.get('arena'), invitacion = url.get('sala')?.toUpperCase();
crearTactil(input);
window.__juego = {
  render, camara, input, hud, cargar, get estado() { return estado; }, get escena() { return escena; }, get nivel() { return nivel; }, get indice() { return indice; }, get listo() { return !cambiando; }, get jugado() { return jugado; }, get red() { return red; },
  pintar() { compositor.render(); }, calidad, avance, opciones, get punto() { return punto; },
  // Para grabar o probar sin que perder el foco pause el juego
  sinPausa() { esperarAlVolver = false; },
  avanzar(seg, cada) { for (let k = 0; k < seg * 60; k++) { cada?.(k); paso(1 / 60); } }
};
evaluarLogros(true); // un guardado previo recibe de una vez todos los logros que ya merece
if (pedido) cargar(pedido - 1);
else if (arena) { indice = EN_MULTI; torneo.empezar(arena); }
else if (/^[A-Z]{4}$/.test(invitacion ?? '')) { indice = EN_MULTI; torneo.enLinea(invitacion); } else mostrarPortada();
