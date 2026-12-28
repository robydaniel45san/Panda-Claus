// Recorre la sala de Vuelta al Mundo en un navegador de verdad, como lo haría una persona.
// Necesita el juego servido (URL_JUEGO), Playwright (PLAYWRIGHT, carpeta de playwright-core) y un Chromium (CHROMIUM).
//   node tools/probar-sala.mjs [carpeta para fotos]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? 'F:/gamericr/mision-condor/node_modules/playwright-core');
const URL_JUEGO = process.env.URL_JUEGO ?? 'http://localhost:5190', FOTOS = process.argv[2];
const nav = await chromium.launch({ executablePath: process.env.CHROMIUM ?? `${process.env.LOCALAPPDATA}/ms-playwright/chromium-1234/chrome-win64/chrome.exe`, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', '--mute-audio'] });
let fallos = 0;
const exigir = (si, que) => { if (!si) throw new Error(que); };

async function pagina(op = {}, guardado = null) {
  const ctx = await nav.newContext({ viewport: { width: 1366, height: 768 }, ...op }), p = await ctx.newPage(); p.errores = [];
  p.on('pageerror', (e) => p.errores.push(e.message));
  if (guardado != null) await ctx.addInitScript((g) => { if (!sessionStorage.ya) { sessionStorage.ya = 1; localStorage.setItem('vuelta-mundo', g); } }, guardado);
  await p.goto(URL_JUEGO); await p.waitForFunction(() => window.__juego); await p.waitForTimeout(700);
  p.foto = (n) => FOTOS && p.screenshot({ path: `${FOTOS}/${n}.png` });
  p.botones = () => p.evaluate(() => [...document.querySelectorAll('#multi button')].map((b) => b.textContent));
  p.titulo = () => p.evaluate(() => document.querySelector('#capitulo').lastElementChild.textContent);
  p.sala = async () => { await p.waitForFunction(() => __juego.listo && document.querySelector('#multi .sala'), null, { timeout: 20000 }); await p.waitForTimeout(600); };
  p.reglas = () => p.waitForFunction(() => __juego.listo && document.querySelector('#multi .reglas h2'), null, { timeout: 25000 });
  // Juega hasta los resultados sin esperar el reloj
  p.terminar = async () => { await p.evaluate(() => { for (let k = 0; k < 100; k++) __juego.avanzar(1); }); await p.waitForFunction(() => document.querySelector('#multi .renglon'), null, { timeout: 10000 }); };
  p.boton = (t) => p.locator('#multi button', { hasText: t }).first();
  return p;
}
async function caso(nombre, f, op, guardado) {
  const p = await pagina(op, guardado);
  try { await f(p); exigir(!p.errores.length, `errores en la página: ${p.errores.join(' | ')}`); console.log('OK', nombre); }
  catch (e) { fallos++; console.log('FALLA', nombre, '-', e.message.split('\n')[0], p.errores.join(' | ')); await p.foto(`falla-${fallos}`); }
  await p.context().close();
}
const entrar = async (p) => { await p.click('#viajar'); await p.sala(); };
const cerrarAyuda = (p) => p.evaluate(() => { for (const b of document.querySelectorAll('#ayuda:not(.oculto) button')) { b.click(); break; } });

await Promise.all([
  caso('un país: elegir, jugar, otra vez y elegir otro', async (p) => {
    await entrar(p); exigir((await p.botones()).includes('Empezar viaje de 3 países'), 'el botón inicial no es el viaje corto'); await p.foto('1-sala');
    await p.boton('Elegir país').click(); exigir(await p.locator('.paises-sala button').count() === 8, 'no salen los ocho países');
    await p.boton('Japón').click(); await p.boton('Normales').click(); exigir((await p.botones()).includes('Jugar Japón'), 'el botón no dice Jugar Japón'); await p.foto('2-pais');
    await p.boton('Jugar Japón').click(); await p.reglas(); exigir((await p.titulo()).startsWith('Daruma'), 'no abrió Japón'); await cerrarAyuda(p); await p.waitForTimeout(700); await p.keyboard.press('Space'); await p.waitForTimeout(500);
    await p.terminar(); await p.waitForTimeout(1600); await p.foto('3-resultado'); await p.boton('Otra vez').click(); await p.waitForTimeout(900); await p.reglas(); exigir((await p.titulo()).startsWith('Daruma'), 'Otra vez no repitió Japón');
    await p.waitForTimeout(700); await p.keyboard.press('Space'); await p.waitForTimeout(500); await p.terminar(); await p.waitForTimeout(1600); await p.boton('Elegir otro').click(); await p.waitForTimeout(900); await p.sala();
    exigir(await p.locator('.paises-sala button').count() === 8, 'al volver faltan países'); exigir((await p.botones()).includes('Jugar Japón'), 'no recordó la elección');
  }),
  caso('solo con teclado', async (p) => {
    await entrar(p); await p.keyboard.press('ArrowUp'); await p.keyboard.press('ArrowUp'); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft');
    exigir(await p.evaluate(() => document.activeElement.textContent) === 'Elegir país', `el foco quedó en "${await p.evaluate(() => document.activeElement.textContent)}"`); await p.keyboard.press('Enter');
    await p.keyboard.press('ArrowDown'); await p.keyboard.press('Space'); const pais = await p.evaluate(() => document.activeElement.firstElementChild?.textContent); exigir(pais, 'el foco no pasó a los países');
    for (let k = 0; k < 6; k++) await p.keyboard.press('ArrowDown'); while ((await p.evaluate(() => document.activeElement.textContent)) === 'Volver a la portada') await p.keyboard.press('ArrowLeft');
    exigir(await p.evaluate(() => document.activeElement.textContent) === `Jugar ${pais}`, 'no llegó al botón de jugar'); await p.keyboard.press('Enter'); await p.reglas();
  }),
  caso('viaje corto: tres paradas, Bolivia al final, pausa a la sala y podio', async (p) => {
    await entrar(p); await p.boton('Empezar viaje de 3').click(); await p.waitForFunction(() => document.querySelector('#multi .tarjeta'), null, { timeout: 15000 });
    exigir(/Parada 1 de 3/.test(await p.locator('#multi .tarjeta').textContent()), 'no dice Parada 1 de 3'); await p.foto('4-mapa'); await p.reglas(); await cerrarAyuda(p); await p.waitForTimeout(700); await p.keyboard.press('Space'); await p.waitForTimeout(400);
    await p.keyboard.press('Escape'); await p.waitForTimeout(200); exigir(await p.locator('#salir').textContent() === 'Volver a la sala', 'la pausa no ofrece la sala'); await p.click('#salir'); await p.waitForTimeout(900); await p.sala();
    await p.boton('Empezar viaje de 3').click();
    for (let k = 1; k <= 3; k++) {
      await p.waitForFunction((k) => document.querySelector('#multi .tarjeta')?.textContent.includes(`Parada ${k} de 3`), k, { timeout: 15000 }); if (k === 3) exigir(/Bolivia/.test(await p.locator('#multi .tarjeta').textContent()), 'la última parada no es Bolivia');
      await p.waitForFunction(() => __juego.listo); await p.evaluate(() => __juego.avanzar(8)); await p.reglas(); await p.waitForTimeout(200); await cerrarAyuda(p); await p.waitForTimeout(700); await p.keyboard.press('Space'); await p.waitForTimeout(300); await p.terminar(); if (k === 1) await p.foto('5-entre-paradas'); await p.waitForTimeout(1500); await p.keyboard.press('Space');
    }
    await p.waitForFunction(() => /Panda Claus de este año/.test(document.querySelector('#multi .tarjeta')?.textContent), null, { timeout: 15000 }); await p.waitForTimeout(4200); await p.keyboard.press('Space'); await p.waitForTimeout(900); await p.sala();
  }),
  caso('sumar y quitar a otra persona', async (p) => {
    await entrar(p); await p.locator('.puestos-sala button').nth(1).click(); exigir(await p.locator('.puesto.dentro').count() === 2, 'no se sumó'); await p.locator('.puestos-sala button').nth(1).click(); exigir(await p.locator('.puesto.dentro').count() === 1, 'no se quitó');
    await p.boton('Volver a la portada').click(); await p.waitForFunction(() => !document.querySelector('#portada').classList.contains('oculto'), null, { timeout: 8000 });
  }),
  caso('teléfono parado: todo cabe y se toca', async (p) => {
    await p.locator('#viajar').tap(); await p.sala(); await p.foto('6-telefono'); await p.boton('Elegir país').tap(); await p.foto('7-telefono-pais');
    const m = await p.evaluate(() => ({ ancho: document.documentElement.scrollWidth, fuera: [...document.querySelectorAll('.sala button')].filter((b) => { const r = b.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth || r.height < 40; }).map((b) => b.textContent) }));
    exigir(m.ancho <= 375 && !m.fuera.length, `se sale o es chico: ${m.fuera}`); await p.boton('Alemania').tap(); await p.boton('Jugar Alemania').scrollIntoViewIfNeeded(); await p.boton('Jugar Alemania').tap(); await p.reglas();
  }, { viewport: { width: 375, height: 760 }, hasTouch: true, isMobile: true }),
  caso('teléfono acostado', async (p) => {
    await p.locator('#viajar').tap(); await p.sala(); await p.boton('Elegir país').tap(); await p.foto('8-acostado');
    const tapa = await p.evaluate(() => { const b = [...document.querySelectorAll('.pie-sala button')][0], r = b.getBoundingClientRect(); return b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); }); exigir(tapa, 'algo tapa el botón de jugar');
  }, { viewport: { width: 812, height: 375 }, hasTouch: true, isMobile: true }),
  caso('solo con mando', async (p) => {
    await p.evaluate(() => { window.m = { axes: [0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false })) }; navigator.getGamepads = () => [m, null, null, null]; });
    // Pulsa y suelta contando cuadros del juego, no milisegundos: en un equipo cargado los cuadros tardan más
    const cuadros = () => p.evaluate(() => new Promise((ok) => { let k = 4; const f = () => (--k ? requestAnimationFrame(f) : ok()); requestAnimationFrame(f); }));
    const toca = async (n) => { for (const si of [true, false]) { await p.evaluate(([n, si]) => { m.buttons[n].pressed = si; }, [n, si]); await cuadros(); } };
    await entrar(p); await toca(0); exigir(await p.locator('.puesto.dentro').count() === 1 && /Mando 1/.test(await p.locator('.puesto').first().textContent()), 'el mando no tomó el primer puesto');
    await toca(12); await toca(12); await toca(14); await toca(14); await toca(0); exigir(await p.locator('.paises-sala button').count() === 8, 'el mando no abrió los países');
    await toca(13); await toca(0); await toca(13); await toca(13); await toca(13); const t = await p.evaluate(() => document.activeElement.textContent); exigir(/^Jugar |Volver/.test(t), `el foco quedó en ${t}`); if (/Volver/.test(t)) await toca(14); await toca(0); await p.reglas();
  }),
  caso('guardado dañado', async (p) => { await entrar(p); exigir((await p.botones()).includes('Empezar viaje de 3 países'), 'no abrió la sala'); await p.boton('Elegir país').click(); }, {}, '{"modo":7,"nivel":"x","pais":"luna","marcas":[3]}')
]);
// En línea hace falta el servidor de salas: URL_SALAS, por ejemplo "npx wrangler dev" con el juego ya construido
if (process.env.URL_SALAS) await (async () => {
  const paginas = [];
  try {
    // Con el servidor en la misma computadora no hay demora: se agrega la de internet para que aparezcan los cruces de mensajes
    const demorar = (p) => p.routeWebSocket(/\/sala\//, (ws) => { const s = ws.connectToServer(); s.onMessage((m) => { setTimeout(() => ws.send(m), 250); }); ws.onMessage((m) => { s.send(m); }); });
    const abre = async (u, op) => { const ctx = await nav.newContext({ viewport: { width: 1000, height: 700 }, ...op }), p = await ctx.newPage(); p.errores = []; p.on('pageerror', (e) => p.errores.push(e.message)); await demorar(p); await p.goto(u); await p.waitForTimeout(900); paginas.push(p); return p; };
    const a = await abre(process.env.URL_SALAS); await a.click('#en-linea'); await a.waitForSelector('#multi .sala button', { timeout: 15000 }); await a.waitForTimeout(900);
    await a.locator('#multi button', { hasText: /crear/i }).first().click(); await a.waitForSelector('.codigo strong', { timeout: 10000 }); const codigo = (await a.locator('.codigo strong').textContent()).trim();
    const b = await abre(process.env.URL_SALAS, { viewport: { width: 375, height: 760 }, hasTouch: true, isMobile: true }); await b.locator('#en-linea').tap(); await b.waitForSelector('#multi .sala input', { timeout: 15000 }); await b.waitForTimeout(900); await b.fill('#multi input', codigo); await b.locator('.entrar button').tap(); await b.waitForSelector('.codigo strong', { timeout: 10000 });
    await a.locator('#multi button', { hasText: 'Elegir país' }).click(); await a.locator('#multi button', { hasText: 'Australia' }).first().click(); await a.locator('#multi button', { hasText: 'Expertos' }).click(); await b.waitForTimeout(1500);
    const visto = await b.evaluate(() => [...document.querySelectorAll('.sala [aria-pressed="true"]')].map((x) => [x.dataset.k, x.disabled])); exigir(JSON.stringify(visto) === '[["pais",true],["australia",true],["nivel2",true]]', `el invitado ve ${JSON.stringify(visto)}`);
    if (FOTOS) { await a.screenshot({ path: `${FOTOS}/9-red-jefe.png` }); await b.screenshot({ path: `${FOTOS}/9-red-invitado.png` }); }
    await a.locator('#multi button', { hasText: 'Jugar Australia' }).click();
    for (const p of [a, b]) { await p.waitForSelector('#multi .reglas h2', { timeout: 25000 }); exigir(/Navidad en la playa/.test(await p.locator('#capitulo').textContent()), 'no abrió Australia'); exigir(!p.errores.length, p.errores.join(' | ')); }
    console.log('OK en línea: el invitado ve lo que elige el anfitrión y juegan el mismo país');
  } catch (e) { fallos++; console.log('FALLA en línea -', e.message.split('\n')[0], paginas.flatMap((p) => p.errores).join(' | ')); if (FOTOS) for (const [i, p] of paginas.entries()) await p.screenshot({ path: `${FOTOS}/falla-red-${i}.png` }); }
})(); else console.log('Sin URL_SALAS: no se probó en línea');
await nav.close(); process.exitCode = fallos ? 1 : 0;
