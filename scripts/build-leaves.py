# Texturas de folhagem a partir de folhas fotografadas (ambientCG LeafSet009, CC0): ramos com folhas reais, em tons
# claros quase neutros (a cor vem da árvore no jogo) e fundo transparente.
# Uso: python3 scripts/build-leaves.py <pasta LeafSet009 1K-PNG>  →  public/textures/plants/folhas.webp, folhasP.webp
import sys, math, random
from PIL import Image, ImageDraw, ImageEnhance, ImageOps
src = sys.argv[1]
col = Image.open(f'{src}/LeafSet009_1K-PNG_Color.png').convert('RGB'); op = Image.open(f'{src}/LeafSet009_1K-PNG_Opacity.png').convert('L')
W, H = col.size
# as 6 folhas do atlas (2 linhas x 3 colunas), recortadas pela transparência
leaves = []
for j in range(2):
    for i in range(3):
        box = (i * W // 3, j * H // 2, (i + 1) * W // 3, (j + 1) * H // 2)
        a = op.crop(box); bb = a.getbbox(); c = col.crop(box).crop(bb); a = a.crop(bb)
        g = ImageOps.autocontrast(c.convert('L'), cutoff=2)             # luminância com nervuras
        g = Image.eval(g, lambda v: int(105 + v * 150 / 255))          # claro com nervuras (a cor vem da instância)
        leaves.append(Image.merge('RGBA', (g, g, Image.eval(g, lambda v: max(0, v - 8)), a)))
def stamp(canvas, x, y, size, ang, rnd):
    lf = rnd.choice(leaves); s = size / max(lf.size); lf = lf.resize((max(2, int(lf.size[0] * s)), max(2, int(lf.size[1] * s))), Image.LANCZOS)
    lf = lf.rotate(ang, expand=True, resample=Image.BICUBIC)
    shade = rnd.uniform(0.68, 1.06); r, g, b, a = lf.split(); r, g, b = [Image.eval(ch, lambda v: min(255, int(v * shade))) for ch in (r, g, b)]
    lf = Image.merge('RGBA', (r, g, b, a)); canvas.alpha_composite(lf, (int(x - lf.size[0] / 2), int(y - lf.size[1] / 2)))
rnd = random.Random(5)
# 1. tufo radial (árvores comuns): ~130 folhas pequenas
A = Image.new('RGBA', (256, 256), (0, 0, 0, 0))
for k in range(130):
    a = rnd.random() * math.tau; d = math.sqrt(rnd.random()) * 100
    stamp(A, 128 + math.cos(a) * d, 128 + math.sin(a) * d, rnd.uniform(20, 32), -math.degrees(a) + rnd.uniform(-60, 60) - 90, rnd)
A.save('public/textures/plants/folhas.webp', lossless=True)
# 2. ramo (piloto / figueiras): galhos com folhas dos dois lados
B = Image.new('RGBA', (512, 512), (0, 0, 0, 0)); dr = ImageDraw.Draw(B)
def twig(x0, y0, a, L, depth):
    x1, y1 = x0 + math.cos(a) * L, y0 + math.sin(a) * L
    dr.line([(x0, y0), (x1, y1)], fill=(95, 85, 70, 255), width=max(1, int(depth * 1.4)))
    n = 5 + rnd.randint(0, 3)
    for i in range(n):
        t = 0.25 + i / n * 0.8; x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
        for side in (-1, 1):
            la = a + side * (0.7 + rnd.random() * 0.5); ln = rnd.uniform(24, 36)
            stamp(B, x + math.cos(la) * ln * 0.5, y + math.sin(la) * ln * 0.5, ln, -math.degrees(la) - 90, rnd)
    if depth > 1:
        for k in range(2): twig(x0 + (x1 - x0) * (0.4 + k * 0.3), y0 + (y1 - y0) * (0.4 + k * 0.3), a + (0.6 if k else -0.6) + (rnd.random() - 0.5) * 0.3, L * 0.55, depth - 1)
for i in range(6): twig(256, 470, -math.pi / 2 + (i - 2.5) * 0.42 + (rnd.random() - 0.5) * 0.2, 170 + rnd.random() * 60, 3)
B.save('public/textures/plants/folhasP.webp', lossless=True)
print('ok', A.size, B.size)
