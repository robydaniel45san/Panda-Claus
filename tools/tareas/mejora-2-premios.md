El relevo y la sala nueva (un país, viaje corto de 3 o completo de 8) ya están unidos: parte del código como está hoy.

Haz que la historia y el torneo se den premios entre sí. Todo se guarda en `src/core/avance.js`, en este navegador, sin cuentas.

**De la historia al torneo.** Terminar cada capítulo desbloquea una prenda para tu panda:
1. La guardia: audífonos. 2. El de rojo: bufanda. 3. Panda Claus: gorro con lentes de piloto. 4. Camino a casa: sombrero de saó. 5. La picana: delantal de la abuelita.
La sudadera dorada queda reservada para el platino (`mejora-4-logros.md`): deja lista la prenda, sin forma de ganarla todavía. Se elige en la sala, con botones que también sirven en teléfono y mando.

**Del torneo a la historia.** Ganar un país deja un recuerdo en la oficina de la portada, uno por país: farol de Alaska, placa de Silicon Valley, piñata chica de México, patín de Venezuela, cascanueces de Alemania, daruma de Japón, tabla de surf de Australia y máscara cruceña de Bolivia. Vale ganarlo jugando solo ese país o dentro de un viaje. Ganar el viaje completo (los ocho; el corto no cuenta) deja el gorro de Panda Claus en el perchero. Los recuerdos no tapan a Panda ni el texto de la portada.

- No cambies la dificultad, las guías, las marcas ni `ctx.jugado`: están medidas y publicadas.
- La prenda es solo adorno: no cambia tamaño, velocidad, choques ni puntos. El color de cada jugador se tiene que seguir reconociendo, y el traje rojo del que va ganando manda sobre la prenda.
- En línea cada navegador muestra solo la prenda de su propio jugador. No cambies el servidor ni los mensajes, y que la prenda no altere el azar: los demás navegadores tienen que simular lo mismo aunque no la tengan.
- Solo ganan recuerdos las personas, no los bots. En línea cuenta tu propio puesto (`puestos[i].tu`); en una misma pantalla, cualquiera de las personas. Quien se desconectó y volvió no gana el recuerdo de la parada que se perdió.
- Un guardado viejo o dañado se lee sin errores. Borrar el avance también borra prendas y recuerdos.
- Cada panda sigue en 15 dibujos como máximo con prenda puesta, y los nueve recuerdos suman 12 como máximo.

**Archivos:** `src/core/premios.js` (nuevo: prendas y recuerdos), `src/core/avance.js`, `src/core/personajes.js`, `src/core/oficina.js`, `src/multi/luchador.js`, las líneas necesarias de `src/multi/torneo.js`, `src/multi/multi.css` y `src/main.js`; `tools/probar-premios.mjs` (nuevo). Esa prueba compara, en los minijuegos, la misma partida con y sin prenda: posiciones y puntos idénticos.

**Reglas de trabajo.** Lee antes `docs/CONTRATO.md` y `docs/CONTRATO-MULTI.md`. Trabaja hasta terminar: nadie contesta preguntas, así que decide tú y anota las decisiones. Modifica solo los archivos nombrados. Textos y código en español, compactos como el resto; UTF-8 sin BOM y con los finales de línea que ya tenga cada archivo. No instales nada, no publiques, no uses git para escribir y no levantes servidores. Al final relee tu cambio como si fuera de otra persona y corrige lo que encuentres. Corre los cinco capítulos con `node tools/probar.mjs <capítulo> 60`, los minijuegos con `node --import ./tools/azar-fijo.mjs tools/probar.mjs arenas/<id> 80` (mismos puntos antes y después), `node tools/probar-red.mjs`, `node tools/probar-escenas.mjs` y la compilación con `node ../../../node_modules/vite/bin/vite.js build --configLoader runner`. Responde en 12 líneas como máximo: qué hiciste, resultado de cada prueba y qué no pudiste comprobar. Si algo falla, dilo tal cual.
