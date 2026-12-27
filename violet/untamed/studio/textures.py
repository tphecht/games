"""Paints the pictures for ground, bark and leaves:  python3 textures.py  writes ../tex/*.webp"""
import os, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

here = os.path.dirname(os.path.abspath(__file__)); out = here + '/../tex/'; R = random.Random(5); N = np.random.default_rng(5)


def noise(n, cells, octaves=5, fall=.5):
    """Soft noise that repeats at its edges."""
    s = np.zeros((n, n)); a = 1; t = 0
    for o in range(octaves):
        c = cells * 2 ** o
        if c > n: break
        g = N.random((c, c)); s += a * nd.zoom(np.pad(g, 2, mode='wrap'), n / c, order=3, mode='wrap')[int(2 * n / c):int(2 * n / c) + n, int(2 * n / c):int(2 * n / c) + n]; t += a; a *= fall
    return s / t


def unit(a): a = a - a.min(); return a / a.max()


def strokes(n, count, length, width, tones, angle=None, base=0.):
    """Many small lines that wrap around the edges, later ones on top and lighter."""
    k = 2; im = Image.new('L', (n * k, n * k), int(base * 255)); d = ImageDraw.Draw(im)
    for i in range(count):
        x, y = R.random() * n * k, R.random() * n * k; a = R.random() * math.tau if angle is None else R.gauss(*angle); l = R.uniform(*length) * k; b = R.uniform(-.5, .5); t = tones[0] + (tones[1] - tones[0]) * (i / count) ** .8 * R.uniform(.7, 1.15); w = max(1, round(R.uniform(*width) * k))
        pts = [(x + math.cos(a + b * s) * l * s, y + math.sin(a + b * s) * l * s) for s in (0, .33, .66, 1)]
        for ox in (-n * k, 0, n * k):
            for oy in (-n * k, 0, n * k):
                q = [(px + ox, py + oy) for px, py in pts]
                if any(-60 < px < n * k + 60 and -60 < py < n * k + 60 for px, py in q): d.line(q, fill=int(np.clip(t, 0, 1) * 255), width=w)
    return np.asarray(im.resize((n, n), Image.LANCZOS)) / 255.


def pebbles(n, count, size):
    h = np.zeros((n, n))
    for _ in range(count):
        x, y, r, e, a, t = R.random() * n, R.random() * n, R.uniform(*size), R.uniform(.6, 1), R.random() * 3.14, R.uniform(.35, .9); w = int(r) + 2; o = np.arange(-w, w + 1); ix, iy = (int(x) + o) % n, (int(y) + o) % n
        dx, dy = np.meshgrid(o - x % 1, o - y % 1); u = dx * math.cos(a) + dy * math.sin(a); v = (-dx * math.sin(a) + dy * math.cos(a)) / e; q = 1 - (u * u + v * v) / r / r; lit = np.sqrt(np.clip(q, 0, 1)) * .5 + .5 - (dx + dy) / r * .18; at = np.ix_(iy, ix); h[at] = np.where(q > 0, t * lit, h[at])
    return h


def ground():
    n = 512; g = strokes(n, 26000, (9, 26), (.5, 1.4), (.08, .85)) * (.65 + .7 * noise(n, 6)); g = unit(g) ** .9
    lit = strokes(n, 9000, (6, 22), (.5, 1.2), (.15, .8), base=.18) * .8 + noise(n, 24, 4) * .35; lit = unit(lit)
    r = unit(np.abs(noise(n, 4, 7, .55) - .5)) ** .55; r = r * .55 + unit(noise(n, 8, 6, .65)) * .5; gx = nd.sobel(r, 1, mode='wrap') + nd.sobel(r, 0, mode='wrap'); r = np.clip(.5 + gx * 1.6 + (r - r.mean()) * .8, 0, 1)
    p = pebbles(n, 1300, (3, 15)); base = noise(n, 40, 4) * .6; p = np.where(p > 0, p, base * .6)
    Image.fromarray((np.concatenate([g, lit, r, np.clip(p, 0, 1)]) * 255).astype(np.uint8)).save(out + 'ground.webp', quality=82, method=6)


def bark():
    n = 256; a = unit(nd.zoom(noise(64, 16, 3), (4, 4), order=1)); ridges = np.abs(np.sin((np.linspace(0, 1, n)[None] * 10 + noise(n, 3, 4) * 3) * math.pi)) ** .6; gaps = unit(noise(n, 10, 4)); g = np.clip(ridges * (.4 + .8 * gaps), 0, 1); con = np.stack([.105 + g * .30, .09 + g * .255, .08 + g * .215], -1)
    w = .74 + .14 * noise(n, 6, 5); asp = np.stack([w * .98, w * .96, w * .86], -1); im = Image.fromarray((np.clip(asp, 0, 1) * 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    for _ in range(46): x, y, l = R.random() * n, R.random() * n, R.uniform(5, 40); [d.line([(x + o, y), (x + o + l * .5, y - R.random() * 2), (x + o + l, y + R.random() * 2)], fill=(44, 40, 36), width=R.choice((1, 1, 2, 3))) for o in (-n, 0)]
    for _ in range(4): x, y = R.random() * n, R.random() * n; d.ellipse([x - 8, y - 5, x + 8, y + 5], fill=(38, 33, 30))
    Image.fromarray(np.concatenate([(np.clip(con, 0, 1) * 255).astype(np.uint8), np.asarray(im)], 1)).save(out + 'bark.webp', quality=84, method=6)


C, K = 512, 2   # one picture in the sheet, and how much larger it is painted


def cell(): im = Image.new('RGBA', (C * K, C * K)); return im, ImageDraw.Draw(im)
def shade(c, t): return tuple(int(np.clip(v * t, 0, 255)) for v in c) + (255,)


def bough(c, thick, droop):
    """A branch seen from above: the stem at the left, twigs to both sides, needles along every twig."""
    im, d = cell(); S = C * K; y0 = S / 2
    def needles(x, y, a, l, t):
        for i in range(int(l / 5)):
            s = i / (l / 5); px, py = x + math.cos(a) * l * s, y + math.sin(a) * l * s
            for sd in (-1, 1): b = a + sd * R.uniform(.5, .95); q = R.uniform(.7, 1.2) * thick * (1 - s * .4); d.line([(px, py), (px + math.cos(b) * q, py + math.sin(b) * q)], fill=shade(c, t * R.uniform(.65, 1.25) * (.75 + .45 * s)), width=5)
    for i in range(34):
        s = i / 33; x = S * (.03 + .90 * s); w = S * .46 * (math.sin(math.pi * min(1, .16 + s * .90)) ** .8) * R.uniform(.8, 1.08)
        for sd in (-1, 1):
            a = sd * (1.05 - .5 * s) + R.uniform(-.1, .1); l = w * .92; d.line([(x, y0), (x + math.cos(a) * l, y0 + math.sin(a) * l)], fill=shade((74, 54, 38), .9), width=5); needles(x, y0, a, l, R.uniform(.7, 1.1))
            for j in range(3): t = .3 + j * .23; needles(x + math.cos(a) * l * t, y0 + math.sin(a) * l * t, a - sd * R.uniform(.3, .6), l * .34, R.uniform(.8, 1.2))
    d.line([(0, y0), (S * .9, y0)], fill=(70, 50, 36, 255), width=12); needles(S * .85, y0, 0, S * .13, 1.1); return im


def leaves(c, count, r, round_=True):
    im, d = cell(); S = C * K
    for i in range(count):
        a, q = R.random() * math.tau, R.random() ** .6 * S * .44; x, y = S / 2 + math.cos(a) * q, S / 2 + math.sin(a) * q * .92; t = .45 + .75 * i / count; s = R.uniform(.7, 1.2) * r; b = R.random() * math.tau; f = shade(c, t * R.uniform(.8, 1.2))
        if i % 9 == 0: d.line([(S / 2, S / 2), (x, y)], fill=(60, 48, 38, 255), width=4)
        w = s * R.uniform(.45, 1); pts = [(x + math.cos(b) * s * math.cos(k / 8 * math.tau) - math.sin(b) * w * math.sin(k / 8 * math.tau), y + math.sin(b) * s * math.cos(k / 8 * math.tau) + math.cos(b) * w * math.sin(k / 8 * math.tau)) for k in range(8)]; d.polygon(pts, fill=f)
    return im


def blades(c, count, high, tip=None, wide=9, lean=.35, extra=None):
    im, d = cell(); S = C * K
    for i in range(count):
        x = S * (.5 + R.gauss(0, .17)); h = S * high * R.uniform(.45, 1); b = (x / S - .5) * 1.1 + R.gauss(0, lean) ; w = wide * R.uniform(.7, 1.3); L, Q = [], []; n = 7; t = .55 + .6 * i / count
        for k in range(n + 1): s = k / n; px = x + b * h * .75 * s * s; py = S - h * (s - .10 * abs(b) * s * s); ww = w * (1 - s) ** .7; L.append((px - ww, py)); Q.append((px + ww, py))
        for k in range(n): d.polygon([L[k], Q[k], Q[k + 1], L[k + 1]], fill=shade(c if not tip else tuple(c[j] + (tip[j] - c[j]) * (k / n) for j in range(3)), t * (.45 + .65 * k / n)))
        if extra and i % extra[1] == 0: extra[0](d, *((L[-1][0] + Q[-1][0]) / 2, L[-1][1]), t)
    return im


def seed(d, x, y, t):
    for j in range(16): q = x + R.uniform(-9, 9); d.ellipse([q - 7, y + j * 7 - 8, q + 7, y + j * 7 + 8], fill=shade((206, 178, 120), t * R.uniform(.8, 1.1)))
def bloom(d, x, y, t):
    c = R.choice([(150, 110, 205), (238, 200, 80), (236, 236, 230), (214, 92, 70), (110, 140, 220)])
    for j in range(7): a = j / 7 * math.tau; d.ellipse([x + math.cos(a) * 17 - 13, y + math.sin(a) * 15 - 12, x + math.cos(a) * 17 + 13, y + math.sin(a) * 15 + 12], fill=shade(c, R.uniform(.85, 1.1)))
    d.ellipse([x - 9, y - 9, x + 9, y + 9], fill=(230, 180, 60, 255))


def fern():
    im, d = cell(); S = C * K
    for i in range(9):
        b = (i - 4) / 4 * 1.05; h = S * R.uniform(.62, .9)
        for k in range(24):
            s = k / 24; x = S / 2 + b * h * .75 * s ** 1.3; y = S - h * (s - .45 * abs(b) * s * s); l = 95 * math.sin(math.pi * min(1, .12 + s * .9))
            for sd in (-1, 1): a = -math.pi / 2 + b * .8 + sd * 1.1; d.polygon([(x, y), (x + math.cos(a - .15) * l * .6, y + math.sin(a - .15) * l * .6), (x + math.cos(a) * l, y + math.sin(a) * l), (x + math.cos(a + .15) * l * .6, y + math.sin(a + .15) * l * .6)], fill=shade((96, 132, 62), (.6 + .5 * s) * R.uniform(.8, 1.15)))
    return im


def bleed(im):
    """Color runs out under the empty places, so that far away the edges do not turn dark."""
    a = np.asarray(im.resize((C, C), Image.LANCZOS)).astype(float); rgb, al = a[..., :3] * (a[..., 3:] / 255), a[..., 3] / 255; w = al.copy(); c = rgb.copy()
    for s in (2, 6, 20, 60): b = np.stack([nd.gaussian_filter(rgb[..., i], s) for i in range(3)], -1); bw = nd.gaussian_filter(al, s); m = np.clip(1 - w, 0, 1); c += b * m[..., None]; w += bw * m
    c = c / np.maximum(w, 1e-4)[..., None]; return np.concatenate([np.clip(c, 0, 255), a[..., 3:]], -1).astype(np.uint8)


def sheet():
    cells = [bough((62, 92, 56), 44, 0), bough((78, 108, 84), 30, 0), leaves((112, 146, 62), 620, 40), leaves((132, 146, 112), 900, 24), blades((92, 120, 52), 130, .95, (156, 164, 84)), blades((128, 126, 68), 90, .97, (196, 176, 110), extra=(seed, 5), wide=7), blades((86, 118, 54), 90, .85, (132, 156, 76), extra=(bloom, 7), wide=8), fern()]
    a = [bleed(c) for c in cells]; full = np.concatenate([np.concatenate(a[:4], 1), np.concatenate(a[4:], 1)], 0); Image.fromarray(full[..., :3]).save(out + 'leaves.webp', quality=80, method=6); Image.fromarray(full[..., 3]).save(out + 'leaves-cut.webp', quality=70, method=6); Image.fromarray(full).save('/tmp/leaves.png')


if __name__ == '__main__':
    from multiprocessing import Process
    jobs = [Process(target=f) for f in (ground, bark, sheet)]; [j.start() for j in jobs]; [j.join() for j in jobs]
