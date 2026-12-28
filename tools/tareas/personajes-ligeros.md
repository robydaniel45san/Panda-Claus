Aligeras a los personajes para que todo el juego corra mejor en celulares. Cada panda cuesta unos 42 dibujos y hay cuatro en cada minijuego, más Santa y los vecinos en los capítulos. Lee `docs/CONTRATO.md`, `src/core/personajes.js`, `src/core/kit.js`, `src/multi/luchador.js`, `src/core/jugador.js`, `src/modelos/crucenos.js`, y busca con `rg` todos los usos de `crearPanda`, `crearSanta`, `ponerTraje`, `animar` y de cualquier parte interna del panda.

Archivos: `src/core/personajes.js` y uno nuevo `tools/probar-personajes.mjs`.

- Baja cada panda a 15 dibujos o menos y a Santa en la misma proporción, **sin que se vean distintos**: misma forma, colores, brillo, traje, orejas, sombras y todas las animaciones. Une las piezas que se mueven juntas dentro de cada articulación, por ejemplo con colores por vértice y un material compartido. Lo que brilla o cambia de color se queda aparte.
- No cambia nada de lo que usan los demás: mismas funciones, campos, nombres, jerarquía de articulaciones que otros archivos tocan, tamaños y origen en los pies. `crucenos.js` les agrega ropa y `kit.fusionar` los vuelve a unir: ambos deben seguir funcionando, también con tus materiales.
- Geometrías y materiales se comparten entre pandas cuando se pueda, sin que recolorear uno cambie a otro ni que borrar una escena rompa la siguiente. Mira cómo limpia `src/main.js` al cambiar de nivel.

`probar-personajes.mjs` compara la versión de `git show HEAD:src/core/personajes.js` con la nueva: para cada variante, traje y animación, en varios instantes, la caja envolvente, los triángulos visibles y el color y posición de cada cara deben coincidir (tolerancia 0,001). Imprime dibujos antes y después y falla si algo difiere.

Corre también `node tools/probar.mjs` con los cinco capítulos (`1-oficina`, `2-azotea`, `3-vuelo`, `4-camino`, `5-cena`) y las seis arenas, de a tres a la vez. Anota dibujos antes y después de cada uno. Con `node --import ./tools/azar-fijo.mjs`, los puntos de `japon`, `mexico`, `silicon` y `bolivia` no cambian. En `alaska` y `venezuela` sí pueden, porque Three gasta azar al crear objetos.

**Trabaja hasta terminar.** Nadie va a contestar preguntas: decide tú, y anota las decisiones en la respuesta. Después de implementar, relee tu cambio completo como si fuera de otra persona, corrige lo que encuentres y repite las pruebas. Si algo no se pudo comprobar o falla, dilo tal cual.

Modifica solo los archivos nombrados: hay otros agentes en paralelo. Archivos en UTF-8 sin BOM (en PowerShell lee con `-Encoding utf8`), sin cambiar los finales de línea. Código y textos en español, compactos como el resto. No instales nada, no publiques, no uses git para escribir y no levantes servidores. Comprueba también que compila: `node ../../../node_modules/vite/bin/vite.js build`. Responde en español, 12 líneas como máximo: qué hiciste, qué pruebas corriste con su resultado y qué queda pendiente.
