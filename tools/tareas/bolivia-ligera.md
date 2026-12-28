Aligeras el minijuego de Bolivia de este videojuego 3D de bloques para que corra bien en celulares. Lee `docs/CONTRATO-MULTI.md`, `src/core/kit.js` completo (sobre todo `mat`, `malla`, `fusionar` y `letrero`), `src/modelos/crucenos.js` y `src/multi/arenas/bolivia.js`.

Modifica únicamente `src/multi/arenas/bolivia.js`. No toques ningún otro archivo: hay otros agentes trabajando en paralelo.

Hoy hace 381 dibujos y el límite es 350. Llévalo a 300 o menos **sin que se vea distinto**: mismos lugares, personajes, letreros, luces y colores. Primero mide qué grupo aporta cuántos dibujos, con un script temporal fuera del repositorio o con la salida de la prueba, y ataca los que más pesan. `kit.fusionar` junta por material: piezas quietas repartidas en varios grupos que comparten material pueden ir en uno solo, y las que se mueven juntas también.

Las reglas no cambian: nada de colisiones, posiciones de juego, puntos, tiempos, bots, cámara ni textos. No uses `Math.random` ni cambies el orden en que se usan `r()` y los generadores de los bots, porque en línea todos los navegadores repiten la misma partida. Los vecinos siguen saltando cada uno por su cuenta y los premios, marcas y cursores siguen moviéndose.

Compruébalo con `node --import ./tools/azar-fijo.mjs tools/probar.mjs arenas/bolivia 80`. Los puntos tienen que salir exactamente: Panda 19, Byte 18, Píxel 13, Nube 13.

Lee y escribe los archivos en UTF-8 sin BOM (en PowerShell usa `-Encoding utf8` al leer) y no cambies los finales de línea. No levantes servidores ni instales nada. Responde en español, 6 líneas como máximo: dibujos antes y después, de dónde salió el ahorro y los puntos que dio la prueba.
