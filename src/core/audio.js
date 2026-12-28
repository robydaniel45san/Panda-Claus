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

const azar = Math.random; // propio: en línea Math.random va sembrado y el sonido no debe gastarlo

export function crearAudio() {
  let ac = null, maestro, musicaG, tema = null, pasos = [], i = 0, cuando = 0, silencio = false;
  function arrancar() {
    if (ac) { ac.resume(); return; }
    ac = new AudioContext();
    maestro = ac.createGain(); maestro.gain.value = silencio ? 0 : 0.5; maestro.connect(ac.destination);
    musicaG = ac.createGain(); musicaG.gain.value = 0.22; musicaG.connect(maestro);
    cuando = ac.currentTime + 0.1;
  }
  function tono(f, t, dur, { onda = 'square', vol = 0.2, hasta = null, dest = maestro } = {}) {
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
    s.connect(f).connect(g).connect(maestro); s.start(t);
  }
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
    paraba: (t) => [0, 0.12].forEach((k) => tono(900, t + k, 0.1, { onda: 'sawtooth', hasta: 1500, vol: 0.07 }))
  };
  // Programa la música un poco por adelantado
  setInterval(() => {
    if (!ac || !tema || ac.state !== 'running') return;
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
    arrancar,
    efecto(n) { if (ac && EF[n]) EF[n](ac.currentTime + 0.005); },
    musica(n) { if (n === tema) return; tema = n; i = 0; if (n) pasos = TEMAS[n].m.split(' ').map((x) => { const [a, b] = x.split(':'); return [a, +b]; }); if (ac) cuando = ac.currentTime + 0.25; },
    alternarSilencio() { silencio = !silencio; if (ac) maestro.gain.value = silencio ? 0 : 0.5; return silencio; }
  };
}
