import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { leerPagina } from './historia.js';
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
import './estilo.css';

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
compositor.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), 0.1, 0.3, 1));
compositor.addPass(new OutputPass());

let nitidez = 1; // baja sola si el equipo no llega a 48 cuadros por segundo
function medir() {
  const w = innerWidth, h = innerHeight, px = Math.min(devicePixelRatio, 1.5) * nitidez;
  render.setPixelRatio(px); render.setSize(w, h, false);
  compositor.setPixelRatio(px); compositor.setSize(w, h);
  camara.aspect = w / h; camara.updateProjectionMatrix();
}
addEventListener('resize', medir); medir();

const input = crearInput(lienzo), audio = crearAudio(), hud = crearHud(input, audio);
const ayuda = crearAyuda();
const nuevoEstado = () => ({ regalos: 0, piezas: 0, errores: 0 });
let estado = nuevoEstado(), respaldo = { ...estado };
const sinLibro = /[?&]nivel=/.test(location.search) && !/[?&]libro/.test(location.search); // ?nivel=N va directo al juego; ?nivel=N&libro muestra la página
let nivelAyuda = null, nivel = null, escena = null, kit = null, indice = -1, t = 0, cambiando = false, pausa = false, red = null;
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

// Historia: un capítulo tras otro. Al pasar el último se vuelve a la portada.
async function cargar(i, reintento = false) {
  if (cambiando) return;
  if (reintento) estado = { ...respaldo }; else respaldo = { ...estado };
  if (!NIVELES[i]) { volverAPortada(); return; }
  cambiando = true;
  const def = (await NIVELES[i]()).default;
  cambiando = false; indice = i;
  abrir(def, { etiqueta: `Capítulo ${i + 1}  ${def.hora ?? ''}`, seguir: () => cargar(i + 1), reintento, pagina: reintento || sinLibro ? null : () => leerPagina(i, def.titulo, def.hora ?? '') });
}

async function volverAPortada() {
  cambiando = true; indice = -1; red = null; torneo.cerrar();
  hud.cortina(true); await espera(450);
  liberar(); document.querySelectorAll('.pantalla').forEach((p) => p.classList.add('oculto'));
  audio.musica(null); mostrarPortada(); hud.cortina(false); cambiando = false;
}

// Abre cualquier escena jugable: capítulos, sala, mapa o minijuegos
async function abrir(def, { etiqueta = '', seguir, reintento = false, breve = false, pagina = null, enLinea = null }) {
  // En Vuelta al Mundo la partida puede empezar mientras todavía se abre la sala: se espera el turno
  while ((enLinea || breve) && cambiando) { await espera(40); if (enLinea?.cerrada) return; }
  if (cambiando) return;
  cambiando = true; red?.cortar();
  hud.cortina(true); await espera(450);
  if (enLinea?.cerrada) return;
  liberar();
  document.querySelectorAll('.pantalla').forEach((p) => p.classList.add('oculto'));
  if (pagina) await pagina();
  $('capitulo').firstElementChild.textContent = etiqueta;
  $('capitulo').lastElementChild.textContent = def.titulo;
  $('capitulo').classList.remove('oculto');
  escena = new THREE.Scene(); kit = crearKit(); t = 0;
  camara.fov = 58; camara.up.set(0, 1, 0); camara.updateProjectionMatrix();
  let cerrado = false;
  const una = (f) => (...a) => { if (!cerrado) { cerrado = true; f(...a); } };
  const ctx = {
    THREE, escena, camara, input, hud, audio, kit, estado, Jugador, crearPanda, crearSanta,
    completar: una(seguir), sinAyuda: () => ayuda.poner(null),
    fallar: una((motivo) => {
      estado.errores++; respaldo.errores++; audio.efecto('error');
      $('motivo').textContent = motivo ?? 'Esta vez no salió.';
      $('fallo').classList.remove('oculto'); input.bloqueado = true; $('reintentar').focus();
    })
  };
  red = enLinea; nivelAyuda = def.ayuda ?? null;
  nivel = red ? red.sembrar(() => def.crear(ctx)) : def.crear(ctx);
  pase.scene = escena;
  await espera(reintento || breve ? 500 : 1700);
  if (enLinea) {
    if (enLinea.cerrada) return;
    const aviso = setTimeout(() => { $('capitulo').firstElementChild.textContent = 'Esperando a los demás jugadores…'; }, 900);
    await enLinea.lista(); clearTimeout(aviso);
    if (enLinea.cerrada) return;
  }
  $('capitulo').classList.add('oculto');
  hud.cortina(false); cambiando = false;
  ayuda.poner(def.ayuda); if (pagina) ayuda.abrir(); // la primera vez que entras a un capítulo se abre sola
}

function mostrarPortada() { $('portada').classList.remove('oculto'); $('jugar').focus(); portada(); }

// Portada: Panda en su escritorio, el mismo modelo del artefacto
async function portada() {
  const { armarOficina } = await import('./core/oficina.js');
  if (indice !== -1) return;
  escena = new THREE.Scene(); kit = crearKit(); t = 0;
  kit.noche(escena, { luna: false, niebla: '#141a33' });
  const of = armarOficina(kit), p = crearPanda();
  p.grupo.position.copy(of.asiento); escena.add(of.grupo, p.grupo);
  const luz = new THREE.PointLight('#2ee87a', 2.2, 4); luz.position.set(-0.8, 2.6, -1.1); escena.add(luz);
  const calida = new THREE.PointLight('#ffc58a', 26, 10); calida.position.set(1.8, 3.4, 2.2); escena.add(calida);
  pase.scene = escena;
  nivel = { update(dt, t2) {
    p.mirar(Math.sin(t2 * 0.7) * 0.28); p.animar('sentado', dt);
    const a = 0.62 + Math.sin(t2 * 0.16) * 0.22;
    const lado = camara.aspect > 1 ? 1.5 : 0;
    camara.position.set(Math.sin(a) * 6.6, 3.5, Math.cos(a) * 6.6); camara.lookAt(-lado * Math.cos(a), 1.35, lado * Math.sin(a));
  } };
}

const torneo = crearTorneo({ abrir, salir: volverAPortada });
const EN_MULTI = 100; // indice mientras se juega Vuelta al Mundo
$('jugar').addEventListener('click', () => { audio.arrancar(); estado = nuevoEstado(); cargar(0); });
$('viajar').addEventListener('click', () => { if (cambiando) return; audio.arrancar(); indice = EN_MULTI; torneo.empezar(); });
$('en-linea').addEventListener('click', () => { if (cambiando) return; audio.arrancar(); indice = EN_MULTI; torneo.enLinea(); });
$('reintentar').addEventListener('click', () => cargar(indice, true));
$('seguir').addEventListener('click', () => alternarPausa());
$('como').addEventListener('click', () => ayuda.abrir(PORTADA));
$('como-pausa').addEventListener('click', () => ayuda.abrir(nivelAyuda ?? PORTADA));
$('salir').addEventListener('click', () => { pausa = false; volverAPortada(); });
function alternarPausa() { if (indice < 0 || cambiando || !$('fallo').classList.contains('oculto')) return; pausa = !pausa; $('pausa').querySelector('h2').textContent = red ? 'La partida sigue' : 'En pausa'; $('pausa').classList.toggle('oculto', !pausa); if (pausa) $('seguir').focus(); }
addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  if (e.code === 'Escape' || e.code === 'KeyP') alternarPausa();
  if (e.code === 'KeyM') hud.aviso(audio.alternarSilencio() ? 'Sonido apagado' : 'Sonido encendido', 1.2);
});
addEventListener('pointerdown', () => audio.arrancar(), { once: true });

function paso(dt) {
  input.antes();
  if (nivel && !pausa && !ayuda.abierta) { t += dt; hud.actualizar(dt); nivel?.update(dt, t); kit?.actualizar(dt); }
  input.despues();
}
// En línea los pasos llegan de la red, siempre de 1/60, y la pausa no detiene a los demás
function pasoEnLinea(dt) { t += dt; hud.actualizar(dt); nivel?.update(dt, t); kit?.actualizar(dt); }
let previo = performance.now(), suma = 0, cuadros = 0;
function vigilar(ms) {
  if (ms > 150 || cambiando || document.hidden) { suma = cuadros = 0; return; }
  suma += ms;
  if (++cuadros < 75) return;
  if (suma / cuadros > 21 && nitidez > 0.7) { nitidez -= 0.1; medir(); }
  suma = cuadros = 0;
}
render.setAnimationLoop((ahora) => {
  vigilar(ahora - previo);
  const dt = Math.min(0.05, (ahora - previo) / 1000); previo = ahora;
  if (red) { input.antes(); red.correr(dt, pasoEnLinea); input.despues(); } else paso(dt);
  if (escena) compositor.render();
});

// Atajos para pruebas: ?nivel=3 abre ese capítulo y ?arena=alaska ese minijuego. __juego.avanzar(s) simula segundos sin esperar.
const url = new URLSearchParams(location.search), pedido = +url.get('nivel'), arena = url.get('arena'), invitacion = url.get('sala')?.toUpperCase();
crearTactil();
window.__juego = {
  render, camara, input, hud, cargar, get estado() { return estado; }, get escena() { return escena; }, get nivel() { return nivel; }, get indice() { return indice; }, get listo() { return !cambiando; }, get red() { return red; },
  pintar() { compositor.render(); },
  avanzar(seg, cada) { for (let k = 0; k < seg * 60; k++) { cada?.(k); paso(1 / 60); } }
};
if (pedido) cargar(pedido - 1);
else if (arena) { indice = EN_MULTI; torneo.empezar(arena); }
else if (/^[A-Z]{4}$/.test(invitacion ?? '')) { indice = EN_MULTI; torneo.enLinea(invitacion); } else mostrarPortada();
