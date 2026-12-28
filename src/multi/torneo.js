import * as THREE from 'three';
import './multi.css';
import { Luchador, PANDAS, crearDispositivos } from './luchador.js';
import { crearMapa, enMapa } from './mapa.js';
import { crearEscenaSala, crearEscenaMapa, crearEscenaPodio } from './escenas.js';
import { cuerpo, nombreTecla, TORNEO } from '../core/ayuda.js';
import { buscarSala, conectar, codigoNuevo } from './red.js';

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
  let dispositivos = SIN_CONTROLES, puestos = [], chispas = [0, 0, 0, 0], arenas = [], parada = 0, red = null, carga = Promise.resolve(), corte = null;

  const limpiar = () => raiz.replaceChildren();
  // Fuera de #multi, para que ninguna escena lo borre al cargar
  function avisarCorte(texto) { corte ??= nodo('div', 'corte', document.body); corte.textContent = texto; corte.hidden = !texto; }
  function terminarTodo() { limpiar(); if (corte) avisarCorte(''); dispositivos.cerrar(); dispositivos = SIN_CONTROLES; red?.cerrar(); red = null; }
  const nombreDe = (i) => `${PANDAS[i].nombre}${red && puestos[i]?.tu ? ' (tú)' : ''}`;
  const comoJugar = (d) => ({ titulo: d.titulo, meta: d.regla, teclas: [...(d.quieto ? [] : [['Moverte', 'W A S D', 'mover']]), [d.controles.a, 'Espacio', 'a'], ...(d.controles.b ? [[d.controles.b, 'E', 'b']] : [])], puntos: d.puntos });
  const ESPERA_REGLAS = 16; // segundos, solo en línea
  const algunoAprieta = (b = 'a') => dispositivos.lista.some((d) => d.estado?.[b]);

  // ---------- Sala ----------
  function escenario({ escena, camara, kit, audio }) {
    const { update: animar } = crearEscenaSala(kit, escena);
    camara.position.set(0, 3, 9.4); camara.lookAt(0, -0.1, 0);
    audio.musica('vuelo'); limpiar();
    return { js: PANDAS.map((_, i) => { const j = new Luchador(i, { humano: false, escena }); j.poner(-4.5 + i * 3, 0, 0, 0); return j; }), animar };
  }
  const sala = {
    id: 'sala', titulo: 'Vuelta al Mundo', ayuda: TORNEO,
    crear(ctx) {
      const { escena, kit, audio } = ctx, { js, animar } = escenario(ctx);
      puestos = [];
      const caja = nodo('div', 'sala', raiz);
      nodo('h2', '', caja, 'Vuelta al Mundo');
      nodo('p', '', caja, 'Aprieta tu botón para entrar. Los puestos libres los juegan bots.');
      const fila = nodo('div', 'fila', caja);
      const fichas = PANDAS.map((p) => { const f = nodo('div', 'puesto', fila); f.style.setProperty('--c', p.color); nodo('strong', '', f, p.nombre); nodo('span', '', f, 'Bot'); return f; });
      nodo('p', 'nota', caja, 'Teclado 1: WASD y Espacio.  Teclado 2: flechas y Enter.  Mando: botón A.');
      const b = nodo('button', '', caja, 'Empezar el viaje'); b.disabled = true;
      let listo = false;
      b.addEventListener('click', () => { if (!listo && puestos.length) { listo = true; limpiar(); chispas = [0, 0, 0, 0]; parada = 0; ctx.completar(); } });
      return { update(dt, t) {
        animar(dt, t);
        dispositivos.leer();
        for (const d of dispositivos.lista) {
          if (!d.estado.a || puestos.includes(d) || puestos.length >= 4) continue;
          const n = puestos.push(d) - 1;
          fichas[n].classList.add('dentro'); fichas[n].lastChild.textContent = d.nombre; b.disabled = false;
          js[n].saltar(); js[n].vel.y = 7; audio.efecto('regalo'); kit.estallido(escena, [js[n].pos.x, 1.5, 0], js[n].color, 18, 4);
        }
        const piso = [kit.colision(0, -1, 0, 40, 1, 30)];
        js.forEach((j, i) => { j.modo = i < puestos.length ? 'celebrar' : null; j.mover(dt, piso); });
      } };
    }
  };

  // ---------- Sala en línea ----------
  // codigo: la invitación con la que se abrió la página, si hay
  const salaEnLinea = (codigo = null) => ({
    id: 'sala-en-linea', titulo: 'Jugar en línea', ayuda: TORNEO,
    crear(ctx) {
      const { escena, kit, audio } = ctx, { js, animar } = escenario(ctx);
      const caja = nodo('div', 'sala sala-red', raiz);
      let antes = [false, false, false, false], intentos = 0, nota = null, dicho = '';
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
          alEmpezar() { if (red !== propia) return; dispositivos = red.dispositivos; puestos = red.puestos.slice(); chispas = [0, 0, 0, 0]; parada = 0; limpiar(); viajar(); },
          alReincorporar({ n, chispas: suyas }) {
            if (red !== propia) return; avisarCorte('');
            // La partida terminó mientras no estaba: de vuelta a la sala, cuando acabe de cargar lo que hubiera
            if (!n || n > arenas.length * 2 + 1) { if (n) red.terminar(); carga.then(() => { if (red === propia) acabarViaje(); }); return; }
            dispositivos = red.dispositivos; puestos = red.puestos.slice(); chispas = [...suyas]; parada = Math.min(arenas.length - 1, (n - 1) >> 1);
            if (n > arenas.length * 2) premiar(); else if (n % 2) viajar(); else jugar();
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
        const v = nodo('button', 'segundo', caja, 'Volver a la portada'); v.addEventListener('click', volver); b.focus();
      }
      function pintar() {
        caja.replaceChildren(); history.replaceState(null, '', `?sala=${red.codigo}`);
        const cab = nodo('div', 'codigo', caja); nodo('span', '', cab, 'Código de la sala'); nodo('strong', '', cab, red.codigo);
        const fila = nodo('div', 'fila', caja), cuantos = red.ocupados.filter(Boolean).length;
        PANDAS.forEach((p, i) => {
          const f = nodo('div', `puesto${red.ocupados[i] ? ' dentro' : ''}`, fila); f.style.setProperty('--c', p.color); nodo('strong', '', f, p.nombre);
          nodo('span', '', f, i === red.yo ? 'Tú' : red.ocupados[i] ? 'En línea' : 'Bot');
          if (red.ocupados[i] && !antes[i]) { js[i].saltar(); js[i].vel.y = 7; audio.efecto('regalo'); kit.estallido(escena, [js[i].pos.x, 1.5, 0], js[i].color, 18, 4); }
        });
        antes = [...red.ocupados];
        const jefe = red.yo === red.jefe, botones = nodo('div', 'fila', caja);
        if (jefe) { const b = nodo('button', '', botones, cuantos > 1 ? `Empezar con ${cuantos}` : 'Empezar contra bots'); b.addEventListener('click', () => { b.disabled = true; red.empezar(); }); }
        const inv = nodo('button', 'segundo', botones, 'Invitar'); inv.addEventListener('click', async () => {
          try { if (matchMedia('(pointer: coarse)').matches && navigator.share) await navigator.share({ title: 'Panda Claus', text: '¡Entra a mi sala!', url: enlace() }); else { await navigator.clipboard.writeText(enlace()); inv.textContent = 'Enlace copiado'; } } catch (e) { if (e.name !== 'AbortError') nota.textContent = enlace(); }
        });
        const v = nodo('button', 'segundo', botones, 'Salir'); v.addEventListener('click', volver);
        dicho = ''; nota = nodo('p', 'nota', caja, red.publica ? 'Buscando jugadores… Puedes esperar o empezar contra bots.' : jefe ? 'Comparte el código o el enlace. Empieza cuando estén todos.' : `Esperando a que ${PANDAS[red.jefe].nombre} empiece el viaje.`);
      }
      if (red) pintar(); else if (codigo) unir(codigo, ''); else inicio();
      const piso = [kit.colision(0, -1, 0, 40, 1, 30)];
      return { update(dt, t) { animar(dt, t); if (red?.inicia && nota) { const s = `¡Hay rivales! Empieza en ${Math.max(0, Math.ceil((red.inicia - performance.now()) / 1000))} s`; if (s !== dicho) nota.textContent = dicho = s; } js.forEach((j, i) => { j.modo = red?.ocupados[i] ? 'celebrar' : null; j.mover(dt, piso); }); } };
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
      const jugadores = PANDAS.map((_, i) => new Luchador(i, { humano: i < puestos.length && !puestos[i].bot, escena }));
      const mayor = Math.max(...chispas);
      if (mayor > 0) jugadores.forEach((j, i) => { if (chispas[i] === mayor) j.panda.ponerTraje(true); });
      let fase = 'reglas', reloj = def.segundos, cuenta = 3.2, ultimo = 4, espera = 0;
      const flotantes = [], v = new THREE.Vector3(), centro = new THREE.Vector3(), meta = new THREE.Vector3(); let primera = true;
      const ctx = { ...base, jugadores, colisiones: [], terminar() { if (fase === 'juego') acabar(); },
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
      let tabla = null, cifras = [];

      function empezar() {
        fase = 'cuenta'; reglas.remove();
        tabla = nodo('div', 'marcador', raiz);
        cifras = jugadores.map((j) => { const f = nodo('div', 'marca', tabla); f.style.setProperty('--c', j.color); nodo('span', '', f, nombreDe(j.i)); return nodo('b', '', f, '0'); });
      }
      function acabar() {
        fase = 'fin'; espera = 1.6; hud.reloj(null); audio.efecto('campana'); hud.aviso('¡Tiempo!', 1.4);
      }
      function resultados() {
        fase = 'resultados'; tabla.remove();
        const orden = clasificar(jugadores, 'puntos');
        orden.forEach(({ j, lugar }) => { chispas[j.i] += PREMIO[lugar]; j.modo = lugar === 0 ? 'celebrar' : null; });
        audio.efecto('exito');
        const r = nodo('div', 'reglas', raiz); nodo('h2', '', r, tituloGanador(orden, def.pais));
        for (const { j, lugar } of orden) { const f = nodo('div', 'renglon', r); f.style.setProperty('--c', j.color); nodo('b', '', f, `${lugar + 1}.`); nodo('strong', '', f, j.nombre); nodo('span', '', f, `${j.puntos} ${j.puntos === 1 ? 'punto' : 'puntos'}`); nodo('em', '', f, `+${PREMIO[lugar]} chispas`); }
        nodo('p', 'listo', r, `Aprieta ${tecla} para seguir`); espera = 1.2;
      }

      return {
        dispose() { nivel.dispose?.(); if (red) red.vigia = null; },
        update(dt, t) {
          dispositivos.leer();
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
          else if (fase === 'resultados') { espera -= dt; if ((espera <= 0 && algunoAprieta()) || (red && espera < -8)) { fase = 'listo'; limpiar(); base.completar(); } }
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
        const j = new Luchador(i, { humano: true, escena }); j.poner(X[n], h, 0, 0); if (!lugar) j.panda.ponerTraje(true); j.modo = lugar === 3 ? null : 'celebrar'; return j;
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
  const acabarViaje = () => { if (!red) { terminarTodo(); salir(); return; } red.terminar(); limpiar(); dispositivos = SIN_CONTROLES; abrir(salaEnLinea(), { etiqueta: 'Otra vuelta', breve: true, seguir() {} }); };
  const premiar = () => ir(podio, { etiqueta: 'Fin del viaje', seguir: acabarViaje });
  const jugar = () => ir(partida(arenas[parada]), { etiqueta: arenas[parada].pais, seguir: () => { parada++; parada < arenas.length ? viajar() : premiar(); } });
  const viajar = () => ir(mapa(), { etiqueta: `Parada ${parada + 1}`, breve: true, seguir: jugar });

  async function cargarArenas(ids) { arenas = []; for (const id of ids) { const m = modulos[`./arenas/${id}.js`]; if (m) arenas.push((await m()).default); } }
  return {
    cerrar: terminarTodo,
    async enLinea(codigo = null) { terminarTodo(); await cargarArenas(RUTA); abrir(salaEnLinea(codigo), { etiqueta: 'Hasta 4 pantallas', breve: true, seguir() {} }); },
    // solo: id de una arena para probarla directo, con un humano en el teclado 1
    async empezar(solo = null) {
      terminarTodo(); dispositivos = crearDispositivos();
      await cargarArenas(solo ? [solo] : RUTA);
      if (!arenas.length) { terminarTodo(); salir(); return; }
      if (solo) { puestos = [dispositivos.lista[0]]; puestos[0].bot = /[?&]bots/.test(location.search); chispas = [0, 0, 0, 0]; parada = 0; abrir(partida(arenas[0]), { etiqueta: arenas[0].pais, seguir: () => { terminarTodo(); salir(); } }); return; }
      abrir(sala, { etiqueta: '1 a 4 jugadores', breve: true, seguir: viajar });
    }
  };
}
