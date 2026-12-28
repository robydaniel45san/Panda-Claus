# Frases de la narradora que solo existen en el tráiler. Misma voz y misma actuación que en el juego.
# python tools/trailer/narracion.py <carpeta>
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import voces, voz_actuada as va
FRASES = {
  'promesa': '[cuento] Era su *tercera* guardia seguida. // [tierna] Y su tercera *promesa*.',
  'gorro': '[cuento] Pero ese gorro nunca se queda *quieto*. // [asombro] Cada Navidad / busca a alguien *más*.',
  'paises': '[orgullosa] Ocho *países*. / Cuatro *pandas*. / [firme] Un solo *gorro*.',
  'tuyo': '[cuento] Y esta noche, / [asombro] puede ser *tuyo*.',
  'nombre': '[orgullosa] Panda *Claus*. // [tierna] Guardia de *Nochebuena*.',
}
if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); sal = Path(sys.argv[1]); sal.mkdir(parents=True, exist_ok=True); v = voces.Voz(); real = va.marcada
    for k, f in FRASES.items():
        va.marcada = lambda t, f=f: f if t == k else real(t)
        print(k, round(v.grabar('Narradora', k, sal / f'{k}.mp3'), 2))
