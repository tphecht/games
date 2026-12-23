"""Sets, lights, camera, and the paint pass that turns a render into an illustration."""
import math
import os
import random
import cv2
import numpy as np
import bpy
import OpenEXR
from mathutils import Vector, noise
from creatures import V, rgb, material, mesh, Parts, tube

W, H = 1280, 720


def reset(samples=40, scale=1.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.cycles.samples = samples
    s.cycles.use_denoising = True
    s.render.threads_mode, s.render.threads = 'FIXED', int(os.environ.get('THREADS', 4))
    s.cycles.max_bounces = 4
    s.cycles.transparent_max_bounces = 6
    s.cycles.sample_clamp_indirect = 4
    s.render.film_transparent = True
    s.render.resolution_x, s.render.resolution_y = int(W * scale), int(H * scale)
    s.view_layers[0].use_pass_z = True
    s.render.image_settings.media_type = 'MULTI_LAYER_IMAGE'
    s.render.image_settings.file_format = 'OPEN_EXR_MULTILAYER'
    s.world = bpy.data.worlds.new('w')
    s.world.use_nodes = True


def ambient(color, power):
    b = bpy.context.scene.world.node_tree.nodes['Background']
    b.inputs[0].default_value, b.inputs[1].default_value = rgb(color), power


def sun(color, power, elev, azim, soft=3):
    """Light arriving from azim degrees (0 = +X, 90 = +Y) at elev degrees above the horizon."""
    d = bpy.data.lights.new('sun', 'SUN')
    d.color, d.energy, d.angle = rgb(color)[:3], power, math.radians(soft)
    o = bpy.data.objects.new('sun', d)
    e, a = math.radians(elev), math.radians(azim)
    o.rotation_euler = V((math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), math.sin(e))).to_track_quat('Z', 'Y').to_euler()
    bpy.context.collection.objects.link(o)


def lamp(color, power, at, size=.5):
    d = bpy.data.lights.new('lamp', 'POINT')
    d.color, d.energy, d.shadow_soft_size = rgb(color)[:3], power, size
    o = bpy.data.objects.new('lamp', d)
    o.location = at
    bpy.context.collection.objects.link(o)


def camera(at, to, lens=40):
    c = bpy.data.cameras.new('cam')
    c.lens, c.clip_end = lens, 4000
    o = bpy.data.objects.new('cam', c)
    o.location = at
    o.rotation_euler = (V(to) - V(at)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.collection.objects.link(o)
    bpy.context.scene.camera = o


# ---------- sets ----------
def rocky(name, low, high, scale=3, rough=.9, snow=None):
    """Rock with cracks. snow: a colour that settles on flat places."""
    m = material(name, low, rough)
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    co, nz, ramp, bp = (n.new('ShaderNode' + t) for t in ('TexCoord', 'TexNoise', 'ValToRGB', 'Bump'))
    nz.inputs['Scale'].default_value, nz.inputs['Detail'].default_value, nz.inputs['Roughness'].default_value = scale, 10, .65
    l.new(co.outputs['Object'], nz.inputs['Vector'])
    e = ramp.color_ramp.elements
    e[0].position, e[0].color = .35, rgb(low)
    e[1].position, e[1].color = .65, rgb(high)
    l.new(nz.outputs[0], ramp.inputs[0])
    l.new(nz.outputs[0], bp.inputs['Height'])
    bp.inputs['Strength'].default_value, bp.inputs['Distance'].default_value = .8, .25
    l.new(bp.outputs[0], b.inputs['Normal'])
    top = ramp.outputs[0]
    if snow:
        geo, sep, mr, mix = (n.new('ShaderNode' + t) for t in ('NewGeometry', 'SeparateXYZ', 'MapRange', 'MixRGB'))
        l.new(geo.outputs['Normal'], sep.inputs[0])
        l.new(sep.outputs['Z'], mr.inputs[0])
        mr.inputs[1].default_value, mr.inputs[2].default_value = .62, .82
        l.new(mr.outputs[0], mix.inputs[0])
        l.new(top, mix.inputs[1])
        mix.inputs[2].default_value = rgb(snow)
        top = mix.outputs[0]
    l.new(top, b.inputs['Base Color'])
    return m


def land(height, x0, x1, y0, y1, step, mat):
    """Ground from a height function of (x, y)."""
    nx, ny = int((x1 - x0) / step) + 1, int((y1 - y0) / step) + 1
    vs = [(x0 + i * step, y0 + j * step, height(x0 + i * step, y0 + j * step)) for j in range(ny) for i in range(nx)]
    fs = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)]
    return mesh('land', vs, fs, mat)


def fbm(x, y, s=1.0, seed=0, oct=5):
    return noise.fractal(V((x * s, y * s, seed * 7.3)), .9, 2.1, oct)


def ridge(x, y, s=1.0, seed=0, oct=6):
    return noise.ridged_multi_fractal(V((x * s, y * s, seed * 7.3)), 1.0, 2.1, oct, 1.0, 2.0) * .5


def peak(at, r, h, mat, seed=0, crater=0, rough=.35):
    """One mountain, or a volcano if crater is set."""
    N = 110

    def f(x, y):
        d = math.hypot(x, y) / r
        base = max(0, 1 - d) ** 1.35
        z = h * base * (1 + rough * (ridge(x / r, y / r, 2.2, seed) - .7)) + h * .05 * fbm(x / r, y / r, 5, seed)
        if crater and d < crater:
            z = min(z, h * (1 - crater) ** 1.35 * .92 - (crater - d) * h * .5)
        return z if d < 1 else -h * .05
    st = 2 * r / N
    o = land(f, -r, r, -r, r, st, mat)
    o.location = at
    return o


def rock(at, r, mat, seed=0, squash=.8, turn=0, tall=1):
    p = Parts()
    p.ball((0, 0, 0), 1, seg=28)
    vs = []
    for v in p.v:
        d = V(v).normalized()
        k = 1 + .55 * noise.fractal(d * 1.3 + V((seed * 3.7, 0, 0)), 1, 2, 4) - .22 * abs(noise.noise(d * 3.2 + V((seed, 9, 0))))
        vs.append((d.x * k, d.y * k, d.z * k * squash * tall))
    o = mesh('rock', vs, p.f, mat)
    o.location, o.scale, o.rotation_euler = at, (r,) * 3, (0, 0, math.radians(turn))
    return o


def column(at, r, h, mat, broken=False, seed=0):
    N, R = 26, 40
    vs, fs = [], []
    for i in range(N + 1):
        z = i / N * h
        k = 1.28 if i < 2 or (i > N - 2 and not broken) else 1 - .1 * i / N
        for j in range(R):
            a = 2 * math.pi * j / R
            rr = r * k * (1 - .06 * (abs(math.sin(a * 8)) < .45) * (k < 1.1)) * (1 + .05 * noise.noise(V((math.cos(a) * 2, math.sin(a) * 2, z + seed))))
            zz = z
            if broken:
                zz = min(z, h * (.8 + .3 * noise.noise(V((math.cos(a) * 1.4, math.sin(a) * 1.4, seed * 5.1)))))
            vs.append((math.cos(a) * rr, math.sin(a) * rr, zz))
    for i in range(N):
        for j in range(R):
            a, b = i * R + j, i * R + (j + 1) % R
            fs.append((a, b, b + R, a + R))
    fs.append(tuple(range(N * R, (N + 1) * R)))
    o = mesh('column', vs, fs, mat)
    o.location = at
    return o


def box(at, dims, mat, turn=0, bevel=.03, tilt=0):
    x, y, z = (d / 2 for d in dims)
    vs = [(a * x, b * y, c * z) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]
    o = mesh('box', vs, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], mat, False)
    o.location, o.rotation_euler = at, (math.radians(tilt), 0, math.radians(turn))
    if bevel:
        b = o.modifiers.new('b', 'BEVEL')
        b.width, b.segments = bevel, 2
    return o


def arch(at, w, h, t, mat, turn=0):
    """A round-topped stone arch, w wide inside, standing in the local XZ plane."""
    p = Parts()
    r = w / 2 + t / 2
    pts = [(-r, 0, 0), (-r, 0, h * .5)] + [(-r * math.cos(a), 0, h * .5 + r * math.sin(a)) for a in (math.pi * i / 10 for i in range(1, 10))] + [(r, 0, h * .5), (r, 0, 0)]
    for a, b in zip(pts, pts[1:]):
        p.add(tube([(*a, t * .5, t * .62), (*b, t * .5, t * .62)], 3, 4, V((0, 1, 0))))
    o = p.build('arch', mat)
    o.location, o.rotation_euler = at, (0, 0, math.radians(turn))
    return o


def tree(at, h, mat, leaf=None, seed=0, spread=1.0, bare=False, pine=False):
    rnd = random.Random(seed)
    p, lf = Parts(), Parts()
    if pine:
        p.tube([(0, 0, 0, h * .03), (0, 0, h, .01)], 10, 8)
        for i in range(9):
            z, r = h * (.18 + i * .09), h * .24 * (1 - i / 9.5) * spread
            R = 18
            vs = [V((0, 0, z + h * .15))] + [V((math.cos(2 * math.pi * k / R) * r * rnd.uniform(.7, 1.15), math.sin(2 * math.pi * k / R) * r * rnd.uniform(.7, 1.15), z - h * .03 * rnd.random())) for k in range(R)]
            lf.add((vs, [(0, 1 + k, 1 + (k + 1) % R) for k in range(R)]))
    else:
        def grow(b, d, ln, r, n):
            m = b + d * ln * .5 + V((rnd.uniform(-1, 1), rnd.uniform(-1, 1), 0)) * ln * .09
            e = b + d * ln + V((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-.3, .3))) * ln * .12
            p.tube([(*b, r), (*m, r * .85), (*e, r * .62)], 8, 8 if n > 1 else 5)
            if n == 0:
                if leaf and not bare:
                    s = h * rnd.uniform(.05, .09)
                    for _ in range(14):
                        c = e + V((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, .7))) * s
                        a, q = V((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized(), h * .022
                        u = a.orthogonal().normalized()
                        v = a.cross(u)
                        lf.add(([c - u * q, c + v * q * .6, c + u * q, c - v * q * .6], [(0, 1, 2, 3)]))
                return
            for _ in range(rnd.choice((2, 3, 3)) if n > 1 else 3):
                nd = (d + V((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-.25, .5))) * .75 * spread).normalized()
                grow(e, nd, ln * rnd.uniform(.62, .8), r * .58, n - 1)
        grow(V((0, 0, -.1)), V((rnd.uniform(-.1, .1), rnd.uniform(-.1, .1), 1)).normalized(), h * .34, h * .045, 4)
    o = p.build('tree', mat)
    o.location = at
    if lf.v:
        q = mesh('leaves', lf.v, lf.f, leaf, False)
        q.location = at
    return o


def water(z=0, color='#0a2230', rough=.08, waves=.25, scale=.6, size=600, emit=None, power=0):
    m = material('water', color, rough, 0, emit, power)
    n, l = m.node_tree.nodes, m.node_tree.links
    co, nz, bp = (n.new('ShaderNode' + t) for t in ('TexCoord', 'TexNoise', 'Bump'))
    nz.inputs['Scale'].default_value, nz.inputs['Detail'].default_value = scale, 5
    l.new(co.outputs['Object'], nz.inputs['Vector'])
    l.new(nz.outputs[0], bp.inputs['Height'])
    bp.inputs['Strength'].default_value, bp.inputs['Distance'].default_value = waves, 1
    l.new(bp.outputs[0], n['Principled BSDF'].inputs['Normal'])
    s = size
    return mesh('water', [(-s, -s, z), (s, -s, z), (s, s, z), (-s, s, z)], [(0, 1, 2, 3)], m, False)


def fire(at, h, color='#ff7a1a', core='#ffe08a', seed=0, light=400):
    """Flames made of glowing tongues, with a lamp inside."""
    rnd = random.Random(seed)
    a, b = Parts(), Parts()
    for i in range(16):
        x, y = rnd.gauss(0, .16) * h, rnd.gauss(0, .16) * h
        hh = h * rnd.uniform(.4, 1) * max(.35, 1 - math.hypot(x, y) / h * 1.8)
        q = b if i % 2 else a
        q.tube([(x, y, 0, h * .06), (x + rnd.uniform(-.05, .05) * h, y, hh * .35, h * .075), (x * .6 + rnd.uniform(-.08, .08) * h, y * .6, hh * .7, h * .04), (x * .4 + rnd.uniform(-.1, .1) * h, y * .4, hh, .003)], 12, 8)
    for p, c, e in ((a, color, 3), (b, core, 3.6)):
        p.build('flame', material('flame', c, 1, emit=c, power=e)).location = at
    if light:
        lamp(color, light, (at[0], at[1], at[2] + h * .6), h * .3)


def crystal(at, h, mat, seed=0, n=5, lean=.5):
    rnd = random.Random(seed)
    p = Parts()
    for i in range(n):
        d = V((rnd.gauss(0, lean), rnd.gauss(0, lean), 1)).normalized()
        q, r = h * rnd.uniform(.4, 1), h * rnd.uniform(.07, .13)
        b = V((rnd.gauss(0, .12) * h, rnd.gauss(0, .12) * h, -.1 * h))
        p.add(tube([(*b, r * .8), (*(b + d * q * .4), r), (*(b + d * q * .8), r)], 2, 6))
        p.add(tube([(*(b + d * q * .8), r), (*(b + d * q), .004)], 1, 6))
    o = mesh('crystal', p.v, p.f, mat, False)
    o.location = at
    return o


def egg(at, r, glow=6, seed=2, tilt=10, color='#ff7a1c', cracked=.03):
    """The Ember: a dark shell with fire showing through its cracks."""
    m = material('egg', '#1c0d0a', .35)
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    co, vo, ramp, mul = (n.new('ShaderNode' + t) for t in ('TexCoord', 'TexVoronoi', 'ValToRGB', 'Math'))
    vo.feature = 'DISTANCE_TO_EDGE'
    vo.inputs['Scale'].default_value = 3.2
    l.new(co.outputs['Object'], vo.inputs['Vector'])
    l.new(vo.outputs['Distance'], ramp.inputs[0])
    e = ramp.color_ramp.elements
    e[0].position, e[0].color = cracked, (1, 1, 1, 1)
    e[1].position, e[1].color = cracked * 2.2, (.012, .012, .012, 1)
    mul.operation, mul.inputs[1].default_value = 'MULTIPLY', glow
    l.new(ramp.outputs[0], mul.inputs[0])
    l.new(mul.outputs[0], b.inputs['Emission Strength'])
    b.inputs['Emission Color'].default_value = rgb(color)
    p = Parts()
    p.ball((0, 0, 0), 1, seg=48)
    o = mesh('egg', [(v[0] * (1 - .16 * v[2]), v[1] * (1 - .16 * v[2]), v[2] * 1.32) for v in p.v], p.f, m)
    o.location, o.scale, o.rotation_euler = at, (r,) * 3, (math.radians(tilt), math.radians(tilt), seed)
    lamp(color, glow * 40 * r * r, (at[0], at[1], at[2] + r * 1.9), r * .5)
    return o


# ---------- paint pass ----------
def shot(path):
    s = bpy.context.scene
    s.render.filepath = path
    bpy.ops.render.render(write_still=True)
    f = path if path.endswith('.exr') else path + '.exr'
    ch = OpenEXR.File(f, separate_channels=False).parts
    out = {}
    for p in ch:
        for name, c in p.channels.items():
            out[name] = c.pixels
    os.remove(f)
    rgba = next(v for k, v in out.items() if 'ombined' in k)
    z = next(v for k, v in out.items() if 'epth' in k or k.endswith('.Z') or k == 'Z')
    z = z[..., 0] if z.ndim == 3 else z
    return np.array(rgba, np.float32), np.array(z, np.float32)


def noise2(h, w, cells, seed, octaves=5, stretch=1.0):
    r = np.random.default_rng(seed)
    out, amp, tot = np.zeros((h, w), np.float32), 1.0, 0
    for o in range(octaves):
        cx = max(2, int(cells * 2 ** o))
        cy = max(2, int(cells * 2 ** o * h / w * stretch))
        out += amp * cv2.resize(r.random((cy + 1, cx + 1), np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
        tot += amp
        amp *= .5
    return out / tot


def sky(h, w, top, mid, low, horizon=.6, stars=0, moon=None, clouds=None, aurora=None, rays=None, seed=3):
    """moon: (x, y, radius, colour[, cut]) in fractions of the picture, cut makes a crescent."""
    c = lambda q: np.array(rgb(q)[:3], np.float32)
    y = (np.arange(h, dtype=np.float32) / h)[:, None, None]
    t = np.clip(y / horizon, 0, 1)
    img = np.where(t < .55, c(top) + (c(mid) - c(top)) * (t / .55), c(mid) + (c(low) - c(mid)) * ((t - .55) / .45))
    img = np.repeat(img, w, 1).astype(np.float32)
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    if aurora:
        for i, col in enumerate(aurora):
            base = h * (.34 + .06 * i) + np.sin(xx / w * (5 + i * 2) + i * 2) * h * .09 + (noise2(1, w, 7, seed + i)[0][None] - .5) * h * .2
            d = base - yy
            band = np.where(d > 0, np.exp(-d / (h * .09)), np.exp(d / (h * .018)))
            img += c(col) * (band * (.35 + noise2(1, w, 45, seed + 9 + i, 3)[0][None]) * .75)[..., None]
    if stars:
        s = np.zeros((h, w), np.float32)
        n = int(1500 * stars * h * w / 921600)
        s[rng.integers(0, h, n), rng.integers(0, w, n)] = rng.random(n) ** 5 * 9
        s = s * .5 + cv2.GaussianBlur(s, (0, 0), .7) * 1.6
        img += (s * np.clip(1.3 - yy / h / horizon, 0, 1))[..., None] * np.array([.95, .97, 1], np.float32)
    if moon:
        mx, my, mr, mc = moon[:4]
        d = np.hypot(xx - mx * w, yy - my * h)
        r = mr * w
        disc = np.clip((r - d) / 1.5, 0, 1)
        if len(moon) > 4:
            disc *= 1 - np.clip((r * .95 - np.hypot(xx - (mx + mr * moon[4]) * w, yy - (my - mr * .2) * h)) / 1.5, 0, 1)
        face = .75 + .5 * noise2(h, w, 26, seed + 5)
        img = img * (1 - disc[..., None]) + c(mc) * (disc * face * 1.5)[..., None]
        img += c(mc) * (.5 * np.exp(-d / (r * 1.6)) + .16 * np.exp(-d / (r * 6)))[..., None]
    if clouds:
        col, amt = clouds[:2]
        n = noise2(h, w, 3, seed + 20, 6, 2.6)
        m = np.clip((n - (.62 - amt * .25)) * 5, 0, 1)
        lit = np.clip((n - np.roll(n, int(h * .02), 0)) * 9 + .5, .15, 1.4)
        img = img * (1 - m[..., None] * .85) + c(col) * (m * lit)[..., None]
    return img


def particles(img, kind, color, n, seed=8):
    h, w = img.shape[:2]
    r = np.random.default_rng(seed)
    k = w / 1280
    lay = np.zeros((h, w), np.float32)
    for _ in range(n):
        x, y, s = r.random() * w, r.random() * h, r.random() ** 3
        if kind == 'rain':
            ln = (14 + 40 * s) * k
            cv2.line(lay, (int(x), int(y)), (int(x - ln * .3), int(y + ln)), float(.18 + s * .4), 1, cv2.LINE_AA)
        elif kind == 'ember':
            a = r.uniform(-2.2, -.9)
            ln = (2 + 12 * s) * k
            cv2.line(lay, (int(x), int(y)), (int(x + math.cos(a) * ln), int(y + math.sin(a) * ln)), float(.7 + 2 * s), max(1, int(1 + s * 2.5 * k)), cv2.LINE_AA)
        else:
            cv2.circle(lay, (int(x), int(y)), int(k + s * (5 if kind == 'snow' else 2.4) * k), float(.35 + .5 * r.random()), -1, cv2.LINE_AA)
    if kind == 'snow':
        lay = cv2.GaussianBlur(lay, (0, 0), 1.1)
    if kind in ('ember', 'mote'):
        lay = lay * 1.2 + cv2.GaussianBlur(lay, (0, 0), 5 * k) * 1.8
    return img + np.array(rgb(color)[:3], np.float32) * (.75 if kind == 'mote' else 1) * lay[..., None]


def oil(img, radius=4):
    """Kuwahara filter: flat dabs of colour with firm edges, like gouache."""
    out = None
    best = None
    k = radius + 1
    lum = img.mean(2)
    m = cv2.blur(img, (k, k))
    ml, sl = cv2.blur(lum, (k, k)), cv2.blur(lum * lum, (k, k))
    var = sl - ml * ml
    h, w = lum.shape
    tot, acc = np.zeros((h, w, 1), np.float32), np.zeros_like(img)
    q = radius / 2
    for i in range(8):
        a = i * math.pi / 4
        M = np.float32([[1, 0, math.cos(a) * q * 1.3], [0, 1, math.sin(a) * q * 1.3]])
        mm = cv2.warpAffine(m, M, (w, h), borderMode=cv2.BORDER_REPLICATE)
        vv = cv2.warpAffine(var, M, (w, h), borderMode=cv2.BORDER_REPLICATE)
        wt = (1 / (1e-5 + np.clip(vv, 0, None)) ** 1.5)[..., None]
        acc += mm * wt
        tot += wt
    return acc / tot


def paint(rgba, z, back, out, fog=None, bloom=.35, expose=1.0, fx=(), dabs=4, tint=None, vignette=.45, size=(1280, 720), quality=90):
    """fog: (colour, near, far, most)."""
    h, w = z.shape
    a = rgba[..., 3:]
    img = rgba[..., :3]
    if fog:
        col, near, far, most = fog
        f = np.clip((z - near) / (far - near), 0, 1) ** .8 * most
        img = img * (1 - f[..., None]) + np.array(rgb(col)[:3], np.float32) * f[..., None] * a
    img = img + back * (1 - a)
    for q in fx:
        img = particles(img, *q)
    small = cv2.resize(np.clip(img - .75, 0, 8), (w // 4, h // 4), interpolation=cv2.INTER_AREA)
    gl = sum(cv2.GaussianBlur(small, (0, 0), s) for s in (3, 9, 26)) / 3
    img = (img + cv2.resize(gl, (w, h)) * bloom * 3) * expose
    img = 1 - np.exp(-img * 1.25)                      # soft shoulder
    img = np.clip(img, 0, 1) ** (1 / 2.2)
    img = oil(img.astype(np.float32), dabs)
    # canvas grain and brush streaks
    g = noise2(h, w, 70, 5, 4, 1) - .5
    img = img * (1 + g[..., None] * .09)
    det = img - cv2.GaussianBlur(img, (0, 0), 1.6)
    img = img + det * .55
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.hypot((xx / w - .5) * 1.05, (yy / h - .5) * 1.05)
    img *= (1 - vignette * np.clip(d - .3, 0, 1) ** 1.5 * 2.4)[..., None]
    if tint:
        img = img * (1 - .12) + np.array([int(tint[i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32) * .12 * img.mean(2, keepdims=True) * 2
    u8 = (np.clip(img, 0, 1) * 255).astype(np.uint8)[..., ::-1]
    if (w, h) != size:
        u8 = cv2.resize(u8, size, interpolation=cv2.INTER_AREA if w > size[0] else cv2.INTER_CUBIC)
    cv2.imwrite(out, u8, [cv2.IMWRITE_WEBP_QUALITY, quality])
