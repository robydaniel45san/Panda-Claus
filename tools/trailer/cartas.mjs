// Dibuja subtítulos, letreros y títulos como PNG transparentes. node cartas.mjs <cartas.json> <carpeta> <ancho> <alto>
import fs from 'node:fs'; import path from 'node:path'; import { abrirEstudio } from './estudio.mjs';
const [json, sal, w, h] = process.argv.slice(2), V = +h > +w, e = await abrirEstudio(+w, +h);
await e.p.setContent(`<style>
*{margin:0;box-sizing:border-box} body{width:100vw;height:100vh;overflow:hidden;font-family:"Trebuchet MS","Segoe UI",sans-serif;color:#f5f5f2;text-align:center;font-weight:700}
#c>div{position:absolute;left:0;width:100%} .sub{${V ? 'bottom:400px' : 'top:948px;height:126px;display:flex;align-items:center;justify-content:center'};padding:0 ${V ? 90 : 250}px;font-size:${V ? 54 : 41}px;line-height:1.2;text-shadow:0 3px 0 #10141b,0 0 18px #10141b,0 0 6px #10141b;text-wrap:balance}
.sub b{${V ? 'display:block;font-size:.66em;margin-bottom:4px' : 'margin-right:.4em'}} .sub b::after{content:'${V ? '' : ':'}'} .presenta{top:0;height:100%;display:flex;align-items:center;justify-content:center;font-size:${V ? 50 : 46}px;font-weight:400;letter-spacing:.06em;text-shadow:0 0 24px #10141b,0 0 8px #10141b} .enlace{bottom:180px} .enlace span{display:inline-block;background:#2ee87a;color:#0d1117;font-size:40px;padding:12px 34px 16px;border-radius:26px 30px 24px 31px} .texto{top:${V ? 300 : 176}px;font-size:${V ? 78 : 74}px;line-height:1.05;padding:0 70px;text-wrap:balance;text-shadow:0 5px 0 #10141b,0 0 30px #10141b,0 0 10px #10141b;letter-spacing:-.02em} .texto i{font-style:normal;color:#ffc53d}
.pais{bottom:${V ? 640 : 176}px} .pais span{display:inline-block;background:#f5f5f2;color:#161b22;font-size:${V ? 60 : 52}px;padding:6px 34px 10px;border-radius:26px 30px 24px 31px}
.titulo{top:0;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center} h1{font-size:${V ? 250 : 220}px;line-height:.82;letter-spacing:-.075em;font-weight:800;text-transform:uppercase;text-shadow:0 10px 0 #10141b,0 0 60px #10141b;padding-right:.08em} h1 em{font-style:normal;color:#ff4b58}
.titulo p{font-size:${V ? 56 : 50}px;color:#ffc53d;margin-top:38px;text-shadow:0 4px 0 #10141b,0 0 20px #10141b} .fin p.j{color:#f5f5f2;margin-top:70px;font-size:${V ? 58 : 48}px}
.fin .u{margin-top:22px;background:#2ee87a;color:#0d1117;font:800 ${V ? 45 : 50}px/1 "Trebuchet MS",sans-serif;padding:${V ? '30px 34px 34px' : '24px 44px 28px'};border-radius:30px 34px 28px 36px;${V ? 'line-height:1.15' : ''}} .fin small{margin-top:${V ? 80 : 60}px;font-size:${V ? 36 : 28}px;color:#b3bec8;font-weight:400}
</style><div id="c"></div>`);
for (const [i, c] of JSON.parse(fs.readFileSync(json, 'utf8')).entries()) {
  await e.p.evaluate((x) => { document.getElementById('c').innerHTML = x; }, c.html); await e.p.screenshot({ path: path.join(sal, `${i}.png`), omitBackground: true });
}
await e.cerrar();
