// Puente hacia Codex: le delega una tarea escrita en un .md y espera el resultado.
//
//   node tools/codex.mjs tools/tareas/azotea.md
//   node tools/codex.mjs --texto "Agrega una nube al nivel 3"
//   node tools/codex.mjs --seguir azotea --texto "Baja la dificultad"
//
// Usa la sesión de ChatGPT que ya está iniciada en la app Codex de esta PC.
// Codex solo puede escribir dentro de esta carpeta (sandbox workspace-write).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REGISTROS = path.join(RAIZ, 'tools', 'registros');

function buscarCodex() {
  if (process.env.CODEX_EXE) return process.env.CODEX_EXE;
  const base = path.join(process.env.LOCALAPPDATA ?? '', 'OpenAI', 'Codex', 'bin');
  const hallados = fs.existsSync(base)
    ? fs.readdirSync(base).map((d) => path.join(base, d, 'codex.exe')).filter((f) => fs.existsSync(f))
    : [];
  hallados.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
  if (!hallados.length) throw new Error('No encontré codex.exe. Abre la app Codex una vez o define CODEX_EXE.');
  return hallados[0];
}

const args = process.argv.slice(2);
const opcion = (n) => { const i = args.indexOf(n); return i < 0 ? null : args.splice(i, 2)[1]; };
const texto = opcion('--texto');
const seguir = opcion('--seguir');
const archivo = args[0];
if (!texto && !archivo) {
  console.error('Uso: node tools/codex.mjs <tarea.md> | --texto "..." [--seguir <nombre>]');
  process.exit(1);
}

fs.mkdirSync(REGISTROS, { recursive: true });
const nombre = seguir ?? (archivo ? path.basename(archivo, '.md') : `tarea-${Date.now()}`);
const tarea = texto ?? fs.readFileSync(path.resolve(archivo), 'utf8');
const salida = path.join(REGISTROS, `${nombre}.md`);
const eventos = path.join(REGISTROS, `${nombre}.jsonl`);
const fichaId = path.join(REGISTROS, `${nombre}.id`);

// El modelo se fija aquí para no depender del que esté elegido en la app.
const MODELO = process.env.CODEX_MODELO ?? 'gpt-6-luna';
const ESFUERZO = process.env.CODEX_ESFUERZO ?? 'high';
const comunes = ['--skip-git-repo-check', '--json', '-m', MODELO, '-c', `model_reasoning_effort="${ESFUERZO}"`, '-o', salida];
const params = seguir
  ? ['exec', '-s', 'workspace-write', '-C', RAIZ, 'resume', ...comunes, fs.readFileSync(fichaId, 'utf8').trim(), '-']
  : ['exec', '-s', 'workspace-write', '-C', RAIZ, ...comunes, '-'];

console.log(`[codex:${nombre}] empezó`);
const inicio = Date.now();
const hijo = spawn(buscarCodex(), params, { cwd: RAIZ, windowsHide: true });
const registro = fs.createWriteStream(eventos, { flags: seguir ? 'a' : 'w' });
let resto = '';
hijo.stdout.on('data', (d) => {
  registro.write(d);
  resto += d;
  const lineas = resto.split('\n');
  resto = lineas.pop();
  for (const l of lineas) {
    try {
      const e = JSON.parse(l);
      if (e.type === 'thread.started' && e.thread_id) fs.writeFileSync(fichaId, e.thread_id);
      if (e.type === 'error' || e.type === 'turn.failed') console.log(`[codex:${nombre}]`, JSON.stringify(e).slice(0, 400));
    } catch { /* línea que no es JSON */ }
  }
});
let err = '';
hijo.stderr.on('data', (d) => { err += d; });
hijo.on('error', (e) => { console.error(e.message); process.exit(1); });
hijo.stdin.end(tarea);
hijo.on('close', (codigo) => {
  registro.end();
  const seg = Math.round((Date.now() - inicio) / 1000);
  console.log(`[codex:${nombre}] terminó en ${seg} s, código ${codigo}`);
  if (fs.existsSync(salida)) console.log(fs.readFileSync(salida, 'utf8'));
  if (codigo) console.error(err.slice(-2000));
  process.exit(codigo ?? 1);
});
