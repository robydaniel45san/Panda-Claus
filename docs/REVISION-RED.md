# Revisión del juego en línea

Revisión repetible con `node tools/probar-red.mjs` (sin internet). La compilación se comprueba con Vite.

## Corregido

**Un mensaje `null` lanzaba un error en el servidor de salas** (`servidor/sala.js`, función `leer`). `null` es JSON válido, así que pasaba el filtro y fallaba al leer `m.t`. El juego nunca lo manda: haría falta alguien enviando mensajes a mano. No se comprobó qué efecto tenía en Cloudflare. Ahora se descarta.

## Qué cubren las pruebas

- **Salas:** crear, entrar, llena, ocupada, inexistente, partida empezada, salida del anfitrión, sala reutilizada, partida rápida, jugador que no carga y mensajes malos.
- **Minijuegos:** en los ocho, dos copias con la misma semilla y los mismos botones terminan igual, también si un bot reemplaza a un jugador.
- **Reconexión del servidor:** claves privadas y falsas, relevo de una conexión vieja con la misma clave, reserva de 45 segundos, compactación, jefatura, puntos si el anfitrión se cae al cambiar de escena, salida voluntaria y limpieza.
- **Reconexión del navegador:** el `red.js` real contra un servidor imitado. Tres clientes, uno se corta y vuelve con la misma semilla, posiciones, puntos y chispas.

**Probado a mano** con `wrangler dev` (el servidor real, en local) y tres jugadores en el navegador: uno se corta a mitad de un minijuego, los demás siguen y él entra en la parada siguiente; después se corta el anfitrión mientras carga un mapa. El torneo llegó al podio y a la sala con las mismas chispas y ninguna corrección de posiciones.

## Qué no cubren

Cloudflare desplegado, una red física (wifi que se pierde, cambio a datos), celulares ni navegadores distintos entre sí.

## Reconexión

El servidor entrega una clave aleatoria solo al dueño del puesto y el navegador la guarda en `sessionStorage`. Al cortarse, un bot ocupa el turno y el puesto queda reservado 45 segundos. El navegador reintenta con pausas crecientes durante ese tiempo; también da por cortada la conexión si en plena partida pasan seis segundos sin mensajes. Quien trae la clave recupera el puesto aunque su conexión vieja todavía parezca viva.

Quien vuelve a mitad de una escena espera con la pantalla congelada: no apura ni frena a los demás, no hereda la jefatura y entra cuando todos pasan a la siguiente. Crea esa escena con la misma semilla que los demás, y todos cambian el bot por el humano en el mismo paso. Si no queda nadie más jugando, pasa a la siguiente enseguida.

Si se van todos, la sala no se ofrece en partida rápida y se limpia al vencer la última reserva.


## Ruta y nivel de la partida

La sala guarda la selección del anfitrión y la incluye en `sala`. Al empezar, el servidor valida modo, país y nivel contra listas cerradas; calcula la ruta corta de tres paradas (dos países distintos al azar y Bolivia al final), o usa la ruta completa o el país elegido. El evento `empieza` lleva ruta y nivel. Los navegadores deben cargar esa ruta antes de resolver el turno de reincorporación. Para una partida de país hay una sola escena y no se crea mapa ni podio; para viajes se cuentan dos escenas por parada y un podio final.
