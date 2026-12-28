Agregas reconexión al juego en línea. Hoy, si a alguien se le corta el internet un segundo, un bot toma su lugar y ya no puede volver. Lee `README.md` (cómo funciona el juego en línea), `docs/REVISION-RED.md`, `servidor/sala.js`, `src/multi/red.js`, `src/multi/torneo.js`, `src/multi/luchador.js` y `tools/probar-red.mjs`.

Archivos: `servidor/sala.js`, `src/multi/red.js`, `src/multi/torneo.js`, `tools/probar-red.mjs` y `docs/REVISION-RED.md`.

- Al entrar, el servidor le da a cada jugador una clave secreta al azar. No se la muestra a los demás ni va en la dirección de la página, que se comparte para invitar.
- Si se corta en la sala o en la partida, el puesto se guarda 45 segundos. Mientras tanto lo juega el bot y la partida no se detiene. El navegador reintenta solo, con esperas crecientes, y muestra "Reconectando…". Salir a propósito libera el puesto enseguida.
- La simulación es la misma en todos los navegadores y no se puede mandar entera. Por eso quien vuelve se reincorpora **al empezar la siguiente escena** (mapa o minijuego), con `n`, chispas y parada correctos; mientras, ve una pantalla de espera breve. Recibe del servidor lo necesario para saber en qué escena van.
- Todos deben convertir el puesto de bot a humano en el mismo paso. Hoy `torneo.js` pone `j.humano = false` cuando alguien se va: revisa el camino de vuelta, los nombres y las marcas de "Listo".
- La jefatura no salta de un lado a otro: si el anfitrión se cae, pasa al siguiente y se queda ahí.
- Si nadie vuelve, la sala se limpia sin temporizadores vivos. Una sala guardada con cero conectados no se ofrece en partida rápida.
- Las defensas actuales (origen, tamaño, 90 mensajes por segundo) siguen, y una clave equivocada no revela nada.

Agrega a `probar-red.mjs` casos para todo lo anterior, incluidos: volver a tiempo, volver tarde, clave falsa, dos conexiones con la misma clave, caída del anfitrión, caída durante la carga y todos caídos. Incluye uno que corra el `red.js` real contra el servidor imitado, con tres jugadores, uno que se corta y vuelve, y compruebe que al final todos ven las mismas posiciones, puntos y chispas. Pasan los casos viejos y los nuevos.

**Trabaja hasta terminar.** Nadie va a contestar preguntas: decide tú, y anota las decisiones en la respuesta. Después de implementar, relee tu cambio completo como si fuera de otra persona, corrige lo que encuentres y repite las pruebas. Si algo no se pudo comprobar o falla, dilo tal cual.

Modifica solo los archivos nombrados: hay otros agentes en paralelo. Archivos en UTF-8 sin BOM (en PowerShell lee con `-Encoding utf8`), sin cambiar los finales de línea. Código y textos en español, compactos como el resto. No instales nada, no publiques, no uses git para escribir y no levantes servidores. Comprueba también que compila: `node ../../../node_modules/vite/bin/vite.js build`. Responde en español, 12 líneas como máximo: qué hiciste, qué pruebas corriste con su resultado y qué queda pendiente.
