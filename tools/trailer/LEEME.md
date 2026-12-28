# El tráiler

Sale del juego de verdad: `filmar.mjs` lo abre, lo maneja y guarda cada toma cuadro por cuadro; `montar.py` junta tomas, voces, música y subtítulos.

    node tools/trailer/filmar.mjs <carpeta>              tomas de 1920x1080 (--vertical: 1080x1920, --boceto: fotos para revisar encuadres)
    python tools/trailer/montar.py <carpeta> videos/x.mp4   (--vertical para la versión de redes, --audio para oír solo el sonido)
    python tools/trailer/narracion.py tools/trailer/voz  frases de la narradora que solo existen aquí

Pide el juego servido con Vite, Playwright con Chromium, ffmpeg y numpy. Las rutas se cambian con URL_JUEGO, PLAYWRIGHT y CHROMIUM.
