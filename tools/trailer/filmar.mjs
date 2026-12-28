// node tools/trailer/filmar.mjs <carpeta> [--vertical] [--boceto] [toma ...]
// Boceto: tres fotos chicas por toma para revisar encuadres. Sin boceto: un mp4 de 1080p por toma, a 30 cuadros.
import fs from 'node:fs'; import path from 'node:path';
import { abrirEstudio } from './estudio.mjs'; import { TOMAS, prepara } from './tomas.mjs';
const [carpeta, ...resto] = process.argv.slice(2), boceto = resto.includes('--boceto'), vertical = resto.includes('--vertical');
const ids = resto.filter((x) => !x.startsWith('--')), cola = ids.length ? ids : Object.keys(TOMAS), equipos = +(process.env.EQUIPOS ?? 3);
fs.mkdirSync(carpeta, { recursive: true });
const [w, h] = (vertical ? [1080, 1920] : [1920, 1080]).map((x) => (boceto ? x / 3 : x));
const t0 = Date.now();
async function equipo() {
  const e = await abrirEstudio(w, h);
  for (let id; (id = cola.shift());) {
    const { q, seg, prep, vel = 1 } = TOMAS[id], t1 = Date.now();
    try {
      await e.escena(q);
      await e.p.evaluate((v) => { window.toma = window.alCuadro = null; window.ancho = v ? 1.35 : 1; }, vertical);
      await e.p.evaluate(prepara(prep));
      if (boceto) for (let i = 0; i < 3; i++) {
        await e.p.evaluate(async ([a, b]) => { for (let k = a; k < b; k++) { window.tToma = k / 30; window.alCuadro?.(k / 30, k); __juego.avanzar(1 / 30); window.toma?.(k / 30); await w0(); } }, [Math.floor(i * seg * 14), Math.floor((i + 1) * seg * 14)]);
        fs.writeFileSync(path.join(carpeta, `${id}-${i}.jpg`), await e.foto());
      } else await e.filmar(path.join(carpeta, `${id}.mp4`), seg, vel);
      console.log(id, ((Date.now() - t1) / 1000).toFixed(1));
    } catch (err) { console.log('FALLÓ', id, err.message.split('\n')[0]); process.exitCode = 1; }
  }
  await e.cerrar();
}
await Promise.all(Array.from({ length: equipos }, equipo)); console.log('total', (Date.now() - t0) / 1000);
