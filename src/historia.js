// Páginas de libro entre capítulos. Hilo de toda la historia: "Un paso más, hijito. Solo uno más."
import './historia.css';

export const PAGINAS = [
  { emblema: 'ventana', texto: [
    'En la ciudad más calurosa de la Navidad, cuando todas las casas ya olían a cena, quedaba una sola ventana encendida en lo alto de un edificio.',
    'Detrás de ella, un panda cuidaba que el mundo siguiera funcionando. De chico, cada vez que se caía, su mamá le decía lo mismo:'
  ], frase: 'Un paso más, hijito. Solo uno más.' },
  { emblema: 'trineo', texto: [
    'Del cielo no cayó una estrella. Cayó un hombre de rojo, con el trineo hecho pedazos y millones de promesas sin cumplir.',
    'Panda pudo haber mirado para otro lado. Nadie lo habría sabido. Pero él lo habría sabido.'
  ], frase: 'Cuando todo se rompe, alguien tiene que recoger la primera pieza.' },
  { emblema: 'estrella', texto: [
    'Nadie nace sabiendo volar. Panda tenía miedo, un gorro prestado y cuatro parabas que cobraban en cuñapés.',
    'Pero en alguna parte del mundo, una niña miraba el cielo y se negaba a dormirse. Todavía creía.'
  ], frase: 'Ser valiente no es no temblar. Es ir temblando.' },
  { emblema: 'huellas', texto: [
    'La magia se acabó veinte minutos antes de las doce, justo cuando más falta hacía.',
    'Había llevado regalos a todos los hogares de la Tierra, menos a uno. Ya no tenía trineo ni alas. Le quedaban dos pies y una voz en la memoria.'
  ], frase: 'Un paso más, hijito. Solo uno más.' },
  { emblema: 'puerta', texto: [
    'Cruzó océanos, tormentas y micros sin freno. Y al final de todo, lo más difícil resultó ser una puerta de madera.',
    'Detrás había risas, olor a picana y una silla. Panda levantó la mano para tocar, y le tembló.'
  ], frase: 'A veces, el último paso es el más valiente.' }
];

// Dibujos de 11 x 9 píxeles: r rojo, d dorado, v verde, o oscuro, c crema
const EMBLEMAS = {
  ventana: ['ooooooooooo', 'odddodddddo', 'odddodddddo', 'odddodddddo', 'ooooooooooo', 'odddodccddo', 'odddoccccdo', 'odddocoocdo', 'ooooooooooo'],
  trineo: ['...........', '.dd........', 'd.rr.......', '..rrr....d.', '..rrrrrrrr.', '..rrrrrrr..', '...d...d..d', 'ddddddddddd', '...........'],
  estrella: ['.....d.....', '.....d.....', '....ddd....', '.ddddddddd.', '...ddddd...', '...ddddd...', '..ddd.ddd..', '..d.....d..', '...........'],
  huellas: ['.o.o.......', 'o.o.o......', '.ooo.......', '.ooo...o.o.', '......o.o.o', '.......ooo.', '.o.o...ooo.', '.ooo.......', '.ooo.......'],
  puerta: ['...vvvvv...', '..vrvvvrv..', '..rrrrrrr..', '..rrvvvrr..', '..rrvrvrr..', '..rrvvvrr..', '..rrrrrdr..', '..rrrrrrr..', '.ooooooooo.']
};
const TINTAS = { r: '#b3262f', d: '#c98f1d', v: '#2f7d4f', o: '#3a2c22', c: '#f7eed8' };

function dibujo(nombre) {
  const p = EMBLEMAS[nombre].flatMap((f, y) => [...f].map((c, x) => (TINTAS[c] ? `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${TINTAS[c]}"/>` : '')));
  return `<svg viewBox="0 0 11 9" aria-hidden="true">${p.join('')}</svg>`;
}

// Muestra la página del capítulo y termina cuando el jugador la pasa
export function leerPagina(i, titulo, hora) {
  const pagina = PAGINAS[i]; if (!pagina) return Promise.resolve();
  const libro = document.createElement('section'); libro.id = 'libro'; libro.tabIndex = -1; libro.setAttribute('aria-label', `Capítulo ${i + 1}: ${titulo}`);
  libro.innerHTML = `<article><header>${dibujo(pagina.emblema)}<small>Capítulo ${i + 1} · ${hora}</small><h2>${titulo}</h2></header>${pagina.texto.map((x) => `<p>${x}</p>`).join('')}<blockquote>${pagina.frase}</blockquote><button type="button">Pasar la página <kbd>Espacio</kbd></button></article>`;
  document.body.append(libro); libro.focus();
  return new Promise((fin) => {
    const desde = performance.now();
    const pasar = () => { if (performance.now() - desde < 350) return; removeEventListener('keydown', tecla, true); libro.classList.add('fuera'); setTimeout(() => libro.remove(), 350); fin(); };
    const tecla = (e) => { if (!['Space', 'Enter', 'KeyE'].includes(e.code)) return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) pasar(); };
    addEventListener('keydown', tecla, true); libro.addEventListener('click', pasar);
  });
}
