// Caritas de 12 x 12 píxeles para los diálogos, con los mismos colores que los personajes 3D
const OSO = ['aa........aa', 'aaa......aaa', '.bbbbbbbbbb.', 'bbbbbbbbbbbb', 'bbnnbbbbnnbb', 'bnnwbbbbwnnb', 'bnnnbbbbnnnb', 'bbbbbnnbbbbb', 'bbbbbbbbbbbb', '.bbbbnnbbbb.', '..ssssssss..', '.ssssssssss.'];
const con = (cambios) => OSO.map((f, i) => cambios[i] ?? f);
const RETRATOS = {
  Panda: [OSO, { a: '#2ee87a', s: '#23a85a' }],
  Mamá: [OSO, { a: '#f08fb8', s: '#d9567f' }],
  Papá: [con({ 0: '...hhhhhh...', 1: 'hhhhhhhhhhhh' }), { h: '#e0b45a', s: '#3f73c4' }],
  Abuelita: [con({ 4: 'bgggbbbbgggb', 5: 'bgnwggggwngb', 6: 'bgggbbbbgggb' }), { a: '#ffc53d', g: '#7a4a2b', s: '#e08a2e' }],
  Hermanita: [OSO, { a: '#c79bff', s: '#8a4fd0' }],
  Santa: [['....rrrr.bb.', '..rrrrrrrbb.', '.rrrrrrrrr..', 'bbbbbbbbbbbb', '.pppppppppp.', '.ppnppppnpp.', '.ppppqqpppp.', '.bbbbbbbbbb.', '.bbbbnnbbbb.', '.bbbbbbbbbb.', '..bbbbbbbb..', '...bbbbbb...'], { r: '#d92f3a', p: '#f0b995', q: '#d98a6a' }],
  Paraba: [['....aaaa....', '..aaaaaaaa..', '.aaaaaaaaaa.', '.adddaaddda.', '.adndaadnda.', '.adddaaddda.', '.aaannnnaaa.', '.aadnnnndaa.', '..aannnnaa..', '..aaannaaa..', '.aaaaaaaaaa.', 'aaaaaaaaaaaa'], { a: '#2d79ed', d: '#ffc53d' }]
};
const BASE = { b: '#f5f5f2', n: '#161b22', w: '#ffffff' };

// Gestos: filas que cambian sobre la cara de oso. Los lentes de Abuelita se quedan y solo cambia la boca.
const OJOS = {
  feliz: { 4: 'bbnnbbbbnnbb', 5: 'bnwnbbbbnwnb', 6: 'bwnwbbbbwnwb' }, susto: { 5: 'bnwwbbbbwwnb', 6: 'bnwwbbbbwwnb' },
  triste: { 5: 'bnnnbbbbnnnb', 6: 'bnnwbbbbwnnb', 7: 'bbbtbnnbbbbb' }, picaro: { 5: 'bnnwbbbbnnnb', 6: 'bnnnbbbbwwwb' }, firme: { 4: 'bnnbbbbbbnnb', 5: 'bnnnbbbbnnnb', 6: 'bnnwbbbbwnnb' }
};
const BOCA = { feliz: { 8: 'bbbnbbbbnbbb', 9: '.bbbnnnnbbb.' }, susto: { 9: '.bbbnnnnbbb.', 10: '..ssnnnnss..' }, triste: { 9: '.bbbnnnnbbb.', 8: 'bbbbbbbbbbbb' }, picaro: { 8: 'bbbbbbbbnbbb', 9: '.bbbnnnnbbb.' }, firme: {} };

export function retrato(quien, gesto = '') {
  const r = RETRATOS[quien]; if (!r) return '';
  const tinta = { ...BASE, t: '#6fc3ff', ...r[1] }, oso = r[0][8] === OSO[8] && BOCA[gesto];
  const filas = !oso ? r[0] : r[0].map((f, i) => BOCA[gesto][i] ?? (quien === 'Abuelita' ? f : OJOS[gesto][i] ?? f));
  return `<svg viewBox="0 0 12 12" aria-hidden="true" shape-rendering="crispEdges">${filas.map((f, y) => [...f].map((c, x) => (tinta[c] ? `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${tinta[c]}"/>` : '')).join('')).join('')}</svg>`;
}
