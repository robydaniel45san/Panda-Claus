// Calidad gráfica. En "auto" baja sola un escalón cada vez que el equipo no llega a 48 cuadros por segundo.
// px: puntos por píxel, ms: suavizado de bordes, som: tamaño de la sombra (0 = sin sombra), bri: resplandor
const ESCALONES = [
  { px: 1.5, ms: 4, som: 2048, bri: true },
  { px: 1.15, ms: 4, som: 2048, bri: true },
  { px: 1, ms: 2, som: 1024, bri: false },
  { px: 0.85, ms: 0, som: 1024, bri: false },
  { px: 0.7, ms: 0, som: 0, bri: false }
];
const SIN_SOMBRA = 4;
const FIJOS = { alta: 0, media: 2, baja: 4 };
const RECUERDO = 'panda-claus-calidad';

export function crearCalidad({ render, compositor, brillo, camara, opciones }) {
  let auto = 0, suma = 0, cuadros = 0, escena = null, prueba = null, firme = false;
  try { auto = Math.max(0, Math.min(ESCALONES.length - 1, +sessionStorage.getItem(RECUERDO) || 0)); } catch { /* sin permiso */ }
  const escalon = () => ESCALONES[FIJOS[opciones.graficos] ?? auto];
  function sombras() {
    const { som } = escalon();
    escena?.traverse((o) => {
      if (!o.isLight || !o.shadow || !(o.castShadow || o.userData.conSombra)) return;
      o.userData.conSombra ??= o.shadow.mapSize.width; o.castShadow = som > 0;
      const lado = Math.min(som, o.userData.conSombra);
      if (som && o.shadow.mapSize.width !== lado) { o.shadow.mapSize.set(lado, lado); o.shadow.map?.dispose(); o.shadow.map = null; }
    });
  }
  function medir() {
    const e = escalon(), px = Math.min(devicePixelRatio, 1.5, e.px);
    render.setPixelRatio(px); render.setSize(innerWidth, innerHeight, false);
    for (const r of [compositor.renderTarget1, compositor.renderTarget2]) if (r.samples !== e.ms) { r.samples = e.ms; r.dispose(); }
    compositor.setPixelRatio(px); compositor.setSize(innerWidth, innerHeight);
    brillo.enabled = e.bri;
    camara.aspect = innerWidth / innerHeight; camara.updateProjectionMatrix();
  }
  const aplicar = () => { suma = cuadros = 0; medir(); sombras(); };
  function pasar(n) {
    auto = Math.max(0, Math.min(ESCALONES.length - 1, n));
    try { sessionStorage.setItem(RECUERDO, auto); } catch { /* sin permiso */ }
    aplicar();
  }
  addEventListener('resize', medir); medir();
  return {
    aplicar, get escalon() { return FIJOS[opciones.graficos] ?? auto; },
    poner(e) { escena = e; suma = cuadros = 0; sombras(); },
    vigilar(ms, quieto) {
      if (opciones.graficos !== 'auto' || quieto || ms > 250) { suma = cuadros = 0; return; }
      // Se espera un momento: los primeros cuadros de cada escena siempre son lentos
      if (++cuadros <= 30) return; suma += ms;
      if (cuadros < 90) return;
      const media = suma / 60; suma = cuadros = 0;
      if (firme) return;
      if (prueba && media > prueba.media * 0.88) {
        // Bajar no ayudó: el límite no es la gráfica. Se prueba una vez sin sombras y, si tampoco, se vuelve atrás
        if (!prueba.ultima && prueba.desde < SIN_SOMBRA && auto < SIN_SOMBRA) { prueba.ultima = true; pasar(SIN_SOMBRA); return; }
        firme = true; pasar(prueba.desde); prueba = null; return;
      }
      prueba = null;
      if (media <= 21 || auto >= ESCALONES.length - 1) return;
      prueba = { media, desde: auto, ultima: false }; pasar(auto + (media > 40 ? 2 : 1));
    }
  };
}
