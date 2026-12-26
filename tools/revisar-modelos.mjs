// Revisa los GLB de public/modelos sin abrir el juego:
//   node tools/revisar-modelos.mjs              informe
//   node tools/revisar-modelos.mjs --activar trineo    lo enciende en modelos.json si pasa la revisión
//   node tools/revisar-modelos.mjs --apagar trineo     vuelve a la versión de cajas
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Matrix4, Vector3, Quaternion, Box3, MathUtils } from 'three';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), DIR = path.join(RAIZ, 'public/modelos'), LISTA = path.join(DIR, 'modelos.json');
const FICHAS = JSON.parse(JSON.stringify((await import('../src/modelos/modelos.js')).FICHAS));
const MAX_MB = 4, MAX_MATERIALES = 4;
const EXT = new Set(['KHR_materials_unlit', 'KHR_texture_transform', 'KHR_mesh_quantization', 'EXT_meshopt_compression', 'EXT_texture_webp', 'KHR_materials_specular', 'KHR_materials_ior', 'KHR_materials_emissive_strength', 'KHR_materials_clearcoat', 'KHR_materials_sheen', 'KHR_materials_transmission', 'KHR_materials_volume']);
const datos = JSON.parse(fs.readFileSync(LISTA, 'utf8')), [orden, cual] = process.argv.slice(2);

function leer(archivo, giro) {
  const b = fs.readFileSync(archivo);
  if (b.length < 20 || b.toString('ascii', 0, 4) !== 'glTF' || b.readUInt32LE(4) !== 2) throw new Error('no es un GLB 2.0');
  const j = JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12))), caja = new Box3(), v = new Vector3(); let tri = 0;
  const visitar = (i, padre) => {
    const n = j.nodes[i], m = n.matrix ? new Matrix4().fromArray(n.matrix) : new Matrix4().compose(new Vector3(...(n.translation ?? [0, 0, 0])), new Quaternion(...(n.rotation ?? [0, 0, 0, 1])), new Vector3(...(n.scale ?? [1, 1, 1])));
    m.premultiply(padre);
    for (const p of n.mesh === undefined ? [] : j.meshes[n.mesh].primitives) {
      const a = j.accessors[p.attributes.POSITION]; tri += (p.indices === undefined ? a.count : j.accessors[p.indices].count) / 3;
      const q = a.normalized ? { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 }[a.componentType] : 1;
      for (let k = 0; k < 8; k++) caja.expandByPoint(v.set((k & 1 ? a.max : a.min)[0] / q, (k & 2 ? a.max : a.min)[1] / q, (k & 4 ? a.max : a.min)[2] / q).applyMatrix4(m));
    }
    for (const h of n.children ?? []) visitar(h, m);
  };
  for (const i of j.scenes[j.scene ?? 0].nodes) visitar(i, new Matrix4().makeRotationY(MathUtils.degToRad(giro)));
  return { mb: b.length / 1048576, tri: Math.round(tri), materiales: j.materials?.length ?? 0, animaciones: j.animations?.length ?? 0, ext: j.extensionsRequired ?? [], t: caja.getSize(new Vector3()) };
}

let mal = 0;
for (const [nombre, f] of Object.entries(FICHAS)) {
  const d = (datos[nombre] ??= { archivo: `${nombre}.glb`, listo: false, giro: 0 }), archivo = path.join(DIR, d.archivo), pedido = cual === nombre;
  if (pedido && orden === '--apagar') d.listo = false;
  if (!fs.existsSync(archivo)) { console.log(`${nombre.padEnd(7)} falta ${d.archivo}. El juego usa la versión de cajas.`); if (d.listo || (pedido && orden === '--activar')) { d.listo = false; mal++; } continue; }
  const fallas = [], notas = [];
  try {
    const r = leer(archivo, d.giro ?? 0), k = f.medida / r.t[f.eje], [w, h, l] = [r.t.x * k, r.t.y * k, r.t.z * k];
    console.log(`${nombre.padEnd(7)} ${r.tri} triángulos, ${r.mb.toFixed(1)} MB, ${r.materiales} materiales. En el juego: ${w.toFixed(1)} x ${h.toFixed(1)} x ${l.toFixed(1)} m (esperado ${f.caja.join(' x ')}), frente ${f.frente}, giro ${d.giro ?? 0}°`);
    if (r.tri > f.triangulos) fallas.push(`pasa de ${f.triangulos} triángulos`);
    if (r.mb > MAX_MB) fallas.push(`pesa más de ${MAX_MB} MB`);
    for (const e of r.ext) if (!EXT.has(e)) fallas.push(`usa ${e}, que el cargador no tiene. Exportar sin esa compresión`);
    const largoFicha = f.caja[0] > f.caja[2] ? 'x' : 'z', largoReal = r.t.x > r.t.z ? 'x' : 'z';
    if (largoFicha !== largoReal && Math.max(r.t.x, r.t.z) / Math.min(r.t.x, r.t.z) > 1.15) fallas.push(`está de costado: prueba "giro": ${((d.giro ?? 0) + 90) % 360} en modelos.json`);
    [w, h, l].forEach((v, i) => { const q = v / f.caja[i]; if (q > 1.35 || q < 0.65) notas.push(`${['ancho', 'alto', 'fondo'][i]} ${v.toFixed(1)} m frente a ${f.caja[i]} m: revisar que no tape personajes ni choques`); });
    if (r.materiales > MAX_MATERIALES) notas.push('muchos materiales: suma dibujos por cuadro');
    if (r.animaciones) notas.push('trae animaciones, que se ignoran');
    notas.push('mirar en el juego que el frente no esté al revés (giro + 180)');
  } catch (e) { fallas.push(e.message); }
  for (const x of fallas) console.log(`        FALLA: ${x}`); for (const x of notas) console.log(`        nota: ${x}`);
  if (fallas.length) mal++;
  if (pedido && orden === '--activar') { d.listo = !fallas.length; console.log(d.listo ? '        activado' : '        no se activó'); }
}
if (orden) fs.writeFileSync(LISTA, JSON.stringify(datos, null, 2) + '\n');
process.exit(mal ? 1 : 0);
