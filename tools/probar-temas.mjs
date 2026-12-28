import { TEMAS_PAISES } from '../src/core/temas.js';

const compas = { nieve: 8, tech: 8, posada: 6, gaita: 6, matsuri: 8 };
const esperados = Object.keys(compas);
const semitonos = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const freqMidi = (nota) => {
  const [, letra, sostenido, octava] = nota.match(/^([A-G])(#?)(\d)$/);
  return (Number(octava) + 1) * 12 + semitonos[letra] + (sostenido ? 1 : 0);
};
let errores = 0;

function exigir(condicion, mensaje) {
  if (!condicion) { console.error(`ERROR: ${mensaje}`); errores++; }
}

for (const nombre of esperados) {
  const tema = TEMAS_PAISES[nombre];
  exigir(tema && typeof tema === 'object', `falta el tema ${nombre}`);
  if (!tema) continue;
  exigir(typeof tema.m === 'string' && tema.m.length > 0, `${nombre}: m debe ser una cadena no vacía`);
  exigir([ 'sine', 'triangle', 'square' ].includes(tema.onda), `${nombre}: onda no válida`);

  const tokens = tema.m.trim().split(/\s+/);
  let total = 0;
  const notas = [];
  let formatoValido = true;
  for (const token of tokens) {
    const match = token.match(/^(-|[A-G]#?\d):([1-9]\d*)$/);
    if (!match) {
      exigir(false, `${nombre}: token inválido "${token}"`);
      formatoValido = false;
      continue;
    }
    const duracion = Number(match[2]);
    total += duracion;
    if (match[1] !== '-') {
      const midi = freqMidi(match[1]);
      notas.push({ nombre: match[1], midi });
      exigir(midi >= 55 && midi <= 88, `${nombre}: ${match[1]} fuera de G3–E6`);
    }
  }
  exigir(formatoValido, `${nombre}: corrige el formato de melodía`);
  exigir(total % compas[nombre] === 0, `${nombre}: ${total} corcheas no completan compases de ${compas[nombre]}`);
  const corchea = Number(tema.corchea);
  const segundos = total * corchea;
  exigir(Number.isFinite(corchea) && corchea > 0, `${nombre}: corchea debe ser positiva`);
  exigir(segundos >= 20 && segundos <= 45, `${nombre}: duración ${segundos.toFixed(2)} s fuera de 20–45 s`);

  if (notas.length) {
    const grave = notas.reduce((a, b) => a.midi <= b.midi ? a : b);
    const aguda = notas.reduce((a, b) => a.midi >= b.midi ? a : b);
    console.log(`${nombre}: ${segundos.toFixed(2)} s, ${notas.length} notas, grave ${grave.nombre}, aguda ${aguda.nombre}`);
  } else {
    exigir(false, `${nombre}: no contiene notas`);
  }
}

for (const nombre of Object.keys(TEMAS_PAISES)) exigir(esperados.includes(nombre), `nombre inesperado ${nombre}`);
if (errores) process.exit(1);
