La reconexión quedó a medias. Termínala en los mismos archivos y con las mismas reglas del encargo `tools/tareas/reconexion.md`. Errores encontrados al revisar tu cambio; escribe primero un caso que falle por cada uno y después arréglalo:

1. `empezar()` ya no compacta los puestos. Si sale el jugador 0 y quedan el 1 y el 2, `jugadores: 2` y `puestos.slice(0, red.jugadores)` dejan mal repartidos humanos y bots. Vuelve a compactar, moviendo también las reservas, la jefatura y el número `yo` de cada uno.
2. `revisar()` suma los puestos caídos a los listos y los compara con los conectados: la escena avanza antes de que carguen los que siguen, o sin nadie listo. Cuentan solo los conectados.
3. Al caerse alguien ya no se llama a `revisar()`: si era el único que faltaba, los demás esperan 20 segundos.
4. `expira` no se cancela al volver: una segunda caída hereda el plazo viejo y pierde el puesto antes de 45 segundos.
5. En `red.js`, `error` y `close` llaman los dos a `caer`: abre dos conexiones. Además reintenta para siempre, también si nunca se pudo entrar: el primer intento fallido debe avisar como antes, y los reintentos terminan a los 45 segundos con un mensaje claro.
6. Si se caen todos, la fase pasa a `vacia` con puestos reservados: nadie puede volver bien y un grupo nuevo encuentra puestos ocupados. Se guarda la partida hasta que venza la última reserva y después se limpia todo.
7. Falta lo principal: quien vuelve a mitad de partida entra al empezar la siguiente escena, con `n`, parada y chispas correctos, en `red.js` y `torneo.js`, con la pantalla de espera. Todos pasan ese puesto de bot a humano en el mismo paso.
8. Falta la prueba con el `red.js` real, tres jugadores y uno que se corta y vuelve: mismas posiciones, puntos y chispas para todos.

La clave de `sessionStorage` se borra al salir a propósito o cuando el servidor la rechaza. Para compilar usa `node ../../../node_modules/vite/bin/vite.js build --configLoader runner`; si el sandbox no te deja, dilo.

No termines con el punto 7 u 8 pendientes. Actualiza `docs/REVISION-RED.md` con lo que se comprobó y lo que no.
