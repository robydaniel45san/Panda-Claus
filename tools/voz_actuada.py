"""Actuación para las voces de Kokoro: melodía, ritmo, énfasis y pausas por frase. Lo usa tools/voces.py.

Kokoro no tiene un control de emoción. Este archivo abre el modelo en memoria (no cambia el archivo) y agrega dos entradas:
la curva de tono que se suma a la que calculó la voz, y la velocidad de cada sonido. Así la emoción sale de la voz misma.

Marcas del GUION:
  [tierna]   intención desde ahí hasta la próxima marca. Las opciones están en EMOCION
  *palabra*  énfasis: más aguda, más larga y más fuerte
  /  //      pausa corta y pausa larga
Sin las marcas, la línea tiene que decir exactamente lo mismo que en el juego.
"""
import re
import numpy as np

# tono: semitonos arriba o abajo · rango: cuánto sube y baja (1 = igual) · ritmo: velocidad · fuerza: volumen en dB
# final: semitonos que gana o pierde al cerrar · alarga: cuánto estira la última palabra · temblor: voz quebrada, en semitonos
EMOCION = {
    'normal':    dict(),
    'tierna':    dict(tono=-0.4, rango=1.25, ritmo=0.92, fuerza=-1.0, final=-1.0, alarga=1.18),
    'esperanza': dict(tono=0.8, rango=1.40, ritmo=0.92, fuerza=-0.5, final=1.6, alarga=1.20),
    'conmovida': dict(tono=-0.6, rango=1.30, ritmo=0.84, fuerza=-2.0, final=-1.4, alarga=1.28, temblor=0.30),
    'aliviada':  dict(tono=0.7, rango=1.45, ritmo=0.93, fuerza=0.0, final=-1.6, alarga=1.22, temblor=0.12),
    'orgullosa': dict(tono=0.2, rango=1.35, ritmo=0.90, fuerza=0.0, final=-1.0, alarga=1.20),
    'alegre':    dict(tono=1.4, rango=1.50, ritmo=1.04, fuerza=1.0, final=0.6, alarga=1.12),
    'picara':    dict(tono=0.4, rango=1.60, ritmo=0.97, fuerza=0.0, final=0.8, alarga=1.22),
    'euforica':  dict(tono=2.6, rango=1.55, ritmo=1.06, fuerza=2.5, final=0.8, alarga=1.20),
    'curiosa':   dict(tono=1.2, rango=1.55, ritmo=1.00, fuerza=0.0, final=2.4, alarga=1.15),
    'asombro':   dict(tono=0.6, rango=1.45, ritmo=0.86, fuerza=-2.0, final=0.4, alarga=1.28),
    'preocupada': dict(tono=0.5, rango=1.40, ritmo=0.90, fuerza=-0.5, final=-1.2, alarga=1.22),
    'cansada':   dict(tono=-1.0, rango=1.10, ritmo=0.90, fuerza=-1.0, final=-1.8, alarga=1.20),
    'ironica':   dict(tono=0.0, rango=1.50, ritmo=0.96, fuerza=0.0, final=-0.8, alarga=1.22),
    'asustada':  dict(tono=2.2, rango=1.45, ritmo=1.06, fuerza=2.0, final=1.0, alarga=1.12, temblor=0.12),
    'decidida':  dict(tono=0.2, rango=1.35, ritmo=0.97, fuerza=1.5, final=-1.4, alarga=1.12),
    'cuento':    dict(tono=0.0, rango=1.35, ritmo=0.96, fuerza=0.0, final=-1.0, alarga=1.18),
    'firme':     dict(tono=-0.3, rango=1.30, ritmo=0.92, fuerza=1.0, final=-1.8, alarga=1.10),
}
# Cuánto se aplica a cada personaje: a las voces agudas se les nota más y dejan de sonar como la misma persona
INTENSIDAD = {'Mamá': 1.0, 'Abuelita': 0.8, 'Hermanita': 0.55, 'Panda': 0.9, 'Papá': 0.9, 'Santa': 0.9, 'Paraba': 0.7, 'Narradora': 0.8, 'La tarjeta': 0.8}
# Frases muy cortas o muy íntimas en las que soplar la s las vuelve difíciles de entender
SIN_ACENTO = {'Pero acá estás.', 'Reconocí tus pasos desde la reja, hijito.'}
# Quiénes hablan con acento cruceño. Santa y la Narradora no: vienen de otro lado
CAMBAS = {'Panda', 'Mamá', 'Papá', 'Abuelita', 'Hermanita', 'Paraba'}
PAUSA = {'/': 0.20, '//': 0.45}

GUION = [
    # Panda, en la oficina
    '[cansada] Nueve de la noche, / 24 de diciembre, / 38 grados. // [ironica] Todos en la *fiesta* / y yo con la guardia. // [cansada] *Tercer* año seguido.',
    '[tierna] "Sí, ma. // Este año *sí*. // [firme] Te lo prometo."',
    '[ironica] Ya, *puej*. // ¿Qué puede *fallar* en tres horas?',
    '[decidida] Otra vez, / con calma. // Primero los bugs de cerca, / después los servidores.',
    '[asustada] ¡Qué *macana*! // ¿Los *cinco* servidores? / ¿En Nochebuena? // [ironica] Y encima con bugs *sueltos*.',
    '[preocupada] Hay hospitales colgados de esto. // A ver... // [tierna] como decía mamá: / un paso más. // [decidida] Solo *uno* más.',
    '[aliviada] *Listo*. // [alegre] Producción arriba, / cero bugs. // Las 21:38. // [tierna] ¿Ves, ma? // [alegre] Si salgo ahora, / llego hasta a poner la *mesa*.',
    '[asustada] ¿QUÉ FUE *ESO*?',
    '[asustada] Eso no fue un cohetillo. // [asombro] Algo cayó en la azotea... // [ironica] y está diciendo "jo, jo, *ay*".',
    # Azotea
    '[preocupada] Señor… // ¿está *vivo*? // [ironica] ¿Lo mandó Recursos *Humanos*?',
    '[cansada] Traje de *lana*. // Treinta y ocho grados. // [ironica] *Excelente* plan, // [cansada] Nicolás.',
    '[curiosa] ¿Y los *renos*?',
    '[cansada] Reventó un cohetillo / y se fueron. // [ironica] No los juzgo.',
    '[preocupada] Quedan *millones* de regalos / y el trineo perdió cinco piezas.',
    '[conmovida] Cuatrocientos años sin fallar *una* noche. // Y mira cómo termino.',
    '[preocupada] A mí me esperan a las doce, / en *casa*. // [conmovida] Lo prometí.',
    '[tierna] Entonces vete, hijo. // Nadie te va a *culpar*.',
    '[tierna] ...Mi mamá dice que uno no se *rinde* / mientras quede un paso. // [decidida] Aquí quedan *cinco*.',
    '[euforica] *¡Elay!* // [alegre] Cinco de cinco. // [orgullosa] Compila sin errores.',
    '[orgullosa] Te caíste, / te levantaste / y volviste a *saltar*. // [tierna] Eso no se enseña hablando.',
    '[picara] Falta una *sola* cosa. // Ten, / el gorro. // Solo un ratito.',
    '[asombro] Me queda… // demasiado *bien*. // [asustada] ¿Cómo me lo *saco*?',
    '[cuento] El traje no busca al más *fuerte*. // [orgullosa] Busca al que no se rinde. // [euforica] *Vuela*, / Panda Claus.',
    '[curiosa] ¿Y quién va a tirar del *trineo*?',
    # Vuelo
    '[euforica] ¡CUÑAPÉ! / ¡CUÑAPÉ!',
    '[picara] Dos por cabeza / y uno de *yapa*. // [firme] Última oferta.',
    '[euforica] ¡TRATO *HECHO*!',
    '[orgullosa] Regalos entregados. // [picara] Y *ningún* error en producción.',
    '[cansada] Llegué hasta aquí. // [ironica] El resto va en el próximo *parche*.',
    '[asustada] ¡AAAK! // ¡Se apagó la *lucecita* del trineo!',
    '[preocupada] ¿La lucecita que decía / *"magia"*?',
    '[asustada] ¡Esa *misma*! / ¡Agarrate, puej, *pariente*!',
    '[preocupada] Si se apaga la magia, / [decidida] seguimos *sin* magia. // Un paso más, chicas.',
    # Camino
    '[decidida] De nuevo. // [ironica] Respirar, / correr / y no *discutir* con los micros.',
    '[ironica] Aterrizaje forzoso en pleno cuarto anillo. // Trineo: / *cero*. // Panda: / *casi*.',
    '[asustada] ¡AAAK! // ¡Ni una pluma *más*! // [cansada] ¡Se acabó la magia / y se acabaron los *cuñapés*!',
    '[tierna] Descansen, chicas. // [orgullosa] Ya le dieron la vuelta al *mundo*.',
    '[conmovida] Tres años diciendo "ya casi". // Sin trineo, / sin magia... // [decidida] pero con *dos* pies. // Un paso más. // [tierna] Voy, *mamá*.',
    '[cansada] Llegué, mamá. // [ironica] Huelo a *micro*, / [aliviada] pero llegué.',
    # La puerta
    '[conmovida] Tres años sin venir.',
    '[conmovida] Tres años diciendo / "el *próximo* sí, mamá".',
    '[conmovida] ¿Y si ya no me *esperan*?',
    '[conmovida] Un paso más. // [decidida] Solo uno más.',
    # Mamá, por mensaje y en el recuerdo
    '[tierna] "Hijito, / la picana sale a las 12. // [esperanza] Este año *sí* venís, / ¿no ve?"',
    '[tierna] Ya está servido, hijito. // [esperanza] ¿Venís?',
    '[picara] Tu papá ya le está *entrando* a la picana. / [alegre] Apurate, puej.',
    '[conmovida] ¿Te acordás, hijito? // Un paso más. // [tierna] Solo *uno* más.',
    '[tierna] Tu hermanita sigue en la *ventana*. // [picara] No se duerme la peladinga.',
    '[tierna] Un paso más, hijito. // [conmovida] Solo *uno* más.',
    # La casa
    '[conmovida] Reconocí tus *pasos* desde la reja, / [tierna] hijito.',
    '[conmovida] Mamá... // perdón la hora. // [ironica] Y la *ropa*.',
    '[aliviada] Llegaste *justingo*. // [alegre] Pasá, puej, / que recién sale la picana.',
    '[euforica] ¡Mami, *llegó*! / ¡Llegó, *llegó*!',
    '[curiosa] ¿Y *vos* por qué estás vestido de *Papá* Noel?',
    '[ironica] Es una historia *larga*. // Hay parabas.',
    '[tierna] Elay, / mi *peladingo*. // [preocupada] Estás flaquingo, / [picara] pero eso se arregla *hoy*.',
    '[tierna] Vení, hijo, / sentate. // Elay tu *silla*, / [conmovida] donde siempre.',
    '[asombro] ¿Y este plato *servido*?',
    '[tierna] El tuyo.',
    '[conmovida] Pero si no avisé que *venía*...',
    '[conmovida] Lo sirvo *todos* los años.',
    '[conmovida] El año pasado también. // Y el anterior.',
    '[conmovida] ¿Aunque no viniera?',
    '[conmovida] No era para que vinieras, hijo. // [firme] Era para que *nadie* / [conmovida] se sentara en tu lugar.',
    '[picara] Yo me lo comía después, puej. // Para que no se *pierda*.',
    '[picara] *Repetía*, dirás.',
    '[euforica] ¡Mirá! / [asombro] Todavía queda *uno* en la bolsa.',
    '[asombro] ¡*Diande*! // [preocupada] Los entregué *todos*.',
    '[asombro] Tiene *tu* nombre.',
    '[cuento] "Para: Panda. // De: / [conmovida] todos los que duermen *tranquilos* / porque alguien está de guardia."',
    '[asombro] Vacaciones. // [aliviada] *Firmadas*.',
    '[asombro] Hasta Recursos *Humanos* firmó.',
    '[orgullosa] Eso *sí* es magia de Navidad.',
    '[euforica] ¿Quince *días*? // [alegre] ¡Qué *lindura*! // [picara] Entonces hago un *platango* de cuñapés.',
    '[euforica] ¡Ya van a ser las *doce*! / ¡Cuenten *conmigo*!',
    '[conmovida] Casi me pierdo esto *otra* vez.',
    '[tierna] Pero acá estás.',
    '[tierna] Cuando sea *grande* / quiero ser como *vos*.',
    '[curiosa] ¿Programadora?',
    '[firme] No. // [orgullosa] De los que se caen / y se *levantan* igual.',
    '[orgullosa] Eso se aprende mirando, hijito. // [tierna] Ella te mira a *vos*.',
    '[alegre] ¡Ahora *sí*, puej, / a comer!',
    '[cansada] Es producción. // [decidida] Me toca a *mí*.',
    '[tierna] Andá tranquilo, hijito. // Te *guardo* el plato.',
    '[picara] Tranquilo, / ya levanté el servidor. // Era apretar el botoncito *verde*, / ¿no?',
    '[orgullosa] Yo cubro la *guardia*. // [alegre] Jo, / jo, / jo.',
    '[tierna] Feliz Navidad, / colega.',
    '[curiosa] ¿Quién era, hijo?',
    '[tierna] Un colega. // [aliviada] Dice que hoy la guardia es *suya*.',
    '[alegre] Comé, / puej, / que se *enfría*.',
    '[conmovida] Feliz Navidad, / [tierna] *familia*.',
    # El libro
    '[cuento] En la ciudad más *calurosa* de la Navidad, / cuando todas las casas ya olían a cena, // quedaba una *sola* ventana encendida / en lo alto de un edificio.',
    '[cuento] Detrás de ella, / un panda cuidaba que el mundo siguiera funcionando. // [tierna] De chico, / cada vez que se caía, / su mamá le decía lo *mismo*:',
    '[cuento] Del cielo no cayó una *estrella*. // [asombro] Cayó un hombre de *rojo*, / [cuento] con el trineo hecho pedazos / y millones de promesas sin cumplir.',
    '[cuento] Panda pudo haber mirado para otro lado. // Nadie lo habría sabido. // [firme] Pero *él* lo habría sabido.',
    '[cuento] Cuando todo se *rompe*, / [orgullosa] alguien tiene que recoger la *primera* pieza.',
    '[cuento] Nadie nace sabiendo *volar*. // [picara] Panda tenía miedo, / un gorro prestado / y cuatro parabas que cobraban en *cuñapés*.',
    '[cuento] Pero en alguna parte del mundo, / una niña miraba el cielo / y se negaba a dormirse. // [esperanza] Todavía *creía*.',
    '[cuento] Ser valiente no es no temblar. // [conmovida] Es *ir* temblando.',
    '[preocupada] La magia se acabó veinte minutos antes de las doce, // [cuento] justo cuando más falta hacía.',
    '[cuento] Había llevado regalos a todos los hogares de la Tierra, // [conmovida] menos a *uno*. // [cuento] Ya no tenía trineo ni alas. // [tierna] Le quedaban dos pies / y una *voz* en la memoria.',
    '[cuento] Cruzó océanos, / tormentas / y micros sin *freno*. // [conmovida] Y al final de todo, / lo más difícil resultó ser una puerta de madera.',
    '[tierna] Detrás había risas, / olor a picana / y una *silla*. // [conmovida] Panda levantó la mano para tocar, / y le *tembló*.',
    '[tierna] A veces, / el último paso / [conmovida] es el más *valiente*.',
]
juntar = lambda s: re.sub(r'\s+', ' ', s).strip()
sin_marcas = lambda s: juntar(re.sub(r'\[\w+\]|(?<!\S)//?(?!\S)|\*', '', s))
POR_TEXTO = {sin_marcas(g): g for g in GUION}
marcada = lambda texto: POR_TEXTO.get(juntar(texto))


GESTO = {'alegre': 'feliz', 'euforica': 'feliz', 'aliviada': 'feliz', 'orgullosa': 'feliz', 'asustada': 'susto', 'asombro': 'susto',
         'conmovida': 'triste', 'picara': 'picaro', 'ironica': 'picaro', 'decidida': 'firme', 'firme': 'firme'}


def gestos(texto):
    """Para el globo de diálogo: desde qué letra va cada gesto (g) y qué palabras se resaltan (e)."""
    guion = marcada(texto); g, e, i = [], [], 0
    if not guion or len(juntar(texto)) != len(texto): return None
    for palabra, emo, fuerte, _ in leer(guion):
        x = GESTO.get(emo, '')
        if not g or g[-1][1] != x: g.append([i, x])
        if fuerte: e.append([i, i + len(palabra)])
        i += len(palabra) + 1
    return {'g': g, 'e': e}


def camba(fon):
    """La s del final de sílaba se sopla ("ehtá", "puej"). Entre palabras se conserva si sigue una vocal, para que se entienda."""
    vocal = 'aeiouɛɔɪʊəjw'
    fon = re.sub(r'ˈaðo(?=s?\b)', 'ˈau', fon)  # "pasau", "helau"
    return re.sub(r's(?=([\Wˈˌ]*)(\w?))', lambda m: 's' if (m[2] and m[2] in vocal and not re.search(r'[.,;:!?…]', m[1])) else 'h', fon)


def leer(guion):
    """Palabras con su intención: [(palabra, emoción, énfasis, pausa después)]"""
    r, emo = [], 'normal'
    for x in guion.split():
        if re.fullmatch(r'\[\w+\]', x): emo = x[1:-1]; EMOCION[emo]; continue
        if x in PAUSA: r[-1][3] = PAUSA[x]; continue
        r.append([x.replace('*', ''), emo, '*' in x, 0.0])
    return r


def abrir_modelo(ruta, hilos=0):
    """El mismo modelo, con dos entradas más. Solo declara las partes de ONNX que toca; el resto se conserva tal cual."""
    import onnxruntime as ort
    from google.protobuf import descriptor_pb2 as D, descriptor_pool, message_factory
    T, f = D.FieldDescriptorProto, D.FileDescriptorProto(name='voz_onnx.proto', package='voz', syntax='proto2')
    for nombre, campos in {'Nodo': [(1, 'input', T.TYPE_STRING, 1), (2, 'output', T.TYPE_STRING, 1), (3, 'name', T.TYPE_STRING, 0), (4, 'op_type', T.TYPE_STRING, 0)],
                           'Valor': [(1, 'name', T.TYPE_STRING, 0), (2, 'type', T.TYPE_BYTES, 0)],
                           'Grafo': [(1, 'node', 'Nodo', 1), (11, 'input', 'Valor', 1), (12, 'output', 'Valor', 1)], 'Modelo': [(7, 'graph', 'Grafo', 0)]}.items():
        m = f.message_type.add(name=nombre)
        for n, campo, tipo, varios in campos:
            c = m.field.add(name=campo, number=n, label=T.LABEL_REPEATED if varios else T.LABEL_OPTIONAL)
            if isinstance(tipo, str): c.type, c.type_name = T.TYPE_MESSAGE, f'.voz.{tipo}'
            else: c.type = tipo
    p = descriptor_pool.DescriptorPool(); p.Add(f)
    M = message_factory.GetMessageClass(p.FindMessageTypeByName('voz.Modelo'))()
    M.ParseFromString(ruta.read_bytes()); g = M.graph
    def tipo(elem, *dims):  # tensor con esas dimensiones; un texto es una dimensión libre
        d = b''.join(b'\x0a' + bytes([len(x)]) + x for x in [(b'\x08' + bytes([v]) if isinstance(v, int) else b'\x12' + bytes([len(v)]) + v.encode()) for v in dims])
        t = b'\x08' + bytes([elem]) + b'\x12' + bytes([len(d)]) + d
        return b'\x0a' + bytes([len(t)]) + t
    for i, n in enumerate(g.node):
        if n.name == '/encoder/F0_proj/Conv':
            sale = n.output[0]; n.output[0] = 'tono_base'
            suma = g.node.add(name='sumar_tono', op_type='Add', input=['tono_base', 'tono_extra'], output=[sale])
            nodos = list(g.node)[:-1]; nodos.insert(i + 1, suma); copia = [type(x).FromString(x.SerializeToString()) for x in nodos]
            del g.node[:]; g.node.extend(copia); break
    else: raise RuntimeError('Este modelo de Kokoro no tiene el punto donde se calcula el tono')
    next(v for v in g.input if v.name == 'speed').type = tipo(1, 'sonidos')
    g.input.add(name='tono_extra', type=tipo(1, 1, 1, 'cuadros'))
    g.output.add(name='tono_base', type=tipo(1, 1, 1, 'cuadros_t')); g.output.add(name='/encoder/Cast_output_0', type=tipo(7, 1, 'sonidos_t'))
    o = ort.SessionOptions(); o.intra_op_num_threads = hilos; o.log_severity_level = 3
    return ort.InferenceSession(M.SerializeToString(), o, providers=['CPUExecutionProvider'])


def actuar(sesion, tokenizador, guion, estilo, ritmo, pronunciar=lambda t: t, intensidad=1.0, acento_camba=False):
    """Devuelve (onda pareja, onda con sus cambios de volumen, hz). La pareja sirve para medir el volumen."""
    P = leer(guion); fon = tokenizador.phonemize(pronunciar(' '.join(p[0] for p in P)), 'es-419').strip()
    if acento_camba: fon = camba(fon)
    # Un número puede decirse en varias palabras ("38"): se reparte la misma intención entre todas
    Q = []
    for p in P:
        n = len(tokenizador.phonemize(pronunciar(p[0]), 'es-419').strip().split(' ')) if re.search(r'\d', p[0]) else 1
        Q += [[p[0] if j == n - 1 else 'x', p[1], p[2], p[3] if j == n - 1 else 0.0] for j in range(n)]
    P, partes = Q, fon.split(' ')
    if len(partes) != len(P): raise ValueError(f'{len(P)} palabras y {len(partes)} sonidos en: {guion}  ->  {fon}')
    dueno = []  # a qué palabra pertenece cada sonido (los espacios, a la anterior)
    for i, x in enumerate(partes): dueno += [i] * (len(tokenizador.tokenize(x)) + (i < len(partes) - 1))
    tok = tokenizador.tokenize(fon); letras = fon
    if len(tok) != len(dueno) or len(tok) != len(fon): raise ValueError(f'No calzan los sonidos en: {fon}')
    N = len(tok); dueno = np.array(dueno); E = [EMOCION[p[1]] for p in P]; de = lambda k, base: np.array([e.get(k, base) for e in E])
    k = intensidad; suave = lambda v, base: base + (v - base) * k
    fin = [i == len(P) - 1 or P[i][3] > 0 or P[i + 1][1] != P[i][1] or P[i][0][-1] in '.!?' for i in range(len(P))]  # cierra una idea
    # Velocidad de cada sonido
    vel = np.full(N + 2, ritmo, np.float32); vel[1:-1] *= suave(de('ritmo', 1.0), 1.0)[dueno]
    acento = {}
    for i in range(len(P)):
        s = np.flatnonzero(dueno == i); m = [j for j in s if letras[j] == 'ˈ']; a = (m[-1] if m else s[0]); acento[i] = a
        if fin[i]: vel[1 + a:1 + s[-1] + 1] /= suave(E[i].get('alarga', 1.0) * (1.08 if acento_camba else 1), 1.0)
        elif P[i][2]: vel[1 + a:1 + min(a + 3, s[-1] + 1)] /= suave(1.22, 1.0)
    x = {'tokens': np.array([[0, *tok, 0]], np.int64), 'style': np.asarray(estilo[N], np.float32), 'speed': vel}
    import onnxruntime as ort
    corto = ort.RunOptions(); corto.add_run_config_entry('only_execute_path_to_fetches', '1') if hasattr(corto, 'add_run_config_entry') else None
    f0, dur = sesion.run(['tono_base', '/encoder/Cast_output_0'], {**x, 'tono_extra': np.zeros((1, 1, 1), np.float32)}, corto)
    f0, dur = f0[0, 0], dur[0]; T = len(f0); paso = T / dur.sum()  # el tono va al doble de cuadros que la duración
    borde = np.r_[0, np.cumsum(dur)] * paso; de_cuadro = np.clip(np.searchsorted(borde, np.arange(T), 'right') - 1, 0, N + 1)
    pal = dueno[np.clip(de_cuadro - 1, 0, N - 1)]
    voz = f0 > 55; medio = np.median(f0[voz]); st = np.where(voz, 12 * np.log2(np.maximum(f0, 1) / medio), 0)
    alisar = lambda v, n: np.convolve(np.pad(v, n, 'edge'), np.hanning(2 * n + 1) / np.hanning(2 * n + 1).sum(), 'valid')
    nuevo = st * alisar(suave(de('rango', 1.0), 1.0)[pal], 6) + alisar(k * de('tono', 0.0)[pal], 6)
    t = np.arange(T) / 80; quiebre = np.sin(2 * np.pi * 4.6 * t + .8 * np.sin(2 * np.pi * .9 * t)) * .6 + np.sin(2 * np.pi * 6.3 * t + 1.1) * .4
    volumen = k * de('fuerza', 0.0)[pal].astype(float); ini = 0
    for i in range(len(P)):
        s = np.flatnonzero(dueno == i) + 1; a, b = int(borde[acento[i] + 1]), int(borde[s[-1] + 1])
        if P[i][2]:  # énfasis: una loma sobre la sílaba fuerte
            c = int((borde[acento[i] + 1] + borde[min(acento[i] + 4, N + 1)]) / 2); r = max(14, (b - a) // 2)
            loma = np.interp(np.arange(T), np.linspace(c - r, c + r, 41), np.hanning(41), 0, 0); nuevo += k * 2.4 * loma; volumen += k * 1.6 * loma
        if fin[i]:
            q = np.zeros(T); q[a:b] = np.linspace(0, 1, max(1, b - a)) ** 1.3; nuevo += k * E[i].get('final', 0) * q
            z = np.zeros(T); z[ini:b] = np.linspace(.35, 1, max(1, b - ini)); nuevo += k * E[i].get('temblor', 0) * quiebre * z; ini = b
    if acento_camba:  # el cantadito: más recorrido, y al cerrar sube en la última sílaba fuerte y después cae
        nuevo = nuevo * (1 + .15 * k)
        for i in range(len(P)):
            if not fin[i] or P[i][0].rstrip('"!').endswith('?'): continue
            s = np.flatnonzero(dueno == i) + 1; a, b = borde[acento[i] + 1], borde[s[-1] + 1]; largo = max(b - a, 8)
            nuevo += k * np.interp(np.arange(T), [a - 8, a + .3 * largo, a + .65 * largo, b, b + 1], [0, 1.6, -.4, -2.2, 0], 0, 0)
    nuevo = np.clip(nuevo, -9, 11); extra = np.where(voz, medio * 2 ** (nuevo / 12) - f0, 0).astype(np.float32)
    onda = np.asarray(sesion.run(['audio'], {**x, 'tono_extra': extra[None, None]})[0]).ravel()
    m = len(onda) / T; env = 10 ** (np.interp(np.arange(len(onda)) / m, np.arange(T), alisar(volumen, 8)) / 20)
    # Pausas: silencio en medio del espacio que sigue a la palabra
    A, B, desde = [], [], 0
    for i, p in enumerate(P):
        if not p[3] or i == len(P) - 1: continue
        s = np.flatnonzero(dueno == i) + 1; u = int((borde[s[-1]] + borde[s[-1] + 1]) / 2 * m); h = 240
        for L, w in ((A, onda), (B, onda * env)):
            tr = w[desde:u].copy(); tr[-h:] *= np.linspace(1, 0, h)
            if desde: tr[:h] *= np.linspace(0, 1, h)
            L += [tr, np.zeros(int(p[3] * suave(1.0, 1.0) * 24000), w.dtype)]
        desde = u
    for L, w in ((A, onda), (B, onda * env)):
        tr = w[desde:].copy()
        if desde: tr[:240] *= np.linspace(0, 1, 240)
        L.append(tr)
    info = dict(hz=float(medio), antes=float(np.ptp(np.percentile(st[voz], [5, 95]))), ahora=float(np.ptp(np.percentile(nuevo[voz], [5, 95]))))
    return np.concatenate(A), np.concatenate(B), 24000, info
