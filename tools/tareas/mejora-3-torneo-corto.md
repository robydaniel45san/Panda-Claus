**Empezar después de `mejora-2-premios.md`:** tocan los mismos archivos.

El viaje completo es largo para jugar entre amigos en el teléfono. Agrega a la sala una elección: **"Viaje corto" (3 países, la opción inicial) o "Viaje completo" (todos)**.

- El viaje corto elige tres países distintos al azar en cada partida y Bolivia siempre es el último. El mapa muestra solo esas paradas, y los textos dicen "Parada 1 de 3".
- **En una pantalla:** la elección está en la sala, con teclado, mando y toque.
- **En línea:** elige el anfitrión y los demás ven lo elegido. El servidor sortea la ruta en `empezar()` y la manda a todos en `empieza`; cada navegador la usa tal cual. Valida lo que llega del anfitrión: solo "corto" o "completo". En partida rápida siempre es corto.
- **Reconexión:** quien vuelve, incluso después de recargar la página, recibe la ruta en el mensaje `sala` antes de `alReincorporar`, y las arenas se cargan antes de calcular la parada. Hoy `alReincorporar` calcula parada y podio con `arenas.length`: tiene que ser el largo de la ruta de esa partida. Lee `docs/REVISION-RED.md` antes de tocar esto: hay varios errores ya corregidos que son fáciles de volver a meter.
- La cantidad de países sale de `RUTA`, sin números fijos: pueden entrar Alemania y Australia.
- "Otra vuelta" vuelve a la sala con la misma elección y sortea otra ruta.
- El recuerdo por ganar el viaje completo (encargo 2) no se entrega en el corto.

**Archivos:** `src/multi/torneo.js`, `src/multi/red.js`, `servidor/sala.js`, `src/multi/escenas.js` y `src/multi/multi.css` solo si hace falta, `tools/probar-red.mjs` y `docs/REVISION-RED.md`. Casos nuevos en la prueba: todos reciben la misma ruta de tres; un mensaje inválido del anfitrión no rompe nada; quien no es anfitrión no puede elegir; volver a mitad de un viaje corto cae en la parada correcta; volver en el podio de un viaje corto lleva a la sala.

**Reglas de trabajo.** Lee antes `docs/CONTRATO.md` y `docs/CONTRATO-MULTI.md`. Trabaja hasta terminar: nadie contesta preguntas, así que decide tú y anota las decisiones. Modifica solo los archivos nombrados. Textos y código en español, compactos como el resto; UTF-8 sin BOM y con los finales de línea que ya tenga cada archivo. No instales nada, no publiques, no uses git para escribir y no levantes servidores. Al final relee tu cambio como si fuera de otra persona y corrige lo que encuentres. Corre los cinco capítulos con `node tools/probar.mjs <capítulo> 60`, los minijuegos con `node --import ./tools/azar-fijo.mjs tools/probar.mjs arenas/<id> 80` (mismos puntos antes y después), `node tools/probar-red.mjs`, `node tools/probar-escenas.mjs` y la compilación con `node ../../../node_modules/vite/bin/vite.js build --configLoader runner`. Responde en 12 líneas como máximo: qué hiciste, resultado de cada prueba y qué no pudiste comprobar. Si algo falla, dilo tal cual.
