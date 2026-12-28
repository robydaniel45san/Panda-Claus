# Balance de Vuelta al Mundo

Prueba determinista: 40 partidas por nivel, paso fijo de 1/60 s y puesto humano rotado. La persona espera 6 s, reacciona con 0,45 s de cola, desvía suavemente hasta 25° y falla o cambia una pulsación de cada 8. Las marcas no consumen azar. Se corrigió su política de Alaska para esquivar bolas visibles y la de Bolivia para predecir la franja visible con su ancho por nivel; esos cambios se anotan porque antes la prueba ignoraba controles/cambios que sí muestra la pantalla.

`Primero` cuenta empates. `Último` solo cuenta si los otros tres tienen más puntos. Puntos muestra promedio de persona / mejor bot. Meta: tranquilo 45–70 % primero y <10 % último; normal 20–40 %; experto <20 %. En todos los casos medidos la tasa desciende por nivel.

| País | Qué no se entendía | Cambio y regla visible de remontada | Tranquilo: primero / último / puntos | Normal: primero / último / puntos | Experto: primero / último / puntos |
|---|---|---|---|---|---|
| Alaska | Lanzamiento y esquiva no se distinguían del objetivo. | Guía según carga/acción, marca al líder, esquiva ante bolas visibles. Al primero se le pega por 2; los demás golpes valen 1. | 67,5 % / 7,5 % / 14,1–13,7 | 40 % / 22,5 % / 14,5–16 | 2,5 % / 97,5 % / 8,9–26,1 |
| México | La piñata y los dulces pedían acciones distintas; el alcance era corto. | Guía cambia entre acercarse, pegar y juntar; marca piñata/dulce cercano; mayor alcance. Últimos 15 s, puntos dobles. | 52,5 % / 0 % / 166,6–159,1 | 40 % / 15 % / 166,3–183,9 | 0 % / 10 % / 132,4–221,5 |
| Australia | La ola competía con la tarea de recoger. | Guía cambia a la roca cuando se anuncia la ola; marca regalo o roca segura; alcance humano ampliado. Últimos 15 s, puntos dobles. | 62,5 % / 7,5 % / 34,5–29,8 | 27,5 % / 27,5 % / 27,6–35,2 | 2,5 % / 77,5 % / 18,6–44,3 |
| Venezuela | La siguiente dirección se mostraba como un número y no como objetivo. | Guía “Cruza el arco”; marca el arco siguiente; alcance de arco/hallaca ampliado. La primera persona en cerrar vuelta gana +2. | 60 % / 0 % / 60,6–59,5 | 27,5 % / 0 % / 58,2–62,9 | 0 % / 100 % / 68–103,8 |
| Alemania | No se veía qué adorno entregar; el empujón escondía la carga perdida. | Marca caseta pedida u objeto cercano; aviso de carga caída; alcance amplio. Caseta normal +2 y dorada +4. | 55 % / 5 % / 25,8–25,6 | 32,5 % / 12,5 % / 26,1–28,1 | 0 % / 95 % / 21,4–44,5 |
| Bolivia | El momento del botón no era legible y los bots no acertaban. | Lo verde que se ve ahora es exactamente lo que cuenta (antes estaba corrido). Un impulso por pasada; el centro claro da “¡Perfecto!”. Más lento y ancho en tranquilo; aviso “Muy pronto/tarde”. Últimos 15 s, puntos dobles. | 45 % / 5 % / 31,8–33 | 35 % / 10 % / 42,1–45,6 | 0 % / 100 % / 36,6–65,5 |
| Japón | El avance y el freno al girarse no tenían aviso previo. | Guía por canto/giro, meta marcada y aviso de giro con 0,9 s de anticipación. El último suma +1 por tramo, mostrado en cada avance. | 60 % / 5 % / 38,3–38,5 | 30 % / 42,5 % / 43,7–45,5 | 0 % / 97,5 % / 44,5–51,7 |
| Silicon Valley | No era claro si ir al cubo o a PRODUCCIÓN; un bug quitaba la carga sin aviso. | Guía y marca cambian entre cubo cercano y plataforma; aviso antes del bug y motivo al caer carga. Últimos 15 s, entrega doble. | 50 % / 7,5 % / 42–41,4 | 22,5 % / 15 % / 32,8–41,2 | 2,5 % / 65 % / 18,8–46,8 |

Las ocho arenas cumplen la meta. Los primeros 8 s y los últimos 15 s se cuentan con `ctx.jugado` (segundos de juego de verdad): `t` también cuenta lo que se tarda en leer las reglas, y la prueba lo adelanta 30 s para vigilarlo.
