// Menús fuera del juego: capítulos, opciones, metas y resultados. También el manejo con flechas y con mando.
import './menus.css';
import { avance, opciones, guardar, borrarAvance, DIFICULTADES, estrellasDe, enMinutos } from './avance.js';
import { LOGROS, MEDALLAS, medalla } from './logros.js';

const nodo = (tipo, clase, padre, texto) => { const e = document.createElement(tipo); if (clase) e.className = clase; if (texto != null) e.textContent = texto; padre?.append(e); return e; };
const PICO = 'M6 .6 7.7 4.2 11.6 4.7 8.8 7.4 9.5 11.3 6 9.4 2.5 11.3 3.2 7.4 .4 4.7 4.3 4.2Z';
export function accionesUnicas(...acciones) { let ya = false; return acciones.map((f) => (...a) => { if (ya) return; ya = true; return f(...a); }); }
const estrella = (padre, llena) => { const s = nodo('span', llena ? 'estrella llena' : 'estrella', padre); s.innerHTML = `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="${PICO}"/></svg>`; return s; };
export const CAPITULOS = [
  { id: 'oficina', titulo: 'La guardia', hora: '21:00', lugar: 'La oficina' }, { id: 'azotea', titulo: 'El de rojo', hora: '21:40', lugar: 'Las azoteas' },
  { id: 'vuelo', titulo: 'Panda Claus', hora: '22:30', lugar: 'El mundo' }, { id: 'camino', titulo: 'Camino a casa', hora: '23:40', lugar: 'El cuarto anillo' },
  { id: 'cena', titulo: 'La picana', hora: '23:59', lugar: 'La casa', final: true }
];
const TOTAL = 12;
export const estrellasTotales = () => CAPITULOS.reduce((s, c) => s + estrellasDe(c.id), 0);

// Lista de metas con su estrella. "nuevas" marca las recién ganadas para animarlas.
export function listaMetas(padre, metas, ganadas = [], nuevas = []) {
  const l = nodo('ul', 'metas', padre);
  metas.forEach((m, i) => { const f = nodo('li', ganadas[i] ? 'lograda' : '', l); const s = estrella(f, ganadas[i]); if (nuevas[i]) { s.classList.add('nueva'); s.style.animationDelay = `${0.35 + i * 0.3}s`; } nodo('span', '', f, m); if (!ganadas[i]) nodo('span', 'solo-lector', f, ' (pendiente)'); });
  return l;
}

export function crearMenus({ audio, input, alCambiar }) {
  const capa = (id, titulo) => { const c = nodo('div', 'pantalla oculto capa', document.body); c.id = id; c.setAttribute('role', 'dialog'); c.setAttribute('aria-modal', 'true'); c.setAttribute('aria-label', titulo); return nodo('section', 'hoja', c); };
  const hojaCap = capa('capitulos', 'Elegir capítulo'), hojaOpc = capa('opciones', 'Opciones'), hojaRes = capa('resultado', 'Capítulo terminado'), hojaLog = capa('logros', 'Logros');
  // Avisos de logro: de a uno, arriba, donde no tapan botones
  const cola = []; let avisando = false;
  function avisar() {
    const a = cola[0]; if (avisando || !a) return;
    avisando = true; cola.shift(); const d = nodo('div', `aviso-logro${a.platino ? ' platino' : ''}`, document.body); d.setAttribute('role', 'status'); nodo('strong', '', d, a.titulo); nodo('span', '', d, a.texto); audio.efecto('exito');
    setTimeout(() => { d.remove(); avisando = false; avisar(); }, a.platino ? 6000 : 3200);
  }
  addEventListener('logros-nuevos', ({ detail: { nuevos, resumir } }) => {
    const platino = nuevos.some((l) => l.id === 'platino'), otros = nuevos.filter((l) => l.id !== 'platino');
    if (otros.length > (resumir ? 1 : 2)) cola.push({ titulo: `${otros.length} logros nuevos`, texto: 'Míralos en la portada, en «Logros».' }); else for (const l of otros) cola.push({ titulo: `Logro: ${l.nombre}`, texto: l.texto });
    if (platino) cola.push({ titulo: '¡Platino de guardia!', texto: 'Ganaste la sudadera dorada y el trofeo de la oficina.', platino });
    avisar();
  });
  function logros() {
    volverA = document.activeElement; hojaLog.replaceChildren();
    const n = avance.logros.length, cab = nodo('header', 'cabecera', hojaLog); nodo('h2', '', cab, 'Logros'); nodo('p', 'total', cab, `${n} de ${LOGROS.length} · ${Math.floor((n / LOGROS.length) * 100)} %`);
    const lista = nodo('ul', 'lista-logros', hojaLog);
    for (const l of LOGROS) { const si = avance.logros.includes(l.id), f = nodo('li', `logro${si ? ' logrado' : ''}`, lista); estrella(f, si); const x = nodo('div', '', f); nodo('strong', '', x, l.nombre); nodo('small', '', x, l.texto); f.setAttribute('aria-label', `${l.nombre}. ${l.texto} ${si ? 'Conseguido' : 'Pendiente'}`); }
    const pie = nodo('div', 'botones pie-hoja', hojaLog), b = nodo('button', '', pie, 'Volver'); b.dataset.volver = ''; b.addEventListener('click', () => cerrar(hojaLog)); mostrar(hojaLog, b);
  }
  let volverA = null, saltarRelevoActivo = null;
  const mostrar = (h, foco) => { h.parentNode.classList.remove('oculto'); h.parentNode.scrollTop = 0; (foco ?? h.querySelector('button, input')).focus({ preventScroll: true }); };
  const cerrar = (h) => { h.parentNode.classList.add('oculto'); input.limpiar(); const f = volverA; volverA = null; if (f?.isConnected && f.offsetParent) f.focus(); };

  // ---------- Elegir capítulo ----------
  function capitulos(elegir) {
    volverA = document.activeElement; hojaCap.replaceChildren();
    const cab = nodo('header', 'cabecera', hojaCap); nodo('h2', '', cab, 'Elegir capítulo');
    const total = nodo('p', 'total', cab); estrella(total, true); total.append(`${estrellasTotales()} de ${TOTAL}`);
    const l = nodo('div', 'lista-capitulos', hojaCap); let ultimo = null;
    CAPITULOS.forEach((c, i) => {
      const abierto = i < avance.abiertos, b = nodo('button', `capitulo-boton cap-${c.id}`, l); b.disabled = !abierto;
      nodo('span', 'hora', b, c.hora); nodo('strong', '', b, abierto ? c.titulo : 'Por descubrir');
      nodo('span', 'lugar', b, abierto ? c.lugar : `Termina el capítulo ${i}`);
      const e = nodo('span', 'fila-estrellas', b), m = avance.marcas[c.id];
      if (abierto && m?.mejorValido) nodo('b', 'medalla-cap', e.previousSibling, `${medalla(c.id, m.mejorValido)} · ${enMinutos(m.mejorValido)}`);
      if (!c.final) { for (let k = 0; k < 3; k++) estrella(e, m?.metas?.[k]); e.setAttribute('aria-label', `${estrellasDe(c.id)} de 3 estrellas`); } else e.append(avance.terminado ? 'Terminado' : abierto ? 'El final' : '');
      if (abierto) { ultimo = b; b.addEventListener('click', () => { hojaCap.parentNode.classList.add('oculto'); elegir(i); }); }
    });
    const pie = nodo('div', 'botones pie-hoja', hojaCap), v = nodo('button', 'segundo', pie, 'Volver'); v.dataset.volver = ''; v.addEventListener('click', () => cerrar(hojaCap));
    mostrar(hojaCap, ultimo);
  }

  // ---------- Opciones ----------
  function verOpciones(enPausa = false) {
    volverA = document.activeElement; hojaOpc.replaceChildren(); nodo('h2', '', nodo('header', 'cabecera', hojaOpc), 'Opciones');
    const cuerpo = nodo('div', 'ajustes', hojaOpc);
    const cambiar = (k, v) => { opciones[k] = v; guardar(); alCambiar(k); };
    const fila = (t, ayuda) => { const f = nodo('div', 'ajuste', cuerpo), x = nodo('div', 'ajuste-nombre', f); nodo('span', '', x, t); const d = nodo('small', '', x, ayuda ?? ''); return [f, d]; };
    const deslizar = (t, k, max, prueba) => {
      const [f] = fila(t), i = nodo('input', '', f), n = nodo('output', '', f); i.type = 'range'; i.min = k === 'camara' ? 0.3 : 0; i.max = max; i.step = 0.1; i.value = opciones[k]; i.setAttribute('aria-label', t);
      const ver = () => { n.textContent = `${Math.round((i.value / (k === 'camara' ? 1 : max)) * 100)} %`; i.style.setProperty('--lleno', (i.value - i.min) / (i.max - i.min)); }; ver();
      i.addEventListener('input', () => { cambiar(k, +i.value); ver(); prueba?.(); });
    };
    const elegir = (t, k, lista, ayuda) => {
      const [f, d] = fila(t, ayuda?.(opciones[k])), g = nodo('div', 'grupo', f); g.setAttribute('role', 'group'); g.setAttribute('aria-label', t);
      for (const [v, texto] of lista) { const b = nodo('button', '', g, texto); b.setAttribute('aria-pressed', opciones[k] === v); b.addEventListener('click', () => { cambiar(k, v); for (const o of g.children) o.setAttribute('aria-pressed', o === b); if (ayuda) d.textContent = ayuda(v); audio.efecto('menu'); }); }
    };
    elegir('Dificultad', 'dificultad', Object.entries(DIFICULTADES).map(([k, d]) => [k, d.nombre]), (v) => DIFICULTADES[v].detalle + (enPausa ? ' El reloj cambia al reintentar.' : ''));
    deslizar('Música', 'musica', 1); deslizar('Efectos', 'efectos', 1, () => audio.efecto('moneda'));
    deslizar('Voces', 'voz', 1, () => { if (!audio.hablando) audio.hablar('Mamá', 'Un paso más, hijito. Solo uno más.'); });
    elegir('Conversaciones', 'solas', [[true, 'Avanzan solas'], [false, 'Con botón']], (v) => (v ? 'Siguen cuando termina la voz.' : ''));
    elegir('Texto de los diálogos', 'texto', [['lento', 'Lento'], ['normal', 'Normal'], ['rapido', 'Rápido']]);
    if (!input.tactil) elegir('Cámara con el mouse', 'raton', [['libre', 'Al moverlo'], ['clic', 'Con clic']]);
    if (!input.tactil) deslizar('Velocidad de la cámara', 'camara', 2);
    if (!input.tactil) elegir('Cámara vertical', 'invertir', [[false, 'Normal'], [true, 'Invertida']]);
    elegir('Gráficos', 'graficos', [['auto', 'Auto'], ['alta', 'Altos'], ['media', 'Medios'], ['baja', 'Bajos']], (v) => (v === 'auto' ? 'Se ajustan a tu equipo.' : v === 'baja' ? 'Sin sombras. Para equipos lentos.' : ''));
    elegir('Destellos y temblor', 'temblor', [[true, 'Sí'], [false, 'No']]);
    const pie = nodo('div', 'botones pie-hoja', hojaOpc), v = nodo('button', '', pie, 'Listo'); v.dataset.volver = ''; v.addEventListener('click', () => cerrar(hojaOpc));
    if (!enPausa && (avance.abiertos > 1 || estrellasTotales())) {
      const b = nodo('button', 'segundo', pie, 'Borrar mi avance'); let seguro = false;
      b.addEventListener('click', () => { if (!seguro) { seguro = true; b.textContent = '¿Borrar capítulos y estrellas?'; b.classList.add('peligro'); return; } borrarAvance(); alCambiar('avance'); b.remove(); v.focus(); });
    }
    mostrar(hojaOpc, v);
  }

  // ---------- Resultado del capítulo ----------
  function resultado({ n, titulo, metas, logradas, nuevas, tiempo, datos = [], facil = false, seguir, repetir, relevo }) {
    hojaRes.replaceChildren(); const { id } = CAPITULOS[n], antes = avance.marcas[id]?.metas ?? [];
    const cab = nodo('header', 'cabecera', hojaRes), x = nodo('div', '', cab); nodo('p', 'antes', x, `Capítulo ${n + 1} terminado`); nodo('h2', '', x, titulo);
    listaMetas(hojaRes, metas, metas.map((_, i) => logradas[i] || antes[i]), nuevas);
    const d = nodo('dl', 'datos', hojaRes); for (const [k, v] of [['Tiempo', enMinutos(tiempo)], ['Medalla', facil ? 'Ninguna' : medalla(id, tiempo)], ...datos]) { const c = nodo('div', '', d); nodo('dt', '', c, k); nodo('dd', '', c, v); }
    const falta = MEDALLAS[id].map((x, k) => [x, ['plata', 'oro'][k]]).find(([x]) => tiempo > x), mejor = avance.marcas[id]?.mejorValido;
    nodo('p', 'nota-tiempo', hojaRes, facil ? 'En Tranquila no hay medallas, porque el reloj da más tiempo.' : `${falta ? `Te sobraron ${Math.ceil(tiempo - falta[0])} s para ${falta[1]}.` : '¡No se puede pedir más!'}${mejor < tiempo ? ` Tu mejor tiempo: ${enMinutos(mejor)} (${medalla(id, mejor)}).` : ''} Los diálogos no cuentan.`);
    const pie = nodo('div', 'botones pie-hoja', hojaRes), s = nodo('button', '', pie, 'Siguiente capítulo'), r = nodo('button', 'segundo', pie, 'Repetir');
    const [alSeguir, alRepetir, alVer] = accionesUnicas(...[seguir, repetir, relevo].map((f) => () => { input.limpiar(); f?.(); }));
    s.addEventListener('click', alSeguir); r.addEventListener('click', alRepetir);
    if (relevo) { const b = nodo('button', 'segundo', pie, 'Ver el relevo'); b.addEventListener('click', alVer); }
    mostrar(hojaRes, s);
    nuevas.forEach((m, i) => { if (m) setTimeout(() => audio.efecto('estrella'), 350 + i * 300); });
  }

  function saltarRelevo(saltar) {
    const b = nodo('button', 'relevo-saltar', document.body, 'Saltar escena'); b.type = 'button'; b.tabIndex = -1; b.setAttribute('aria-label', 'Saltar escena');
    b.addEventListener('mousedown', (e) => e.preventDefault());
    const cerrar = () => { if (saltarRelevoActivo === actuar) saltarRelevoActivo = null; b.remove(); };
    const actuar = () => { if (document.activeElement === b) b.blur(); cerrar(); saltar(); };
    b.addEventListener('click', actuar); saltarRelevoActivo = actuar;
    return cerrar;
  }
  function finRelevo({ jugar, portada }) {
    const c = nodo('section', 'relevo-fin', document.body); c.id = 'relevo-fin'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', 'El relevo');
    nodo('h2', '', c, 'El gorro busca relevo'); const pie = nodo('div', 'botones', c), a = nodo('button', '', pie, 'Jugar la Vuelta al Mundo'), b = nodo('button', 'segundo', pie, 'Volver a la portada');
    const [alJugar, aPortada] = accionesUnicas(jugar, portada).map((f) => () => { a.disabled = b.disabled = true; c.remove(); f(); });
    a.addEventListener('click', alJugar); b.addEventListener('click', aPortada); a.focus();
  }

  // ---------- Flechas y mando ----------
  const CAPAS = ['#ayuda', '#opciones', '#resultado', '#logros', '#capitulos', '#relevo-fin', '#fallo', '#pausa', '#portada'];
  const capaActiva = () => { const l = document.querySelector('#libro:not(.fuera)'); if (l) return l; for (const s of CAPAS) { const c = document.querySelector(s); if (c && !c.classList.contains('oculto')) return c; } return null; };
  const enfocables = (c) => [...c.querySelectorAll('button:not(:disabled), input, a[href]')].filter((e) => e.offsetParent && e.tabIndex >= 0);
  // Salta al control más cercano en la dirección pedida
  function mover(dx, dy) {
    const c = capaActiva(); if (!c) return false;
    const l = enfocables(c), a = document.activeElement; if (!l.length) return false;
    if (!l.includes(a)) { l[0].focus(); return true; }
    if (a.type === 'range' && dx) { a.value = +a.value + dx * a.step; a.dispatchEvent(new Event('input')); return true; }
    const r = a.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; let mejor = null, menor = Infinity;
    for (const e of l) {
      if (e === a) continue; const q = e.getBoundingClientRect(), ex = Math.max(q.left, Math.min(x, q.right)), ey = Math.max(q.top, Math.min(y, q.bottom)), cx = q.left + q.width / 2 - x, cy = q.top + q.height / 2 - y;
      if ((dx && (cx * dx < 8 || Math.abs(cy) > r.height)) || (dy && cy * dy < 8)) continue;
      const v = dx ? Math.abs(ex - x) + Math.abs(cy) * 3 : Math.abs(ey - y) + Math.abs(ex - x) * 0.4; if (v < menor) { menor = v; mejor = e; }
    }
    if (mejor) { mejor.focus(); mejor.scrollIntoView({ block: 'nearest' }); audio.efecto('menu'); }
    return true;
  }
  const atras = () => { const c = capaActiva(), b = c?.querySelector('[data-volver]'); if (!b) return false; b.click(); return true; };
  addEventListener('keydown', (e) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.code], c = capaActiva();
    if (!c || c.id === 'libro' || c.id === 'ayuda') return;
    if (d) { if (e.target.tagName === 'INPUT' && e.target.type !== 'range') return; e.preventDefault(); mover(...d); }
    else if (e.code === 'Escape' && atras()) e.stopImmediatePropagation();
    else if (e.code === 'Tab') { // el foco no sale del menú abierto
      const l = enfocables(c), i = l.indexOf(document.activeElement); if (!l.length) return;
      e.preventDefault(); l[(i + (e.shiftKey ? -1 : 1) + l.length) % l.length].focus();
    }
  }, true);
  let previos = [], repite = 0;
  // Una vez por cuadro, después del juego. "alPausar" abre o cierra la pausa con el botón Start.
  function leerMando(dt, alPausar) {
    const p = navigator.getGamepads?.().find(Boolean); if (!p) return;
    const b = p.buttons.map((x) => x.pressed), nuevo = (i) => b[i] && !previos[i], c = capaActiva();
    if (nuevo(9)) alPausar();
    else if (saltarRelevoActivo && nuevo(1)) { const saltar = saltarRelevoActivo; saltar(); }
    else if (c) {
      const dx = b[14] || p.axes[0] < -0.6 ? -1 : b[15] || p.axes[0] > 0.6 ? 1 : 0, dy = b[12] || p.axes[1] < -0.6 ? -1 : b[13] || p.axes[1] > 0.6 ? 1 : 0;
      repite -= dt; if (!dx && !dy) repite = 0; else if (repite <= 0) { repite = 0.22; mover(dy ? 0 : dx, dy); }
      if (nuevo(0)) { if (c.id === 'libro') c.click(); else (enfocables(c).includes(document.activeElement) ? document.activeElement : enfocables(c)[0])?.click(); input.limpiar(); }
      else if (nuevo(1)) { if (c.id === 'ayuda') enfocables(c)[0]?.click(); else if (c.id === 'pausa') alPausar(); else atras(); input.limpiar(); }
    }
    previos = b;
  }
  return { capitulos, opciones: verOpciones, resultado, logros, saltarRelevo, finRelevo, leerMando, get abierto() { return !!capaActiva(); } };
}
