// Lo que el juego recuerda entre visitas: opciones, avance de la historia y mejores marcas.
// Todo vive en este navegador. Si no se puede guardar (modo privado), se juega igual.
import { PRENDAS, RECUERDOS } from './premios.js';

const CLAVE = 'panda-claus-1';
const DE_FABRICA = { musica: 0.7, efectos: 0.8, voz: 0.9, solas: true, camara: 1, invertir: false, raton: 'libre', graficos: 'auto', dificultad: 'normal', texto: 'normal', temblor: true };

// Cuánto tiempo dan los relojes y cuánto duelen los golpes
export const DIFICULTADES = {
  tranquila: { nombre: 'Tranquila', tiempo: 1.5, golpe: 0.55, detalle: 'Más tiempo y golpes suaves. No da medallas.' },
  normal: { nombre: 'Normal', tiempo: 1, golpe: 1, detalle: 'Como se pensó el juego.' },
  brava: { nombre: 'Brava', tiempo: 0.75, golpe: 1.5, detalle: 'Menos tiempo y golpes fuertes.' }
};

const objeto = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
function leer() { try { return objeto(JSON.parse(localStorage.getItem(CLAVE))); } catch { return {}; } }

const dato = leer();
export const opciones = { ...DE_FABRICA };
// Solo se aceptan valores del mismo tipo: un guardado viejo o dañado no rompe nada
for (const k of Object.keys(DE_FABRICA)) if (typeof objeto(dato.opciones)[k] === typeof DE_FABRICA[k]) opciones[k] = dato.opciones[k];
if (!DIFICULTADES[opciones.dificultad]) opciones.dificultad = 'normal';

const enLista = (valor, lista) => lista.map((x) => x.id).filter((id) => Array.isArray(valor) && valor.includes(id));
const marcasLimpias = Object.fromEntries(Object.entries(objeto(dato.marcas)).filter(([, m]) => m && typeof m === 'object' && !Array.isArray(m)).map(([id, m]) => [id, {
  metas: Array.isArray(m.metas) ? m.metas.slice(0, 3).map(Boolean) : [],
  ...(Number.isFinite(m.tiempo) && m.tiempo > 0 ? { tiempo: m.tiempo } : {}),
  ...(Number.isFinite(m.mejorValido) && m.mejorValido > 0 ? { mejorValido: m.mejorValido } : {}),
  ...(Number.isFinite(m.regalos) ? { regalos: m.regalos } : {})
}]));
// Quien ya había terminado capítulos antes de que hubiera prendas las recibe al abrir
const prendas = PRENDAS.filter((p) => enLista(dato.prendas, PRENDAS).includes(p.id) || (p.capitulo && Object.hasOwn(objeto(dato.marcas), p.capitulo))).map((p) => p.id);

export const avance = {
  abiertos: Math.max(1, Math.min(5, Math.floor(+dato.abiertos) || 1)), // capítulos que ya se pueden elegir
  marcas: marcasLimpias, // por id: metas, mejor tiempo y mejor tiempo elegible para medalla
  partida: dato.partida && Number.isInteger(dato.partida.i) && dato.partida.i >= 0 && dato.partida.i < 5 ? dato.partida : null, // { i, estado, punto }
  terminado: dato.terminado === true,
  relevoVisto: dato.relevoVisto === true,
  prendas, prenda: prendas.includes(dato.prenda) ? dato.prenda : null, // las ganadas y la puesta
  recuerdos: enLista(dato.recuerdos, RECUERDOS), // por país ganado
  gorroClaus: dato.gorroClaus === true,
  logros: Array.isArray(dato.logros) ? dato.logros : [],
  pasaporte: dato.pasaporte === true // los cinco sellos en un mismo vuelo
};

export function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify({ opciones, ...avance })); } catch { /* sin espacio o sin permiso */ }
}
export function borrarAvance() { Object.assign(avance, { abiertos: 1, marcas: {}, partida: null, terminado: false, relevoVisto: false, prendas: [], recuerdos: [], prenda: null, gorroClaus: false, logros: [], pasaporte: false }); guardar(); }

// Suma un premio a su lista ('prendas' o 'recuerdos'). Lo devuelve solo si es nuevo
export function premiarCon(lista, premio) { if (!premio || avance[lista].includes(premio.id)) return null; avance[lista].push(premio.id); return premio; }

// Anota un capítulo terminado. Las metas se van sumando entre intentos. Devuelve cuáles son nuevas.
export function anotar(id, { metas = [], tiempo = 0, regalos, elegible = false } = {}) {
  const antes = objeto(avance.marcas[id]), viejas = Array.isArray(antes.metas) ? antes.metas : [];
  avance.marcas[id] = {
    metas: metas.map((m, i) => !!m || !!viejas[i]),
    tiempo: antes.tiempo ? Math.min(antes.tiempo, tiempo) : tiempo,
    ...(elegible && Number.isFinite(tiempo) && tiempo > 0 ? { mejorValido: antes.mejorValido ? Math.min(antes.mejorValido, tiempo) : tiempo } : antes.mejorValido ? { mejorValido: antes.mejorValido } : {}),
    ...(regalos != null || antes.regalos != null ? { regalos: Math.max(regalos ?? 0, antes.regalos ?? 0) } : {})
  };
  return metas.map((m, i) => !!m && !viejas[i]);
}
export const estrellasDe = (id) => (Array.isArray(avance.marcas[id]?.metas) ? avance.marcas[id].metas.filter(Boolean).length : 0);
export const enMinutos = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
