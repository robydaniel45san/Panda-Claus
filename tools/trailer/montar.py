# python tools/trailer/montar.py <carpeta de tomas> <salida.mp4> [--vertical]
# Junta tomas, voces del juego, música, subtítulos y títulos. Necesita ffmpeg y las tomas de filmar.mjs.
import json, subprocess as sp, sys, tempfile
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from musica import *
RAIZ = Path(__file__).resolve().parents[2]; TOMAS = Path(sys.argv[1]); SAL = Path(sys.argv[2]); V = '--vertical' in sys.argv; W, H = (1080, 1920) if V else (1920, 1080)
COLOR = {'Panda': '#2ee87a', 'Mamá': '#ff8fc0', 'Santa': '#ff6b75', 'Paraba': '#5fb0ff'}
sys.path.insert(0, str(RAIZ / 'tools'))
BARRA = 138  # franjas de cine de la versión horizontal
B = .375  # un golpe de la música rápida
PAISES = [('alaska', 'Alaska'), ('mexico', 'México'), ('silicon', 'Silicon Valley'), ('japon', 'Japón'), ('venezuela', 'Venezuela'), ('alemania', 'Alemania'), ('australia', 'Australia'), ('bolivia', 'Bolivia')]
URL = 'pandaclaus.corporacionpandasdev.tech'
def D(q, k, s=.1, de=0, a=None, dice=None): return (q, k, s, de, a, dice)  # quién, archivo, cuándo entra, qué trozo
P5, P4, P3 = 5 * B, 4 * B, 3 * B
def vuelta(p, desde=.2): return [(t, desde, p, [], [('pais', f'<span>{n}</span>', .05, p - .08)]) for t, n in PAISES]
# (toma, desde qué segundo, cuánto dura, [voces], [(clase, html, entra, dura)]). La historia la lleva la narradora (quién = None)
largo = [
  ('ciudad', 0, 7.8, [D(None, '3e9d6032', 1.6)], [('presenta', 'Corporación Pandas Dev presenta', .5, 3)]), ('escritorio', 0, 6.3, [D('Mamá', '2f397ca3', 4.35)], []), ('promesa', 0, 6.4, [D('Panda', '652f76b8', 4.05)], []),
  ('caida', 0, 3.2, [D(None, 'promesa', 1.05)], []), ('bicho', 0, 1.5, [], []), ('negro', 0, 1.9, [D('Panda', 'b9441ae2', 1.0)], []),
  ('azotea', 0, 4.8, [D(None, '75d9fe78', .4)], []), ('encuentro', 0, 4.6, [], []), ('mirada', 0, 6.9, [D(None, '40945180', .1)], []),
  ('saltoRosa', 0, 1.3, [D(None, 'e562601c', .05)], []), ('saltoTanque', 0, 1.3, [], []), ('saltoAires', 0, 1.3, [], []),
  ('traje', 0, 7.3, [D('Santa', 'a5451980', .85)], []), ('despega', 0, 3.5, [D(None, 'dd1703bd', .15)], []), ('nubes', 0, 5.6, [D('Paraba', 'e8c3782b', 4.6)], []),
  ('titulo', 0, 8 * B, [], [('titulo', '<h1>Panda <em>Claus</em></h1><p>Guardia de Nochebuena</p>', .05, 8 * B - .1)]),
  ('paris', .3, P5, [D(None, 'b83146ec', .25)], []), ('tokio', .2, P5, [], []), ('nueva', .4, P5, [], []), ('reparto', .4, P5, [], []),
  ('apagon', 0, 3.1, [D(None, '4346a425', .15)], []), ('estrellado', 0, 3.3, [], []),
  ('micros', 0, 2.5, [D(None, '529af245', .1, 0, 4.75, 'Había llevado regalos a todos los hogares de la Tierra, menos a uno.')], []), ('avenida', 0, 2.5, [D(None, '529af245', 2.65, 8.0, None, 'Le quedaban dos pies y una voz en la memoria.')], []),
  ('corre', 0, 2.7, [], []), ('llegada', 0, 4.1, [D('Mamá', 'c4a55d2e', .65)], []),
  ('duda', 0, 6.6, [D(None, '0d17f161', .55)], []), ('puerta', 0, 6, [D(None, 'aec13323', 2.35)], []), ('fuegos', 0, 7.2, [D('Panda', 'c0eda8e1', 4.9)], []),
  ('elegidos', 0, 6.1, [D(None, 'gorro', .3)], []), *vuelta(P4), ('fin', 0, 6.6, [D(None, 'nombre', .8)], []),
  ('colega', 0, 6.4, [D('Santa', '86d00506', .3)], [('enlace', f'<span>{URL}</span>', .4, 5.9)])]
corto = [
  ('azotea', 0, 4.6, [D(None, '75d9fe78', .1)], []), ('encuentro', 0, 4.5, [], []),
  ('saltoRosa', 0, 1.3, [D(None, 'e562601c', .05)], []), ('saltoTanque', 0, 1.3, [], []), ('saltoAires', 0, 1.3, [], []),
  ('traje', 0, 7.3, [D('Santa', 'a5451980', .85)], []), ('despega', 0, 2.6, [D('Paraba', 'e8c3782b', .05)], []),
  ('titulo', 0, 6 * B, [], [('titulo', '<h1>Panda<br><em>Claus</em></h1><p>Guardia de Nochebuena</p>', .05, 6 * B - .1)]),
  ('paris', .3, P5, [D(None, 'b83146ec', .15)], []), ('tokio', .2, P5, [], []), ('nueva', .4, P5, [], []), ('reparto', .4, P5, [], []),
  ('apagon', 0, 3.1, [D(None, '4346a425', .15)], []), ('micros', 0, 2.5, [], []), ('duda', 0, 1.2, [], []), ('puerta', .4, 5.4, [D(None, 'aec13323', 1.7)], []),
  *vuelta(P3, .3), ('fin', 0, 6, [D(None, 'nombre', .8)], [])]
EDL = corto if V else largo
for n, (v, s) in {'silicon' if not V else 'mexico': ('paises', .1), 'alemania' if not V else 'australia': ('tuyo', .1 if not V else -.9)}.items(): next(c for c in EDL if c[0] == n)[3].append(D(None, v, s))
next(c for c in EDL if c[0] == 'alaska')[4].append(('texto', 'De 1 a 4 jugadores, <i>juntos o en línea</i>', .1, 4 * (P3 if V else P4) - .2))
FIN = ('titulo fin', f'<h1>Panda {"<br>" if V else ""}<em>Claus</em></h1><p class="j">Juega gratis en tu navegador</p><div class="u">{"pandaclaus.<br>corporacionpandasdev.tech" if V else URL}</div><small>Un desarrollo jugable de Corporación Pandas Dev</small>', .3, 9)

ini, t = {}, 0.0; plano = []
for c in EDL: ini[c[0]] = t; plano.append((t, *c)); t = round(t + c[2], 4)
TOTAL = t
def run(*a, **k): return sp.run([str(x) for x in a], check=True, **k)
def leer(p): r = run('ffmpeg', '-v', 'error', '-i', p, '-ac', 1, '-ar', SR, '-f', 'f32le', '-', stdout=sp.PIPE); return np.frombuffer(r.stdout, np.float32).astype(float)
textos = json.loads((Path(__file__).parent / 'lineas.json').read_text(encoding='utf-8'))

# ---------- Voces y subtítulos ----------
voces = Pista(TOTAL); cartas = []; habla = []
for t0, nom, _, dur, vs, ts in plano:
    for quien, k, s, de, hasta, dice in vs:
        propia = Path(__file__).parent / f'voz/{k}.mp3'
        x = leer(propia if propia.exists() else RAIZ / f'public/voz/{k}.mp3'); x = x[int(de * SR):int(hasta * SR) if hasta else None].copy()
        if de: x[:400] *= np.linspace(0, 1, 400)
        if hasta: x[-1200:] *= np.linspace(1, 0, 1200)
        act = np.abs(x) > .02; x = x * (.13 / np.sqrt((x[act] ** 2).mean()))
        if k == '2f397ca3': x = (lambda y: y - filtro(y, 480))(filtro(x, 3000)) * 1.6  # por teléfono
        a = t0 + s; voces.poner(x, a, 1, 0, .05 if quien else .12); d = len(x) / SR; habla.append((a, a + d))
        # Las líneas largas se parten en frases y cada una sale el tiempo que le toca
        partes = [p.strip() for p in re.split(r'(?<=[.?!,])\s+(?=\S)', dice or textos[k])]; juntas = []
        for p in partes:
            if juntas and len(juntas[-1]) + len(p) < (46 if V else 62): juntas[-1] += ' ' + p
            else: juntas.append(p)
        n = sum(map(len, juntas)); u = a
        for p in juntas if k != 'nombre' else []:  # el título ya está escrito en pantalla
            dd = d * len(p) / n; cartas.append(('sub', (f'<b style="color:{COLOR[quien]}">{quien}</b> ' if quien else '') + p, u, dd + (.25 if p is juntas[-1] else 0))); u += dd
    for cl, h, s, d in ts: cartas.append((cl, h, t0 + s, d))
# Un subtítulo se va antes de que entre el siguiente
ini_sub = sorted(c[2] for c in cartas if c[0] == 'sub')
cartas = [(c[0], c[1], c[2], min([c[3]] + [u - c[2] for u in ini_sub if u > c[2] + .01])) if c[0] == 'sub' else c for c in cartas]
cartas.append((FIN[0], FIN[1], ini['fin'] + FIN[2], next(c[2] for c in EDL if c[0] == 'fin') - FIN[2]))

# ---------- Música y efectos ----------
m, fx = Pista(TOTAL), Pista(TOTAL); I = ini; FINAL = I['fin'] + next(c[2] for c in EDL if c[0] == 'fin')
def acordes(cs, t0, t1, v0=.26, v1=None):
    L = (t1 - t0) / len(cs)
    for k, a in enumerate(cs): m.poner(cuerdas(notas(a, 3) + [hz(a[0] + '2'), hz(a[0] + '4')], L + .5, .5), t0 + k * L, v0 + ((v1 or v0) - v0) * k / len(cs), 0, .5)
if not V:
    acordes(['C', 'F', 'C', 'G', 'Am', 'F', 'C'], .2, I['caida'], .14, .2); cancion(m, 'NOCHE', 1.2, I['caida'] - .2, .31, 'cajita'); tension(m, I['caida'], I['negro'])
    for k in range(3): fx.poner(chip(880, .14), I['caida'] + k * .32, .12); fx.poner(chip(660, .14), I['caida'] + k * .32 + .16, .12)
    fx.poner(boom(), I['negro'] + .75, .8, 0, .4)
acordes(['Am', 'F', 'C', 'G'], I['azotea'], I['mirada'] if not V else I['saltoRosa'], .3); cancion(m, 'NOCHE', I['azotea'] + .5, I['encuentro'] + 4.3, .36, 'cajita')
if V: fx.poner(boom(), 0, .7, 0, .4)
else: acordes(['F', 'C', 'G'], I['mirada'], I['saltoRosa'], .28, .36); cancion(m, 'NOCHE', I['mirada'] + .2, I['saltoRosa'], .36, 'cajita', 12)
tension(m, I['saltoRosa'], I['traje'], .9); acordes(['C', 'F', 'Am', 'G'], I['traje'], I['despega'], .26, .42)
fx.poner(campana(), I['traje'] + .05, .16, 0, .5)
if not V:
    acordes(['F', 'G', 'C', 'F', 'G'], I['despega'], I['titulo'], .36, .5); cancion(m, 'JINGLE', I['despega'] + 1.1, I['titulo'] - 1, .25, 'cajita')
    for k in range(int((I['titulo'] - I['despega'] - 1) / .5)): m.poner(bombo(), I['despega'] + 1.1 + k * .5, .2 + .025 * k, 0, .2)
d = min(2.6, I['titulo'] - I['despega'] - .2); fx.poner(subida(d), I['titulo'] - d - .02, .5, 0, .3); fx.poner(boom(), I['titulo'], .5, 0, .3); fx.poner(campana(), I['titulo'], .2, 0, .4)
cancion(m, 'JINGLE', I['titulo'], I['apagon'], B / 2, 'fiesta')
x = T(1.6); fx.poner(np.sin(2 * np.pi * np.cumsum(520 * 2 ** (-x * 2.6)) / SR) * (1.6 - x) / 1.6, I['apagon'], .22, 0, .3); golpe = I['estrellado' if not V else 'micros']; tension(m, I['apagon'] + .4, golpe, .7); fx.poner(boom(), golpe - .12, .7, 0, .4)
if not V:
    acordes(['Am', 'F', 'C', 'G', 'Am', 'F', 'C', 'G'], golpe + .5, I['duda'], .14, .38); cancion(m, 'NOCHE', golpe + .8, I['duda'], .29, 'cajita', 8)
    for k in range(int((I['duda'] - I['micros']) / .58)): m.poner(bombo(), I['micros'] + k * .58, .42, 0, .2); m.poner(bombo(), I['micros'] + k * .58 + .17, .2, 0, .2)  # corazón
    fx.poner(cajita(hz('G4'), 3), I['duda'] + .1, .3, 0, .6); cancion(m, 'NOCHE', I['duda'] + 1, I['puerta'] + 1.5, .42, 'cajita'); acordes(['F', 'G', 'C'], I['puerta'] + 1.7, I['fuegos'], .2, .42)
    cancion(m, 'NOCHE', I['fuegos'], I['elegidos'], .26, 'coro', 16)
    acordes(['C', 'F', 'G'], I['elegidos'], I['alaska'], .2, .34); cancion(m, 'DECK', I['elegidos'] + .2, I['alaska'] - .4, .27, 'cajita'); fx.poner(subida(1.6), I['alaska'] - 1.62, .4)
    cancion(m, 'DECK', FINAL + .2, TOTAL - .4, .21, 'cajita')
else: acordes(['Am', 'F', 'G', 'C'], golpe + .3, I['alaska'], .16, .4); cancion(m, 'NOCHE', golpe + .5, I['alaska'] - .3, .33, 'cajita')
cancion(m, 'DECK', I['alaska'], I['fin'], B / 2, 'fiesta')
if not V:
    for s in np.arange(.1, 6.8, .62): fx.poner(cohete(), I['fuegos'] + s, .16, (s * 7 % 2 - 1) * .6, .4)
    fx.poner(campana(), I['fuegos'], .22, 0, .5); fx.poner(campana(), I['fuegos'] + 1.9, .18, 0, .5)
cancion(m, 'JINGLE', I['fin'], I['fin'] + 8 * B, B / 2, 'fiesta', 14); fx.poner(boom(), I['fin'], .35, 0, .3)
for f in (523.25, 659.25, 783.99, 1046.5): m.poner(cajita(f, 3), I['fin'] + 8 * B, .3, 0, .6)
m.poner(bombo(), I['fin'] + 8 * B, .6); acordes(['C'], I['fin'] + 8 * B, FINAL - .3, .3)
for c in EDL:
    if c[0] in dict(PAISES) or c[0] in ('paris', 'tokio', 'nueva', 'reparto'): x = T(.16); r = rng.standard_normal(len(x)); fx.poner((r - filtro(r, 900)) * np.sin(np.pi * x / .16) ** 2, I[c[0]] - .08, .10, 0, .2)
# La música y los efectos bajan en cada frase lo justo para que la voz quede 11 dB por encima
fondo, vo = m.salida() * .8 + fx.salida(), voces.salida() * 1.15; rms = lambda x: 10 * np.log10((x ** 2).mean() + 1e-9)
g = np.ones(len(fondo))
for a, b in habla: i, j = int(a * SR), int(b * SR); g[max(0, i - int(.1 * SR)):j + int(.1 * SR)] = np.clip(10 ** ((rms(vo[i:j]) - 11 - rms(fondo[i:j])) / 20), .1, .6)
k = int(.24 * SR); c = np.cumsum(np.pad(g, (k // 2 + 1, k - k // 2), mode='edge')); g = (c[k:] - c[:-k])[:len(g)] / k; fondo *= g[:, None]
if '--medir' in sys.argv:
    for a, b in habla: i, j = int(a * SR), int(b * SR); print(f'{a:6.1f} voz sobre música {rms(vo[i:j]) - rms(fondo[i:j]):5.1f} dB')
    sys.exit()
mez = fondo + vo
n = int(TOTAL * SR); mez = mez[:n]; mez[-int(.7 * SR):] *= np.linspace(1, 0, int(.7 * SR))[:, None]; mez = np.tanh(mez * 1.1) * .9
tmp = Path(tempfile.mkdtemp(dir=SAL.parent, prefix='.montaje-')); (tmp / 'a.f32').write_bytes(mez.astype(np.float32).tobytes())
if '--audio' in sys.argv: run('ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', SR, '-ac', 2, '-i', tmp / 'a.f32', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', SAL.with_suffix('.wav')); sys.exit()

# ---------- Imagen ----------
(tmp / 'c.json').write_text(json.dumps([{'html': f'<div class="{c[0]}">{c[1]}</div>'} for c in cartas]), encoding='utf-8')
run('node', RAIZ / 'tools/trailer/cartas.mjs', tmp / 'c.json', tmp, W, H)
ent, fil = [], []
for i, (t0, nom, des, dur, *_ ) in enumerate(plano):
    if nom == 'negro': ent += ['-f', 'lavfi', '-t', dur, '-i', f'color=#07090d:s={W}x{H}:r=30']
    elif nom == 'fin': ent += ['-t', dur / 1.4, '-i', TOMAS / 'azotea.mp4']
    else: ent += ['-ss', des, '-t', dur, '-i', TOMAS / f'{nom}.mp4']
    ex = {'fin': ',setpts=1.4*PTS,gblur=sigma=14,eq=brightness=-0.16:saturation=0.9,fade=in:st=0:d=0.3', 'azotea': ',fade=in:st=0:d=0.7', 'colega': ',fade=in:st=0:d=0.5', 'ciudad': ',fade=in:st=0:d=1.2', 'elegidos': ',fade=in:st=0:d=0.4', 'duda': ',fade=in:st=0:d=0.35'}.get(nom, '')
    fil.append(f'[{i}:v]setpts=PTS-STARTPTS{ex},fps=30,scale={W}:{H},setsar=1,format=yuv420p,tpad=stop_mode=clone:stop_duration=1,trim=duration={dur},setpts=PTS-STARTPTS[v{i}]')
N = len(plano); fil.append(''.join(f'[v{i}]' for i in range(N)) + f'concat=n={N}:v=1:a=0,eq=contrast=1.05:saturation=1.06,vignette=PI/6' + ('' if V else f',drawbox=0:0:{W}:{BARRA}:black:fill,drawbox=0:{H - BARRA}:{W}:{BARRA}:black:fill') + '[x0]')
for j, (cl, _, a, d) in enumerate(cartas):
    ent += ['-loop', 1, '-framerate', 30, '-t', round(d, 3), '-i', tmp / f'{j}.png']; f = .08 if cl in ('sub', 'pais') else .18
    fil.append(f'[{N + j}:v]format=rgba,fade=in:st=0:d={f}:alpha=1' + ('' if 'fin' in cl else f',fade=out:st={max(0, d - f):.3f}:d={f}:alpha=1') + f',setpts=PTS+{a:.3f}/TB[c{j}];[x{j}][c{j}]overlay=eof_action=pass[x{j + 1}]')
fil.append(f'[x{len(cartas)}]fade=out:st={TOTAL - .5}:d=0.5[v]'); (tmp / 'f.txt').write_text(';\n'.join(fil), encoding='utf-8')
run('ffmpeg', '-v', 'error', '-y', *ent, '-f', 'f32le', '-ar', SR, '-ac', 2, '-i', tmp / 'a.f32', '-/filter_complex', tmp / 'f.txt', '-map', '[v]', '-map', f'{N + len(cartas)}:a', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', 48000, '-c:v', 'libx264', '-preset', 'medium', '-crf', 19, '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-t', TOTAL, SAL)
import shutil; shutil.rmtree(tmp); print(SAL, f'{TOTAL:.1f} s')
