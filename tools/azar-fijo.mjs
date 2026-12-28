// Fija el azar para comparar dos versiones de un minijuego:
//   node --import ./tools/azar-fijo.mjs tools/probar.mjs arenas/alaska 80
// Si solo cambió el decorado, los puntos y la zona recorrida salen iguales.
let a = 1;
Math.random = () => (a = (a * 16807) % 2147483647) / 2147483647;
