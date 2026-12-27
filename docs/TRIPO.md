# Modelos de Tripo

**Estado: `trineo.glb` (giro 180), `micro.glb` (giro 0) y `casa.glb` (giro 270) generados con HD v2.5 y activos.** Costo estimado según la guía: 95 créditos; el cobro real se ve en Tripo Studio. `luz` en `modelos.json` ilumina el modelo con su propia textura.

## Qué espera el juego

Unidades en metros, Y hacia arriba, **origen en el centro de la base**.

| Archivo | Medida que manda | Tamaño aproximado (ancho x alto x fondo) | Frente | Tope de triángulos | Quién lo usa |
|---|---|---|---|---|---|
| `trineo.glb` | 3.2 m de largo (Z) | 1.7 x 1.9 x 3.2 | +Z | 22 000 | Capítulo 2 (caído en la azotea), 3 (se maneja, con Panda adentro) y 4 (estrellado) |
| `casa.glb` | 7.8 m de fachada (X) | 7.8 x 4.6 x 6.6 | +Z | 12 000 | Capítulo 5: cinco casas vecinas |
| `micro.glb` | 8 m de largo (X) | 8 x 3.2 x 2.5 | +X | 6 000 | Capítulo 4: 21 micros en los cruces |

- El cargador corrige solo la escala, el centro y la altura de apoyo. **Lo único que se ajusta a mano es `giro`** (grados), porque Tripo no garantiza hacia dónde mira el modelo.
- Los choques no salen del GLB: siguen siendo las cajas de cada nivel.
- **La casa de la familia no se reemplaza.** En el capítulo 5 se entra en ella y la sala está construida detrás de la fachada; un modelo macizo la taparía. Por eso `casa.glb` va en las casas vecinas y es el de menor impacto visual de los tres.
- El trineo necesita el asiento vacío y abierto por arriba. `asiento` en `modelos.json` es la altura a la que se sienta Panda.

## Lo que se probó y se descartó (27 de diciembre)

- Piñata, catedral (dos versiones) y misión de Concepción, con HD v2.5: unos 120 créditos según la guía.
- La piñata salió con patas y sin los siete picos. Los edificios se parecían, pero su textura es de foto y borrosa: junto a los bloques limpios del juego desentonaba.
- Por eso la catedral, el Cristo y la misión están hechos bloque por bloque en `src/modelos/crucenos.js`, copiados de fotos. Regla: Tripo para vehículos y casas sueltas; los lugares emblemáticos, en bloques.

## Cómo está conectado

- `src/modelos/modelos.js`: carga, normaliza y reemplaza. Si algo falla, queda la versión de cajas.
- `public/modelos/modelos.json`: enciende o apaga cada modelo (`listo`) y guarda `giro`, `ajuste` y `asiento`.
- Cada nivel lo pide desde su propio archivo: `modelo('trineo', kit.trineo())` en el 3 y el 4, `cargarInstancias('micro', n)` en el 4 y `modelo('casa', ...)` en el 5. El 2 lo conecta la sesión que lo está rehaciendo.
- Lo que devuelve `modelo()` nunca va dentro de `kit.fusionar()` ni de `soldar()`.

## Pasos cuando haya aprobación

1. Generar **un solo modelo primero, el trineo**, y mirarlo antes de pagar los otros.
2. Exportar en GLB con textura de 1024 o 2048 y sin compresión Draco. Guardarlo en `public/modelos/`.
3. `node tools/revisar-modelos.mjs` mide tamaño, triángulos y peso, y avisa si está de costado.
4. Corregir `giro` en `modelos.json` si hace falta y ejecutar `node tools/revisar-modelos.mjs --activar trineo`.
5. Mirarlo en `?nivel=3`. Para volver atrás: `node tools/revisar-modelos.mjs --apagar trineo`.

## Costo de referencia

Sale de la guía de Tripo instalada (`credit-rules.md`), no de la cuenta. **El cobro real lo define Tripo Studio.**

| Modelo | Plan Basic: HD v2.5 | Plan Starter o superior: HD v3.1 |
|---|---|---|
| `trineo.glb` | 30 (texto 20 + textura 2K 10), en 20 000 triángulos | 30 |
| `micro.glb` | 35 (igual, más 5 por malla de cuadros para bajar de 20 000) | 30 |
| `casa.glb` | 35 (igual que el micro) | 30 |
| **Los tres** | **100** | **90** |

- En v2.5 el mínimo con triángulos es 20 000; para el micro y la casa hay que pedir cuadros (unos 3 000 y 6 000). En v3.1 se puede pedir directo.
- La guía dice que Basic solo exporta modelos HD v2.5, hasta 15 por mes. El límite de caras es un pedido, no una garantía: si sale más pesado, reducirlo cuesta créditos aparte.
- Partir de una imagen en vez de texto baja 5 créditos por modelo.

## Qué falta para continuar

1. **Saldo y plan de la cuenta.** Ninguna herramienta de Tripo los muestra por MCP. Hay que mirarlos en Tripo Studio.
2. **Aprobación explícita** del gasto, por modelo y con tope de créditos.
3. **Una sesión nueva de Claude Code** en esta carpeta, para que aparezcan las herramientas de Tripo.

## Textos para Tripo

| Archivo | Texto |
|---|---|
| `trineo.glb` | Voxel art Santa sleigh, deep red body with gold trim and gold runners, chunky cubes, flat colors, open top, empty seat, single object, game asset |
| `micro.glb` | Voxel art small Bolivian city bus, 1980s boxy shape, white with green and red stripes, chunky cubes, flat colors, no text, single vehicle, game asset |
| `casa.glb` | Voxel art traditional house from Santa Cruz Bolivia, white walls, orange clay tile roof, wooden pillar gallery porch, warm lit windows, Christmas string lights, single building, game asset |

Para más adelante, sin conectar todavía: `mesa.glb` (capítulo 5), `catedral.glb` (3) y `toborochi.glb` (varios).
