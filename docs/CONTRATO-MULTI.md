# Contrato para minijuegos de "Vuelta al Mundo"

Modo para 1 a 4 personas en la misma pantalla; los puestos libres los ocupan bots. Los pandas recorren un mapamundi y en cada país compiten en un juego típico de su Navidad. Quien junta más chispas se queda con el gorro de Panda Claus.

Valen todas las reglas de `docs/CONTRATO.md` (voxel, español, rendimiento, `kit`, `audio`, un solo archivo por agente). Aquí va lo que cambia. **Mira `src/multi/arenas/alaska.js` como ejemplo completo.**

## Forma de un minijuego: `src/multi/arenas/<id>.js`

```js
export default {
  id: 'alaska', pais: 'Alaska', titulo: 'Guerra de nieve',
  lugar: [-150, 64],            // longitud, latitud para el mapa
  regla: 'Una frase: qué hacer para ganar.',
  controles: { a: 'Lanzar', b: 'Tirarse' },   // b puede faltar
  dato: 'Un dato real y corto sobre la Navidad de ahí.',
  segundos: 60, musica: 'azotea',
  crear(ctx) {
    return {
      update(dt, t, jugando) {},      // jugando = false durante la cuenta regresiva y al final
      pensar(j, dt, t) {},            // mueve a un bot: escribe en j.mando
      dispose() {}                    // opcional
    };
  }
};
```

El anfitrión (`src/multi/torneo.js`) muestra instrucciones, cuenta 3-2-1, lleva el tiempo, el marcador y los resultados. **No uses** `hud.dialogo`, `ctx.completar`, `ctx.fallar`, `Jugador` ni `ctx.input`.

## `ctx` agrega

- `ctx.jugadores`: siempre 4 `Luchador`, ya creados y dentro de la escena.
- `ctx.terminar()`: acaba antes de tiempo (por ejemplo, si alguien llegó a la meta).
- `ctx.camaraGrupo(dt, { angulo, altura, distancia, min, max, centro })`: cámara que encuadra a todos. `angulo` 0 = cámara en +Z mirando a -Z, y entonces arriba en el mando es -Z. También puedes mover `ctx.camara` tú, siempre desde +Z para que los controles coincidan.
- `ctx.flotante(texto, pos, color)`: texto que sube y se borra ("+1").

## `Luchador`

| Campo | Uso |
|---|---|
| `i`, `nombre`, `color`, `humano` | identidad |
| `puntos` | **el puntaje**; súmalo con `j.sumar(n)` (no baja de 0). Gana el mayor |
| `mando` | `{ x, y, a, b, aSost, bSost }`. `x` derecha +, `y` adelante + (-Z). `a` y `b` solo el cuadro en que se aprietan. En los bots lo escribes tú en `pensar`; todo se pone en cero antes de cada llamada |
| `pos`, `vel`, `enSuelo`, `mira` (rad) | física |
| `velocidad` 6, `agarre` 12 (hielo ≈ 2), `salto` 8.5, `radio` 0.45 | ajustables |
| `aturdido` | segundos sin control |
| `panda` | el de `crearPanda` |
| `modo` | animación forzada (`'celebrar'`, `'sentado'`...) o `null` |

Métodos: `mover(dt, ctx.colisiones)` hace todo (mando, gravedad, choques, animación); `saltar()`, `empujar(vx, vy, vz, aturdir)`, `poner(x, y, z, mira)`, `sumar(n)`.
`ctx.colisiones` es un arreglo de `Box3` que tú llenas, **piso incluido**. Los choques entre pandas ya los resuelve `ctx.separar()`.

## Diseño

- Se entiende en 5 segundos y se juega con una mano: mover y uno o dos botones.
- Todo a la vista: una sola pantalla, sin cámara por jugador.
- Los bots compiten bien pero se equivocan: agrégales demora y azar. Que ganen a veces.
- Nadie queda eliminado mirando más de 5 segundos.
- El lugar se reconoce de un vistazo por su paisaje, su luz y sus adornos. Trata cada cultura con cariño y sin caricaturas.


## Sala, nivel y guía

La sala elige una ruta (país, viaje corto o completo) y un nivel: `0` tranquilos, `1` normales, `2` expertos. El nivel elegido se conserva en el navegador y llega a cada arena como `ctx.nivel`. Los minijuegos no deben elegir ni cambiar ese valor.

`ctx.guia(texto, i)` muestra una línea corta y fija junto al marcador (grande si juega una sola persona en la pantalla, dentro de su ficha si hay varias). Si se omite `i`, se aplica a todas las personas. En sala compartida la línea se asocia a la ficha del puesto `i`; en línea se muestra únicamente la guía del puesto propio. Repetir el mismo texto no produce cambios; pasar `''` quita la guía. El dato es visual y no altera el juego. `ctx.verMarca(i)` dice si ese puesto lo maneja alguien de esta pantalla.

`tools/probar-sala.mjs` recorre la sala en un navegador: teclado, mando, teléfono y, con `URL_SALAS`, dos jugadores en línea.

`ctx.jugado` son los segundos de juego de verdad; `t` corre desde que carga la escena, así que no sirve para reglas de tiempo. `botones: ['Saltar', 'Pegar']` son los nombres cortos (hasta 9 letras) que muestran los dos botones táctiles.
