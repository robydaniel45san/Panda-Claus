// Logros y medallas de tiempo. Todo sale de lo que ya guarda el avance: aquí solo se mira y se entrega.
import { avance, guardar, premiarCon } from './avance.js';
import { PRENDAS } from './premios.js';

// Segundos de juego, sin diálogos ni cargas: [plata, oro]. Un piloto que casi no se equivoca tardó 22 en la oficina,
// 35 en las azoteas y 20 en media avenida; el vuelo dura 69 sin sellos y 62 con los cinco, que dan turbo.
export const MEDALLAS = { oficina: [60, 40], azotea: [90, 60], vuelo: [67, 64], camino: [65, 52] };
export const medalla = (id, tiempo) => { const m = MEDALLAS[id]; return !m || !(tiempo > 0) ? null : tiempo <= m[1] ? 'Oro' : tiempo <= m[0] ? 'Plata' : 'Bronce'; };

const metas = (id) => avance.marcas[id]?.metas?.filter(Boolean).length === 3, hecho = (id) => !!avance.marcas[id];
export const LOGROS = [
  { id: 'fin-oficina', nombre: 'Producción respira', texto: 'Termina «La guardia».', gana: () => hecho('oficina') },
  { id: 'fin-azotea', nombre: 'Cinco piezas, cero renos', texto: 'Termina «El de rojo».', gana: () => hecho('azotea') },
  { id: 'fin-vuelo', nombre: 'Panda Claus al volante', texto: 'Termina «Panda Claus».', gana: () => hecho('vuelo') },
  { id: 'fin-camino', nombre: 'Un paso más', texto: 'Termina «Camino a casa».', gana: () => hecho('camino') },
  { id: 'fin-cena', nombre: 'La picana no espera', texto: 'Llega a la cena: termina la historia.', gana: () => hecho('cena') },
  { id: 'metas-oficina', nombre: 'Guardia sin bugs', texto: 'Las tres estrellas de «La guardia».', gana: () => metas('oficina') },
  { id: 'metas-azotea', nombre: 'Vecino del año', texto: 'Las tres estrellas de «El de rojo».', gana: () => metas('azotea') },
  { id: 'metas-vuelo', nombre: 'Reparto con recibo', texto: 'Las tres estrellas de «Panda Claus».', gana: () => metas('vuelo') },
  { id: 'metas-camino', nombre: 'El micro ni me vio', texto: 'Las tres estrellas de «Camino a casa».', gana: () => metas('camino') },
  { id: 'pasaporte', nombre: 'Pasaporte completo', texto: 'Los cinco sellos en un mismo vuelo.', gana: () => avance.pasaporte },
  { id: 'pais', nombre: 'Panda de exportación', texto: 'Gana un país en la Vuelta al Mundo.', gana: () => avance.recuerdos.length > 0 },
  { id: 'paises', nombre: 'Maleta llena', texto: 'Gana los ocho países, juntos o de a uno.', gana: () => avance.recuerdos.length === 8 },
  { id: 'viaje', nombre: 'Vuelta y vuelta', texto: 'Gana un viaje completo de ocho países.', gana: () => avance.gorroClaus },
  { id: 'oros', nombre: 'Relojito suizo', texto: 'Medalla de oro en los cuatro capítulos con reloj.', gana: () => Object.keys(MEDALLAS).every((id) => medalla(id, avance.marcas[id]?.mejorValido) === 'Oro') },
  { id: 'platino', nombre: 'Platino de guardia', texto: 'Consigue todos los demás. Trae sudadera dorada y trofeo.', gana: () => LOGROS.every((l) => l.id === 'platino' || avance.logros.includes(l.id)) }
];
avance.logros = LOGROS.map((l) => l.id).filter((id) => avance.logros.includes(id));

// Entrega lo que falte y avisa. resumir: un solo aviso, para quien ya traía avance
export function evaluarLogros(resumir = false) {
  const nuevos = LOGROS.filter((l) => { if (avance.logros.includes(l.id) || !l.gana()) return false; avance.logros.push(l.id); return true; });
  if (!nuevos.length) return nuevos;
  if (avance.logros.includes('platino')) premiarCon('prendas', PRENDAS.find((p) => p.id === 'dorado'));
  guardar(); globalThis.dispatchEvent?.(new CustomEvent('logros-nuevos', { detail: { nuevos, resumir } }));
  return nuevos;
}
