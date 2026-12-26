Crea un único archivo nuevo: `src/niveles/comun/utileria.js`. Son los objetos de primer plano del capítulo 2 (azoteas navideñas de Santa Cruz de la Sierra, de noche). Lee antes `docs/CONTRATO.md`, `src/core/kit.js` y mira en `src/niveles/2-azotea.js` cómo se usan hoy las versiones simples. **No modifiques ningún otro archivo**: otros agentes trabajan en paralelo.

Objetivo: calidad de juego comercial en estilo voxel. Se logra con silueta reconocible, piezas de tamaños variados (grande, mediana, detalle fino), 3 o 4 tonos por material (base, sombra, borde claro), remates, tornillos, bisagras, cables, manchas y pequeños chistes visuales. Nada de una caja con un color.

```js
export function crearUtileria(kit) { return { tanqueAgua, aireAcondicionado, antenaParabolica, antenaTorre, parrilla, mesaFiesta, quiosco, piscina, sombrilla, telescopio, bancoMirador, rackServidores, tendedero, cruzFarmacia, casetaEscalera, pesebre, maceta, gato }; }
```

Cada función devuelve un `THREE.Group` nuevo, con el origen en el centro de su base, frente hacia +Z, y que NO se sale de esta caja (ancho x, alto y, fondo z, en metros):

| Función | Caja máx. | Qué debe verse |
|---|---|---|
| `tanqueAgua()` | 1.9 × 2.6 × 1.9 | tanque azul con costillas, tapa, tubería, base de ladrillo |
| `aireAcondicionado()` | 1.5 × 1.35 × 1.3 | rejillas, aspa (grupo en `userData.aspa` para girarla en Y), cables, una luz |
| `antenaParabolica()` | 1.7 × 2.4 × 1.2 | plato escalonado, brazo, un adorno navideño colgando |
| `antenaTorre(alto = 5)` | 1.8 × alto × 0.5 | celosía, travesaños, baliza roja, guirnalda en espiral |
| `parrilla()` | 2.4 × 2.2 × 1.1 | ladrillo, brasas brillantes, costilla, chorizos, choclos, tenazas, chimenea |
| `mesaFiesta()` | 1.6 × 1.35 × 1.6 | mantel, vasos, ensalada, panetón, velitas |
| `quiosco()` | 2.6 × 3.4 × 1.6 | "CUÑAPÉS DOÑA ROSA": toldo rayado con caída, vitrina con luz, bandejas de cuñapés, pizarra de precios, lucecitas |
| `piscina()` | 3.6 × 0.5 × 3.6 | borde con azulejos, escalerilla, flotador de dona, pelota; el agua debe ser una malla aparte en `userData.agua` |
| `sombrilla()` | 2.8 × 3 × 2.8 | gajos bicolores, flecos, silla de playa debajo |
| `telescopio()` | 1.1 × 1.7 × 1.1 | trípode de tres patas |
| `bancoMirador()` | 1.8 × 1.05 × 0.65 | listones de madera y un regalo olvidado |
| `rackServidores()` | 1.2 × 2.05 × 1 | bandejas, cables de colores, luces, una nota "NO APAGAR" |
| `tendedero()` | 7.8 × 3.8 × 1.6 | dos postes en los extremos (x = ±3.8) y ropa colgada SOLO entre y = 2.6 y 3.65 (debajo se camina). Entre la ropa, un gorro navideño y medias. Cada prenda en `userData.prendas` como grupo con su origen en la cuerda, para mecerla |
| `cruzFarmacia()` | 2.2 × 3.8 × 0.5 | cruz verde de neón con marco |
| `casetaEscalera()` | 3.2 × 2.9 × 3 | cuarto de escalera: puerta con marco en la cara +X, lámpara, extractor, medidor de luz, corona navideña |
| `pesebre()` | 1.8 × 1.4 × 1.1 | techito de motacú, figuras sencillas y una estrella |
| `maceta()` | 0.7 × 1.3 × 0.7 | planta tropical con flores |
| `gato(color)` | 0.6 × 0.7 × 0.9 | gato sentado con gorrito; la cola en `userData.cola` |

Reglas:
- Solo `kit.caja`, `kit.cilindro`, `kit.esfera`, `kit.letrero` y grupos. En `kit.caja` y `kit.cilindro`, `y` es la BASE. **Trampa conocida:** `objeto.position.set(x, 0, z)` borra la altura dada en las opciones; no lo hagas.
- No llames a `kit.fusionar` (yo uno todo después). No agregues luces reales: lo que brilla usa `emisivo` con intensidad entre 0.6 y 1.8.
- Máximo 160 piezas por objeto (quiosco y tendedero, 220). Sin objetos superpuestos en el mismo plano: separa las caras al menos 0.015 para que no parpadeen.
- Textos en español de Bolivia, sin marcas reales.

Verifícalo con un script temporal fuera de `src/` que construya cada objeto, compruebe con `THREE.Box3` que cabe en su caja y que su base queda en y = 0, y borra el script al terminar. Si el sandbox no te deja, usa `node --check`. No levantes servidores. Responde con una tabla: función, medidas reales y número de piezas.
