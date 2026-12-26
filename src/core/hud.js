const el = (clase, padre, texto) => { const e = document.createElement('div'); e.className = clase; if (texto != null) e.textContent = texto; padre?.append(e); return e; };
const COLOR = { Panda: '#2ee87a', Santa: '#ff6b74', Mamá: '#f08fb8', Papá: '#7db7ff', Abuelita: '#ffc53d', Hermanita: '#c79bff', Paraba: '#6f9bff' };

export function crearHud(input, audio) {
  const raiz = document.getElementById('hud');
  const izq = el('izq', raiz), objetivo = el('objetivo oculto', izq), fichas = el('fichas', izq);
  const reloj = el('reloj oculto', raiz), aviso = el('aviso', raiz), inter = el('inter oculto', raiz);
  const caja = el('dialogo oculto', raiz), quien = el('quien', caja), dice = el('dice', caja);
  el('sigue', caja, 'Espacio para seguir');
  const cortina = el('cortina', raiz);
  const items = new Map();
  let cola = [], actual = null, letras = 0, fin = null, tAviso = 0;

  function item(id, clase) {
    if (!items.has(id)) items.set(id, el(clase, fichas));
    return items.get(id);
  }
  function siguiente() {
    actual = cola.shift() ?? null; letras = 0;
    caja.classList.toggle('oculto', !actual);
    input.bloqueado = !!actual;
    if (!actual) { const f = fin; fin = null; f?.(); return; }
    quien.textContent = actual.quien ?? ''; quien.style.color = COLOR[actual.quien] ?? '#f5f5f2'; dice.textContent = '';
  }
  function avanzar() {
    if (!actual) return;
    if (letras < actual.texto.length) { letras = actual.texto.length; dice.textContent = actual.texto; } else siguiente();
  }
  caja.addEventListener('click', avanzar);

  const hud = {
    get enDialogo() { return !!actual; },
    objetivo(t) { objetivo.textContent = t ?? ''; objetivo.classList.toggle('oculto', !t); },
    contador(id, t) { item(id, 'ficha').textContent = t; },
    barra(id, etiqueta, v) {
      const e = item(id, 'ficha barra');
      if (!e.firstChild) { el('', e); el('riel', e).append(el('relleno')); }
      e.children[0].textContent = etiqueta;
      e.querySelector('.relleno').style.transform = `scaleX(${Math.max(0, Math.min(1, v))})`;
      e.classList.toggle('baja', v < 0.25);
    },
    quitar(id) { items.get(id)?.remove(); items.delete(id); },
    reloj(t) { reloj.textContent = t ?? ''; reloj.classList.toggle('oculto', !t); },
    aviso(t, seg = 2.5) { aviso.textContent = t; aviso.classList.add('ver'); tAviso = seg; },
    interaccion(t) {
      const v = t ?? ''; if (inter.dataset.t === v) return;
      inter.dataset.t = v; inter.replaceChildren(); inter.classList.toggle('oculto', !v);
      if (v) { const k = document.createElement('kbd'); k.textContent = 'E'; inter.append(k, v); }
    },
    dialogo(lineas) {
      return new Promise((ok) => {
        const previo = fin; fin = () => { previo?.(); ok(); };
        cola.push(...lineas); if (!actual) siguiente();
      });
    },
    limpiar() {
      cola = []; actual = null; fin = null; input.bloqueado = false; caja.classList.add('oculto');
      hud.objetivo(null); hud.reloj(null); hud.interaccion(null); aviso.classList.remove('ver');
      for (const id of [...items.keys()]) hud.quitar(id);
    },
    cortina(si) { cortina.classList.toggle('ver', si); },
    actualizar(dt) {
      if (tAviso > 0 && (tAviso -= dt) <= 0) aviso.classList.remove('ver');
      if (!actual) return;
      if (letras < actual.texto.length) {
        const antes = letras | 0; letras = Math.min(actual.texto.length, letras + dt * 48);
        if ((letras | 0) !== antes) dice.textContent = actual.texto.slice(0, letras | 0);
      }
      if (input.crudo('saltar') || input.crudo('accion')) avanzar();
    }
  };
  return hud;
}
