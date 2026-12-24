# -*- coding: utf-8 -*-
# Copyright (C) 2026 ScratchSmith - SPDX-License-Identifier: GPL-3.0-or-later
"""Motor de Quality Analyzer (ScratchSmith).

Uso:
  engine.py analyze <archivo>
  engine.py compare <original> <convertido>
  engine.py media   <archivo> <carpeta>     (WAV para escuchar + imagen del espectro)

Escribe una línea JSON en stdout (UTF-8). No lleva textos: devuelve códigos y números,
y la ventana los traduce. Nunca modifica los archivos analizados.
"""
import colorsys, json, os, shutil, struct, subprocess, sys, tempfile, zlib
import numpy as np

# ---------------------------------------------------------------- herramientas
def _buscar(exe):
    propio = os.path.join(os.path.dirname(os.path.abspath(sys.executable if getattr(sys, 'frozen', False) else __file__)), exe + '.exe')
    if os.path.isfile(propio):
        return propio
    p = shutil.which(exe)
    if p:
        return p
    base = os.path.join(os.environ.get('LOCALAPPDATA', ''), 'Microsoft', 'WinGet', 'Packages')
    for raiz, _, archivos in os.walk(base):
        if exe + '.exe' in archivos:
            return os.path.join(raiz, exe + '.exe')
    return exe

FFMPEG = os.environ.get('AC_FFMPEG') or _buscar('ffmpeg')
FFPROBE = os.environ.get('AC_FFPROBE') or _buscar('ffprobe')
SIN_VENTANA = 0x08000000 if os.name == 'nt' else 0

LOSSLESS = {'flac', 'alac', 'wavpack', 'ape', 'tta', 'truehd', 'mlp'}

def es_sin_perdida(codec):
    return codec in LOSSLESS or codec.startswith('pcm_')

# Calibración (medida el 17/12/2026 con FLAC reales, LAME vía ffmpeg 9.1 a 44,1 kHz):
# frecuencia de corte típica de cada bitrate de MP3 (Hz) -> bitrate equivalente.
TABLA_CORTE = [(11000, 64), (15000, 96), (16000, 112), (16800, 128), (17400, 160),
               (18850, 192), (19250, 224), (19550, 256), (20200, 320)]
# Ruido añadido frente a un MP3 320 hecho del mismo original (dB de relación señal/ruido del
# centro L+R en 20 Hz-16 kHz). Medido en temas reales: 256 = -4,0 · 192 = -9,4 · 128 = -14,7.
TABLA_DELTA = [(-27.0, 64), (-20.5, 96), (-14.7, 128), (-9.4, 192), (-4.0, 256), (0.0, 320)]
# Streams AAC de un servicio de streaming (medido el 18/12/2026 frente a los WAV originales de dos temas):
# el servicio corta SIEMPRE a la misma frecuencia, aunque el artista subiera el tema sin pérdida,
# así que la tabla de LAME no vale para ellos. Kbps equivalente medido con «Comparar»:
# 256: corte 17,05 kHz, tal cual ≈ 301-308, pasado a MP3 320 ≈ 276-280.
# 160: corte ≈ 16,2 kHz, tal cual ≈ 202, pasado a MP3 320 ≈ 198.
STREAMS = [  # (desde Hz, hasta Hz, nombre, kbps tal cual, kbps recomprimido)
    (16850, 17250, '256', 300, 275),
    (16000, 16450, '160', 200, 195),
]


def stream_conocido(info, corte, brusco):
    """Si el archivo viene de un stream conocido: (nombre, kbps equivalente). Si no, None.
    Hace falta que las etiquetas del archivo lleven el enlace del servicio y el
    corte exacto de uno de sus streams; un original del artista tiene otro corte (o ninguno)."""
    if not (info.get('stream') and brusco):
        return None
    for desde, hasta, nombre, tal_cual, recomp in STREAMS:
        if desde <= corte <= hasta:
            # AAC o sin pérdida (WAV hecho del stream) = tal cual; otro códec = recomprimido
            directo = info['codec'] == 'aac' or es_sin_perdida(info['codec'])
            return nombre, (tal_cual if directo else recomp)
    return None


def interp(tabla, x):
    xs = [a for a, _ in tabla]; ys = [b for _, b in tabla]
    if x <= xs[0]:
        return ys[0] * x / xs[0] if xs[0] else ys[0]
    if x >= xs[-1]:
        return ys[-1]
    return float(np.interp(x, xs, ys))


def probe(ruta):
    r = subprocess.run([FFPROBE, '-v', 'error', '-select_streams', 'a:0',
                        '-show_entries', 'stream=codec_name,sample_rate,channels,bit_rate,bits_per_raw_sample,bits_per_sample,sample_fmt:stream_tags:format=bit_rate,duration,format_name:format_tags',
                        '-of', 'json', ruta], capture_output=True, creationflags=SIN_VENTANA)
    d = json.loads(r.stdout.decode('utf-8', 'replace') or '{}')
    s = (d.get('streams') or [{}])[0]; f = d.get('format') or {}
    etiquetas = ' '.join(str(v) for v in list((f.get('tags') or {}).values()) + list((s.get('tags') or {}).values()))
    codec = s.get('codec_name', '?')
    bits = int(s.get('bits_per_raw_sample') or s.get('bits_per_sample') or 0)
    br = s.get('bit_rate') or f.get('bit_rate') or 0
    return {'codec': codec, 'sr': int(s.get('sample_rate') or 0), 'canales': int(s.get('channels') or 0),
            'bits': bits, 'kbps': round(int(br) / 1000) if br else 0,
            'duracion': float(f.get('duration') or 0), 'contenedor': f.get('format_name', ''),
            'stream': 'soundcloud.com' in etiquetas.lower()}


def decodificar(ruta, sr=None, canales=2, inicio=None, dur=None, fmt='f32le'):
    cmd = [FFMPEG, '-v', 'error', '-nostdin']
    if inicio:
        cmd += ['-ss', str(inicio)]
    cmd += ['-i', ruta, '-map', '0:a:0', '-vn']
    if dur:
        cmd += ['-t', str(dur)]
    cmd += ['-ac', str(canales)]
    if sr:
        cmd += ['-ar', str(sr)]
    cmd += ['-f', fmt, '-']
    r = subprocess.run(cmd, capture_output=True, creationflags=SIN_VENTANA)
    if r.returncode != 0 and not r.stdout:
        raise RuntimeError(r.stderr.decode('utf-8', 'replace').strip()[-300:] or 'ffmpeg falló')
    tipo = np.float32 if fmt == 'f32le' else np.int32
    x = np.frombuffer(r.stdout, dtype=tipo)
    x = x[: len(x) - len(x) % canales].reshape(-1, canales)
    return x


# ---------------------------------------------------------------- análisis de un archivo
N_FFT = 4096


class Fallo(Exception):
    """Error con código, para que la ventana lo explique en su idioma."""


def espectro_medio(ruta, sr):
    """Potencia media por frecuencia (suma de canales) usando solo los tramos con sonido.
    Lee el audio por bloques: una sesión de dos horas gasta la misma memoria que un tema."""
    v = np.hanning(N_FFT).astype(np.float32)
    P = None; usados = 0; total = 0
    paso = N_FFT * 2 * 4 * 256
    with tempfile.TemporaryFile() as err:
        p = subprocess.Popen([FFMPEG, '-v', 'error', '-nostdin', '-i', ruta, '-map', '0:a:0', '-vn', '-ac', '2',
                              '-f', 'f32le', '-'], stdout=subprocess.PIPE, stderr=err, creationflags=SIN_VENTANA)
        while True:
            d = p.stdout.read(paso)
            if not d:
                break
            total += len(d) // 8
            x = np.frombuffer(d[:len(d) // (N_FFT * 8) * (N_FFT * 8)], dtype=np.float32).reshape(-1, N_FFT, 2)
            if not len(x):
                continue
            rms = np.sqrt(np.mean(x.astype(np.float64) ** 2, axis=(1, 2)))
            t = x[rms > 10 ** (-50 / 20)]
            if not len(t):
                continue
            q = np.sum(np.abs(np.fft.rfft(t * v[None, :, None], axis=1)) ** 2, axis=(0, 2), dtype=np.float64)
            P = q if P is None else P + q
            usados += len(t)
        p.wait()
        if p.returncode != 0 and not total:
            raise Fallo('unreadable')
    if total < sr:
        raise Fallo('too_short')
    if P is None:
        raise Fallo('silent')
    return np.fft.rfftfreq(N_FFT, 1 / sr), 10 * np.log10(P / usados + 1e-20)


def suavizar(s, k):
    if k <= 1:
        return s
    return np.convolve(s, np.ones(k) / k, mode='same')


def buscar_corte(f, S):
    """Devuelve (corte_hz, brusco, caida_db). Un corte brusco (filtro de un codificador) cae
    decenas de dB en pocos cientos de Hz y no vuelve a subir."""
    df = f[1] - f[0]
    Ss = suavizar(S, max(1, int(150 / df)))
    ref = float(np.median(Ss[(f > 1000) & (f < 6000)]))
    # Suelo absoluto: el ruido de cuantización de 16 bits sale por aquí en torno a -66 dB.
    # Por encima de -55 dB (o a menos de 90 dB de los medios) hay sonido de verdad.
    umbral = max(-55.0, ref - 90)
    con = np.where((Ss > umbral) & (f > 1000) & (f < f[-1] - 400))[0]  # sin el borde de Nyquist
    fin = float(f[con[-1]]) if len(con) else 0.0
    a = int(300 / df); d1 = int(100 / df); d2 = int(1500 / df)
    mejor = (0.0, None)
    for k in range(int(8000 / df), len(f) - d1 - 3):
        antes = np.mean(Ss[k - a:k])
        tras = Ss[k + d1:min(len(f), k + d2)]
        caida = antes - np.median(tras)
        if caida > mejor[0]:
            # lo que queda hasta el final no debe volver a subir (el 90 % por debajo)
            if np.percentile(Ss[k + d1:], 90) < antes - 20:
                mejor = (caida, k)
    caida, k = mejor
    if k is not None and caida >= 25:
        antes = np.mean(Ss[k - a:k])
        j = k
        while j < len(Ss) - 1 and Ss[j] > antes - caida / 2:
            j += 1
        return float(f[j]), True, float(caida), fin, ref
    # Segunda prueba: el ESCALÓN. En temas muy fuertes, al pasar un MP3/AAC a WAV o FLAC de 16
    # bits se recorta (clipping) y esa distorsión rellena los agudos por encima del corte, así que
    # la caída se queda en 17-25 dB y la prueba de arriba no la ve (falsos dados por auténticos).
    # Un codificador corta en ~100-200 Hz; una mezcla real nunca baja 15 dB en tan poco.
    # Calibrado el 18/12/2026: falsos (MP3 128/192/320 y streams en FLAC/WAV) dan
    # escalón >= 17 dB y margen >= 17,8; 80 FLAC/WAV reales, < 15 salvo los ya marcados.
    S5 = suavizar(S, max(1, int(60 / df)))
    w = int(200 / df); g = int(60 / df); tope = len(f) - int(400 / df)
    esc = (0.0, None, 0.0)
    for k in range(int(8000 / df), tope - w - g):
        paso = np.median(S5[k - w:k]) - np.median(S5[k + g:k + g + w])
        if paso > esc[0]:
            margen = np.median(S5[k - w:k]) - np.percentile(S5[k + g:tope], 90)  # que no vuelva a subir
            esc = (float(paso), k, float(margen))
    paso, k, margen = esc
    if k is not None and paso >= 15 and margen >= 15:
        return float(f[k]), True, paso, fin, ref
    return fin, False, float(caida), fin, ref


def bits_reales(ruta, bits):
    """Para archivos de 24 bits: ¿los 8 bits de abajo están vacíos (24 bits falsos)?"""
    if bits <= 16:
        return bits
    try:
        x = decodificar(ruta, canales=2, dur=120, fmt='s32le', inicio=30)
        if len(x) == 0:
            x = decodificar(ruta, canales=2, dur=120, fmt='s32le')
        x = x[x != 0]
        if len(x) == 0:
            return bits
        for b in (16, 20):
            if np.all((x & ((1 << (32 - b)) - 1)) == 0):
                return b
    except Exception:
        pass
    return bits


def calidad_por_corte(corte, brusco, sr):
    """Bitrate equivalente (kbps) por la frecuencia de corte. None = sin corte (completo)."""
    lim = min(sr / 2, 22050) if sr else 22050
    if not brusco and corte >= min(20500, lim - 800):
        return None
    if brusco and corte >= 21300:
        return None
    if not brusco and corte >= 19000:
        return None  # se apaga poco a poco: es la mezcla, no un codificador
    return round(interp(TABLA_CORTE, corte))


def analizar(ruta):
    info = probe(ruta)
    if not info['sr']:
        raise Fallo('unreadable')
    sr = info['sr']
    f, S = espectro_medio(ruta, sr)
    corte, brusco, caida, fin, ref = buscar_corte(f, S)
    sin_perdida = es_sin_perdida(info['codec'])
    eq = calidad_por_corte(corte, brusco, sr)
    bits = bits_reales(ruta, info['bits']) if sin_perdida else info['bits']
    st = stream_conocido(info, corte, brusco)
    dec = info['kbps']
    notas = []
    if st:
        eq = st[1]
        # El corte lo pone el servicio en todos sus temas: no indica un archivo malo
        codigo, nivel = 'stream', ('ok' if st[0] == '256' and not sin_perdida else 'warn')
        if sin_perdida:
            notas.append(['stream_as_lossless'])
    elif sin_perdida:
        if eq is None:
            codigo, nivel = 'ok', 'ok'
        elif not brusco:
            codigo, nivel = 'no_highs', 'warn'
        elif eq >= 300:
            codigo, nivel = 'maybe_320', 'warn'
        else:
            codigo, nivel = 'fake', 'bad'
        # Alta resolución falsa: el sonido acaba donde acabaría un archivo de 44,1 o 48 kHz.
        # Un corte más arriba (p. ej. a 45 kHz) es el filtro normal de una grabación de 96 kHz.
        tope = corte if brusco else fin
        if sr > 48000 and tope <= 24500:
            notas.append(['fake_hires', sr, round(tope)])
            if codigo == 'ok':
                codigo, nivel = 'fake_hires', 'warn'
        if info['bits'] > 16 and bits < info['bits']:
            notas.append(['fake_bits', info['bits'], bits])
    else:
        if eq is None or (dec and eq >= dec * 0.9) or eq >= 300:
            codigo, nivel = 'ok', 'ok'
        elif dec and eq < dec * 0.75:
            codigo, nivel = 'inflated', 'bad'
        else:
            codigo, nivel = 'below', 'warn'
        if brusco and info['codec'] == 'aac' and STREAMS[0][0] <= corte <= STREAMS[0][1]:
            notas.append(['maybe_stream'])
    return {'type': 'analysis', 'code': codigo, 'level': nivel, 'codec': info['codec'], 'sr': sr,
            'bits': info['bits'], 'real_bits': bits, 'kbps': dec, 'duration': round(info['duracion'], 1),
            'lossless': sin_perdida, 'cutoff': round(corte), 'sharp': brusco, 'drop_db': round(caida, 1),
            'highs': round(corte if brusco else fin), 'eq_kbps': eq, 'notes': notas}


# ---------------------------------------------------------------- comparación
BANDAS = [('lows', 20, 250), ('mids', 250, 6000), ('highs', 6000, 12000),
          ('upper', 12000, 16000), ('air', 16000, 20000)]


def alinear(o, c, sr):
    """Desfase (muestras) de c respecto a o, por correlación cruzada en un tramo central."""
    mo = o.mean(axis=1); mc = c.mean(axis=1)
    L = min(len(mo), len(mc))
    t = min(L // 2, sr * 20)
    ini = max(0, L // 3 - t // 2)
    a = mo[ini:ini + t]; b = mc[ini:ini + t]
    n = 1 << int(np.ceil(np.log2(len(a) + len(b))))
    X = np.fft.irfft(np.fft.rfft(b, n) * np.conj(np.fft.rfft(a, n)), n)
    maxlag = int(sr * 1.0)
    cand = np.concatenate([X[:maxlag], X[-maxlag:]])
    i = int(np.argmax(cand))
    return i if i < maxlag else i - 2 * maxlag


def comparar(ruta_o, ruta_c, ancla=True):
    io = probe(ruta_o); ic = probe(ruta_c)
    if not io['sr'] or not ic['sr']:
        raise Fallo('unreadable')
    if max(io['duracion'], ic['duracion']) > 20 * 60:
        raise Fallo('too_long')  # la comparación carga los dos temas enteros en memoria
    sr = min(ic['sr'], 48000)
    o = decodificar(ruta_o, sr=sr).astype(np.float64)
    c = decodificar(ruta_c, sr=sr).astype(np.float64)
    lag = alinear(o, c, sr)
    if lag > 0:
        c = c[lag:]
    elif lag < 0:
        o = o[-lag:]
    L = min(len(o), len(c))
    o = o[:L]; c = c[:L]
    if L < sr:
        raise Fallo('too_short')
    g = float(np.sum(o * c) / max(np.sum(o * o), 1e-20))
    nivel_db = 20 * np.log10(max(abs(g), 1e-9))
    parecido = float(np.sum(o * c) / np.sqrt(np.sum(o * o) * np.sum(c * c) + 1e-20))

    if parecido < 0.5 or g <= 0:
        raise Fallo('different')
    m = medir(o, c / g, sr)
    f = m['f']

    bandas = []
    for nombre, lo, hi in BANDAS:
        mb = (f >= lo) & (f < hi)
        if not mb.any() or lo >= sr / 2:
            continue
        eo, ec, er = m['Eo'][mb].sum(), m['Ec'][mb].sum(), m['Er'][mb].sum()
        if eo < 1e-9 * m['Eo'].sum():
            bandas.append({'band': nombre, 'empty': True})
            continue
        cambio, snr = _db(ec, eo), _db(eo, er)
        # Umbrales medidos: un 320 da ~33-40 dB en graves y ~15-20 en agudos; un 128, ~20 y ~4-7
        bien, justo = (28, 20) if lo < 2000 else (13, 8)
        nivel = 'cut' if cambio <= -12 else 'great' if snr >= bien else 'less' if snr >= justo else 'much_less'
        bandas.append({'band': nombre, 'level': nivel, 'snr_db': round(snr, 1), 'change_db': round(cambio, 1)})

    snr16, snr_lat = m['snr16'], m['snr_lat']

    # Referencia: un MP3 320 hecho ahora mismo desde el mismo original (lo mejor que puede dar un 320)
    ref = medir_ancla(ruta_o, o, sr) if ancla else None
    if ref is None:
        delta = 0.0 if snr16 >= 30 else snr16 - 30
        delta_lat = 0.0
    else:
        delta = snr16 - ref['snr16']
        delta_lat = snr_lat - ref['snr_lat']
    if snr16 >= 60:  # copia prácticamente exacta (WAV/FLAC)
        eq, punt = None, 100
    else:
        eq = round(interp(TABLA_DELTA, delta)) if delta < -1.0 else 320  # hasta 1 dB se considera igual que un 320
        punt = int(round(min(100, eq / 320 * 100)))
    eq_lat = None if snr16 >= 60 else (round(interp(TABLA_DELTA, delta_lat)) if delta_lat < 0 else 320)
    notas = []
    if eq is not None and eq_lat is not None and eq_lat < eq - 50 and eq_lat < 230:
        notas.append(['stereo', eq_lat])
    if abs(nivel_db) >= 0.5:
        notas.append(['volume', round(nivel_db, 1)])
    if eq is None:
        codigo, nivel = 'exact', 'ok'
    elif delta >= -1.0:
        codigo, nivel = 'same', 'ok'
    elif eq >= 280:
        codigo, nivel = 'almost', 'ok'
    elif eq >= 230:
        codigo, nivel = 'slight', 'ok'
    elif eq >= 170:
        codigo, nivel = 'some', 'warn'
    else:
        codigo, nivel = 'much', 'bad'
    return {'type': 'comparison', 'code': codigo, 'level': nivel, 'eq_kbps': eq, 'stereo_kbps': eq_lat,
            'bands': bandas, 'notes': notas, 'noise_db': round(snr16, 1),
            'ref_noise_db': None if ref is None else round(ref['snr16'], 1),
            'volume_db': round(nivel_db, 2), 'offset_ms': round(lag / sr * 1000, 1), 'seconds': round(L / sr, 1)}


def _db(a, b):
    return float(10 * np.log10((a + 1e-20) / (b + 1e-20)))


def medir(o, c, sr):
    """Compara dos señales ya alineadas. Se mide sobre el centro (L+R) y, aparte, el lateral (L-R):
    así los trucos estéreo de AAC no hunden la nota del centro, que es lo que más se oye."""
    N = 2048
    n = (min(len(o), len(c)) // N) * N
    v = np.hanning(N)
    f = np.fft.rfftfreq(N, 1 / sr)
    m16 = (f >= 20) & (f < 16000)
    Eo = np.zeros(len(f)); Ec = np.zeros(len(f)); Er = np.zeros(len(f))
    lo = lr = 0.0
    for parte in ('centro', 'lateral'):
        if parte == 'centro':
            so = (o[:n, 0] + o[:n, 1]) / 2; sc = (c[:n, 0] + c[:n, 1]) / 2
        else:
            so = (o[:n, 0] - o[:n, 1]) / 2; sc = (c[:n, 0] - c[:n, 1]) / 2
        To = so.reshape(-1, N); Tc = sc.reshape(-1, N)
        for i in range(0, len(To), 512):
            Fo = np.fft.rfft(To[i:i + 512] * v, axis=1)
            Fc = np.fft.rfft(Tc[i:i + 512] * v, axis=1)
            if parte == 'centro':
                Eo += np.sum(np.abs(Fo) ** 2, axis=0)
                Ec += np.sum(np.abs(Fc) ** 2, axis=0)
                Er += np.sum(np.abs(Fc - Fo) ** 2, axis=0)
            else:
                lo += float(np.sum(np.abs(Fo[:, m16]) ** 2))
                lr += float(np.sum(np.abs(Fc[:, m16] - Fo[:, m16]) ** 2))
    return {'f': f, 'Eo': Eo, 'Ec': Ec, 'Er': Er,
            'snr16': _db(Eo[m16].sum(), Er[m16].sum()), 'snr_lat': _db(lo, lr)}


def medir_ancla(ruta_o, o, sr):
    """Medidas de un MP3 320 de LAME hecho desde el original (o: original ya decodificado)."""
    # Nivel 7: el ffmpeg que se reparte lleva LAME 4.1 beta, que por defecto da ~2-5 dB menos que el LAME 4.0
    # con el que se calibró TABLA_DELTA. Con el 7 coinciden (30 parejas: máx. 8 kbps). Si se cambia de ffmpeg, repetir la medida.
    fd, tmp = tempfile.mkstemp(suffix='.mp3', prefix='ac-ref-'); os.close(fd)
    try:
        r = subprocess.run([FFMPEG, '-v', 'error', '-nostdin', '-y', '-i', ruta_o, '-map', '0:a:0', '-ac', '2',
                            '-ar', str(sr), '-c:a', 'libmp3lame', '-b:a', '320k', '-compression_level', '7', tmp],
                           capture_output=True, creationflags=SIN_VENTANA)
        if r.returncode != 0:
            return None
        a = decodificar(tmp, sr=sr).astype(np.float64)
        ob = o
        lag = alinear(ob, a, sr)
        if lag > 0:
            a = a[lag:]
        elif lag < 0:
            ob = ob[-lag:]
        n = min(len(ob), len(a))
        return medir(ob[:n], a[:n], sr)
    except Exception:
        return None
    finally:
        try:
            os.remove(tmp)
        except OSError:
            pass


# ---------------------------------------------------------------- escuchar y ver
def _paleta():
    filas = []
    for i in range(256):
        t = i / 255
        c = colorsys.hls_to_rgb((225 - t * 185) / 360, 0.08 + t * 0.56, 0.6 + t * 0.3) if i > 8 else (.051, .051, .075)
        filas.append(bytes(round(k * 255) for k in c))
    return b''.join(filas)


def _png(ruta, img):
    """PNG con paleta de una matriz de 8 bits (fila 0 = arriba)."""
    def trozo(tipo, d):
        return struct.pack('>I', len(d)) + tipo + d + struct.pack('>I', zlib.crc32(tipo + d))
    h, w = img.shape
    filas = np.zeros((h, w + 1), np.uint8); filas[:, 1:] = img
    with open(ruta, 'wb') as fh:
        fh.write(b'\x89PNG\r\n\x1a\n' + trozo(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 3, 0, 0, 0)) +
                 trozo(b'PLTE', _paleta()) + trozo(b'IDAT', zlib.compress(filas.tobytes(), 6)) + trozo(b'IEND', b''))


def _datos_wav(ruta):
    with open(ruta, 'rb') as fh:
        fh.seek(12)
        while True:
            cab = fh.read(8)
            if len(cab) < 8:
                raise Fallo('unreadable')
            n = struct.unpack('<I', cab[4:])[0]
            if cab[:4] == b'data':
                ini = fh.tell(); break
            fh.seek(n + n % 2, 1)
    n = min(n, os.path.getsize(ruta) - ini)
    return np.memmap(ruta, dtype='<i2', mode='r', offset=ini, shape=(n // 4, 2))


def media(ruta, carpeta, ancho=1200, alto=512):
    """Prepara un WAV para escuchar y el espectro sin márgenes. La imagen sale de ese mismo WAV,
    así que cada columna corresponde exactamente al instante que suena."""
    info = probe(ruta)
    if not info['sr']:
        raise Fallo('unreadable')
    sr = min(info['sr'], 48000)
    wav = os.path.join(carpeta, 'audio.wav'); png = os.path.join(carpeta, 'spectrum.png')
    r = subprocess.run([FFMPEG, '-v', 'error', '-nostdin', '-y', '-i', ruta, '-map', '0:a:0', '-vn', '-ac', '2',
                        '-ar', str(sr), '-c:a', 'pcm_s16le', '-bitexact', wav],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, creationflags=SIN_VENTANA)
    if r.returncode != 0 and not (os.path.isfile(wav) and os.path.getsize(wav) > 1000):
        raise Fallo('unreadable')
    x = _datos_wav(wav); L = len(x); N = 2048; K = 4
    if L < N:
        raise Fallo('too_short')
    v = np.hanning(N).astype(np.float32); norma = (v.sum() / 2) ** 2 * 2
    centros = (np.arange(ancho * K) + 0.5) * L / (ancho * K)
    ini = np.clip(centros - N / 2, 0, L - N).astype(np.int64)
    P = np.empty((ancho, N // 2), np.float32)
    for c in range(0, ancho, 50):
        n = min(50, ancho - c)
        t = np.stack([x[i:i + N] for i in ini[c * K:(c + n) * K]]).astype(np.float32) / 32768
        q = np.sum(np.abs(np.fft.rfft(t * v[None, :, None], axis=1)) ** 2, axis=2)[:, :N // 2]
        P[c:c + n] = q.reshape(n, K, -1).mean(axis=1) / norma
    P = P.reshape(ancho, alto, -1).max(axis=2)
    db = 10 * np.log10(P + 1e-14)
    _png(png, (np.clip((db + 100) / 92, 0, 1) * 255).astype(np.uint8).T[::-1])
    return {'type': 'media', 'duration': L / sr, 'fmax': sr / 2}


# ---------------------------------------------------------------- principal
def emitir(d):
    sys.stdout.write(json.dumps(d, ensure_ascii=False) + '\n')
    sys.stdout.flush()


def main(argv):
    sys.stdout.reconfigure(encoding='utf-8')
    modos = {'analyze': (analizar, 1), 'compare': (comparar, 2), 'media': (media, 2)}
    if len(argv) < 2 or argv[1] not in modos or len(argv) != 2 + modos[argv[1]][1]:
        print(__doc__); return 2
    try:
        emitir(modos[argv[1]][0](*argv[2:]))
    except Fallo as e:
        emitir({'type': 'error', 'code': str(e)})
    except FileNotFoundError:
        emitir({'type': 'error', 'code': 'no_ffmpeg'})
    except Exception as e:
        emitir({'type': 'error', 'code': 'failed', 'detail': str(e)[-300:]})
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
