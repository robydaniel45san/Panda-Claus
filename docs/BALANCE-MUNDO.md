# Balance de Vuelta al Mundo

La pasada actual agrega una demora compartida y determinista a las decisiones de bots: tranquilos esperan 0,82 s y vacilan una de cada siete decisiones; normales esperan 0,34 s; expertos conservan el ritmo actual. La demora no usa el azar de cada arena. `ctx.guia?.(texto, j.i)` se llama desde las arenas y las frases caben en cinco palabras.

Las pruebas `tools/probar.mjs` verifican ejecución y límites de escena, no porcentajes de victoria contra una persona principiante. Por eso los porcentajes de antes y después quedan **sin medir**; no se infieren a partir de una simulación que no contiene ese jugador.

| País | Qué no se entendía | Cambio en esta pasada | Antes (victoria de principiante) | Después (victoria de principiante) |
|---|---|---|---:|---:|
| Alaska | Objetivo de ataque poco claro | Guía “Apunta al primero”; ritmo de bot por nivel | Sin medir | Sin medir |
| Silicon Valley | Ciclo cubo y entrega | Guía cambia entre agarrar y producir; ritmo de bot por nivel | Sin medir | Sin medir |
| México | Golpe repetido muy rápido | Guía de piñata; ritmo de bot por nivel | Sin medir | Sin medir |
| Venezuela | Ruta y azar del bot opacos | Guía del arco actual; azar de pista con `kit.azar`; ritmo de bot por nivel | Sin medir | Sin medir |
| Alemania | No quedaba claro qué caseta usar | Guía distingue carga y entrega; ritmo de bot por nivel | Sin medir | Sin medir |
| Japón | Cambio entre avanzar y frenar | Guía sigue la fase de Daruma; ritmo de bot por nivel | Sin medir | Sin medir |
| Australia | Regalos y riesgo de ola | Guía de regalos; ritmo de bot por nivel | Sin medir | Sin medir |
| Bolivia | Ventana de trepada | Guía de franja verde; ritmo de bot por nivel | Sin medir | Sin medir |

## Pendiente de balance

No se implementó todavía `tools/probar-dificultad.mjs` ni se añadieron marcas de objetivo por jugador. La guía de cada estado tampoco cubre aún todas las personas en las ocho arenas. Estos resultados no bastan para afirmar que las metas de puestos, avisos de puntos, primeros ocho segundos o alcance de controles estén resueltos.
