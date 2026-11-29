# Altura dos prédios pelo Google Open Buildings 2.5D Temporal (2023, CC BY 4.0): raster de altura relativa ao
# terreno (0–100 m, resolução efetiva 4 m, pixel 0,5 m, UTM 22S). Para cada prédio do jogo: altura = percentil 65
# dos pixels dentro da planta onde há prédio (presença ≥ 0,5). Saída: data/alturas-obt.json  {índice: altura em dm}
# (só prédios com pixels suficientes). Consumido por scripts/build-geo-extra.mjs.
# Fonte: https://sites.research.google/gr/open-buildings/temporal  (gs://open-buildings-temporal-data/v1/geotiffs/
#        95194_2023_06_30/tile_RmpsFs_tQwc.tif e tile_R32dslr6hvc.tif — baixar antes, ~625 MB, não versionados)
# Uso: python3 scripts/build-alturas.py <tile1.tif> [tile2.tif ...]
import sys, os, json, gzip, base64, math
import numpy as np, tifffile

src = open('scripts/build-ortho.py').read()   # rodar da raiz do projeto
exec(src[src.index('# mesma projeção'):src.index('def to_pix')])   # to_latlon, utm (mesma projeção do jogo)
load = lambda n: json.loads(gzip.decompress(base64.b64decode(json.load(open('public/data/' + n))['gzip_base64'])))
B = load('world.data.json')['buildings']

class Tile:
    def __init__(self, path):
        self.tf = tifffile.TiffFile(path); self.pages = self.tf.pages
        p = self.pages[0]; tags = p.tags
        sc = tags['ModelPixelScaleTag'].value; tp = tags['ModelTiepointTag'].value
        self.x0, self.y0, self.res = tp[3] - tp[0] * sc[0], tp[4] + tp[1] * sc[1], sc[0]
        self.planar = p.planarconfig == 2 and p.ndim == 3          # bandas em planos separados (3, H, W)
        self.H, self.W = (p.shape[1], p.shape[2]) if self.planar else (p.shape[0], p.shape[1])
        self.TW, self.TH = p.tilewidth, p.tilelength; self.nbands = p.shape[0] if self.planar else 1
        self.ntx = (self.W + self.TW - 1) // self.TW; self.nt = self.ntx * ((self.H + self.TH - 1) // self.TH)
        self.cache = {}
    def has(self, e, n): return self.x0 <= e < self.x0 + self.W * self.res and self.y0 - self.H * self.res < n <= self.y0
    def px(self, e, n, band):
        c = int((e - self.x0) / self.res); r = int((self.y0 - n) / self.res)
        if not (0 <= c < self.W and 0 <= r < self.H): return None
        i = band * self.nt + (r // self.TH) * self.ntx + c // self.TW
        if i not in self.cache:
            p = self.pages[0]; fh = self.tf.filehandle; fh.seek(p.dataoffsets[i])
            t = np.asarray(p.decode(fh.read(p.databytecounts[i]), i, jpegtables=p.jpegtables)[0]).reshape(self.TH, self.TW)
            if len(self.cache) > 3000: self.cache.clear()
            self.cache[i] = t
        return self.cache[i][r % self.TH, c % self.TW]

tiles = [Tile(p) for p in sys.argv[1:]]
t0 = tiles[0]; print('bandas', t0.nbands, 'planar', t0.planar, 'pixel', t0.res, 'tile', t0.TW, t0.TH, 'dtype', t0.pages[0].dtype)
BAND_H, BAND_P = 1, 2   # building_fractional_count, building_height, building_presence (ordem do manifesto)

def inside(x, z, p):
    c = False; n = len(p)
    for i in range(n):
        ax, az = p[i]; bx, bz = p[(i + 1) % n]
        if (az > z) != (bz > z) and x < (bx - ax) * (z - az) / (bz - az) + ax: c = not c
    return c

out = {}; stats = []
for i, b in enumerate(B):
    p = b['p']; xs = [q[0] for q in p]; zs = [q[1] for q in p]
    if max(abs(min(xs)), abs(max(xs)), abs(min(zs)), abs(max(zs))) > 6000: continue
    # amostra a planta a cada 1 m (pixel efetivo é 4 m: não vale mais denso)
    hs = []
    for x in np.arange(min(xs) + 0.5, max(xs), 1.0):
        for z in np.arange(min(zs) + 0.5, max(zs), 1.0):
            if not inside(x, z, p): continue
            e, n = utm(*to_latlon(x, z))
            T = next((t for t in tiles if t.has(e, n)), None)
            if T is None: continue
            pr = T.px(e, n, BAND_P)
            if pr is None or pr < 0.5: continue
            hs.append(float(T.px(e, n, BAND_H)))
    if len(hs) >= 4:
        h = float(np.percentile(hs, 65)); out[i] = round(h * 10); stats.append(h)
    if i % 3000 == 0: print(i, len(out))
json.dump(out, open('data/alturas-obt.json', 'w'), separators=(',', ':'))
s = np.array(stats); print('prédios com altura', len(out), 'de', len(B), '| percentis 10/50/90/99', np.round(np.percentile(s, [10, 50, 90, 99]), 1))
