"""Voces de la historia, hechas en esta computadora con Kokoro (licencia Apache 2.0). No envía nada a internet.

  python tools/voces.py            genera solo las líneas nuevas o cambiadas
  python tools/voces.py --solo Mamá,Papá   vuelve a generar a esos personajes, después de cambiar su voz en REPARTO
  python tools/voces.py --lista    muestra las líneas que tendrán voz
  python tools/voces.py --muestra archivo.mp3   una frase de cada personaje, para escuchar el reparto

Cada línea se guarda como public/voz/<clave>.mp3. La clave sale del personaje y del texto, igual que en src/core/voz.js.
Para usar la grabación de una persona, reemplaza ese archivo y agrega su clave a public/voz/propias.txt: así no se vuelve a generar.
Requiere: pip install kokoro-onnx soundfile, y ffmpeg con rubberband.
"""
import json, os, re, subprocess, sys, tempfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / 'public' / 'voz'
MODELO = Path(os.environ.get('KOKORO', Path.home() / '.cache/hyperframes/tts'))

# mezcla de voces, velocidad y retoque de ffmpeg (pitch: 1 = igual, mayor = más agudo)
REPARTO = {
    'Panda': ({'em_alex': 1}, 1.03, ''),
    'Santa': ({'em_santa': 1}, 0.93, 'rubberband=pitch=0.9'),
    'Papá': ({'em_alex': 0.55, 'em_santa': 0.45}, 0.95, 'rubberband=pitch=0.88'),
    # Las tres mujeres de la familia salen de voces de base distintas: con una sola, cambiada de tono, se parecían demasiado
    'Mamá': ({'af_bella': 0.35, 'if_sara': 0.35, 'ef_dora': 0.3}, 0.94, ''),
    'Abuelita': ({'af_nicole': 0.45, 'pf_dora': 0.55}, 0.95, 'rubberband=pitch=0.94:formant=shifted'),
    'Hermanita': ({'zf_xiaoyi': 0.5, 'ef_dora': 0.5}, 1.0, 'rubberband=pitch=1.18:formant=shifted'),
    'Paraba': ({'em_alex': 1}, 0.95, 'rubberband=pitch=1.5'),
    'Narradora': ({'ef_dora': 0.7, 'if_sara': 0.3}, 0.88, ''),
}
REPARTO['La tarjeta'] = REPARTO['Narradora']


def clave(quien, texto):
    h = 0x811C9DC5
    for b in f'{quien}|{texto}'.encode('utf-8'):
        h = ((h ^ b) * 0x01000193) & 0xFFFFFFFF
    return f'{h:08x}'


CADENA = r"'((?:[^'\\\n]|\\.)*)'"
limpiar = lambda s: s.replace("\\'", "'").replace('\\n', '\n')


def lineas():
    """Lee los textos directamente del código de los capítulos y de las páginas del libro."""
    hallado, faltan = {}, []
    def poner(quien, texto):
        if quien in REPARTO: hallado.setdefault((quien, limpiar(texto)), None)
        else: faltan.append(f'{quien}: sin voz asignada')
    for f in [*sorted((RAIZ / 'src/niveles').glob('*.js')), RAIZ / 'src/core/relevo.js']:
        s = f.read_text(encoding='utf-8')
        for m in re.finditer(r"quien: '([^']+)',(?:\s*voz: (.*?), )?\s*texto: (.*?)\s*\}(?=[,\s\]])", s):
            resto = m[2] or m[3]  # `voz` dice en palabras fijas lo que `texto` arma con números
            partes = re.findall(CADENA, resto)
            if '${' in resto: faltan.append(f'{f.name}: {resto[:70]}')
            for p in partes: poner(m[1], p)
        for m in re.finditer(r"\['(" + '|'.join(REPARTO) + r")', " + CADENA + r"\]", s): poner(m[1], m[2])
        for m in re.finditer(r"'Mamá: ((?:[^'\\]|\\.)*)'", s): poner('Mamá', m[1])
    for a, b in re.findall(r"texto: \[(.*?)\], frase: " + CADENA, (RAIZ / 'src/historia.js').read_text(encoding='utf-8'), re.S):
        for p in re.findall(CADENA, a): poner('Narradora', p)
        poner('Mamá' if 'hijito' in b else 'Narradora', b)
    return list(hallado), faltan


def pronunciar(t):
    t = re.sub(r'["“”]', '', t).replace('\n', ' ')
    t = re.sub(r'\b[A-ZÁÉÍÓÚÑ]{3,}\b', lambda m: m[0].lower(), t)  # las mayúsculas se deletrean
    return t.replace('aaak', 'aaac').replace('...', '…')


class Voz:
    """Las líneas que están en el GUION de voz_actuada.py se actúan; las demás se leen con la entonación normal de Kokoro."""
    def __init__(self, hilos=0):
        self.hilos, self._k, self._s, self._voces = hilos, None, None, None

    @property
    def k(self):
        if self._k is None:
            from kokoro_onnx import Kokoro
            self._k = Kokoro(str(MODELO / 'models/kokoro-v1.0.onnx'), str(MODELO / 'voices/voices-v1.0.bin'))
        return self._k

    def estilo(self, quien):
        if self._voces is None:
            import numpy as np
            self._voces = np.load(MODELO / 'voices/voices-v1.0.bin')
        return sum(self._voces[v] * p for v, p in REPARTO[quien][0].items())

    def actuada(self, quien, texto, intensidad=1.0):
        import voz_actuada as va
        if self._s is None:
            from kokoro_onnx.tokenizer import Tokenizer
            self._s, self._t = va.abrir_modelo(MODELO / 'models/kokoro-v1.0.onnx', self.hilos), Tokenizer()
        return va.actuar(self._s, self._t, va.marcada(texto) or texto, self.estilo(quien), REPARTO[quien][1], pronunciar, intensidad, quien in va.CAMBAS and texto not in va.SIN_ACENTO)

    def grabar(self, quien, texto, destino):
        import soundfile as sf, voz_actuada as va
        _, ritmo, efecto = REPARTO[quien]
        corta = 'silenceremove=start_periods=1:start_threshold=-48dB,areverse,silenceremove=start_periods=1:start_threshold=-48dB,afade=t=in:d=0.02,areverse'
        with tempfile.TemporaryDirectory() as d:
            wav = Path(d) / 'a.wav'; volumen = 'loudnorm=I=-17:TP=-2:LRA=9'
            if va.marcada(texto):
                # Se mide sin los cambios de volumen y se aplica un ajuste parejo: así un susurro sigue siendo más bajo que un grito
                pareja, onda, hz, _ = self.actuada(quien, texto, va.INTENSIDAD.get(quien, 1.0))
                sf.write(wav, pareja, hz)
                r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(wav), '-af', ','.join(x for x in [corta, efecto, 'loudnorm=print_format=json'] if x), '-f', 'null', '-'], check=True, capture_output=True, text=True, encoding='utf-8', errors='replace').stderr
                volumen = f"volume={-17 - float(json.loads(r[r.rindex('{'):r.rindex('}') + 1])['input_i']):.2f}dB,alimiter=limit=0.79:attack=3:release=60:level=0"
            else:
                onda, hz = self.k.create(pronunciar(texto), voice=self.estilo(quien), speed=ritmo, lang='es-419')
            sf.write(wav, onda, hz)
            filtros = ','.join(x for x in [corta, efecto, volumen, 'afade=t=in:d=0.01'] if x)
            subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(wav), '-af', filtros, '-ar', '24000', '-ac', '1', '-b:a', '56k', str(destino)], check=True)
        return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(destino)], check=True, capture_output=True, text=True).stdout)


MUESTRA = [
    ('Narradora', 'En la ciudad más calurosa de la Navidad, cuando todas las casas ya olían a cena, quedaba una sola ventana encendida.'),
    ('Panda', 'Tres años diciendo ya casi. Sin trineo, sin magia, pero con dos pies. Voy, mamá.'),
    ('Mamá', 'Llegaste justingo. Pasá, puej, que recién sale la picana.'),
    ('Santa', 'Cuatrocientos años sin fallar una noche. Y mira cómo termino.'),
    ('Papá', 'Vení, hijo, sentate. Elay tu silla, donde siempre.'),
    ('Abuelita', 'Elay, mi peladingo. Estás flaquingo, pero eso se arregla hoy.'),
    ('Hermanita', '¿Y vos por qué estás vestido de Papá Noel?'),
    ('Paraba', '¡Cuñapé! ¡Cuñapé! ¡Trato hecho!'),
]


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    if '--muestra' in sys.argv:
        final = Path(sys.argv[sys.argv.index('--muestra') + 1]); v = Voz()
        with tempfile.TemporaryDirectory() as d:
            fs = []
            for i, (q, t) in enumerate(MUESTRA):
                a = Path(d) / f'{i}.mp3'; print(f'{q}: {v.grabar(q, t, a):.1f} s'); fs.append(a)
                if '--sueltas' in sys.argv: (final.parent / f'{i}-{q}.mp3').write_bytes(a.read_bytes())
            entradas = [x for a in fs for x in ('-i', str(a))]
            une = ''.join(f'[{i}]apad=pad_dur=0.7[a{i}];' for i in range(len(fs))) + ''.join(f'[a{i}]' for i in range(len(fs))) + f'concat=n={len(fs)}:v=0:a=1'
            subprocess.run(['ffmpeg', '-y', '-v', 'error', *entradas, '-filter_complex', une, '-b:a', '96k', str(final)], check=True)
        return
    todas, faltan = lineas()
    if '--lista' in sys.argv:
        for q, t in todas: print(clave(q, t), q, '|', t.replace('\n', ' / '))
    print(f'{len(todas)} líneas, {sum(len(t) for _, t in todas)} letras')
    for f in faltan: print('  SIN VOZ', f)
    if '--lista' in sys.argv: return
    SALIDA.mkdir(parents=True, exist_ok=True)
    indice = SALIDA / 'voz.json'; antes = json.loads(indice.read_text(encoding='utf-8')) if indice.exists() else {}
    propias = set((SALIDA / 'propias.txt').read_text(encoding='utf-8').split()) if (SALIDA / 'propias.txt').exists() else set()
    solo = set(sys.argv[sys.argv.index('--solo') + 1].split(',')) if '--solo' in sys.argv else set()
    if solo - set(REPARTO): sys.exit(f'No están en REPARTO: {", ".join(solo - set(REPARTO))}')
    ahora, v = {}, None
    for n, (q, t) in enumerate(todas):
        k = clave(q, t); mp3 = SALIDA / f'{k}.mp3'
        if mp3.exists() and k in antes and '--todo' not in sys.argv and q not in solo or k in propias and mp3.exists(): ahora[k] = antes.get(k, 3); continue
        v = v or Voz(); ahora[k] = round(v.grabar(q, t, mp3), 2); print(f'{n + 1}/{len(todas)} {q}: {t[:60]!r}', flush=True)
        indice.write_text(json.dumps(antes | ahora), encoding='utf-8')
    for viejo in SALIDA.glob('*.mp3'):
        if viejo.stem not in ahora and viejo.stem not in propias: viejo.unlink()
    indice.write_text(json.dumps(ahora), encoding='utf-8')
    import voz_actuada as va
    (SALIDA / 'emocion.json').write_text(json.dumps({clave(q, t): x for q, t in todas if (x := va.gestos(t))}, separators=(',', ':')), encoding='utf-8')
    print(f'Listo: {sum(ahora.values()) / 60:.1f} minutos, {sum(f.stat().st_size for f in SALIDA.glob("*.mp3")) / 1e6:.1f} MB')


if __name__ == '__main__': main()
