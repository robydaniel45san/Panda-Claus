Rehaces los escenarios que unen el torneo "Vuelta al Mundo": la sala de espera, el mapamundi y el podio. Los minijuegos ya tienen mucho detalle y estas tres pantallas quedaron pobres al lado. Quien dirige el juego quiere gráficos más ricos. Lee `docs/CONTRATO.md`, `docs/CONTRATO-MULTI.md`, `src/core/kit.js`, `src/multi/torneo.js` completo, `src/multi/mapa.js`, `src/multi/decorado.js` y `src/modelos/crucenos.js`.

Archivos: `src/multi/mapa.js`, uno nuevo `src/multi/escenas.js`, uno nuevo `tools/probar-escenas.mjs` y, en `src/multi/torneo.js`, solo las líneas que arman la escenografía de `escenario`, `mapa` y `podio` y la llamada de animación en su `update`. Otro agente cambia la parte en línea de `torneo.js`: no toques nada más ahí.

- **Sala:** aldea navideña de noche desde donde sale el viaje: taller, trineo cargado, pista de despegue con luces, buzón de cartas, pinos nevados. Los cuatro pandas siguen al centro, despejados.
- **Mapamundi:** mesa de viaje iluminada. Mar con olas de bloques, montañas y nieve donde corresponde, un monumento o símbolo pequeño y reconocible en cada parada (sin marcas), nubes bajas con sombra, ruta punteada de lo recorrido y rosa de los vientos. Los letreros se leen y no se tapan entre sí ni al trineo.
- **Podio:** gran final: escenario con telón, confeti y fuegos de bloques, público de pandas que celebra, árbol enorme, reflectores. El ganador es lo primero que se ve.
- Dos o tres cosas con movimiento en cada una, dependientes de `t`. Nada de `Math.random`: usa `kit.azar(semilla)`. No crees objetos por cuadro.
- No cambian textos, tiempos, reglas, cámara ni botones. Los paneles tapan el centro de la pantalla en la sala: pon lo importante donde se vea, también en teléfono vertical.
- Todo lo quieto con `kit.fusionar`, lo repetido con `InstancedMesh`. Menos de 300 dibujos y 120000 triángulos por pantalla, sin luces puntuales nuevas.

`probar-escenas.mjs` arma las tres sin gráficos, al estilo de `tools/probar.mjs`, las corre 20 segundos y falla si hay errores, NaN, objetos que crecen cuadro a cuadro o límites superados. Imprime dibujos y triángulos.

**Trabaja hasta terminar.** Nadie va a contestar preguntas: decide tú, y anota las decisiones en la respuesta. Después de implementar, relee tu cambio completo como si fuera de otra persona, corrige lo que encuentres y repite las pruebas. Si algo no se pudo comprobar o falla, dilo tal cual.

Modifica solo los archivos nombrados: hay otros agentes en paralelo. Archivos en UTF-8 sin BOM (en PowerShell lee con `-Encoding utf8`), sin cambiar los finales de línea. Código y textos en español, compactos como el resto. No instales nada, no publiques, no uses git para escribir y no levantes servidores. Comprueba también que compila: `node ../../../node_modules/vite/bin/vite.js build`. Responde en español, 12 líneas como máximo: qué hiciste, qué pruebas corriste con su resultado y qué queda pendiente.
