import sys; sys.path.insert(0, os.path.dirname(__file__)) if False else sys.path.insert(0, '.')
from sombra_lib import *
W = load('world.data.json'); GX = load('geoextra.data.json'); B = W['buildings']; fl = GX['floors']
import random; random.seed(1)
grp = {}
for i, b in enumerate(B):
    if math.hypot(*b['p'][0]) > 2500: continue
    f = fl[i]; key = min(f, 8) if f >= 2 else (1 if b['src'] == 'pref' and b['lv'] == 1 else None)
    if key is None: continue
    grp.setdefault(key, []).append(i)
for az in (190, 195, 200):
  a = math.radians(az); d = (math.cos(a), math.sin(a)); print('az', az)
  for key in sorted(grp):
    ids = grp[key][:]; random.shuffle(ids); vals = []
    for i in ids[:25]:
        b = B[i]; xs = [q[0] for q in b['p']]; zs = [q[1] for q in b['p']]
        sm = patch(min(xs) - 70, min(zs) - 70, max(xs) + 70, max(zs) + 70)
        if sm is None: continue
        r = rays(b, d, sm, thr=70)
        if len(r) >= 3: vals.append(np.percentile(r, 75))
    v = np.array(vals); print(' floors', key, 'n', len(v), 'median L', round(np.median(v), 1), 'IQR', np.round(np.percentile(v, [25, 75]), 1))
