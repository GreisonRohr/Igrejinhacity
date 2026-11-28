# leitura da ortofoto 0,2 m/px em coordenadas do jogo e medição de sombra por raios
import os, json, gzip, base64, math, numpy as np, tifffile
ROOT = '/home/user/Igrejinhacity/'
G = os.environ.get('ORTO_DIR', 'data/raw/orto/')   # o2016.tif + o2016.tfw (não versionados)
src = open(ROOT + 'scripts/build-ortho.py').read()
exec(src[src.index('# mesma projeção'):src.index('tf = tifffile')])
A, _, _, E, E0, N0 = [float(v) for v in open(G + 'o2016.tfw').read().split()]
tf = tifffile.TiffFile(G + 'o2016.tif'); page = tf.pages[0]
IH, IW = page.shape[0], page.shape[1]; TW, TH = page.tilewidth, page.tilelength
tiles_x = (IW + TW - 1) // TW; fh = tf.filehandle; cache = {}
exec(src[src.index('def tile('):src.index('CHm =')])
def load(name):
    return json.loads(gzip.decompress(base64.b64decode(json.load(open(ROOT + 'public/data/' + name))['gzip_base64'])))
def patch(x0, z0, x1, z1):
    """recorte em pixels + afim jogo→pixel local"""
    p00, p10, p01 = to_pix(x0, z0), to_pix(x1, z0), to_pix(x0, z1)
    ax = ((p10[0] - p00[0]) / (x1 - x0), (p01[0] - p00[0]) / (z1 - z0)); az = ((p10[1] - p00[1]) / (x1 - x0), (p01[1] - p00[1]) / (z1 - z0))
    cs = [p00, p10, p01, to_pix(x1, z1)]
    u0, v0 = int(min(c[0] for c in cs)) - 2, int(min(c[1] for c in cs)) - 2; u1, v1 = int(max(c[0] for c in cs)) + 3, int(max(c[1] for c in cs)) + 3
    if u1 <= 0 or v1 <= 0 or u0 >= IW or v0 >= IH: return None
    im = region(u0, v0, u1 - u0, v1 - v0)[..., :3].astype(np.float32)
    def sample(X, Z):
        u = p00[0] + (X - x0) * ax[0] + (Z - z0) * ax[1] - u0; v = p00[1] + (X - x0) * az[0] + (Z - z0) * az[1] - v0
        ui = np.clip(u.astype(int), 0, im.shape[1] - 1); vi = np.clip(v.astype(int), 0, im.shape[0] - 1); return im[vi, ui]
    return sample
def inside(X, Z, p):
    """ponto no polígono (vetorizado)"""
    res = np.zeros(X.shape, bool); n = len(p)
    for i in range(n):
        ax_, az_ = p[i]; bx, bz = p[(i + 1) % n]
        c = ((az_ > Z) != (bz > Z)) & (X < (bx - ax_) * (Z - az_) / ((bz - az_) or 1e-9) + ax_); res ^= c
    return res
def rays(b, d, sample, maxL=70, step=0.2, thr=None):
    """comprimento da sombra a partir das arestas do lado da sombra, na direção d (unitário)"""
    p = b['p']; n = len(p); out = []
    starts = []
    for i in range(n):
        a, c = p[i], p[(i + 1) % n]; ex, ez = c[0] - a[0], c[1] - a[1]; L = math.hypot(ex, ez)
        if L < 1: continue
        for t in np.arange(0.5, L - 0.49, 1.0): starts.append((a[0] + ex * t / L, a[1] + ez * t / L))
    if not starts: return []
    S = np.array(starts); s = np.arange(0, maxL, step)
    X = S[:, :1] + d[0] * s[None, :]; Z = S[:, 1:] + d[1] * s[None, :]
    ins = inside(X, Z, p)
    rgb = sample(X, Z); Y = rgb @ np.array([0.3, 0.59, 0.11])
    dark = Y < thr
    for k in range(len(S)):
        o = np.where(~ins[k])[0]
        if not len(o) or o[0] > 3: continue          # o raio entra no prédio (aresta do lado errado)
        i0 = o[0]; row = dark[k, i0:]
        # começo: até 1,2 m de folga (planta deslocada); fim: 0,8 m seguidos de claro
        st = np.where(row[:7])[0]
        if not len(st): out.append(0.0); continue
        j = st[0]; gap = 0; last = j
        while j < len(row):
            if row[j]: last = j; gap = 0
            else:
                gap += 1
                if gap > 4: break
            j += 1
        out.append((last + 1) * step + i0 * step - 0)  # distância da aresta (inclui a folga)
    return out
