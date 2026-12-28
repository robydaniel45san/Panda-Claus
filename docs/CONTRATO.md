# Contrato para construir niveles

Lee esto y `docs/SINOPSIS.md` antes de escribir código. El código real está en `src/core/`.

## Reglas

1. Cada agente toca **solo su archivo** en `src/niveles/`. Nunca `src/core/`, `src/main.js`, `package.json` ni otro nivel.
2. No instales dependencias. No uses internet, imágenes, modelos ni sonidos externos: todo es geometría por código.
3. Estética **voxel**: cajas, colores planos. Usa los objetos de `kit` antes de crear otros.
4. Todo texto visible va en **español de Bolivia**, natural, con tildes y con humor suave.
5. Nada de marcas ni personajes de películas. Sin armas ni sangre.
6. Tiene que ir a 60 fps: lo estático va dentro de un grupo y se pasa por `kit.fusionar(grupo)`. Para muchas copias, `THREE.InstancedMesh`. Máximo 4 luces puntuales, sin sombras en ellas.
7. No crees objetos por cuadro (reutiliza vectores).
8. El nivel tiene que poder **ganarse siempre** y nunca quedar trabado.

## Forma de un nivel

```js
export default {
  id: 'azotea',
  titulo: 'El de rojo',
  hora: '21:40',
  crear(ctx) {
    // armar la escena en ctx.escena
    return {
      update(dt, t) {},   // dt en segundos (máx. 0.05), t acumulado
      dispose() {}        // opcional: solo lo que tú registraste (listeners, timers)
    };
  }
};
```

`main.js` crea la escena vacía, la dibuja con bloom, la libera al salir y llama a `update`. No pongas `requestAnimationFrame`.

## Unidades y ejes

Metros. **Y hacia arriba. Los personajes miran a +Z.** El panda mide unos 1.9.

## `ctx`

| Campo | Uso |
|---|---|
| `THREE`, `escena`, `camara` | three.js, la escena del nivel, la cámara en perspectiva |
| `input` | `input.ejeX` (-1..1, derecha +), `input.ejeY` (-1..1, adelante +), `input.pulsado('saltar')` (solo el cuadro en que se aprieta), `input.sostenido('accion')`. Acciones: `saltar` (Espacio), `accion` (E), `correr` (Shift), `centrar` (C o botón Mirar). Durante un diálogo todo devuelve 0/false. `input.tactil` es true en el celular: ahí no nombres teclas. |
| `hud` | `objetivo(texto)`, `contador(id, texto)`, `barra(id, etiqueta, 0..1)`, `quitar(id)`, `reloj(texto)`, `aviso(texto, seg=2.5)`, `interaccion(texto o null)`, `interaccion(texto, 0..1)` llena el botón, `await dialogo([{quien, texto, voz}])` (`voz` solo si `texto` arma números), `hud.enDialogo`, `guia(Vector3 o null)` marca el objetivo, `mensaje(de, texto)` mensaje de celular, `destello(color)` |
| `audio` | `efecto(nombre)`, `musica(nombre o null)`. Efectos: `salto moneda regalo golpe error exito choque alarma campana cohete paraba`. Músicas: `oficina azotea vuelo camino cena`. |
| `estado` | Se conserva entre niveles: `{ regalos, piezas, errores }` |
| `completar({ metas, datos, regalos })` | Termina el nivel y muestra las estrellas. `metas`: un booleano por cada texto de `metas` en la definición. `datos`: `[[nombre, valor]]`. Llámalo **una sola vez** |
| `guardarPunto(datos)`, `punto` | Punto de control. `datos` se guarda como JSON y vuelve en `ctx.punto` al reintentar o continuar |
| `dificultad` | `{ tiempo, golpe }`: multiplica relojes y golpes |
| `reintento` | true si no es la primera entrada: acorta la introducción |
| `fallar(motivo)` | Muestra el motivo y ofrece reintentar. Llámalo una sola vez |
| `Jugador` | Control en tercera persona, ver abajo |
| `crearPanda(opc)`, `crearSanta()` | Personajes, ver abajo |
| `kit` | Objetos y utilidades, ver abajo |

## `Jugador`

```js
const jugador = new ctx.Jugador(ctx, { pos: [0, 0, 0], traje: false, camara: { distancia: 7, altura: 3.2 } });
jugador.colisiones.push(kit.colision(x, y, z, w, h, d)); // centro en x,z y BASE en y
// en update:
jugador.update(dt);
```

Mueve, salta, choca con cajas, orienta y anima al panda, y lleva la cámara. En computadora sigue al mouse sin apretar nada; en el celular se acomoda sola. Para que esto funcione, el nivel devuelve `desde: jugador.pos`.
Campos: `pos` (Vector3, pies), `vel`, `enSuelo`, `panda`, `radio`, `activo` (false = no lee controles), `seguirCamara` (false = tú mueves la cámara), `velocidad` (5.5), `velocidadCorrer` (8.5), `salto` (9.2, sube unos 1.9 m y cruza unos 5 m corriendo), `giroCamara` (radianes; 0 = cámara en +Z mirando a -Z).
Métodos: `empujar(vx, vy, vz)`, `teletransportar(x, y, z)`.
No hay suelo por defecto: agrega una colisión para el piso.

## Personajes

`crearPanda({ sudadera: '#2ee87a', orejas: '#2ee87a', escala: 1, delantal: null, sombrero: null, lentes: false })`
devuelve `{ grupo, animar(modo, dt, velocidad), ponerTraje(bool), mirar(rad) }`.
Modos: `quieto correr saltar sentado volar celebrar`. Hay que llamar a `animar` cada cuadro.

`crearSanta()` devuelve `{ grupo, animar(modo, dt) }`. Modos: `quieto desmayado sentado saludar`.

## `kit`

Todas las piezas devuelven un `Object3D` con el origen en el **centro de su base**.

- `caja(w, h, d, color, {x, y, z, emisivo, intensidad, rugosidad, sombra})` (y = base)
- `cilindro(r, h, color, opc)`, `esfera(r, color, opc)` (esfera centrada en su posición)
- `colision(x, y, z, w, h, d)` y `colisionDe(objeto)` devuelven un `Box3`
- `fusionar(grupo)` une las mallas por material y devuelve el mismo grupo. Solo para lo que no se mueve
- `regalo(color, cinta, tam=0.6)`, `arbolNavidad(altura=3)`, `palmera(altura=5)`, `toborochi(altura=5)`
- `edificio(w, h, d, {color, luz, semilla})` con ventanas encendidas
- `guirnalda([x,y,z], [x,y,z], n)` luces de colores colgando
- `letrero(texto, {ancho, alto, color, fondo, brillo})` plano con texto, mira a +Z
- `trineo()` mira a +Z, mide unos 3.2 de largo. `paraba(color)` tiene `userData.alas(t)` para aletear
- `noche(escena, {arriba, abajo, niebla, cerca, lejos, estrellas, luna})` cielo, niebla y luces base con sombras. **Llámalo siempre primero.** Devuelve `{ sol }`; mueve `sol.target.position` y `sol.position` si el nivel es largo
- `estallido(escena, pos, color, n=24, fuerza=5)` partículas que se borran solas
- `vestir({ teja: '#b5532f', madera: [...] })` da textura a todas las piezas de esos colores. Se llama antes de crear piezas. Superficies: `baldosa adoquin ladrillo madera nieve tierra asfalto pasto revoque teja parquet panel alfombra`
- `colores(opc)` material por color de vértice que conserva las texturas; `claseDe(material)` da el número para el atributo `clase` si sueldas mallas a mano
- `horizonte(escena, {tipo, ...})` fondo lejano y `charcos([[x, z, radio], ...], color)` manchas de luz en el piso
- Muebles y calle listos en `src/niveles/comun/ambiente.js`; decorado de los minijuegos en `src/multi/decorado.js`
- `azar(semilla)` generador 0..1 repetible
- `COLORES`: `verde rojo blanco oscuro gris madera dorado piel cielo rosa azul`

## Voces

Cada línea de `hud.dialogo`, `hud.mensaje` y las páginas del libro busca su audio en `public/voz/`. Si cambias o agregas un texto, ejecuta `python tools/voces.py`: genera solo lo nuevo, en esta computadora y sin internet. Sin audio, la línea se muestra igual con texto. Un personaje nuevo se agrega en `REPARTO`, dentro de ese archivo.
