Le das vida a los escenarios de cinco minijuegos de este videojuego 3D de bloques. El decorado ya está hecho y se ve bien, pero está quieto. Lee `docs/CONTRATO-MULTI.md`, `src/core/kit.js` completo, `src/multi/decorado.js` y las cinco arenas: `alaska`, `japon`, `mexico`, `silicon` y `venezuela` en `src/multi/arenas/`.

Archivos:
- **Crea `src/multi/vida.js`**, que exporta `vidaAlaska`, `vidaJapon`, `vidaMexico`, `vidaSilicon` y `vidaVenezuela`. Cada una recibe `(kit, escena)`, agrega sus objetos a la escena y devuelve una función `(t) => {}` que los anima.
- **En cada una de esas cinco arenas, solo tres líneas:** el import, `const vida = vidaX(kit, escena);` después de la llamada a `decorarX`, y `vida(t);` al comienzo de `update`. No cambies nada más ahí.
- No toques ningún otro archivo, tampoco `bolivia.js`, `decorado.js` ni `kit.js`: hay otros agentes trabajando en paralelo.

Qué se mueve, dos o tres cosas por lugar, colocadas donde el decorado ya tiene el objeto (lee sus coordenadas, no las adivines):
- **Alaska:** humo de la chimenea de la cabaña y del iglú, luz de las ventanas que respira como una fogata.
- **Japón:** farolillos que se mecen con el viento, vapor del puesto de comida, letrero de neón que parpadea de vez en cuando.
- **México:** vapor del ponche, llamas de velas o faroles, una mariposa nocturna o luciérnagas cerca de las plantas.
- **Silicon Valley:** luces de los racks que titilan como tráfico de red, vapor de la cafetera, un monitor o cartel que cambia de brillo.
- **Venezuela:** banderines que ondean, palomas en la plaza que picotean y aletean, vapor del chocolate.

Reglas:
- Solo se ve. Nada de colisiones, puntos, bots, cámara ni textos, y nada que tape a los pandas ni se confunda con algo que se recoge o que golpea.
- Todo depende solo de `t`. Azar únicamente con `kit.azar(semilla)` al crear: nunca `Math.random`, porque en línea todos los navegadores repiten la misma partida.
- No crees objetos, vectores ni materiales por cuadro. Lo repetido (humo, vapor, luces) va en un `InstancedMesh`: como máximo 8 dibujos más por minijuego y ninguna luz puntual. Un material que cambia de brillo tiene que ser propio, no uno compartido del kit.
- Movimiento suave y discreto, en el estilo de bloques: cubitos, no texturas.
- Comentarios y nombres en español, compactos como el resto del código.

Comprueba cada una con `node --import ./tools/azar-fijo.mjs tools/probar.mjs arenas/<id> 80`. Los puntos tienen que salir exactamente así; si no, algo tocó el azar o las reglas:

| id | Panda | Byte | Píxel | Nube | Dibujos hoy |
|---|---|---|---|---|---|
| alaska | 24 | 20 | 16 | 25 | 275 |
| japon | 34 | 27 | 35 | 27 | 230 |
| mexico | 80 | 76 | 57 | 78 | 263 |
| silicon | 15 | 14 | 19 | 28 | 284 |
| venezuela | 87 | 87 | 89 | 105 | 255 |

Lee y escribe los archivos en UTF-8 sin BOM (en PowerShell usa `-Encoding utf8` al leer) y no cambies los finales de línea. No levantes servidores ni instales nada. Responde en español, 2 líneas por minijuego: qué se mueve, dibujos antes y después, y los puntos que salieron.
