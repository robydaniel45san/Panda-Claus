Construyes minijuegos del modo multijugador de este videojuego 3D. Lee primero `docs/SINCRONIA.md`, `docs/CONTRATO-MULTI.md` y `docs/CONTRATO.md`, estudia `src/multi/arenas/alaska.js` como ejemplo completo de calidad y estructura, y mira `src/multi/luchador.js` y `src/core/kit.js`.

Crea únicamente los archivos que se piden abajo. No modifiques ningún otro: hay otros agentes trabajando en paralelo. Prueba cada uno con `node tools/probar.mjs arenas/<id> 80` y corrige lo que falle: los 4 bots deben sumar puntos parecidos pero no iguales. Si el sandbox no te deja, usa `node --check`. No levantes servidores. Todas las cajas del escenario estático van en un grupo con `kit.fusionar`. Responde con un resumen de 5 líneas por juego.

Archivo: `src/multi/arenas/silicon.js`

**Silicon Valley: "Deploy de viernes"** (`id: 'silicon'`, `pais: 'Silicon Valley'`, `lugar: [-122, 37]`, música `tech`, 70 segundos).

Es Nochebuena, es viernes y a alguien se le ocurrió hacer deploy. Arena de unos 20 x 14 m: garaje de startup lleno de luces navideñas mezclado con sala de servidores. Portón de garaje, pizarra con garabatos, puf, futbolín, patineta, cafetera, racks con luces, arbolito hecho de placas y cables, colinas y palmeras altas atrás, letreros inventados ("Funciona en mi máquina", "No es bug, es feature"). Sin marcas reales.

- Caen del techo cubos de código con aviso de sombra en el piso: `commit` verde (1 punto), `feature` dorado (3 puntos y pesa: corres más lento). Se levantan al tocarlos y van sobre la cabeza, apilados, hasta 3.
- Botón A: lanzar la carga hacia delante; si entra en la zona "PRODUCCIÓN" (centro, plataforma luminosa) o la llevas caminando hasta ella, suma. Botón B: empujón corto que hace soltar la carga al rival.
- Bugs rojos caminan por el piso: si te tocan pierdes la carga y quedas aturdido 0.6 s. Se eliminan lanzándoles un cubo (+1).
- Eventos cada 18 s, anunciados con `hud.aviso`: "Conflicto de merge" (la zona PRODUCCIÓN se mueve), "Servidor en llamas" (una zona del piso se pone roja 2 s y luego empuja a quien esté), "Llegó el café" (todos corren más rápido 5 s).
