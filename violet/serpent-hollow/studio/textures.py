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
    Image.fromarray((np.clip(col, 0, 1) * 255).astype('uint8')).save(f'{OUT}/{name}.webp', quality=q)
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k; l = 1 / np.sqrt(dx * dx + dy * dy + 1)
    Image.fromarray(((np.dstack([-dx * l, dy * l, l]) * .5 + .5) * 255).astype('uint8')).save(f'{OUT}/{name}-n.webp', quality=q)
def voronoi(pts, metric=1.0):
    y, x = np.mgrid[0:N, 0:N]; a = np.full((N, N), 1e9); b = a.copy(); idx = np.zeros((N, N), int)
    for i, (px, py) in enumerate(pts):
        dx = np.abs(x - px); dx = np.minimum(dx, N - dx); dy = np.abs(y - py); dy = np.minimum(dy, N - dy) * metric; d = np.hypot(dx, dy)
        b = np.where(d < a, a, np.minimum(b, d)); idx = np.where(d < a, i, idx); a = np.minimum(a, d)
    return a, b, idx
# stone wall: courses of uneven blocks
def blocks(rows, gap, seed):
    r = np.random.default_rng(seed); idx = np.zeros((N, N), int); edge = np.zeros((N, N)); y0 = 0; hs = r.uniform(.8, 1.25, rows); hs = np.round(np.cumsum(hs) / hs.sum() * N).astype(int); k = 0; y = np.arange(N)
    warp = (fbm(40, seed=seed + 1) - .5) * 9; Y, X = np.mgrid[0:N, 0:N]; Yw = (Y + warp) % N; Xw = (X + (fbm(40, seed=seed + 2) - .5) * 9) % N
    for h1 in hs:
        n = r.integers(3, 6); ws = r.uniform(.6, 1.5, n); xs = np.round(np.cumsum(ws) / ws.sum() * N).astype(int); off = r.integers(0, N); x0 = 0; Xo = (Xw + off) % N
        for x1 in xs:
            m = (Yw >= y0) & (Yw < h1) & (Xo >= x0) & (Xo < x1); d = np.minimum(np.minimum(Yw - y0, h1 - Yw), np.minimum(Xo - x0, x1 - Xo)); idx[m] = k; edge[m] = d[m]; k += 1; x0 = x1
        y0 = h1
    return idx, np.clip(edge / gap, 0, 1), k
idx, e, k = blocks(7, 11, 3); tone = np.random.default_rng(1).uniform(-.10, .10, k)[idx]; tint = np.random.default_rng(2).uniform(0, 1, k)[idx]; n = fbm(26, seed=4); f = fbm(4, seed=5, octaves=3); h = np.sqrt(e) * .7 + n * .35 + f * .10
c = lerp((.60, .59, .56), (.66, .60, .52), tint) * (1 + tone + (n - .5) * .35 + (f - .5) * .22)[..., None]; c = c * (.42 + .58 * np.clip(e * 1.6, 0, 1))[..., None]; moss = np.clip((fbm(50, seed=6) - .58) * 5, 0, 1) * np.clip(1.2 - e, 0, 1); c = c * (1 - moss[..., None] * .6) + np.array((.33, .40, .22)) * moss[..., None] * .6; save('stone', c, gf(h, .8, mode='wrap'), 5)
# flagstones
pts = [((i + .5 + R.uniform(-.28, .28)) * N / 4, (j + .5 + R.uniform(-.28, .28)) * N / 4) for i in range(4) for j in range(4)]; a, b, idx = voronoi(pts); e = np.clip((b - a) / 13, 0, 1); tone = R.uniform(-.09, .09, 16)[idx]; n = fbm(34, seed=11); f = fbm(3, seed=12, octaves=3); h = np.sqrt(e) * .6 + n * .22 + f * .06
c = lerp((.50, .47, .42), (.60, .54, .45), n) * (1 + tone + (f - .5) * .18)[..., None] * (.40 + .60 * np.clip(e * 1.5, 0, 1))[..., None]; save('floor', c, gf(h, .8, mode='wrap'), 4)
# planks
Y, X = np.mgrid[0:N, 0:N]; pl = X // 128; r = np.random.default_rng(21); g = np.zeros((N, N)); fine = np.zeros((N, N))
for i in range(4): m = pl == i; g[m] = np.roll(fbm(7, 150, seed=30 + i), r.integers(0, N), 0)[m]; fine[m] = fbm(1.2, 50, seed=40 + i, octaves=3)[m]
ring = .5 + .5 * np.sin(g * 46); e = np.clip(np.minimum(X % 128, 127 - X % 128) / 4., 0, 1); h = e * .5 + ring * .08 + fine * .2; c = lerp((.36, .23, .14), (.60, .41, .26), np.clip(ring * .4 + fine * .7, 0, 1)) * (1 + r.uniform(-.13, .13, 4)[pl])[..., None] * (.35 + .65 * e)[..., None]; save('wood', c, h, 3)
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
