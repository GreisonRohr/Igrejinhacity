# Mede na imagem aérea original da Prefeitura (GEO Igrejinha 2016, 0,2 m/px) a faixa de vegetação entre as duas pistas
# de uma avenida, onde a seção oficial não prevê canteiro (ex.: floreira da Castelo Branco ao sul da João Corrêa).
# Entrada: data/canteiros-foto-cand.json (raios escritos pelo scripts/build-piloto.mjs: origem no eixo de uma pista,
# direção até a outra, t = distância entre os eixos). Saída: data/canteiros-foto.json  {chave: [início, fim] | null}
# (distâncias ao longo do raio, em metros). Depois rodar o build-piloto de novo.
# Uso: python3 scripts/build-canteiros-foto.py <imagem.tif> <arquivo.tfw>
# Requer: pip install tifffile imagecodecs numpy pillow
import sys, json, math, os
import numpy as np, tifffile

tif, tfw = sys.argv[1], sys.argv[2]
src = open(os.path.join(os.path.dirname(__file__), 'build-ortho.py')).read()
exec(src[src.index('# mesma projeção'):src.index('tf = tifffile')])          # to_pix (mesma projeção do jogo)
A, _, _, E, E0, N0 = [float(v) for v in open(tfw).read().split()]
tf = tifffile.TiffFile(tif); page = tf.pages[0]
IH, IW = page.shape[0], page.shape[1]; TW, TH = page.tilewidth, page.tilelength
tiles_x = (IW + TW - 1) // TW; fh = tf.filehandle; cache = {}
exec(src[src.index('def tile('):src.index('CHm =')])                         # tile(), region()

def px(x, z):
    u, v = to_pix(x, z); u, v = int(u), int(v)
    if not (0 <= u < IW and 0 <= v < IH): return None
    t = tile(u // TW, v // TH); return t[v % TH, u % TW]

STEP, GAP = 0.1, 0.6       # passo ao longo do raio; buraco máximo dentro da faixa (tronco, falha)
def veg(p):                # vegetação: verde em excesso (2G−R−B) — asfalto e concreto são cinzas
    if p is None: return False
    r, g, b = int(p[0]), int(p[1]), int(p[2]); return 2 * g - r - b > 14 and g >= b

out = {}
cands = json.load(open('data/canteiros-foto-cand.json'))
old = json.load(open('data/canteiros-foto.json')) if os.path.exists('data/canteiros-foto.json') else {}
for c in cands:
    t = c['t']; s = np.arange(1.5, t - 1.5 + 1e-6, STEP)
    v = np.array([veg(px(c['x'] + c['dx'] * q, c['z'] + c['dz'] * q)) for q in s])
    # fecha buracos curtos e pega a faixa mais larga
    best, a0, last = None, None, None
    for q, on in zip(s, v):
        if on:
            if a0 is None or q - last > GAP:
                if a0 is not None and (best is None or last - a0 > best[1] - best[0]): best = [a0, last]
                a0 = q
            last = q
    if a0 is not None and (best is None or last - a0 > best[1] - best[0]): best = [a0, last]
    # só vale se estiver no meio do vão (não é copa de árvore da calçada sobre a pista) e não ocupar o vão todo
    if best and (abs((best[0] + best[1]) / 2 - t / 2) > 0.2 * t or best[1] - best[0] > 0.4 * t): best = None
    out[c['k']] = [round(best[0], 2), round(best[1] + STEP, 2)] if best else None
old.update(out)
json.dump(old, open('data/canteiros-foto.json', 'w'), separators=(',', ':'))
print(len(out), 'raios medidos;', sum(1 for v in out.values() if v), 'com canteiro')
