# Panda Claus: Guardia de Nochebuena

Un panda programador está solo en la oficina el 24 de diciembre. Santa se estrella en la azotea, y ahora Panda tiene que repartir los regalos del mundo y aun así llegar a las doce a cenar con su familia.

**Jugar ahora: https://pandaclaus.corporacionpandasdev.tech**

Creado por **Corporación Pandas Dev**, Santa Cruz de la Sierra, Bolivia · [www.corporacionpandasdev.tech](https://www.corporacionpandasdev.tech)

Hecho para el Christmas Game Hackathon.

## Videos

[![Tráiler de Panda Claus](videos/portada.jpg)](videos/panda-claus-trailer.mp4)

- [Tráiler narrado (2:23)](videos/panda-claus-trailer.mp4) y [versión vertical (1 min)](videos/panda-claus-vertical.mp4)
- [Teaser de la historia (30 s)](videos/teaser-historia.mp4)
- [Teaser de los minijuegos (30 s)](videos/teaser-minijuegos.mp4)

Todo lo que se ve es el juego de verdad, grabado cuadro por cuadro. La música son arreglos propios, hechos por código, de villancicos de dominio público.

## Qué tiene

- **Historia en 5 capítulos:** la guardia, la azotea, el vuelo por el mundo, la carrera entre micros y la cena. Cada uno abre con una página de libro. El mensaje: *"Un paso más, hijito. Solo uno más."*
- **Vuelta al Mundo:** 8 minijuegos (Alaska, Silicon Valley, México, Venezuela, Alemania, Japón, Australia y Bolivia) para 1 a 4 personas. Los puestos libres los juegan bots.
- **Multijugador:** en la misma pantalla o en línea. **Partida rápida** te junta con quien esté conectado y arranca sola; para jugar con amigos, crea una sala y comparte el código de 4 letras.
- **Controles:** teclado, mando y pantalla táctil.
- **Cómo jugar:** cada capítulo y cada minijuego tiene su ventanita con el objetivo, los controles y las reglas. Se abre con el botón **Cómo jugar** o la tecla **H**.

| Acción | Teclado |
|---|---|
| Mover | WASD o flechas |
| Saltar o lanzar | Espacio |
| Correr | Shift |
| Usar | E |
| Cámara | Arrastrar |
| Pausa y sonido | Esc y M |

## Cómo se hizo: una persona, dos IA de código y una de modelos 3D

Corporación Pandas Dev puso la idea, dirigió el juego y decidió qué se delegaba. El trabajo se repartió así:

| Quién | Qué hizo |
|---|---|
| **Corporación Pandas Dev** | Idea, dirección, decisiones y aprobación del gasto |
| **Claude (Claude Code)** | Motor del juego, guion, capítulos 1, 2, 4 y 5, torneo y minijuego de Alaska, multijugador en línea, integración, pruebas y publicación |
| **Codex (OpenAI)** | Primera versión del capítulo 3, cinco minijuegos, los objetos de la azotea y el diseño de la portada |
| **Tripo AI** | Los tres modelos 3D: trineo, micro y casa |

### Qué se delegó a Codex

Claude escribió cada encargo en un archivo, lo mandó con [`tools/codex.mjs`](tools/codex.mjs) y revisó el resultado antes de integrarlo.

| Encargo | Resultado | Qué pasó después |
|---|---|---|
| [`azotea.md`](tools/tareas/azotea.md) | Primera versión del capítulo 2 | Claude la rehízo para darle más historia y detalle |
| [`vuelo.md`](tools/tareas/vuelo.md) | Primera versión del capítulo 3 | Claude la completó y la conectó |
| [`multi-silicon.md`](tools/tareas/multi-silicon.md) | Minijuego "Deploy de viernes" | En el juego |
| [`multi-latino.md`](tools/tareas/multi-latino.md) | Minijuegos de México y Bolivia | En el juego |
| [`multi-mundo.md`](tools/tareas/multi-mundo.md) | Minijuegos de Japón y Venezuela | En el juego |
| [`utileria-azotea.md`](tools/tareas/utileria-azotea.md) | 18 objetos 3D para la azotea | En el juego; Claude les dio movimiento |

La portada y sus estilos se hicieron desde la app de Codex.

### Qué se delegó a Tripo AI

Claude escribió los textos, pidió los modelos por MCP y corrigió la escala, el giro y la luz de cada uno.

| Modelo | Triángulos | Peso | Dónde aparece |
|---|---|---|---|
| Trineo | 19 972 | 0,4 MB | Capítulos 2, 3 y 4 |
| Micro cruceño | 7 149 | 0,4 MB | Capítulo 4 |
| Casa | 19 974 | 0,5 MB | Capítulo 5 |

Los textos usados están en [`docs/TRIPO.md`](docs/TRIPO.md). El resto del juego está hecho con cajas generadas por código. También la catedral de San Lorenzo, el Cristo Redentor y la misión de Concepción: se probaron en Tripo, pero su textura de foto no combinaba con los bloques.

### Cómo se repartió la carga

| Parte | Líneas aprox. | Responsable |
|---|---|---|
| Motor, interfaz, sonido y arranque (`src/core`, `src/main.js`) | 990 | Claude; Codex en la portada |
| Capítulos y utilería (`src/niveles`) | 3 230 | Claude 2 220, Codex 1 010 de base |
| Vuelta al Mundo (`src/multi`) | 1 400 | Claude 680, Codex 720 |
| Servidor de salas (`servidor`) | 90 | Claude |
| Herramientas y pruebas (`tools`) | 270 | Claude |

Dos sesiones de Claude trabajaron a la vez sobre la misma carpeta. Para no pisarse, cada archivo tuvo un solo dueño: el acuerdo está en [`docs/SINCRONIA.md`](docs/SINCRONIA.md), y las reglas para crear niveles, en [`docs/CONTRATO.md`](docs/CONTRATO.md) y [`docs/CONTRATO-MULTI.md`](docs/CONTRATO-MULTI.md).

## Stack

| Capa | Tecnología | Para qué |
|---|---|---|
| Gráficos | Three.js 0.188 y WebGL | Escenas, sombras y luces |
| Código | JavaScript con módulos, sin framework | Todo el juego |
| Construcción | Vite 8 | Desarrollo y empaquetado |
| Sonido | Web Audio | Villancicos de dominio público y efectos, generados por código |
| Modelos | GLB de Tripo AI, comprimidos con Meshopt | Trineo, micro y casa |
| En línea | Cloudflare Workers y Durable Objects, con WebSocket | Salas de hasta 4 jugadores |
| Publicación | Cloudflare Workers | El juego y las salas en la misma dirección |

### Cómo funciona el juego en línea

El servidor no calcula la partida. Junta los botones de los cuatro jugadores 30 veces por segundo y se los manda a todos en el mismo orden. Cada navegador corre la misma simulación, con la misma semilla de azar y pasos fijos de 1/60 de segundo. El anfitrión envía las posiciones cada segundo para corregir cualquier diferencia. Si alguien se desconecta, un bot toma su lugar.

El código está en [`src/multi/red.js`](src/multi/red.js) y [`servidor/sala.js`](servidor/sala.js).

## Correrlo en tu computadora

```powershell
npm install
npm run dev
```

Abre http://localhost:5190. Para ir directo a un capítulo, usa `?nivel=3`; para un minijuego, `?arena=alaska`.

Para probar las salas en línea:

```powershell
npm run build
npx wrangler dev
```

Para publicar en tu cuenta de Cloudflare: `npm run publicar`.

## Carpetas

| Carpeta | Contenido |
|---|---|
| `src/core/` | Personajes, controles, interfaz, sonido y utilidades |
| `src/niveles/` | Un archivo por capítulo |
| `src/modelos/` | Carga de modelos GLB, personajes cruceños y lugares de Santa Cruz en bloques |
| `src/multi/` | Torneo, minijuegos y juego en línea |
| `servidor/` | Salas en línea |
| `public/modelos/` | Modelos de Tripo AI |
| `docs/` | Sinopsis, reglas y acuerdos entre agentes |
| `tools/` | Pruebas, puente con Codex y sus encargos |
