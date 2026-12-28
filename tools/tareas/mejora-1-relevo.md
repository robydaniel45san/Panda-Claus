**No empezar hasta que los menús (`src/core/menus.js`, `src/core/avance.js`) estén unidos en esta carpeta.** Si no existen, detente y dilo.

Une la historia con "Vuelta al Mundo". Hoy, al terminar el capítulo 5, el juego vuelve a la portada y el torneo parece otro juego.

**Qué construir:** una escena corta, de 25 a 40 segundos, que sale después del resultado del capítulo 5. Es la mañana del 25 en la oficina. Panda llega descansado; Santa sigue en el escritorio con el ventilador y le cuenta que el gorro necesita un relevo cada año. Llegan Byte, Píxel y Nube (`PANDAS` en `src/multi/luchador.js`). Quien gane la Vuelta al Mundo será el próximo Panda Claus. Termina con dos botones: "Jugar la Vuelta al Mundo" y "Volver a la portada".

- El final del capítulo 5 no cambia: Panda ya cenó con su familia y Santa ya cubrió la guardia. La escena no contradice eso ni deja a Panda trabajando otra vez.
- Tono de `docs/SINOPSIS.md`: Panda cansado, irónico y tierno; Santa exagerado y cómodo. Seis líneas de diálogo como máximo, con `hud.dialogo`.
- Se puede saltar en cualquier momento. Sale sola solo la primera vez que se termina la historia; después queda un botón para verla de nuevo.
- Usa `armarOficina` de `src/core/oficina.js`, `crearPanda` y `crearSanta`.
- No va en `src/niveles/`: ahí cada archivo cuenta como capítulo. La escena se abre con `abrir` de `src/main.js`, desde el punto donde hoy se marca `avance.terminado`.

**Archivos:** `src/core/relevo.js` (nuevo), las líneas necesarias de `src/main.js`, `src/core/avance.js` (recordar que ya se vio) y `src/core/menus.js`; `tools/probar-relevo.mjs` (nuevo): la escena corre entera, se salta en cualquier momento, los dos botones funcionan una sola vez, y un guardado viejo sin el dato nuevo se lee bien.

**Reglas de trabajo.** Lee antes `docs/CONTRATO.md` y `docs/CONTRATO-MULTI.md`. Trabaja hasta terminar: nadie contesta preguntas, así que decide tú y anota las decisiones. Modifica solo los archivos nombrados. Textos y código en español, compactos como el resto; UTF-8 sin BOM y con los finales de línea que ya tenga cada archivo. No instales nada, no publiques, no uses git para escribir y no levantes servidores. Al final relee tu cambio como si fuera de otra persona y corrige lo que encuentres. Corre los cinco capítulos con `node tools/probar.mjs <capítulo> 60`, los minijuegos con `node --import ./tools/azar-fijo.mjs tools/probar.mjs arenas/<id> 80` (mismos puntos antes y después), `node tools/probar-red.mjs`, `node tools/probar-escenas.mjs` y la compilación con `node ../../../node_modules/vite/bin/vite.js build --configLoader runner`. Responde en 12 líneas como máximo: qué hiciste, resultado de cada prueba y qué no pudiste comprobar. Si algo falla, dilo tal cual.
