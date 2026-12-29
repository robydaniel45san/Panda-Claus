Los premios (`mejora-2-premios.md`) ya están hechos: parte del código como está hoy. `premiarCon(lista, premio)` en `src/core/avance.js` entrega algo una sola vez; `ropero` y `prendaDe` en `src/multi/torneo.js` eligen y ponen la prenda; `armarOficina` tiene tarima y perchero ocupados: el trofeo del platino va en otro lugar visible, dentro de la base y sin atravesar muebles (mide las piezas de `src/datos/oficina.json`).

El usuario quiere razones para volver a jugar, "como platinear un juego": logros, marcas de tiempo y un premio final.

**Qué construir**
- **Medallas de tiempo** por capítulo: bronce, plata y oro, según `avance.marcas[id].tiempo`, que ya guarda el mejor tiempo. Terminar da bronce. Mira en `src/main.js` qué cuenta ese tiempo (pausas, diálogos) y mide los capítulos con `tools/probar.mjs` antes de fijar plata y oro; anota los números en el informe. Oro exige jugar bien, pero no perfecto. Las medallas solo valen en dificultad Normal o Brava: la Tranquila cambia los relojes, y eso se dice en pantalla. Para eso guarda aparte el mejor tiempo válido.
- **Logros**, unos 15, con nombre corto y gracioso en el tono de `docs/SINOPSIS.md`. Incluye: terminar cada capítulo; las tres metas de cada capítulo; "Pasaporte completo" (los cinco sellos de un mismo vuelo); ganar un país; ganar el viaje completo; todas las medallas de oro. Que ninguno dependa solo de la suerte, ni exija jugar en línea o tener amigos conectados.
- **Platino:** tener todos los demás logros. Da la sudadera dorada (ya preparada en el encargo 2) y un trofeo en la oficina de la portada, con un aviso especial la primera vez.
- **Pantalla "Logros"** en la portada, con teclado, mando y toque: qué tienes, qué te falta, cómo se consigue y el porcentaje. En el resultado de cada capítulo: tu tiempo, tu medalla y cuánto falta para la siguiente.
- El aviso de logro no tapa el juego ni interrumpe un diálogo. Si salen varios, hacen fila.

**Cuidado**
- No cambies la dificultad de los minijuegos, las guías ni `ctx.jugado`: están medidas y publicadas. Los países son ocho y el viaje completo pasa por todos; el corto no cuenta como completo.
- Ningún logro puede pedir algo que el juego no registra: comprueba en el código que el dato existe.
- Tus pruebas usan el código real del juego, no una copia de sus reglas.
- Los sellos del vuelo viven en `src/niveles/3-vuelo.js` (`sellos`, `ZONAS`). Pasa el dato por `ctx.completar`. Al seguir desde un punto guardado se conservan los sellos y la cuenta por ciudad: hoy `guardarPunto` no los incluye.
- Cada logro se entrega una sola vez. Un guardado viejo recibe al abrir los que ya merece, en un solo aviso. Datos dañados no rompen nada. Borrar el avance borra también esto.
- En línea, los logros son de tu propio puesto y no cambian la simulación ni los mensajes.

**Archivos:** `src/core/logros.js` (nuevo), `src/core/avance.js`, `src/core/menus.js` y su CSS, `src/core/premios.js`, `src/core/oficina.js`, `src/niveles/3-vuelo.js` (solo los sellos) y las líneas necesarias de `src/main.js` y `src/multi/torneo.js`; `tools/probar-logros.mjs` (nuevo): cada logro se puede conseguir, ninguno se repite, el platino sale solo con todos, y los guardados viejos y dañados se leen bien.

**Reglas de trabajo.** Lee antes `docs/CONTRATO.md` y `docs/CONTRATO-MULTI.md`. Trabaja hasta terminar: nadie contesta preguntas, así que decide tú y anota las decisiones. Modifica solo los archivos nombrados. Textos y código en español, compactos como el resto; UTF-8 sin BOM y con los finales de línea que ya tenga cada archivo. No instales nada, no publiques, no uses git para escribir y no levantes servidores. Al final relee tu cambio como si fuera de otra persona y corrige lo que encuentres. Corre los cinco capítulos con `node tools/probar.mjs <capítulo> 60`, los minijuegos con `node --import ./tools/azar-fijo.mjs tools/probar.mjs arenas/<id> 80` (mismos puntos antes y después), `node tools/probar-red.mjs`, `node tools/probar-escenas.mjs` y la compilación con `node ../../../node_modules/vite/bin/vite.js build --configLoader runner`. Responde en 12 líneas como máximo: qué hiciste, resultado de cada prueba y qué no pudiste comprobar. Si algo falla, dilo tal cual.
