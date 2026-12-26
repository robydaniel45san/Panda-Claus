Construye el capítulo 3 del videojuego 3D de este proyecto. Crea un único archivo: `src/niveles/3-vuelo.js`. Lee primero `docs/CONTRATO.md` y `docs/SINOPSIS.md`, y mira `src/core/kit.js` y `src/core/personajes.js`. No modifiques ningún otro archivo: otros agentes trabajan en paralelo.

**Qué es:** vuelo arcade sobre rieles, el momento más espectacular del juego. `id: 'vuelo'`, `titulo: 'Panda Claus'`, `hora: '22:30'`, música `vuelo`. No uses `Jugador`: aquí se maneja el trineo.

**Control:** el trineo (`kit.trineo()`) avanza solo. Panda con traje va sentado (modo `volar`), y delante tiran 4 parabas aleteando en parejas, unidas con riendas doradas. Izquierda y derecha mueven, adelante y atrás suben y bajan, con inclinación suave del trineo y la cámara detrás. Ojo: el trineo y el panda miran a +Z, y con la cámara detrás la derecha de la pantalla es -X; comprueba que apretar derecha mueva a la derecha en pantalla. Espacio lanza un regalo, que cae en parábola heredando la velocidad.

**Recorrido:** cinco zonas de unos 25 segundos, que se anuncian con `hud.aviso`: Santa Cruz (palmeras, toborochis, casas con techo de teja), París (torre de hierro, techos azules), Tokio (torres con neón, templo, cerezos), Nueva York (rascacielos, tanques de agua) y regreso a Santa Cruz. Cada una con su paleta de cielo y niebla, con transición suave, y su monumento reconocible hecho con cajas. Recicla objetos: genera por tramos y reutiliza, sin crear ni liberar geometría en vuelo.

**Juego**
- Casas con chimenea marcada por un aro luminoso. Un regalo que cae cerca del aro cuenta: `regalo`, `estallido`, `estado.regalos++`, contador. Sé generoso con el radio y muestra en el suelo una mira que indique dónde caerá el regalo.
- Racha: aciertos seguidos suben un multiplicador, dicho con avisos cortos.
- Barra "Magia" (`hud.barra`). Baja despacio y al chocar con nubes de tormenta, globos o cohetillos que suben con aviso previo (`golpe` y 1 s de invulnerabilidad). Sube con estrellas (`moneda`) y con cada entrega.
- Si la magia llega a 0 antes del final, `fallar('...')` con texto gracioso.
- Un jugador promedio debe llegar al primer intento. La meta es entregar 20 regalos, pero si faltan no se falla: solo cambia el comentario final.
- **Final:** de vuelta en Santa Cruz la magia se agota por guion. Diálogo corto entre Panda y una Paraba, el trineo cae hacia el cuarto anillo, `choque` y `completar()`.

Al terminar ejecuta `node tools/probar.mjs 3-vuelo 170` y corrige lo que falle. Si el sandbox no te deja, usa `node --check`. No levantes servidores. Responde con un resumen de 5 líneas.
