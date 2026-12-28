// Ventanita "Cómo jugar". La misma para la portada, los capítulos, las salas y los minijuegos.
import './ayuda.css';
import { listaMetas } from './menus.js';

const TOQUE = matchMedia('(pointer: coarse)').matches;
const nodo = (tipo, clase, padre, texto) => { const e = document.createElement(tipo); if (clase) e.className = clase; if (texto != null) e.textContent = texto; padre?.append(e); return e; };
// En el celular las teclas son botones en pantalla
const EN_TOQUE = { 'W A S D': ['Palanca'], Shift: ['Palanca al tope'], Espacio: ['Botón verde'], E: ['Botón E'], Mouse: ['Botón Mirar'], C: ['Botón Mirar'] };
export const nombreTecla = (t) => (TOQUE ? EN_TOQUE[t] ?? [t] : t === 'W A S D' ? ['W', 'A', 'S', 'D'] : [t]);
export function ponerTeclas(padre, t) { for (const k of nombreTecla(t)) nodo('kbd', '', padre, k); }

export const PORTADA = {
  titulo: 'Cómo jugar', meta: 'Hay dos maneras de jugar: la historia, para una persona, y Vuelta al Mundo, de 1 a 4.',
  teclas: [['Moverte', 'W A S D'], ['Saltar o lanzar', 'Espacio'], ['Usar o segundo botón', 'E'], ['Correr', 'Shift'], ['Girar la cámara', 'Mouse']],
  puntos: ['Historia: 5 capítulos. Tu avance se guarda solo y sigues desde el último punto.', TOQUE ? 'La cámara te sigue sola. Mirar la apunta hacia el objetivo.' : 'La cámara sigue al mouse, sin apretar nada. Con C apunta hacia el objetivo y con Esc pausas.', 'Vuelta al Mundo: un minijuego por país en esta pantalla, con teclado o mandos.', 'Jugar en línea: lo mismo, cada quien desde su computadora o celular.']
};
export const TORNEO = {
  titulo: 'Vuelta al Mundo', meta: 'Un minijuego en cada país. Gana quien junte más chispas al final del viaje.',
  teclas: [['Moverte', 'W A S D'], ['Primer botón', 'Espacio'], ['Segundo botón', 'E']],
  puntos: ['En cada país, el 1.º gana 4 chispas, el 2.º 3, el 3.º 2 y el 4.º 1.', 'Los puestos que nadie ocupa los juegan bots.', 'En la misma pantalla, la segunda persona usa las flechas, Enter y Shift derecho. También sirven los mandos.']
};

// Las dos columnas: controles a la izquierda y reglas a la derecha. "quienes" sirve cuando hay varios teclados.
export function cuerpo(padre, { teclas = [], puntos = [] }, quienes = null) {
  const c = nodo('div', 'como', padre), a = nodo('div', 'como-teclas', c), b = nodo('div', 'como-puntos', c);
  nodo('h3', '', a, 'Controles');
  const t = nodo('table', '', a);
  if (quienes?.length > 1) { const f = nodo('tr', '', t); nodo('td', '', f); for (const q of quienes) { const h = nodo('th', '', f, q.nombre); h.style.color = q.color; } }
  for (const [accion, tecla, cual] of teclas) {
    const f = nodo('tr', '', t); nodo('td', 'accion', f, accion);
    for (const q of quienes ?? [null]) ponerTeclas(nodo('td', '', f), q?.teclas?.[cual] ?? tecla);
  }
  nodo('h3', '', b, 'Reglas'); const l = nodo('ul', '', b); for (const p of puntos) nodo('li', '', l, p);
  return c;
}

export function crearAyuda({ alCambiar } = {}) {
  let actual = null, abierta = false;
  const boton = nodo('button', 'oculto', document.body); boton.id = 'boton-ayuda'; boton.tabIndex = -1; boton.append('Cómo jugar'); if (!TOQUE) nodo('kbd', '', boton, 'H');
  const capa = nodo('div', 'oculto', document.body); capa.id = 'ayuda'; capa.setAttribute('role', 'dialog'); capa.setAttribute('aria-modal', 'true'); capa.setAttribute('aria-labelledby', 'ayuda-titulo');
  const abrir = (info = actual) => {
    if (abierta || !info) return; abierta = true;
    capa.replaceChildren(); const v = nodo('section', 'ventanita', capa);
    const h = nodo('h2', '', v, info.titulo); h.id = 'ayuda-titulo'; nodo('p', 'como-meta', v, info.meta);
    cuerpo(v, info);
    if (info.metas) { nodo('h3', 'como-estrellas', v, 'Estrellas'); listaMetas(v, info.metas, info.ganadas?.() ?? []); }
    const b = nodo('button', '', v, 'Entendido'); b.addEventListener('click', cerrar);
    capa.classList.remove('oculto'); b.focus(); alCambiar?.(true);
  };
  const cerrar = () => { if (!abierta) return; abierta = false; capa.classList.add('oculto'); document.activeElement?.blur?.(); alCambiar?.(false); };
  boton.addEventListener('pointerdown', (e) => e.preventDefault());
  boton.addEventListener('click', () => { boton.blur(); abrir(); });
  capa.addEventListener('pointerdown', (e) => { if (e.target === capa) cerrar(); });
  // Va primero y se queda con la tecla: así cerrar la ventanita no hace saltar a Panda
  addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    if (abierta) { if (e.code === 'Tab') { e.preventDefault(); return; } if (['KeyH', 'Escape', 'Enter', 'NumpadEnter', 'Space', 'KeyE'].includes(e.code)) { e.preventDefault(); if (!e.repeat) cerrar(); } e.stopImmediatePropagation(); }
    else if (e.code === 'KeyH' && !e.repeat && actual && !boton.classList.contains('oculto')) { e.stopImmediatePropagation(); abrir(); }
  }, true);
  return {
    get abierta() { return abierta; }, abrir, cerrar,
    // Qué explica el botón ahora. null lo esconde.
    poner(info) { actual = info ?? null; cerrar(); boton.classList.toggle('oculto', !actual); }
  };
}
