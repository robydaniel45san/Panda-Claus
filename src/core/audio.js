// Sonido generado por código. Las melodías son villancicos de dominio público.
import { TEMAS_PAISES } from './temas.js';
const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const nota = (s) => { const m = s.match(/^([A-G])(#?)(\d)$/); return 440 * 2 ** ((N[m[1]] + (m[2] ? 1 : 0) + (m[3] - 4) * 12 - 9) / 12); };

// "nota:duración en corcheas", "-" es silencio
const JINGLE = 'E4:2 E4:2 E4:4 E4:2 E4:2 E4:4 E4:2 G4:2 C4:3 D4:1 E4:8 F4:2 F4:2 F4:3 F4:1 F4:2 E4:2 E4:2 E4:1 E4:1 E4:2 D4:2 D4:2 E4:2 D4:4 G4:4 E4:2 E4:2 E4:4 E4:2 E4:2 E4:4 E4:2 G4:2 C4:3 D4:1 E4:8 F4:2 F4:2 F4:3 F4:1 F4:2 E4:2 E4:2 E4:1 E4:1 G4:2 G4:2 F4:2 D4:2 C4:8';
const DECK = 'G4:3 F4:1 E4:2 D4:2 C4:2 D4:2 E4:2 C4:2 D4:1 E4:1 F4:1 D4:1 E4:3 D4:1 C4:2 B3:2 C4:4 G4:3 F4:1 E4:2 D4:2 C4:2 D4:2 E4:2 C4:2 D4:1 E4:1 F4:1 D4:1 E4:3 D4:1 C4:2 B3:2 C4:4 D4:3 E4:1 F4:2 D4:2 E4:3 F4:1 G4:2 D4:2 E4:1 F#4:1 G4:2 A4:1 B4:1 C5:2 B4:2 A4:2 G4:4 G4:3 F4:1 E4:2 D4:2 C4:2 D4:2 E4:2 C4:2 A4:1 A4:1 A4:1 A4:1 G4:3 F4:1 E4:2 D4:2 C4:4';
const NOCHE = 'G4:3 A4:1 G4:2 E4:6 G4:3 A4:1 G4:2 E4:6 D5:4 D5:2 B4:6 C5:4 C5:2 G4:6 A4:4 A4:2 C5:3 B4:1 A4:2 G4:3 A4:1 G4:2 E4:6 A4:4 A4:2 C5:3 B4:1 A4:2 G4:3 A4:1 G4:2 E4:6 D5:4 D5:2 F5:3 D5:1 B4:2 C5:6 E5:6 C5:2 G4:2 E4:2 G4:3 F4:1 D4:2 C4:6 -:6';
const DESEO = 'G4:2 C5:2 C5:1 D5:1 C5:1 B4:1 A4:2 A4:2 A4:2 D5:2 D5:1 E5:1 D5:1 C5:1 B4:2 G4:2 G4:2 E5:2 E5:1 F5:1 E5:1 D5:1 C5:2 A4:2 G4:1 G4:1 A4:2 D5:2 B4:2 C5:4';
const TEMAS = {
  ...TEMAS_PAISES,
  oficina: { m: NOCHE, corchea: 0.21, onda: 'triangle', bajo: 0.35 },
  azotea: { m: DECK, corchea: 0.17, onda: 'square', bajo: 0.6 },
  vuelo: { m: JINGLE, corchea: 0.135, onda: 'square', bajo: 0.8 },
  camino: { m: DESEO, corchea: 0.145, onda: 'square', bajo: 0.8 },
  cena: { m: NOCHE, corchea: 0.27, onda: 'sine', bajo: 0.5 }
};

// Fondo de cada lugar: viento o zumbido, y de vez en cuando grillos o brasas.
// Va unos 25 a 30 dB por debajo de las voces: más fuerte se oye como un ventilador
const LUGARES = {
  oficina: { corte: 210, vol: 0.016, vaiven: 20 }, azotea: { corte: 420, vol: 0.025, vaiven: 240, suelto: 'grillo' },
  vuelo: { corte: 760, vol: 0.032, vaiven: 420 }, camino: { corte: 330, vol: 0.022, vaiven: 150, suelto: 'grillo' }, cena: { corte: 240, vol: 0.016, vaiven: 40, suelto: 'brasa' }
};
const VOCES = `${import.meta.env?.BASE_URL ?? '/'}voz/`; // las genera tools/voces.py

// Nombre del archivo de cada línea. Es la misma cuenta que hace tools/voces.py
export function claveVoz(quien, texto) {
  let h = 0x811c9dc5;
  for (const b of new TextEncoder().encode(`${quien}|${texto}`)) h = Math.imul(h ^ b, 0x01000193) >>> 0;
  return h.toString(16).padStart(8, '0');
}

const azar = Math.random; // propio: en línea Math.random va sembrado y el sonido no debe gastarlo

export function crearAudio(volumen = { musica: 0.7, efectos: 0.8, voz: 0.9 }) {
  let ac = null, maestro, musicaG, efectosG, vozG, oido, muestras, fondo = null, bajo = false, tema = null, pasos = [], i = 0, cuando = 0, silencio = false;
  function arrancar() {
    if (ac) { ac.resume(); return; }
    ac = new AudioContext();
    maestro = ac.createGain(); maestro.gain.value = silencio ? 0 : 0.5; maestro.connect(ac.destination);
    musicaG = ac.createGain(); musicaG.connect(maestro); efectosG = ac.createGain(); efectosG.connect(maestro);
    vozG = ac.createGain(); oido = ac.createAnalyser(); oido.fftSize = 512; muestras = new Float32Array(512); vozG.connect(oido).connect(maestro);
    mezclar(0); ambiente(tema);
    cuando = ac.currentTime + 0.1;
  }
  // Los volúmenes de fábrica (0.7 y 0.8) suenan como siempre; en pausa la música baja
  function mezclar(suave = 0.08) {
    if (!ac) return;
    musicaG.gain.setTargetAtTime((0.22 * volumen.musica / 0.7) * (bajo ? 0.3 : voz ? 0.42 : 1), ac.currentTime, suave || 0.001);
    vozG.gain.setTargetAtTime(1.6 * (volumen.voz ?? 0.9), ac.currentTime, suave || 0.001);
    efectosG.gain.setTargetAtTime(volumen.efectos / 0.8, ac.currentTime, suave || 0.001);
  }
  function tono(f, t, dur, { onda = 'square', vol = 0.2, hasta = null, dest = efectosG } = {}) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = onda; o.frequency.setValueAtTime(f, t);
    if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g).connect(dest); o.start(t); o.stop(t + dur + 0.03);
  }
  function ruido(t, dur, vol, corte) {
    const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate), d = b.getChannelData(0);
    for (let k = 0; k < d.length; k++) d[k] = (azar() * 2 - 1) * (1 - k / d.length) ** 2;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = b; f.type = 'lowpass'; f.frequency.value = corte; g.gain.value = vol;
    s.connect(f).connect(g).connect(efectosG); s.start(t);
  }
  // ---------- Voces ----------
  let indice = {}, emociones = {}, voz = null; const grabadas = new Map();
  if (typeof document !== 'undefined') fetch(`${VOCES}voz.json`).then((r) => r.json()).then((x) => { indice = x; }).catch(() => { /* sin voces se juega con texto */ });
  if (typeof document !== 'undefined') fetch(`${VOCES}emocion.json`).then((r) => r.json()).then((x) => { emociones = x; }).catch(() => { /* sin gestos la cara queda tranquila */ });
  function traer(k) {
    if (!grabadas.has(k)) {
      if (grabadas.size > 20) grabadas.delete(grabadas.keys().next().value);
      grabadas.set(k, fetch(`${VOCES}${k}.mp3`).then((r) => r.arrayBuffer()).then((b) => ac.decodeAudioData(b)).catch(() => { grabadas.delete(k); return null; }));
    }
    return grabadas.get(k);
  }
  function sonar(v) {
    const s = ac.createBufferSource(); s.buffer = v.onda; let salida = s;
    if (v.telefono) for (const [tipo, f] of [['highpass', 480], ['lowpass', 3000]]) { const q = ac.createBiquadFilter(); q.type = tipo; q.frequency.value = f; salida = salida.connect(q); }
    salida.connect(vozG); s.onended = () => { if (v.s === s) terminarVoz(v); };
    v.s = s; v.desde = ac.currentTime - v.leido; s.start(0, v.leido);
  }
  function terminarVoz(v) { if (voz !== v) return; voz = null; const s = v.s; v.s = null; s?.stop(); mezclar(0.25); v.fin?.(); }
  const callar = () => { if (voz) terminarVoz(voz); };
  // Dice una línea y devuelve cuántos segundos dura, o 0 si no hay voz para ella
  function hablar(quien, texto, { telefono = false, fin } = {}) {
    callar(); const k = claveVoz(quien, texto), dura = indice[k];
    if (!ac || !dura || silencio || !volumen.voz) return 0;
    const v = voz = { telefono, fin, leido: 0, s: null, onda: null }; mezclar(0.12);
    traer(k).then((onda) => { if (voz !== v) return; if (!onda) { terminarVoz(v); return; } v.onda = onda; if (!bajo) sonar(v); });
    return dura;
  }
  // En pausa la voz se detiene y después sigue donde estaba
  function detenerVoz(si) {
    if (!voz?.onda) return;
    if (si && voz.s) { const s = voz.s; voz.s = null; voz.leido = ac.currentTime - voz.desde; s.stop(); } else if (!si && !voz.s) sonar(voz);
  }

  // ---------- Ambiente ----------
  function ambiente(n) {
    if (!ac) return; const t = ac.currentTime;
    if (fondo) { const { g, partes } = fondo; g.gain.setTargetAtTime(0, t, 0.5); for (const p of partes) p.stop(t + 3); fondo = null; }
    const l = LUGARES[n]; if (!l) return;
    const largo = ac.sampleRate * 5, b = ac.createBuffer(1, largo, ac.sampleRate), d = b.getChannelData(0); let x = 0;
    for (let k = 0; k < largo; k++) { x = x * 0.985 + (azar() * 2 - 1) * 0.12; d[k] = x; }
    for (let k = 0, m = 4000; k < m; k++) d[largo - m + k] = d[largo - m + k] * (1 - k / m) + d[0] * (k / m); // une el final con el comienzo
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), o = ac.createOscillator(), og = ac.createGain();
    s.buffer = b; s.loop = true; f.type = 'lowpass'; f.frequency.value = l.corte; o.frequency.value = 0.13; og.gain.value = l.vaiven;
    o.connect(og).connect(f.frequency); g.gain.value = 0; g.gain.setTargetAtTime(l.vol, t, 1.2);
    s.connect(f).connect(g).connect(efectosG); s.start(); o.start(); fondo = { g, partes: [s, o], suelto: l.suelto };
  }
  const SUELTOS = {
    grillo(t) { const f = 4100 + azar() * 500, v = 0.006 + azar() * 0.009; for (let k = 0; k < 3; k++) tono(f, t + k * 0.055, 0.04, { onda: 'sine', vol: v }); },
    brasa(t) { ruido(t, 0.02 + azar() * 0.03, 0.05 + azar() * 0.08, 2600); }
  };
  const EF = {
    salto: (t) => tono(260, t, 0.16, { hasta: 520, vol: 0.12 }),
    moneda: (t) => { tono(988, t, 0.08, { vol: 0.12 }); tono(1319, t + 0.07, 0.25, { vol: 0.12 }); },
    regalo: (t) => [523, 659, 784, 1047].forEach((f, k) => tono(f, t + k * 0.06, 0.2, { vol: 0.11 })),
    golpe: (t) => { tono(180, t, 0.2, { hasta: 60, vol: 0.25 }); ruido(t, 0.15, 0.3, 1200); },
    error: (t) => { tono(220, t, 0.16, { onda: 'sawtooth', vol: 0.12 }); tono(165, t + 0.15, 0.3, { onda: 'sawtooth', vol: 0.12 }); },
    exito: (t) => [523, 659, 784, 1047, 784, 1047].forEach((f, k) => tono(f, t + k * 0.1, 0.28, { vol: 0.13 })),
    choque: (t) => { ruido(t, 1.4, 0.9, 420); tono(110, t, 1.1, { onda: 'sine', hasta: 28, vol: 0.6 }); },
    alarma: (t) => [0, 0.32].forEach((k) => { tono(880, t + k, 0.14, { vol: 0.12 }); tono(660, t + k + 0.15, 0.14, { vol: 0.12 }); }),
    campana: (t) => [1, 2.4, 3.9].forEach((k) => tono(523 * k, t, 1.8 / k, { onda: 'sine', vol: 0.2 / k })),
    cohete: (t) => { tono(300, t, 0.5, { onda: 'sine', hasta: 1800, vol: 0.08 }); ruido(t + 0.5, 0.7, 0.45, 1800); },
    paso: (t) => ruido(t, 0.05, 0.09, 700),
    aterriza: (t) => { ruido(t, 0.09, 0.2, 520); tono(120, t, 0.09, { onda: 'sine', hasta: 70, vol: 0.14 }); },
    letra: (t) => tono(720, t, 0.03, { onda: 'triangle', vol: 0.035 }),
    menu: (t) => tono(660, t, 0.05, { onda: 'triangle', vol: 0.09 }),
    estrella: (t) => [784, 1175, 1568].forEach((f, k) => tono(f, t + k * 0.07, 0.35, { onda: 'triangle', vol: 0.16 })),
    paraba: (t) => [0, 0.12].forEach((k) => tono(900, t + k, 0.1, { onda: 'sawtooth', hasta: 1500, vol: 0.07 }))
  };
  // Programa la música un poco por adelantado
  setInterval(() => {
    if (!ac || !tema || ac.state !== 'running') return;
    if (fondo?.suelto && !bajo && azar() < 0.16) SUELTOS[fondo.suelto](ac.currentTime + azar() * 0.08);
    if (cuando < ac.currentTime) cuando = ac.currentTime + 0.05;
    while (cuando < ac.currentTime + 0.4) {
      const c = TEMAS[tema], [n, d] = pasos[i % pasos.length], dur = d * c.corchea;
      if (n !== '-') {
        const f = nota(n);
        tono(f, cuando, dur * 0.95, { onda: c.onda, vol: 0.3, dest: musicaG });
        if (d >= 2) tono(f / 4, cuando, Math.min(dur, 0.5), { onda: 'triangle', vol: c.bajo, dest: musicaG });
      }
      cuando += dur; i++;
    }
  }, 90);
  return {
    arrancar, mezclar, bajar(si) { bajo = si; mezclar(); detenerVoz(si); },
    hablar, callar, get hablando() { return !!voz; },
    decir: (quien, texto) => new Promise((ok) => { if (!hablar(quien, texto, { fin: ok })) ok(); }),
    preparar(quien, texto) { const k = claveVoz(quien, texto); if (ac && indice[k] && volumen.voz) traer(k); },
    // Gestos y palabras fuertes de esa línea, que salen del mismo guion con que se actuó la voz
    emocion: (quien, texto) => emociones[claveVoz(quien, texto)],
    // Qué parte de la línea ya se escuchó, de 0 a 1
    get avanceVoz() { return voz?.s ? Math.max(0, (ac.currentTime - voz.desde) / voz.onda.duration) : voz?.onda ? voz.leido / voz.onda.duration : 0; },
    // Qué tan fuerte suena la voz ahora, de 0 a 1: mueve el retrato
    nivelVoz() { if (!voz?.s) return 0; oido.getFloatTimeDomainData(muestras); let s = 0; for (const m of muestras) s += m * m; return Math.min(1, Math.sqrt(s / muestras.length) * 5); },
    efecto(n) { if (ac && EF[n]) EF[n](ac.currentTime + 0.005); },
    musica(n) { if (n === tema) return; tema = n; i = 0; if (n) pasos = TEMAS[n].m.split(' ').map((x) => { const [a, b] = x.split(':'); return [a, +b]; }); if (ac) cuando = ac.currentTime + 0.25; ambiente(n); },
    alternarSilencio() { silencio = !silencio; if (ac) maestro.gain.value = silencio ? 0 : 0.5; return silencio; }
  };
}
