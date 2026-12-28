import { Vector3 } from 'three';
import { retrato } from './retratos.js';

const el = (clase, padre, texto) => { const e = document.createElement('div'); e.className = clase; if (texto != null) e.textContent = texto; padre?.append(e); return e; };
const COLOR = { Panda: '#2ee87a', Santa: '#ff6b74', Mamá: '#f08fb8', Papá: '#7db7ff', Abuelita: '#ffc53d', Hermanita: '#c79bff', Paraba: '#6f9bff' };
const LETRAS = { lento: 28, normal: 48, rapido: 110 }; // letras por segundo

export function crearHud(input, audio, opciones = { texto: 'normal' }) {
  const raiz = document.getElementById('hud');
  const destello = el('destello', raiz);
  const izq = el('izq', raiz), objetivo = el('objetivo oculto', izq), fichas = el('fichas', izq);
  const der = el('der', raiz), reloj = el('reloj oculto', der), mensajes = el('mensajes', der);
  const aviso = el('aviso', raiz), inter = el('inter oculto', raiz), guia = el('guia oculto', raiz);
  const flecha = el('guia-flecha', guia), distancia = el('guia-texto', guia);
  const caja = el('dialogo oculto', raiz), cara = el('cara', caja), globo = el('globo', caja), quien = el('quien', globo), dice = el('dice', globo);
  dice.setAttribute('aria-live', 'polite'); aviso.setAttribute('role', 'status');
  const pie = el('pie', globo), omitir = document.createElement('button'), sigue = el('sigue', pie);
  omitir.className = 'omitir'; omitir.tabIndex = -1; pie.prepend(omitir);
  const cortina = el('cortina', raiz);
  const items = new Map(), punto = new Vector3();
  let cola = [], actual = null, letras = 0, dura = 0, tSolo = 0, fin = null, tAviso = 0, tDestello = 0, meta = null, modo = '';

  function item(id, clase) {
    if (!items.has(id)) items.set(id, el(clase, fichas));
    return items.get(id);
  }
  // Los nombres de los botones cambian si la persona pasa del teclado al mando
  function rotular() {
    if (modo === input.modo) return; modo = input.modo;
    sigue.replaceChildren(tecla(input.nombre('saltar')), 'Seguir');
    omitir.replaceChildren(tecla(input.nombre('omitir')), 'Saltar conversación');
    const k = inter.querySelector('kbd'); if (k) k.textContent = input.nombre('accion');
  }
  function tecla(t) { const k = document.createElement('kbd'); k.textContent = t; return k; }
  // Escribe hasta la letra actual, resalta las palabras fuertes y cambia el gesto cuando cambia la emoción
  let gesto = '', sentir = null;
  function pintar() {
    const n = letras | 0, t = actual.texto, trozos = []; let i = 0;
    for (const [a, b] of (!actual.voz && sentir?.e) || []) { if (a >= n) break; trozos.push(t.slice(i, a)); const f = document.createElement('em'); f.textContent = t.slice(a, Math.min(b, n)); trozos.push(f); i = Math.min(b, n); }
    trozos.push(t.slice(i, n)); dice.replaceChildren(...trozos);
    let g = ''; for (const [a, x] of sentir?.g ?? []) if (a <= n) g = x;
    if (g !== gesto) { gesto = g; caja.dataset.gesto = g; cara.innerHTML = retrato(actual.quien, g); }
  }
  function siguiente() {
    actual = cola.shift() ?? null; letras = 0;
    caja.classList.toggle('oculto', !actual); raiz.classList.toggle('hablando', !!actual);
    input.bloqueado = !!actual;
    if (!actual) { audio.callar?.(); const f = fin; fin = null; f?.(); return; }
    rotular();
    if (quien.textContent !== (actual.quien ?? '') || caja.dataset.nueva) {
      delete caja.dataset.nueva; cara.innerHTML = retrato(actual.quien); caja.classList.toggle('sin-cara', !cara.firstChild);
      caja.classList.remove('entra'); void caja.offsetWidth; caja.classList.add('entra');
    }
    caja.classList.toggle('quieta', opciones.temblor === false);
    sentir = audio.emocion?.(actual.quien, actual.voz ?? actual.texto); gesto = sentir?.g[0]?.[1] ?? '';
    caja.dataset.gesto = gesto; cara.innerHTML = retrato(actual.quien, gesto);
    // Con voz, las letras aparecen al ritmo de lo que se escucha
    dura = audio.hablar?.(actual.quien, actual.voz ?? actual.texto) ?? 0; tSolo = 0;
    if (cola[0]) audio.preparar?.(cola[0].quien, cola[0].voz ?? cola[0].texto);
    quien.textContent = actual.quien ?? ''; caja.style.setProperty('--voz', COLOR[actual.quien] ?? '#f5f5f2'); dice.textContent = '';
    omitir.classList.toggle('oculto', !cola.length);
  }
  function avanzar() {
    if (!actual) return;
    if (letras < actual.texto.length) { letras = actual.texto.length; pintar(); } else siguiente();
  }
  function saltarTodo() { if (!actual || !cola.length) return; cola = []; siguiente(); }
  caja.addEventListener('click', avanzar);
  omitir.addEventListener('click', (e) => { e.stopPropagation(); omitir.blur(); saltarTodo(); });

  const hud = {
    get enDialogo() { return !!actual; },
    get meta() { return meta; },
    get textoObjetivo() { return objetivo.textContent; },
    objetivo(t) {
      if (objetivo.textContent === (t ?? '')) return;
      objetivo.textContent = t ?? ''; objetivo.classList.toggle('oculto', !t);
      if (t) { objetivo.classList.remove('nuevo'); void objetivo.offsetWidth; objetivo.classList.add('nuevo'); }
    },
    contador(id, t) {
      const e = item(id, 'ficha'); if (e.textContent === t) return;
      e.textContent = t; e.classList.remove('salta'); void e.offsetWidth; e.classList.add('salta');
    },
    barra(id, etiqueta, v) {
      const e = item(id, 'ficha barra');
      if (!e.firstChild) { el('', e); el('riel', e).append(el('relleno')); }
      if (e.children[0].textContent !== etiqueta) e.children[0].textContent = etiqueta;
      e.lastChild.firstChild.style.transform = `scaleX(${Math.max(0, Math.min(1, v))})`;
      e.classList.toggle('baja', v < 0.25 && id !== 'casa');
    },
    quitar(id) { items.get(id)?.remove(); items.delete(id); },
    reloj(t, urgente = false) { if (reloj.textContent !== (t ?? '')) reloj.textContent = t ?? ''; reloj.classList.toggle('oculto', !t); reloj.classList.toggle('urgente', !!urgente); },
    aviso(t, seg = 2.5) { aviso.textContent = t; aviso.classList.add('ver'); tAviso = seg; },
    // Mensaje de celular: queda a un costado y no tapa la acción
    mensaje(de, texto, seg = 5) {
      const m = el('mensaje', mensajes); m.style.setProperty('--voz', COLOR[de] ?? '#f5f5f2');
      const c = el('mensaje-cara', m); c.innerHTML = retrato(de);
      const g = el('', m); el('quien', g, de); el('', g, texto); m.dataset.t = seg;
      while (mensajes.children.length > 2) mensajes.firstChild.remove();
      audio.efecto('menu');
      if (!actual) m.dataset.t = Math.max(seg, (audio.hablar?.(de, texto, { telefono: true }) ?? 0) + 1.2);
    },
    // progreso (0 a 1) llena el botón mientras se mantiene apretado
    interaccion(t, progreso = 0) {
      const v = t ?? '';
      if (inter.dataset.t !== v) {
        inter.dataset.t = v; inter.replaceChildren(); inter.classList.toggle('oculto', !v);
        if (v) inter.append(tecla(input.nombre('accion')), v);
      }
      if (v) inter.style.setProperty('--lleno', Math.max(0, Math.min(1, progreso)));
    },
    // Marca en pantalla dónde está el objetivo. null la quita.
    guia(pos) { meta = pos; if (!pos) guia.classList.add('oculto'); },
    proyectar(camara, desde) {
      if (!meta || actual) { guia.classList.add('oculto'); return; }
      punto.copy(meta).project(camara);
      const w = innerWidth, h = innerHeight, m = 58, atras = punto.z > 1;
      let x = (punto.x * 0.5 + 0.5) * w, y = (-punto.y * 0.5 + 0.5) * h;
      const fuera = atras || x < m || x > w - m || y < m || y > h - m;
      if (fuera) {
        let dx = (x - w / 2) * (atras ? -1 : 1), dy = (y - h / 2) * (atras ? -1 : 1);
        if (atras) dy = Math.abs(dy) + 1;
        const k = Math.min((w / 2 - m) / Math.max(1, Math.abs(dx)), (h / 2 - m) / Math.max(1, Math.abs(dy)));
        x = w / 2 + dx * k; y = h / 2 + dy * k;
        flecha.style.transform = `rotate(${Math.atan2(dy, dx) - Math.PI / 2}rad)`;
      } else flecha.style.transform = '';
      guia.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      const d = desde ? Math.round(Math.hypot(meta.x - desde.x, meta.z - desde.z)) : 0;
      distancia.textContent = d ? `${d} m` : '';
      guia.classList.toggle('oculto', !!desde && d < 3);
    },
    destello(color = '#ff3b47') { if (!opciones.temblor) return; destello.style.setProperty('--tono', color); tDestello = 0.45; },
    dialogo(lineas) {
      return new Promise((ok) => {
        const previo = fin; fin = () => { previo?.(); ok(); };
        cola.push(...lineas); if (!actual) { caja.dataset.nueva = 1; siguiente(); } else omitir.classList.toggle('oculto', !cola.length);
      });
    },
    limpiar() {
      audio.callar?.(); cola = []; actual = null; fin = null; input.bloqueado = false; caja.classList.add('oculto'); raiz.classList.remove('hablando'); quien.textContent = '';
      hud.objetivo(null); hud.reloj(null); hud.interaccion(null); hud.guia(null); aviso.classList.remove('ver'); mensajes.replaceChildren(); tDestello = 0; destello.style.opacity = 0;
      for (const id of [...items.keys()]) hud.quitar(id);
    },
    cortina(si) { cortina.classList.toggle('ver', si); },
    actualizar(dt) {
      rotular();
      if (tAviso > 0 && (tAviso -= dt) <= 0) aviso.classList.remove('ver');
      if (tDestello > 0) { tDestello = Math.max(0, tDestello - dt); destello.style.opacity = (tDestello / 0.45) * 0.75; }
      for (const m of [...mensajes.children]) { const q = m.dataset.t - dt; m.dataset.t = q; if (q <= 0) m.remove(); else m.classList.toggle('sale', q < 0.3); }
      if (!actual) return;
      if (letras < actual.texto.length) {
        const antes = letras | 0; const largo = actual.texto.length;
        // Con voz manda el audio, así texto y sonido no se separan aunque el equipo vaya lento
        if (dura && opciones.texto !== 'rapido') letras = audio.hablando ? Math.min(largo, Math.max(letras, largo * audio.avanceVoz / 0.94)) : largo;
        else letras = Math.min(largo, letras + dt * (LETRAS[opciones.texto] ?? 48));
        if ((letras | 0) !== antes) { pintar(); if (!dura && (letras | 0) % 3 === 0) audio.efecto('letra'); }
      }
      if (dura) cara.style.setProperty('--nivel', audio.nivelVoz().toFixed(2));
      if (dura && opciones.solas && !audio.hablando && letras >= actual.texto.length && performance.now() - (tSolo ||= performance.now()) > 550) { siguiente(); return; }
      sigue.classList.toggle('listo', letras >= actual.texto.length);
      if (input.crudo('omitir')) saltarTodo();
      else if (input.crudo('saltar') || input.crudo('accion')) avanzar();
    }
  };
  return hud;
}
