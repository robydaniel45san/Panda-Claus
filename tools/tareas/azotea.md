Construye el capítulo 2 del videojuego 3D de este proyecto. Crea un único archivo: `src/niveles/2-azotea.js`. Lee primero `docs/CONTRATO.md` y `docs/SINOPSIS.md`, y mira `src/core/kit.js`, `src/core/jugador.js` y `src/core/personajes.js`. No modifiques ningún otro archivo: otros agentes trabajan en paralelo.

**Qué es:** plataformas en las azoteas de Equipetrol, Santa Cruz de la Sierra, de noche. `id: 'azotea'`, `titulo: 'El de rojo'`, `hora: '21:40'`, música `azotea`.

**Desarrollo**
1. Panda (sin traje) sale por la puerta de la escalera de la azotea principal. Cerca está Santa `desmayado`, junto al trineo roto (inclinado, humeando). Diálogo de 6 a 9 líneas cortas y graciosas: Santa voló con traje de lana a 38 grados, los renos huyeron por los cohetillos, el trineo perdió 5 piezas. A Panda lo esperan a las 12 con la picana.
2. Hay que recuperar 5 piezas en 5 azoteas distintas: patín, cascabel, riendas, farol y motor de magia. Cada una flota, gira, brilla y tiene un haz de luz vertical para verse de lejos. Se recogen al tocarlas (`moneda`, `estallido`, `hud.contador`, `estado.piezas`).
3. Al tener las 5, el objetivo es volver con Santa. Con E: diálogo, Panda se pone el gorro, `ponerTraje(true)`, estallido, `exito`. Sin renos: bajan volando 4 parabas azules y aceptan tirar del trineo a cambio de cuñapés. `estado.piezas = 5` y `completar()`.

**Diseño**
- 8 a 10 azoteas a alturas variadas alrededor de la principal, con más de una ruta. Los huecos entre plataformas NO pasan de 3.4 m y los desniveles hacia arriba NO pasan de 1.4 m por salto: usa tablones, cajas, tanques de agua, aires acondicionados y letreros como puentes. Comprueba con números cada tramo de ida y de vuelta.
- Detalles cruceños: tanques de agua, ropa tendida, parrilla, antenas, guirnaldas, un arbolito navideño, letreros de negocios inventados ("Cuñapés Doña Rosa", "Farmacia El Tajibo"), palmeras y toborochis en la calle, muchos edificios encendidos de fondo.
- Algo con vida: cohetillos que revientan a lo lejos cada pocos segundos, y dos ventiladores industriales que impulsan hacia arriba (`empujar`) para llegar a una pieza alta.
- Caer no es perder: si el jugador baja demasiado, aviso gracioso y vuelve al último techo pisado.

Al terminar ejecuta `node tools/probar.mjs 2-azotea 60` y corrige lo que falle. Si el sandbox no te deja, usa `node --check`. No levantes servidores. Responde con un resumen de 5 líneas y las coordenadas de cada azotea y pieza.
