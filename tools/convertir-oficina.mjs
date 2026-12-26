// Convierte las piezas del artefacto "Oficina del panda dev" (.part.txt) en src/datos/oficina.json.
// Uso: node tools/convertir-oficina.mjs <carpeta con los .part.txt>
// Cada figura queda como [tipo, datos]: caja [cx,cy,cz,w,h,d] o prisma {eje, pts, a, b}.
// Ejes del juego: x igual, y hacia arriba (z original), z hacia el frente (-y original). Unidad: mm.
import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2];
const OMITIR = /^panda_|^hoodie|^chair$/; // el panda y su silla van aparte, animados
const num = (e, v) => Function(...Object.keys(v), `return (${e})`)(...Object.values(v));
const lista = (e, v) => Function(...Object.keys(v), `return (${e})`)(...Object.values(v));
const r = (n) => Math.round(n * 100) / 100;
const piezas = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.part.txt')).sort()) {
  const nombre = f.replace('.part.txt', '');
  if (OMITIR.test(nombre)) continue;
  const src = fs.readFileSync(path.join(dir, f), 'utf8').replace(/^\s*\/\/.*$/gm, '');
  const vars = {};
  for (const m of src.matchAll(/^\s*param (\w+): length = ([\d.]+)/gm)) vars[m[1]] = +m[2];
  for (const m of src.matchAll(/^\s*let (\w+) = (.+)$/gm)) vars[m[1]] = num(m[2], vars);
  const color = src.match(/^\s*color "(#\w+)"/m)?.[1] ?? '#ffffff';
  const planos = {};
  for (const m of src.matchAll(/sketch (\w+) on (xy|xz|yz)\(([^)]+)\) \{([\s\S]*?)\n?\s*\}(?=\s*\n)/g)) {
    planos[m[1]] = { plano: m[2], v: num(m[3], vars), cuerpo: m[4] };
  }
  const formas = [];
  for (const m of src.matchAll(/^\s*\w+ = extrude\((\w+), ([\d.]+)(, down: true)?\)/gm)) {
    const p = planos[m[1]];
    if (!p) { console.warn('sin plano', nombre, m[1]); continue; }
    const largo = +m[2] * (m[3] ? -1 : 1);
    // tramo sobre el eje de extrusión, ya en ejes del juego
    const [a, b] = [p.v, p.v + largo].sort((x, y) => x - y);
    const caja = (u, v, w, h) => {
      const c = (a + b) / 2, g = b - a;
      if (p.plano === 'xy') formas.push(['c', [u, c, -v, w, g, h].map(r)]);
      if (p.plano === 'xz') formas.push(['c', [u, v, c, w, h, g].map(r)]);
      if (p.plano === 'yz') formas.push(['c', [c, v, -u, g, h, w].map(r)]);
    };
    for (const q of p.cuerpo.matchAll(/rect\(([^,]+), ([^,]+), center: \[([^,]+), ([^\]]+)\]\)/g)) {
      const [w, h, u, v] = q.slice(1, 5).map((e) => num(e, vars));
      caja(u, v, w, h);
    }
    for (const q of p.cuerpo.matchAll(/circle\(d: ([\d.]+), center: \[([^,]+), ([^\]]+)\]\)/g)) {
      formas.push(['o', [+q[2], a, -q[3], q[1] / 2, b - a].map(r)]);
    }
    for (const q of p.cuerpo.matchAll(/polygon\((\[\[[\s\S]*?\]\])\)/g)) {
      formas.push(['p', { eje: p.plano, pts: lista(q[1], vars).map((k) => k.map(r)), a: r(a), b: r(b) }]);
    }
  }
  if (!formas.length) console.warn('vacía', nombre);
  piezas.push({ nombre, color, formas });
}
fs.writeFileSync(new URL('../src/datos/oficina.json', import.meta.url), JSON.stringify(piezas));
console.log(piezas.length, 'piezas', piezas.reduce((n, p) => n + p.formas.length, 0), 'figuras');
