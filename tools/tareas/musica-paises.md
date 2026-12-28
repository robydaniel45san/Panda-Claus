Compones la música de cinco minijuegos de este videojuego navideño 3D. Todo el sonido se genera por código con Web Audio. Lee primero `docs/SINCRONIA.md` (el pedido de los cinco temas está ahí) y `src/core/audio.js` completo: ahí ves el formato de las melodías, la función `nota` y cómo se tocan.

Crea únicamente estos dos archivos. No modifiques ningún otro, tampoco `src/core/audio.js`: hay otros agentes trabajando en paralelo y yo hago la conexión.

**1. `src/core/temas.js`**

```js
export const TEMAS_PAISES = {
  nieve:   { m: '...', corchea: 0.17, onda: 'triangle', bajo: 0.5 },
  tech:    { ... },
  posada:  { ... },
  gaita:   { ... },
  matsuri: { ... }
};
```

Mismo formato exacto que `TEMAS` en `audio.js`: `m` es una cadena de `nota:duración en corcheas` separadas por un espacio, `-` es silencio. Notas de la A a la G, solo con `#` (los bemoles no existen, escribe su sostenido) y una octava de un dígito. Duraciones enteras mayores que cero. `onda` es `sine`, `triangle` o `square`.

- `nieve` (Alaska, guerra de nieve): juguetona y rápida, con aire de campanitas.
- `tech` (Silicon Valley, deploy de viernes): arpegios de videojuego de 8 bits, con tensión simpática.
- `posada` (México, la piñata): fiesta de barrio en 3/4 o 6/8.
- `gaita` (Venezuela, patinada): ritmo de gaita zuliana en 6/8, muy movida.
- `matsuri` (Japón, Daruma-san): escala pentatónica japonesa, ritmo de tambor de festival. Tiene que dejar oír los momentos de tensión del juego, así que con silencios.

Composición propia, o melodía tradicional de dominio público si estás seguro de que lo es. Ante la duda, compón. En un comentario de una línea sobre cada tema di cuál de las dos cosas es y, si es tradicional, su nombre.

Cada tema dura entre 20 y 45 segundos antes de repetirse, tiene al menos dos partes distintas (A y B), termina de forma que el regreso al comienzo suene natural y completa compases enteros. El rango va de G3 a E6. Los cinco se distinguen entre sí a los tres segundos.

**2. `tools/probar-temas.mjs`**

Un script de Node sin dependencias que importa `src/core/temas.js` y falla con código 1 si algo no cumple: los cinco nombres presentes, formato de cada nota, duraciones, rango, onda válida, duración total entre 20 y 45 segundos y compases completos (declara en el script cuántas corcheas tiene el compás de cada tema). Al final imprime una línea por tema: nombre, segundos, cantidad de notas, nota más grave y más aguda.

Ejecútalo con `node tools/probar-temas.mjs` hasta que pase. No levantes servidores ni instales nada.

Responde en español con un resumen de una línea por tema: compás, tonalidad y origen de la melodía.
