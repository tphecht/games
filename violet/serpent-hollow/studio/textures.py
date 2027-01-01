# Makes the surfaces of the house (tex/*.webp): color, and a second picture (-n) that says how the surface is shaped.
import numpy as np, sys, os
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, distance_transform_edt as edt
N = 512; R = np.random.default_rng(7); OUT = os.path.join(os.path.dirname(__file__), '..', 'tex')
def fbm(sx, sy=None, octaves=5, seed=0):
    r = np.random.default_rng(seed); sy = sy or sx; o = np.zeros((N, N)); a = 1
    for i in range(octaves):
        k = gf(r.standard_normal((N, N)), (max(.4, sy / 2 ** i), max(.4, sx / 2 ** i)), mode='wrap'); o += a * k / k.std(); a *= .55
    return (o - o.min()) / (o.max() - o.min())
def lerp(a, b, t): return np.array(a)[None, None] * (1 - t[..., None]) + np.array(b)[None, None] * t[..., None]
def save(name, col, h, k=3., q=80):
    if sys.argv[1:] and name not in sys.argv[1:]: return
    Image.fromarray((np.clip(col, 0, 1) * 255).astype('uint8')).save(f'{OUT}/{name}.webp', quality=q)
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k; l = 1 / np.sqrt(dx * dx + dy * dy + 1)
    Image.fromarray(((np.dstack([-dx * l, dy * l, l]) * .5 + .5) * 255).astype('uint8')).save(f'{OUT}/{name}-n.webp', quality=q)
def voronoi(pts, metric=1.0):
    y, x = np.mgrid[0:N, 0:N]; a = np.full((N, N), 1e9); b = a.copy(); idx = np.zeros((N, N), int)
    for i, (px, py) in enumerate(pts):
        dx = np.abs(x - px); dx = np.minimum(dx, N - dx); dy = np.abs(y - py); dy = np.minimum(dy, N - dy) * metric; d = np.hypot(dx, dy)
        b = np.where(d < a, a, np.minimum(b, d)); idx = np.where(d < a, i, idx); a = np.minimum(a, d)
    return a, b, idx
# The big surfaces are 1024 points wide
N = 1024
# stone wall: courses of uneven blocks, each one rough in its own way
def blocks(rows, gap, seed):
    r = np.random.default_rng(seed); idx = np.zeros((N, N), int); edge = np.zeros((N, N)); y0 = 0; hs = r.uniform(.75, 1.3, rows); hs = np.round(np.cumsum(hs) / hs.sum() * N).astype(int); k = 0
    Y, X = np.mgrid[0:N, 0:N]; Yw = (Y + (fbm(70, seed=seed + 1) - .5) * 26 + (fbm(12, seed=seed + 8) - .5) * 8) % N; Xw = (X + (fbm(70, seed=seed + 2) - .5) * 26 + (fbm(12, seed=seed + 9) - .5) * 8) % N
    for h1 in hs:
        n = r.integers(3, 6); ws = r.uniform(.55, 1.6, n); xs = np.round(np.cumsum(ws) / ws.sum() * N).astype(int); off = r.integers(0, N); x0 = 0; Xo = (Xw + off) % N
        for x1 in xs:
            m = (Yw >= y0) & (Yw < h1) & (Xo >= x0) & (Xo < x1); q = 34.; dx = np.minimum(Xo - x0, x1 - Xo); dy = np.minimum(Yw - y0, h1 - Yw); ax = np.clip(q - dx, 0, q); ay = np.clip(q - dy, 0, q); d = q - np.hypot(ax, ay); idx[m] = k; edge[m] = np.clip(d[m], 0, q); k += 1; x0 = x1
        y0 = h1
    return idx, np.clip((edge - 2) / gap, 0, 1), k
idx, e, k = blocks(7, 15, 3); R1 = np.random.default_rng(1); tone = R1.uniform(-.16, .14, k)[idx]; tint = R1.uniform(0, 1, k)[idx]; lay = R1.uniform(0, 6.28, k)[idx]
n = fbm(46, seed=4, octaves=7); f = fbm(7, seed=5, octaves=5); p = fbm(3, seed=15, octaves=2); pits = np.clip((p - .62) * 6, 0, 1); cr = np.abs(fbm(60, seed=16, octaves=6) - .5); cracks = np.clip(1 - cr / .008, 0, 1) * np.clip((fbm(90, seed=17) - .5) * 6, 0, 1)
strata = .5 + .5 * np.sin(np.mgrid[0:N, 0:N][0] * .10 + n * 22 + lay); face = np.sqrt(e); h = face * .9 + e * (n * .55 + f * .30 + strata * .05 - pits * .10 - cracks * .16) + (1 - e) * p * .16
c = lerp((.56, .56, .54), (.68, .60, .50), tint) * (1 + tone + (n - .5) * .55 + (f - .5) * .42 + (strata - .5) * .05 - pits * .16 - cracks * .35)[..., None]; rust = np.clip((fbm(64, seed=18) - .62) * 4, 0, 1); c = c * (1 - rust[..., None] * .35) + np.array((.58, .42, .26)) * rust[..., None] * .35
mort = np.array((.50, .47, .42)) * (.7 + .6 * p)[..., None]; c = mort * (1 - e[..., None]) + c * e[..., None]; c *= (.74 + .26 * np.clip(face * 1.25, 0, 1))[..., None]
moss = np.clip((fbm(100, seed=6) - .60) * 5, 0, 1) * np.clip(1.15 - e + (f - .5) * 1.2, 0, 1); c = c * (1 - moss[..., None] * .75) + lerp((.22, .26, .14), (.40, .44, .26), p) * moss[..., None] * .75; h += moss * p * .25; save('stone', c, gf(h, .9, mode='wrap'), 7, 84)
# flagstones, worn smooth in the middle
pts = [((i + .5 + R.uniform(-.28, .28)) * N / 4, (j + .5 + R.uniform(-.28, .28)) * N / 4) for i in range(4) for j in range(4)]; a, b, idx = voronoi(pts); w = (fbm(14, seed=19) - .5) * 22; gap = b - a + w; e = np.clip((gap - 3) / 13, 0, 1); tone = R.uniform(-.13, .11, 16)[idx]; tint = R.uniform(0, 1, 16)[idx]; n = fbm(50, seed=11, octaves=7); f = fbm(6, seed=12, octaves=4); p = fbm(2.4, seed=13, octaves=2); cr = np.abs(fbm(80, seed=20, octaves=6) - .5); cracks = np.clip(1 - cr / .005, 0, 1) * np.clip((fbm(90, seed=22) - .5) * 6, 0, 1); pits = np.clip((p - .64) * 6, 0, 1); h = np.sqrt(e) * .55 + e * (n * .36 + f * .14 - pits * .06 - cracks * .12) + (1 - e) * p * .14
c = lerp((.46, .44, .41), (.60, .52, .42), tint) * (1 + tone + (n - .5) * .55 + (f - .5) * .30 - pits * .14 - cracks * .4)[..., None]; dirt = np.array((.36, .32, .26)) * (.7 + .6 * p)[..., None]; c = dirt * (1 - e[..., None]) + c * e[..., None]; save('floor', c, gf(h, .9, mode='wrap'), 6, 84)
# planks: rings, fine fibers, knots, and a dark joint
Y, X = np.mgrid[0:N, 0:N]; W = 256; pl = X // W; r = np.random.default_rng(21); field = np.zeros((N, N)); fine = np.zeros((N, N)); knot = np.zeros((N, N))
for i in range(4):
    m = pl == i; u = (X % W) / W - .5; g = np.roll(fbm(26, 260, seed=30 + i), r.integers(0, N), 0); q = g * 1.5 + np.abs(u + r.uniform(-.3, .3)) * 1.1
    for j in range(r.integers(1, 3)):
        kx, ky = r.uniform(-.28, .28), r.integers(0, N); dy = (Y - ky + N // 2) % N - N // 2; d = np.hypot((u - kx) * W, dy * .45); q = q + np.exp(-(d / 34) ** 2) * 1.0; knot = np.maximum(knot, np.where(m, np.clip(1 - d / 15, 0, 1), 0))
    field[m] = q[m]; fine[m] = fbm(1.3, 90, seed=40 + i, octaves=3)[m]
s0 = (field * 7) % 1; ring = np.where(s0 < .78, s0 / .78, (1 - s0) / .22); pores = np.clip((fine - .60) * 5, 0, 1); ex = np.minimum(X % W, W - 1 - X % W); e = np.clip((ex - 1) / 6., 0, 1); h = e * .8 + ring * .10 + fine * .34 - pores * .12 + knot * .1
c = lerp((.50, .375, .26), (.315, .215, .145), np.clip(ring ** 2 * .75 + (1 - fine) * .35, 0, 1)) * (1 + r.uniform(-.16, .14, 4)[pl] + (fbm(60, 200, seed=44) - .5) * .25 - pores * .22)[..., None]; c = c * (1 - .62 * knot[..., None]) * (.30 + .70 * e)[..., None]; save('wood', c, gf(h, .6, mode='wrap'), 4, 84)
N = 512
if sys.argv[1:] and not set(sys.argv[1:]) - {'stone', 'floor', 'wood'}: sys.exit()
# grounds
def bits(n, lmin, lmax, w, cols, base, seed, name, k=4):
    r = np.random.default_rng(seed); hh = fbm(20, seed=seed) * .3; c = np.array(base)[None, None] * (.7 + .5 * fbm(9, seed=seed + 1))[..., None]
    for i in range(n):
        L = int(r.uniform(lmin, lmax)); a = r.uniform(0, 3.14); W = max(1, int(r.uniform(*w))); cx, cy = r.integers(0, N, 2); s = L + 4; yy, xx = np.mgrid[-s:s, -s:s]; u = xx * np.cos(a) + yy * np.sin(a); v = -xx * np.sin(a) + yy * np.cos(a) + np.sin(u / L * 2) * r.uniform(-2, 2); m = (np.abs(u) < L / 2) & (np.abs(v) < W * (1 - (np.abs(u) / (L / 2 + .01)) ** 3 * .6)); ys, xs = (yy[m] + cy) % N, (xx[m] + cx) % N; q = np.array(cols[r.integers(len(cols))]) * r.uniform(.8, 1.15); sh = .80 + .3 * (1 - np.abs(v[m]) / W); c[ys, xs] = q * sh[:, None]; hh[ys, xs] = .35 + i / n * .7 + .25 * (1 - (v[m] / W) ** 2)
    save(name, c, gf(hh, .7, mode='wrap'), k)
bits(2600, 14, 46, (2, 7), [(.86, .74, .55), (.80, .66, .46), (.92, .83, .66), (.72, .56, .38)], (.62, .48, .32), 51, 'aspen')
bits(2600, 8, 40, (1, 3), [(.40, .27, .18), (.32, .21, .14), (.47, .33, .22), (.26, .17, .12)], (.22, .15, .10), 52, 'coco')
bits(700, 22, 46, (6, 13), [(.52, .30, .14), (.44, .24, .12), (.62, .42, .18), (.36, .30, .14), (.30, .19, .11)], (.20, .15, .10), 53, 'forest')
bits(5200, 5, 13, (1, 3), [(.36, .47, .17), (.44, .55, .20), (.27, .38, .14), (.52, .60, .26)], (.16, .22, .08), 54, 'mossy', 5)
n = fbm(60, seed=61); f = R.standard_normal((N, N)); f = gf(f, .7, mode='wrap'); f /= f.std(); rip = .5 + .5 * np.sin((np.mgrid[0:N, 0:N][0] / N * 14 + fbm(80, seed=62) * 2.4) * 6.283); h = rip * .28 + n * .4 + f * .035; c = lerp((.72, .55, .36), (.86, .71, .50), np.clip(rip * .4 + n * .6, 0, 1)) * (1 + f * .05)[..., None]; save('sand', c, h, 3)
n = fbm(30, seed=71); f = fbm(3, seed=72, octaves=3); save('plaster', np.ones((N, N, 3)) * (.86 + .14 * n - .05 * f)[..., None], n * .5 + f * .16, 2)
