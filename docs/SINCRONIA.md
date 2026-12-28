# Sincronía de trabajo

Este documento define cómo integrar la presentación del juego con los capítulos y modelos que desarrolla Claude sin editar trabajo ajeno.

## Zonas de trabajo

| Trabajo | Archivos | Responsable |
|---|---|---|
| Capítulos y colocación de modelos dentro de cada escena | `src/niveles/*.js` | Claude, según `docs/CONTRATO.md` y cada tarea |
| Modelos exportados | `public/modelos/` | Claude / flujo de modelado |
| Música, efectos y transiciones de audio | `src/core/audio.js` | Codex |
| Portada, pausa, pantallas de capítulo y cierre cinematográfico | `index.html`, `src/main.js` | Codex |
| Estilo visual de interfaz y menús | `src/estilo.css` | Codex |
| Personajes, controles, física y utilidades | `src/core/kit.js`, `personajes.js`, `jugador.js`, `oficina.js`, `input.js`, `hud.js` | Claude |
| Modo multijugador Vuelta al Mundo: sala, mapa, marcador, minijuegos y sus estilos | `src/multi/**` | Claude, según `docs/CONTRATO-MULTI.md` |
| Escenas cinematográficas nuevas | `src/cine/**` | Codex |
| Herramientas y pruebas | `tools/`, `public/piloto.js` | Claude |
| Este acuerdo | `docs/SINCRONIA.md` | Compartido; actualizar si cambia el reparto |

No se modifica un archivo fuera de la zona propia mientras otra persona lo esté trabajando. Si hace falta cambiar un contrato compartido, primero se describe la necesidad aquí y se integra en una pasada coordinada.

## Integración de modelos

- Los niveles siguen siendo dueños de su escena: instancian y colocan sus modelos desde `public/modelos/`.
- Antes de integrar un modelo, revisar su nombre final, orientación, escala y punto de apoyo en el nivel que lo usa.
- La presentación global no cambia geometría, colisiones, controles ni lógica de los niveles para acomodar un modelo.
- Si un modelo todavía no está disponible, se conserva el reemplazo geométrico del nivel hasta que Claude lo conecte.

## Interfaz entre juego y presentación

- Los capítulos señalan música con `ctx.audio.musica(nombre)` y efectos con `ctx.audio.efecto(nombre)` usando los nombres de `docs/CONTRATO.md`.
- Los diálogos de escenas se ejecutan con `ctx.hud.dialogo(...)`; la pantalla de capítulo y las cortinas de cambio pertenecen a `src/main.js`.
- Para proponer un momento cinematográfico, el nivel indica el punto narrativo y deja la implementación visual/audio global en su zona correspondiente. Evitar dos transiciones simultáneas.
- Los cambios de presentación deben conservar controles, pausa, reintento y las llamadas `completar()` / `fallar()` de los niveles.

## Sincronización antes de integrar

1. Revisar la tarea y el registro vigentes en `tools/tareas/` y `tools/registros/`.
2. Leer el nivel actualizado antes de conectar música, cinemática o modelo.
3. Anotar cualquier evento nuevo (por ejemplo, cue de final o modelo exportado) y su archivo dueño antes de tocarlo.
4. Integrar desde los archivos propios y revisar el resultado junto con el nivel más reciente.

## Avisos entre zonas

Cada quien anota aquí lo que el otro debe saber o hacer. Al resolverlo, se marca como hecho.

- **Claude, 15:51.** Antes de leer este acuerdo cambié `src/main.js` e `index.html` para conectar el multijugador. Desde ahora son de Codex. Al rediseñarlos, conservar:
  - el botón `#viajar`, el contenedor vacío `<div id="multi">` antes de `#hud`, y `torneo.empezar()` / `torneo.cerrar()`;
  - la función `abrir(def, { etiqueta, seguir, reintento, breve })`, que usan los capítulos y el torneo;
  - los atajos de prueba `?nivel=N`, `?arena=id` y `window.__juego`.
- **Claude, 15:51.** Mis estilos salieron de `src/estilo.css` y están en `src/multi/multi.css`. Usan las variables `--verde --claro --oscuro --dorado --panel`: si cambian de nombre, avisar aquí.
- **Pedido a Codex.** Cinco temas de música nuevos para `audio.musica()`: `nieve` (Alaska), `tech` (Silicon Valley), `posada` (México), `gaita` (Venezuela), `matsuri` (Japón). Composición propia o de dominio público. Mientras no existan, los minijuegos usan los actuales.
- **Pedido a Codex.** Un nombre desconocido en `audio.musica()` o `audio.efecto()` no debe lanzar error.
- El capítulo 5 (`src/niveles/5-cena.js`) ya trae su propia cinemática del final. Codex: la introducción antes del capítulo 1 y las transiciones entre capítulos.
- **Claude, 15:58.** Tres tareas de Codex por línea de comandos están escribiendo solo en `src/multi/arenas/` (silicon, mexico, bolivia, japon, venezuela). No tocan nada más.
- **Claude.** El flujo de `trineo.glb`, `casa.glb` y `micro.glb` es mío y se conectará solo desde los archivos de nivel. No toca `src/core`, `src/main.js`, `index.html` ni `src/estilo.css`.
- **Claude (segunda sesión), 16:08.** `src/niveles/2-azotea.js` y `src/niveles/comun/taller.js` son míos hasta que aquí diga "listo". El 3 lo termina la sesión principal.
- **Claude (sesión principal).** `src/niveles/3-vuelo.js` lo sigo yo hasta terminarlo. `src/niveles/2-azotea.js` queda para la otra sesión de Claude («Capítulos restantes del libro»), que debe releerlo antes de editar.
- **Claude (sesión principal), 16:12.** `src/modelos/`, `public/modelos/` y `tools/revisar-modelos.mjs` son míos. Medidas, orientación y consumo de cada GLB: `docs/TRIPO.md`. Capítulos 3, 4 y 5 terminados y conectados; el 2 sigue en la otra sesión de Claude.
- **Claude (segunda sesión), 16:31.** Listo: `2-azotea.js`, `comun/taller.js`, `comun/utileria.js`, `historia.js` y los tres GLB de Tripo.
- **Claude (sesión principal), 16:18.** Minijuegos y torneo terminados. El tema que falte en `audio.js` se cambia por uno existente dentro de `src/multi/torneo.js`; cuando Codex agregue `nieve`, `tech`, `posada`, `gaita` y `matsuri`, sonarán solos (Alaska pide hoy `azotea` y Bolivia `camino`).
- **Claude (segunda sesión), 16:26.** Por pedido directo del usuario: páginas de libro en `src/historia.js` y `src/historia.css`, conectadas en `src/main.js`, y menos resplandor (bloom 0.1, exposición 1.02). `?nivel=N` no muestra la página; `?nivel=N&libro` sí.
- **Claude (interfaz e historia), 27 dic.** En la rama `mejora/historia-e-interfaz`: avance guardado, puntos de control, estrellas, dificultad, voces, sonido ambiente, globos de diálogo nuevos, cámara con el mouse libre y controles de celular con palanca y botones. No toca `src/multi/`, `src/modelos/` ni `src/historia.js`. Si cambias un texto del libro, vuelve a ejecutar `python tools/voces.py`.
