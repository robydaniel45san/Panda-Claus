# Banda sonora del tráiler: los mismos villancicos de dominio público del juego (src/core/audio.js) con más instrumentos.
import re, numpy as np
from pathlib import Path
SR = 44100
AUDIO = (Path(__file__).resolve().parents[2] / 'src/core/audio.js').read_text(encoding='utf-8')
MEL = {n: [(a, float(b)) for a, b in (x.split(':') for x in re.search(rf"const {n} = '([^']+)'", AUDIO)[1].split())] for n in ('JINGLE', 'DECK', 'NOCHE')}
# Acordes por compás: 8 corcheas, y 6 en Noche de paz
ACORDES = {'JINGLE': 'C C C C F C D G C C C C F C G C', 'DECK': 'C C G C C C G C G C D G C C F C', 'NOCHE': 'C C C C G G C C F F C C F F C C G G C C C G C C'}
COMPAS = {'JINGLE': 8, 'DECK': 8, 'NOCHE': 6}
SEMI = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def hz(s): m = re.match(r'([A-G])(#?)(\d)', s); return 440 * 2 ** ((SEMI[m[1]] + bool(m[2]) + (int(m[3]) - 4) * 12 - 9) / 12)
rng = np.random.default_rng(24)

class Pista:
    def __init__(s, seg): s.b = np.zeros((int((seg + 4) * SR), 2)); s.eco = np.zeros_like(s.b)
    def poner(s, x, t, vol=1.0, pan=0.0, eco=0.2):
        i = int(t * SR)
        if i < 0 or i >= len(s.b): return
        x = x[:len(s.b) - i]; e = np.stack([x * (1 - max(0, pan)), x * (1 + min(0, pan))], 1) * vol
        s.b[i:i + len(x)] += e; s.eco[i:i + len(x)] += e * eco
    def salida(s):
        n = int(1.9 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 3.4)[:, None]; ir[:int(.012 * SR)] = 0
        L = len(s.b) + n; F = np.fft.rfft(s.eco, L, axis=0) * np.fft.rfft(ir / np.sqrt((ir ** 2).sum(0)), L, axis=0)
        return s.b + np.fft.irfft(F, L, axis=0)[:len(s.b)]

def T(d): return np.arange(int(d * SR)) / SR
def filtro(x, fc):  # pasabajos simple en frecuencia
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (f / fc) ** 4) ** .5, len(x))
def cajita(f, d=1.6): t = T(d); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 3.2) + .35 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 7) + .12 * np.sin(2 * np.pi * f * 6.1 * t) * np.exp(-t * 14)) * np.minimum(1, t * 400)
def chip(f, d): # la onda cuadrada del juego, con coro
    d = max(d, .06); t = T(d); y = sum(np.sign(np.sin(2 * np.pi * f * k * t) + .25) for k in (1, 1.004)) / 2
    return filtro(y, 4200) * np.minimum(1, t * 120) * np.minimum(1, (d - t) * 40) * (.55 + .45 * np.exp(-t * 6))
def bajo(f, d): t = T(d); return (2 / np.pi * np.arcsin(np.sin(2 * np.pi * f * t)) + .5 * np.sin(2 * np.pi * f * t)) * np.exp(-t * 2.2) * np.minimum(1, t * 200) * np.minimum(1, (d - t) * 60)
def cuerdas(fs, d, sube=.5):
    t = T(d); y = sum(((f * k * t + rng.random()) % 1 * 2 - 1) for f in fs for k in (.996, 1, 1.0045)) / (3 * len(fs))
    return filtro(y, 1700) * np.minimum(1, t / sube) * np.minimum(1, (d - t) / min(.6, d / 2))
def bombo(): t = T(.42); return np.sin(2 * np.pi * (46 * t + 26 * (1 - np.exp(-t * 28)) / 6)) * np.exp(-t * 8.5) + .25 * np.exp(-t * 260)
def caja(): t = T(.24); n = rng.standard_normal(len(t)); return ((n - filtro(n, 1300)) * np.exp(-t * 19) * .5 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 26) * .6)
def cascabel(): t = T(.13); n = rng.standard_normal(len(t)); return (n - filtro(n, 6500)) * np.exp(-t * 34)
def subida(d): t = T(d); n = rng.standard_normal(len(t)); k = t / d; return (n - filtro(n, 1500)) * k ** 2.6 * .5 + np.sin(2 * np.pi * np.cumsum(180 * 2 ** (k * 2.4)) / SR) * k ** 2 * .25
def boom(): t = T(3); n = rng.standard_normal(len(t)); return filtro(n, 240) * np.exp(-t * 2.4) * 3 + np.sin(2 * np.pi * np.cumsum(30 + 60 * np.exp(-t * 4)) / SR) * np.exp(-t * 1.7) * 1.3
def campana(f=523): t = T(3.4); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (1 + k * .8)) / k for k in (1, 2.4, 3.9)) 
def cohete(): t = T(1.3); n = rng.standard_normal(len(t)); return np.where(t < .5, np.sin(2 * np.pi * (300 * t + 1500 * t * t)) * .2, 0) + filtro(n, 1800) * np.where(t > .5, np.exp(-(t - .5) * 6), 0)

ACORDE = {'C': ('C', 'E', 'G'), 'F': ('F', 'A', 'C'), 'G': ('G', 'B', 'D'), 'D': ('D', 'F#', 'A'), 'Am': ('A', 'C', 'E')}
def notas(a, o): return [hz(n + str(o + (n[0] in 'CDE' and a in ('F', 'G', 'Am') and n[0] != a[0]))) for n in ACORDE[a]]
def cancion(p, nombre, t0, t1, corchea, estilo, desde=0):
    """estilo: 'fiesta' (todo), 'cajita' (suave) o 'coro' (cajita con cuerdas y bombo). desde = compás inicial"""
    c, comp = corchea, COMPAS[nombre]; t = t0 - desde * comp * c; mel = MEL[nombre]; i = 0
    while t < t1 - .01:
        n, d = mel[i % len(mel)]; i += 1
        if t >= t0 - .01 and n != '-':
            f = hz(n); dur = min(d * c, t1 - t)
            if estilo == 'fiesta': p.poner(chip(f * 2, dur * .92), t, .17, .12, .15); p.poner(cajita(f * 2, 1), t, .17, -.2, .3); p.poner(chip(f, dur * .9), t, .10, -.2, .1)
            elif estilo == 'coro': p.poner(cajita(f * 2, 2), t, .34, .1, .5); p.poner(cuerdas([f, f * 2], dur + .25, .06), t, .30, -.1, .4)
            else: p.poner(cajita(f * 2, 2), t, .36, 0, .5)
        t += d * c
    ac = ACORDES[nombre].split(); L = comp * c; k = 0; t = t0
    while t < t1 - .01:
        a = ac[(k + desde) % len(ac)]; d = min(L, t1 - t); r = hz(a[0] + '2')
        if estilo == 'fiesta':
            p.poner(cuerdas(notas(a, 3), d, .03), t, .17, 0, .3)
            for q in range(comp):
                s = t + q * c
                if s >= t1 - .01: break
                p.poner(bajo(r * (2 if q % 2 else 1), c * .95), s, .34, 0, .03); p.poner(cascabel(), s, .11 if q % 2 else .06, .3, .1)
                if q % 4 == 0: p.poner(bombo(), s, .62, 0, .03)
                if q % 4 == 2: p.poner(caja(), s, .34, 0, .15)
                p.poner(cajita(notas(a, 5)[[0, 1, 2, 1][q % 4]], .5), s, .06, .45, .3)
        else:
            p.poner(cuerdas(notas(a, 3) + [r * 2], d + .3, .4), t, .30 if estilo == 'coro' else .13, 0, .5)
            if estilo == 'coro': p.poner(bajo(r, d), t, .34, 0, .1); p.poner(bombo(), t, .34, 0, .3)
        t += L; k += 1
def tension(p, t0, t1, fuerza=1.0):  # pulso grave que aprieta
    p.poner(cuerdas([55, 110, 130.8], t1 - t0, .8), t0, .3 * fuerza, 0, .4); t = t0; k = 0
    while t < t1 - .05: p.poner(bajo(55 if k % 8 < 6 else 58.27, .2), t, .32 * fuerza, 0, .1); (k % 4 == 0) and p.poner(bombo(), t, .4 * fuerza, 0, .2); t += .1875; k += 1
