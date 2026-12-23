"""Every picture in The Ember Thief. The camera looks along +Y, so +X is the right of the picture.

  python scenes.py out_dir                 paint everything that is missing
  python scenes.py out_dir storm camp      paint these again
  DRAFT=1 python scenes.py out_dir storm   small and quick

Needs Python 3.13 with: pip install bpy==5.3.1 opencv-python-headless OpenEXR
A full-size picture takes a minute or two.
"""
import math
import os
import random
import sys
import time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stage import *
from creatures import *

DRAFT = bool(os.environ.get('DRAFT'))
OUT = '.'
SCENES = {}
FLIGHTS = ('cinder', 'tide', 'gale', 'thorn')
VARIED = []          # pictures that show the reader's own dragon, painted once per flight

ROOK = dict(back='#0e1016', side='#2b303c', belly='#8b93a5', wing='#4a5468', vein='#14161e', horn='#d8d2c0', eye='#ffd23e')
ISOLDE = dict(back='#a9adb8', side='#d7dae0', belly='#f4f2ea', wing='#c4cede', horn='#a99c80', eye='#9fdcff')
QUILL = dict(back='#23323f', side='#5d7a86', belly='#d6e2d4', wing='#54858f', eye='#d5ff9e')
FERRO = dict(back='#1a1a1c', side='#4a4442', belly='#8a7a68', wing='#6b3a28', horn='#7d7d82', glow=('#ff5a14', .8, False), bulk=1.3)
SOLDIER = {f: {} for f in FLIGHTS}


def scene(fn):
    SCENES[fn.__name__] = fn
    return fn


def varied(fn):
    VARIED.append(fn.__name__)
    for f in FLIGHTS:
        SCENES[f'{fn.__name__}_{f}'] = lambda f=f: fn(f)
    return fn


def finish(back, **kw):
    """back: function(h, w) giving the sky behind everything."""
    rgba, z = shot(f'/tmp/_{NAME}_{os.getpid()}')
    h, w = z.shape
    b = back(h, w) if callable(back) else np.ones((h, w, 3), np.float32) * np.array(rgb(back)[:3], np.float32)
    if DRAFT:
        kw.update(size=(w, h), dabs=2)
    paint(rgba, z, b, f'{OUT}/{NAME}.webp', **kw)


def S(*a, **k):
    return lambda h, w: sky(h, w, *a, **k)


def ground(mat, amp=.2, s=.18, size=26, step=.3, seed=1, lift=None):
    f = lift or (lambda x, y: 0)
    return land(lambda x, y: fbm(x, y, s, seed) * amp + f(x, y), -size, size, -size * .5, size * 1.6, step, mat)


def crowd(n, x, y, looks=FLIGHTS, size=.8, seed=1, turn=(-160, -20), poses=('stand', 'proud', 'sit'), z=0):
    r = random.Random(seed)
    for i in range(n):
        dragon(r.choice(looks), r.choice(poses), (r.uniform(*x), r.uniform(*y), z), r.uniform(*turn), size * r.uniform(.8, 1.15), seed=i)


# ---------------------------------------------------------------- beginnings
@scene
def title():
    ambient('#33406a', .7); sun('#ff9a4a', 5, 9, 75); sun('#7f9cff', 1.2, 40, -120)
    peak((3, 60, -4), 34, 30, rocky('m', '#15131c', '#3b3340', .3, snow='#9aa4c0'), 4, .14)
    ground(rocky('g', '#12131b', '#2f3040', .4, snow='#8fa0c4'), 1.6, .1, 40, .5, lift=lambda x, y: -3.6)
    rock((-6.4, 5, -3.2), 3.6, rocky('r', '#14131a', '#38343f', .8), 3)
    dragon('dusk', 'fly', (-.6, 7, .9), -28, 1.25, tilt=12, roll=-10)
    egg((.95, 5.3, .75), .5, 9)
    camera((0, -9, 1.2), (0, 6, 2.2), 38)
    finish(S('#070a1c', '#23264f', '#c25a35', .72, .8, (.78, .2, .045, '#ffe9c8'), ('#8a4a4c', .3)), fog=('#8a4238', 18, 90, .75), fx=[('ember', '#ff9a3c', 90)])


@scene
def home_cinder():
    ambient('#4a3438', .7); sun('#ffc090', 2.4, 40, -60)
    m = rocky('m', '#140c0c', '#3a2320', .6)
    ground(m, .5, .2, step=.12, size=16, lift=lambda x, y: -1.2 if abs(x - .6 - math.sin(y * .3) * 1.6) < 1.1 else 0)
    water(-.55, '#ff4a0a', 1, .4, 1.2, 60, '#ff4d0c', 1.1)
    for i in range(7):
        rock((-9 + i * 3.1 + (3 if i > 3 else 0), 11 + (i % 3) * 3, 0), 3 + i % 2, m, i, 1.2, tall=1.6)
    peak((0, 48, -2), 26, 20, m, 2, .2)
    for x, y in ((-3, 3), (3, 6), (-3.2, 10)):
        lamp('#ff7a2c', 170, (x * .4, y, .8), 1)
    dragon('cinder', 'sit', (-3.6, 4, .1), -40, .9)
    dragon('cinder', 'stand', (4.6, 8, .1), -150, 1.1)
    camera((.3, -6.5, 2.4), (.2, 6, 1.7), 34)
    finish(S('#12070c', '#4a1414', '#d4481a', .55, .2, None, ('#7a2a1c', .7)), fog=('#8a2c14', 14, 60, .75), fx=[('ember', '#ff8a2c', 130)])


@scene
def home_tide():
    ambient('#1c5a6a', .9); sun('#aef7ff', 3, 65, 60); lamp('#4dffe0', 300, (0, 5, 1.5), 1)
    m = rocky('m', '#0c2c33', '#2c6a66', .8)
    ground(m, .6, .25)
    r = random.Random(3)
    for i in range(10):
        x = r.uniform(3, 10) * r.choice((-1, 1))
        column((x, r.uniform(5, 18), -.2), .55, r.uniform(3, 7), m, True, i)
    glow = material('c', '#ff6f91', .6, emit='#ff4f7e', power=.5)
    for i in range(16):
        tree((r.uniform(-8, 8), r.uniform(1.5, 12), 0), r.uniform(.7, 1.8), glow if i % 2 else material('c2', '#ffc26a', .6, emit='#ff9a3a', power=.4), seed=i, bare=True)
    dragon('tide', 'fly', (-1.8, 6, 1.7), -30, 1, tilt=10)
    dragon('tide', 'fly', (6, 14, 4), -150, .9, tilt=5)
    camera((0, -6, 2.3), (0, 6, 2.6), 32)
    finish(S('#4cc7cf', '#126a80', '#0a3b50', .8), fog=('#0e5a70', 7, 32, .92), fx=[('mote', '#a8fff0', 160)])


@scene
def home_gale():
    ambient('#9fb6e6', .8); sun('#ffc58a', 4.5, 14, 40); sun('#a0b8ff', 1, 40, -110)
    m = rocky('m', '#4a4a58', '#8b8790', .5, snow='#e8eefc')
    for i, (x, y, h) in enumerate(((-7, 6, 5), (5, 9, 7.5), (-2, 22, 9), (13, 24, 12), (-17, 26, 11), (4, 42, 14))):
        rock((x, y, -4), 4.2, m, i + 2, 1, tall=h / 4)
    column((5, 7.6, 3.2), .5, 2.6, material('t', '#7b7480', .9))
    dragon('gale', 'fly', (-.6, 5.4, 1.4), -32, .95, tilt=10, roll=-12)
    dragon('gale', 'swoop', (4.2, 16, 5.2), -150, .8)
    dragon('gale', 'sit', (-6.4, 5, .55), -20, .8)
    camera((0, -7, 2.2), (0, 6, 2.4), 32)
    finish(S('#4a78c0', '#a9bfe0', '#ffd2a0', .85, 0, None, ('#fff0e2', .7)), fog=('#d9cbd0', 14, 60, .85))


def wood(seed=1, n=26, bark='#241a12', leaf='#5a6b24', near=8, far=30, h=(9, 14), clear=2.4, wide=15, mat=None, lf=None):
    r = random.Random(seed)
    mat = mat or rocky('bark', bark, '#4b3726', 2)
    lf = lf or material('leaf', leaf, .8)
    for i in range(n):
        y = r.uniform(near, far)
        x = r.uniform(clear, wide) * r.choice((-1, 1))
        tree((x, y, 0), r.uniform(*h), mat, lf, seed * 50 + i)


@scene
def home_thorn():
    ambient('#5a7040', .6); sun('#ffdf90', 7, 28, 70, 2); sun('#6f9f7f', .6, 50, -80)
    ground(rocky('g', '#1c2612', '#46502a', .6), .4, .2)
    wood(1)
    m = rocky('b', '#241a12', '#5a4128', 1.5)
    tree((-5, 5, 0), 10, m, material('l', '#75802c', .8), 8)
    dragon('thorn', 'lie', (1.2, 4.4, .1), -35, 1.05)
    dragon('thorn', 'stand', (-3.6, 11, .1), -20, .9)
    f = Parts(); r = random.Random(4)
    for i in range(260):
        x, y = r.uniform(-9, 9), r.uniform(-2, 9)
        for k in range(3):
            a = r.uniform(0, 6.3); q = r.uniform(.2, .55)
            f.tube([(x, y, 0, .02), (x + math.cos(a) * q * .4, y + math.sin(a) * q * .4, q * .8, .014), (x + math.cos(a) * q, y + math.sin(a) * q, q * .8, .002)], 5, 4)
    f.build('fern', material('fern', '#4f7a2c', .8))
    camera((0, -6.5, 1.9), (0, 6, 2.4), 34)
    finish(S('#6d7a3a', '#c9b35e', '#ffe9a0', .7), fog=('#b7ad5c', 11, 36, .85), fx=[('mote', '#fff0a0', 110)])


def hall(lit=True):
    m = rocky('hall', '#1b1718', '#4a3f3c', .7)
    ground(m, .05, .3, 24, .5)
    for i in range(5):
        for s in (-1, 1):
            column((s * (6.4 + i * .1), 3 + i * 4.5, 0), .85, 13, m, seed=i)
    rock((0, 32, 2), 13, m, 5, 1.1)
    p = Parts()
    p.tube([(2.6 * math.cos(a), 9 + 2.6 * math.sin(a), .25, .32) for a in (2 * math.pi * i / 24 for i in range(25))], 60, 10)
    p.build('ring', m)


@scene
def council():
    ambient('#5a4860', .7); hall(); sun('#a8b0ff', 2, 40, -70); sun('#ffb070', 1.4, 30, -130)
    egg((0, 9, 2.4), 1.05, 8)
    fire((0, 9, .1), 1.3, light=500)
    dragon('warden', 'proud', (2.9, 12.6, .9), -140, 1.1)
    box((3, 12.6, .45), (4.4, 3.6, .9), rocky('d', '#2a2422', '#5a4c46', 1))
    for f, x, y, t, p in (('cinder', -4.2, 6, 20, 'stand'), ('tide', -4.4, 11, -10, 'sit'), ('gale', 5, 6.5, 165, 'sit'), ('thorn', 1.8, 2.6, 110, 'sit'), ('gale', -5, 15, -30, 'proud'), ('cinder', 5.5, 16, -140, 'stand')):
        dragon(f, p, (x, y, 0), t, .85)
    camera((-.6, -6.5, 3.6), (.2, 9, 2.6), 33)
    finish(S('#0a0810', '#1c141c', '#3a1e1a', .6), fog=('#4a2218', 14, 42, .6), fx=[('ember', '#ffa03c', 120)])


@scene
def ember_out():
    ambient('#22305a', .55); hall(); sun('#9db4ff', 3.4, 48, 75, 1); sun('#a8a0ff', 2.6, 20, -80)
    dragon('dusk', 'fly', (.2, 11, 5.4), -34, 1.2, tilt=24, wings='up')
    egg((1.9, 9.8, 5.7), .45, 7)
    for f, x, y, t in (('cinder', -4, 5, 20), ('thorn', 4.4, 5.4, 160), ('gale', -4.6, 11, 0)):
        dragon(f, 'stand', (x, y, 0), t, .85, head=(1, 0, .7), jaw=16)
    camera((0, -6, 1.7), (.2, 9, 4.4), 29)
    finish(S('#0c1334', '#1d2850', '#2a3252', .8, .8), fog=('#1c2546', 12, 42, .65), fx=[('ember', '#ff8a3c', 30)])


@scene
def hatchling():
    ambient('#4a5680', .9); sun('#c0ceff', 3, 50, 60); lamp('#ffa050', 260, (1.6, -.6, 1.6), .6)
    m = rocky('m', '#1b1a22', '#4a4650', 1)
    ground(m, .12)
    for i, (x, y, s) in enumerate(((-2.2, 3.4, 1), (2.4, 3.6, 1.2), (3.6, 1.6, .7), (-3.6, 5, 1.6), (0, 6, 1.4))):
        rock((x, y, .1), s, m, i)
    column((-1.6, 4.4, .4), .5, 5, m).rotation_euler = (0, math.radians(68), .2)
    dragon('thorn', 'lie', (-.4, 2, 0), -40, .5, colors=dict(horns='sweep', spikes=.5, bulk=1.25))
    egg_scale((.75, 1.1, .05), .16)
    camera((.2, -3.4, 1.05), (.1, 2, .65), 40)
    finish('#0c0e1a', fog=('#1c2340', 5, 16, .75), fx=[('mote', '#c8d4ff', 50)])


def egg_scale(at, r, turn=20, flat=True):
    """One black glass scale with stars in it."""
    m = scales('s', '#07060f', '#1d1838', '#5a4b8c', 9, ('#d8ccff', 6, True), .08, .15)
    p = Parts()
    p.ball((0, 0, 0), (1, .74, .13), seg=36)
    vs = [(v[0], v[1] * (1 - .5 * max(0, v[0]) ** 1.5), v[2] + .16 * (v[0] ** 2 + v[1] ** 2)) for v in p.v]
    o = mesh('scale', vs, p.f, m)
    o.location, o.scale = at, (r,) * 3
    o.rotation_euler = (math.radians(8 if flat else 62), 0, math.radians(turn))
    return o


@scene
def scale():
    ambient('#7a82b8', 1); sun('#ffd2a0', 4, 35, 140); sun('#c8c0ff', 3, 50, -70); lamp('#9f8cff', 160, (1, 1.4, 1.6), .5); lamp('#ff7a3a', 60, (-1.6, .6, .7), .3)
    ground(rocky('g', '#26222c', '#5c5058', 2.4), .12, .8, 7, .1)
    egg_scale((0, 0, .28), .72, 35)
    p, r = Parts(), random.Random(6)
    for i in range(46):
        a, d = r.uniform(0, 6.28), r.random() ** .6 * .5
        q = .004 + .013 * r.random() ** 3
        p.ball((d * math.cos(a) * 1.15, d * math.sin(a) * .8, .385 + .1 * d * d), q, seg=8)
    p.build('stars', material('st', '#efe8ff', .3, emit='#d8ccff', power=7))
    camera((0, -2.6, 1.75), (0, .05, .2), 48)
    finish('#0c0e1a', fog=('#1a1838', 3.4, 9, .8), fx=[('mote', '#c9b8ff', 40)])


@scene
def warden():
    ambient('#4a4058', .55); sun('#ffb070', 4, 24, -40); sun('#8fa0ff', 2.5, 30, 130)
    hall()
    d = dragon('warden', 'proud', (-1.1, 4, 0), -42, 1.1)
    fire((4.6, 8, 0), 1.6, light=500)
    camera((.8, -1.6, 2.5), (.1, 3.6, 2.75), 40)
    finish('#0c0a12', fog=('#3a2028', 8, 34, .75), fx=[('ember', '#ffa03c', 30)])


def dungeon():
    m = rocky('m', '#15161c', '#3e3d44', 1)
    ground(m, .06, .5, 14, .3)
    box((0, 7, 3), (16, .8, 8), m); box((-5.4, 3, 3), (.8, 12, 8), m); box((5.4, 3, 3), (.8, 12, 8), m)
    return m


@scene
def cell():
    ambient('#26305a', .5); m = dungeon()
    iron = material('iron', '#16161a', .35, .9)
    p = Parts()
    for i in range(-9, 10):
        p.tube([(i * .55, 1.2, 0, .07), (i * .55, 1.2, 7, .07)], 2, 8)
    for z in (.4, 2.7):
        p.tube([(-5.4, 1.2, z, .09), (5.4, 1.2, z, .09)], 2, 8)
    p.build('bars', iron)
    lamp('#ff9a4a', 420, (3.2, 1.9, 3.2), .3); fire((3.6, 5.8, 2.2), .5, light=60); sun('#90a4ff', 1.6, 40, -70)
    d = dragon('cinder', 'sit', (1.5, 3.6, 0), -140, .85, colors=dict(glow=None))
    cat('three', 'walk', (-1.25, 1.2, 0), -40, .5)
    camera((-.2, -4.4, 1.7), (-.2, 3, 1.5), 34)
    finish('#0a0c16', fog=('#16203c', 6, 16, .6))


@scene
def scratches():
    ambient('#30386a', .5); lamp('#ffa050', 240, (-1.6, -1.6, 2.2), .3)
    box((0, 1, 2), (12, .6, 8), rocky('m', '#24242c', '#54505a', 1.6))
    p = Parts()
    for i in range(5):     # five wings, one star
        a = math.radians(90 + i * 72)
        c = V((math.cos(a), 0, math.sin(a)))
        s_ = V((-math.sin(a), 0, math.cos(a)))
        o = V((0, .66, 2.05))
        for k in (-.34, 0, .34):
            p.tube([(*(o + c * .22), .035), (*(o + c * .7 + s_ * k * .7), .03), (*(o + c * 1.15 + s_ * k * 1.5), .008)], 8, 6)
    for i in range(23):
        x, z = -2.9 + (i % 12) * .16, .5 - (i // 12) * .42
        p.tube([(x, .67, z, .018), (x + .03, .67, z + .3, .012)], 3, 5)
    p.build('marks', material('mk', '#d9d3ff', .5, emit='#a79bff', power=.9))
    ground(rocky('g', '#1b1b22', '#3c3a44', 1), .06, .5, 8, .2)
    cat('three', 'sit', (2.3, -.1, 0), 140, .5)
    camera((.3, -5.6, 1.8), (.3, 1, 1.75), 34)
    finish('#0a0c16', vignette=.7)


@scene
def rook():
    ambient('#56689a', .7); sun('#c8d6ff', 3.2, 32, 60); sun('#ffb070', 2, 20, -40)
    m = rocky('m', '#1f222c', '#565a68', .6, snow='#aebbd8')
    rock((-.4, 4, -3.2), 4, m, 4, .9)
    for i in range(6):
        peak((-34 + i * 14, 46 + (i % 3) * 12, -14), 17, 21, m, i)
    dragon('gale', 'proud', (-1, 3.4, .25), -36, .95, colors=ROOK, torn=True)
    camera((.6, -4, 1.9), (.35, 3.6, 2), 38)
    finish(S('#0c1536', '#2c3f74', '#8a86a8', .8, .9, (.82, .2, .04, '#fff2d8', .5)), fog=('#4a5688', 14, 80, .8), fx=[('snow', '#dfe8ff', 40)])


@scene
def map():
    ambient('#8a7a60', .5); sun('#ffdca0', 2.6, 55, 130); lamp('#ff9a40', 160, (-3.4, -1.4, 1.6), .3)
    paper = rocky('p', '#b89a68', '#e6d1a0', 1.1)
    land(lambda x, y: .06 * fbm(x, y, .5) + .02 * max(0, abs(x) - 3) ** 3, -3.9, 3.9, -2.4, 2.4, .06, paper)
    box((0, 0, -.5), (20, 14, .6), rocky('w', '#20150e', '#4a321e', 1.4))
    ink = material('ink', '#3a2214', .9); red = material('red', '#a8301c', .9)
    dark = rocky('dk', '#4d3a28', '#8a7048', 3)
    peak((0, .1, 0), .75, .85, dark, 3, .18)
    for x, y, h in ((-.5, 1.7, .5), (.1, 1.9, .65), (.7, 1.75, .5), (2.6, 1.2, .55), (3, .7, .6), (2.4, .5, .4)):
        peak((x, y, 0), h * .75, h, dark, int(x * 9))
    r = random.Random(2)
    tr = material('gl', '#5c9c98', .15, emit='#7fd8d0', power=.15)
    for i in range(22):
        tree((r.uniform(-3, -1.6), r.uniform(.6, 1.8), 0), r.uniform(.25, .42), tr, tr, i, pine=True)
    for i in range(7):
        column((2 + r.uniform(-.5, .6), -1.3 + r.uniform(-.4, .4), .02), .06, r.uniform(.15, .45), material('c', '#8d7a5c', .9), True, i)
    mesh('sea', [(-3.7, -2.2, .05), (-1.3, -2.2, .05), (-1.5, -1.3, .05), (-2.4, -.6, .05), (-3.7, -.5, .05)], [(0, 1, 2, 3, 4)], material('sea', '#2f6d78', .2))
    p = Parts()
    for (x, y) in ((-2.3, 1.1), (2.5, .9), (2, -1.2), (-2.3, -1.3), (.3, -1.5)):
        n = 9
        for i in range(1, n):
            if i > 2:
                a, b = i / n, (i + .5) / n
                p.tube([(x * a, y * a, .12, .018), (x * b, y * b, .12, .018)], 2, 5)
    p.build('way', red)
    fire((.3, -1.5, .02), .3, light=0)
    camera((0, -4.5, 4.3), (0, -.1, 0), 40)
    finish('#0c0806', fog=None, vignette=.6)


# ---------------------------------------------------------------- the Old Stones
def ruins(m):
    r = random.Random(7)
    for i, (x, y, h) in enumerate(((-5, 5, 5), (-3.6, 9, 6.5), (4.4, 6, 3), (6, 10, 7), (-8, 12, 7), (2.4, 14, 6), (-2, 17, 7), (9, 16, 6))):
        column((x, y, -.1), .62, h, m, True, i)
    arch((1.2, 19, 0), 4.6, 7.5, 1, m)
    for i in range(16):
        rock((r.uniform(-9, 9), r.uniform(2, 16), 0), r.uniform(.2, .75), m, i)


@scene
def ruins_night():
    ambient('#3d5a80', .7); sun('#cfe0ff', 3.4, 34, 70, 1); sun('#5a78a8', .6, 40, -90)
    m = rocky('m', '#2a2e36', '#6d6f72', .9)
    ground(rocky('g', '#1c2622', '#465044', .7), .3)
    ruins(m)
    eyes = Parts(); r = random.Random(5)
    for i in range(15):
        x, y, z = r.uniform(-8, 8), r.uniform(6, 15), r.choice((.35, .5, 1.1, 2.6))
        for s in (-1, 1):
            eyes.ball((x + s * .09, y, z), (.05, .02, .038))
    eyes.build('eyes', material('e', '#d8ff7a', .3, emit='#c9ff5a', power=5))
    cat('night', 'sit', (4.4, 6, 2.5), -140, .55); cat('pale', 'sit', (-2.2, 4.4, 0), -30, .5)
    camera((0, -5, 1.6), (.2, 8, 2.7), 33)
    finish(S('#0a1630', '#24406a', '#5a7a90', .75, .9, (.62, .24, .05, '#f2f6ff')), fog=('#33506e', 9, 34, .82), fx=[('mote', '#cfe8ff', 40)])


@scene
def eight():
    ambient('#3d5a80', .65); sun('#d8e6ff', 3, 36, 60); lamp('#ffab5a', 260, (2.6, -.4, 1.4), .4)
    m = rocky('m', '#2c2f36', '#75726e', 1.1)
    ground(rocky('g', '#1c2622', '#465044', .7), .15)
    box((-.5, 3, .5), (2.8, 1.7, 1), m); box((-.5, 3.3, 1.2), (1.9, 1.2, .5), m)
    cat('eight', 'sit', (-.55, 2.9, 1.45), -50, .82)
    for l, x, y, t, p in (('pale', -2.6, 2.6, -20, 'sit'), ('night', 1.6, 3.4, -130, 'sit'), ('three', 2.5, 1.9, -160, 'walk'), ('night', -3.4, 5, -60, 'sit')):
        cat(l, p, (x, y, 0), t, .5)
    for i, x in enumerate((-4.6, 3.6)):
        column((x, 6, 0), .7, 6 - i * 2, m, True, i)
    camera((.2, -3.3, 2), (-.05, 3, 1.95), 35)
    finish(S('#0a1630', '#24406a', '#5a7a90', .75, .9), fog=('#2c4460', 7, 22, .8))


@scene
def three():
    ambient('#465a80', .7); sun('#ffc890', 3.6, 30, -60); sun('#b0c8ff', 2.4, 34, 110)
    m = rocky('m', '#24262e', '#5d5a5a', 1.2)
    ground(m, .12)
    rock((.1, 2.2, -.75), 1.25, m, 6, .7)
    cat('three', 'sit', (0, 2, -.02), -48, .85)
    for i, x in enumerate((-3.6, 3.4)):
        column((x, 7, 0), .7, 6, m, True, i)
    camera((.4, -1.9, 1.5), (.1, 2, 1.24), 40)
    finish(S('#0a1630', '#24406a', '#5a7a90', .75, .7), fog=('#2c4460', 6, 20, .8), fx=[('mote', '#ffe0b0', 25)])


@scene
def well():
    ambient('#3a4c78', .6)
    m = rocky('m', '#23262e', '#66645f', 1.2)
    p = Parts()
    for i in range(16):
        z = i * .75
        for k in range(18):
            a = 2 * math.pi * (k + (i % 2) * .5) / 18
            box((3 * math.cos(a), 3 * math.sin(a), z), (.8, 1.02, .7), m, math.degrees(a), .06)
    ground(rocky('g', '#1a1c1e', '#45453e', 1), .2, .5, 4, .12)
    cat('pale', 'sit', (.5, .6, .05), -120, .34)
    lamp('#dbe8ff', 1500, (.6, .4, 5.5), .5); lamp('#a8c0ff', 120, (-.6, -1, 2), .4)
    camera((-.4, -2.3, .7), (.35, .9, 1.5), 22)
    finish('#9fc0ff', vignette=.6, fx=[('mote', '#e0ecff', 60)])


@scene
def five():
    ambient('#30406a', .45); lamp('#ffb060', 520, (-1, -2.6, 3), .5); lamp('#ffd090', 200, (3, -1.5, 1), .4)
    m = rocky('m', '#39343a', '#77695c', .8)
    box((0, 2.2, 2.5), (18, .8, 9), m)
    ground(m, .06, .5, 12, .3)
    stone = {}
    for i, (f, c) in enumerate((('cinder', '#a8452a'), ('tide', '#3f8f8c'), ('dusk', '#4a3c86'), ('gale', '#aeb8c8'), ('thorn', '#7c8a3c'))):
        x = -3.7 + i * 1.85
        d = dragon(f, 'proud', (x, 1.82, .75 + (0 if i != 2 else .55)), 0 if i < 2 else (180 if i > 2 else 0), .62 if i != 2 else .78,
                   colors=dict(back=c, side=c, belly=c, wing=c, vein=c, horn=c, eye='#ffe9a0', glow=None))
        d.scale.y = .12
    p = Parts()
    for k in range(12):
        a = math.pi * k / 11
        p.tube([(.3 * math.cos(a), 1.78, 4.5 + .3 * math.sin(a), .04), (.75 * math.cos(a), 1.78, 4.5 + .75 * math.sin(a), .015)], 3, 6)
    p.ball((0, 1.78, 4.5), (.2, .06, .26))
    p.build('sun', material('sn', '#ffb040', .5, emit='#ff9a2a', power=1.6))
    cat('eight', 'sit', (3.4, -.4, 0), 120, .6)
    camera((-.3, -8.4, 2.3), (-.3, 2, 2.45), 35)
    finish('#0a0c16', vignette=.6)


# ---------------------------------------------------------------- the Drowned Library
@scene
def shore():
    ambient('#4a5a86', .8); sun('#ff9a60', 2.2, 12, 60, 6); sun('#9fb0ff', 2, 40, -100)
    m = rocky('m', '#23222c', '#5a5058', .8)
    water(0, '#0c2a3a', .12, .5, .5, 300)
    for i in range(12):
        box((0, 1 + i * .8, .75 - i * .22), (4.2 - i * .02, .85, .3), m, bevel=.05)
    arch((0, 6.4, -1.5), 3.4, 6.4, .8, m)
    for i, (x, y, r) in enumerate(((-5.4, 3, 2.2), (5.6, 4, 2.5), (-9, 9, 3.4), (10, 12, 4), (-3.4, 1, .8), (3.4, .6, .7))):
        rock((x, y, -.4), r, m, i + 4)
    dragon('tide', 'sit', (3.4, 3.1, .5), -160, .8, colors=QUILL)
    camera((-.4, -6, 2.6), (.2, 6, 1.5), 34)
    finish(S('#141c40', '#5a4a72', '#ff9a5a', .56, .4, None, ('#b86a5c', .55)), fog=('#b0645a', 14, 90, .7))


@scene
def library():
    ambient('#144a5c', .8); sun('#9ff0ff', 2.4, 70, 70); lamp('#ffd98a', 380, (.4, 5, 3.4), .5)
    m = rocky('m', '#173840', '#3d6e70', .9)
    ground(m, .06, .4, 20, .4)
    tab = [material(f't{i}', c, .7) for i, c in enumerate(('#6f8f86', '#8fa08a', '#557a80', '#a08e68'))]
    r = random.Random(2)
    for s in (-1, 1):
        for i in range(4):
            x, y = s * (4.4 + .3 * i), 3 + i * 4
            box((x, y, 3), (.9, 3.4, 6.4), m, bevel=.08)
            for z in range(6):
                for k in range(9):
                    if r.random() < .85:
                        box((x - s * .42, y - 1.45 + k * .36, .5 + z * 1.02), (.5, .25, r.uniform(.5, .8)), r.choice(tab), bevel=.03, tilt=r.uniform(-7, 7))
    arch((0, 19, 0), 5, 8, 1, m)
    egg_lamp = Parts(); egg_lamp.ball((.4, 5, 3.4), .26); egg_lamp.build('pearl', material('p', '#fff2cc', .3, emit='#ffe2a0', power=8))
    dragon('tide', 'fly', (.5, 7.5, .6), -145, .9, colors=QUILL, wings='half', tilt=14)
    camera((-.3, -4.6, 2.4), (.2, 7, 2.9), 30)
    finish('#0c4a5c', fog=('#0e5266', 7, 28, .9), fx=[('mote', '#c0fff2', 130)])


@scene
def slab():
    ambient('#1c5a6a', .6); lamp('#ffd98a', 260, (-1.6, -2, 2.6), .4); lamp('#4dffe0', 90, (3, 0, 1), .5)
    m = rocky('m', '#26444a', '#6d8a80', 1.3)
    ground(m, .1, .5, 9, .2)
    box((0, 1, 1.75), (4.6, .5, 3.5), m, bevel=.1, tilt=-6)
    g = Parts()
    pts = [(.62 * math.cos(a), .62, 2.05 + .85 * math.sin(a), .035) for a in (2 * math.pi * i / 28 for i in range(29))]
    g.tube(pts, 56, 7)
    for k in range(20):
        a = 2 * math.pi * k / 20
        g.tube([(.85 * math.cos(a), .62, 2.05 + 1.08 * math.sin(a), .03), (1.25 * math.cos(a), .62, 2.05 + 1.45 * math.sin(a), .008)], 3, 6)
    # a small dragon asleep inside
    g.tube([(-.28, .62, 1.9, .015), (-.36, .62, 2.25, .05), (0, .62, 2.55, .08), (.34, .62, 2.2, .1), (.2, .62, 1.75, .09), (-.12, .62, 1.72, .06), (-.14, .62, 1.98, .07), (.02, .62, 2.06, .03)], 50, 8)
    g.build('carve', material('cv', '#ffcf70', .4, emit='#ffae3a', power=1.7))
    camera((.3, -4.3, 1.9), (0, 1, 1.75), 38)
    finish('#0c3a4a', fog=('#0e4a5c', 5, 14, .8), fx=[('mote', '#c0fff2', 70)], vignette=.6)


@scene
def leviathan():
    ambient('#0f4458', .8); sun('#7fe8ff', 2.6, 65, 60); lamp('#5affea', 500, (1, 1, 3), 1)
    m = rocky('m', '#0e2830', '#2f5a5c', .6)
    ground(m, .5, .2)
    sk = scales('lv', '#071c26', '#13505c', '#8fc8b4', 7, ('#6affe6', 4, True))
    b = Parts()
    b.tube([(-13, 15, 1, .7, .8), (-8, 13, 5, 1.2, 1.3), (-3, 15, 7, 1.5, 1.7), (3, 17, 4, 1.7, 1.8), (8, 13, 2, 1.6, 1.8), (8, 8, 4.4, 1.5, 1.6), (4.6, 7, 5.2, 1.15, 1.2), (2.4, 5.6, 4.3, .95, .95)], 120, 26)
    b.build('eel', sk)
    d = dragon('tide', 'fly', (0, 0, 0), 0, 1, spine=[(-1, 0, 1), (-.6, 0, 1), (-.2, 0, 1), (.1, 0, 1), (.3, 0, 1), (.5, 0, 1), (.7, 0, 1)], jaw=14, colors=dict(legless=True))
    # keep only the head of a dragon, made huge, on the eel's neck
    for o in d.children:
        if o.name.split('.')[0] in ('wings', 'sail', 'arm'):
            o.hide_render = True
    d.scale = (4.4,) * 3
    d.rotation_euler = (0, math.radians(14), math.radians(-122))
    d.location = (3.9, 7.6, .4)
    iron = material('iron', '#4a3a30', .6, .6)
    p = Parts()
    for i in range(15):
        x, z = 7.4 - i * .1, 1.2 + i * .42
        p.tube([(x + .42 * math.cos(a), 6.4 + (.0 if i % 2 else .42 * math.sin(a)), z + .3 * (math.sin(a) if i % 2 else 0), .1) for a in (2 * math.pi * k / 12 for k in range(13))], 24, 7)
    p.build('chain', iron)
    camera((-.6, -7, 2), (.6, 7, 3.6), 30)
    finish('#0a4458', fog=('#0a4658', 9, 30, .88), fx=[('mote', '#a8fff0', 150)])


# ---------------------------------------------------------------- Thunder Pass
def storm_sky(bolt=(.7,), seed=3):
    def f(h, w):
        img = sky(h, w, '#0b0f1e', '#262f4a', '#59607a', .8, 0, None, ('#6a7390', 1.2), seed=seed)
        r = np.random.default_rng(seed)
        for bx in bolt:
            lay = np.zeros((h, w), np.float32)

            def go(x, y, th, n):
                while y < h * .72 and n:
                    nx, ny = x + r.normal(0, w * .014), y + h * .03
                    cv2.line(lay, (int(x), int(y)), (int(nx), int(ny)), 1.0, max(1, int(th)), cv2.LINE_AA)
                    if r.random() < .16 and th > 1:
                        go(nx, ny, th * .5, 7)
                    x, y, n = nx, ny, n - 1
            go(bx * w, 0, w / 320, 99)
            img = img + np.array([.8, .86, 1], np.float32) * (lay * 3 + cv2.GaussianBlur(lay, (0, 0), w / 90) * 5 + cv2.GaussianBlur(lay, (0, 0), w / 20) * 4)[..., None]
        return img
    return f


@scene
def storm():
    ambient('#4a5678', .7); sun('#cfdcff', 4, 30, 55); sun('#6a7ab0', .8, 40, -100)
    m = rocky('m', '#1a1d28', '#4a4e5e', .5)
    for i, (x, y, t) in enumerate(((-6.4, 7, 2.6), (7.4, 9, 3.1), (-12, 22, 4), (13, 26, 4.4), (1, 44, 4))):
        rock((x, y, -5), 4.6, m, i + 3, 1, tall=t)
    column((7, 6.4, 7.4), .8, 3.6, material('t', '#4a4752', .9)); lamp('#ffb450', 200, (6.6, 4.6, 10.4), .3)
    dragon('gale', 'fly', (-.5, 6, 3.1), -25, .95, tilt=-6, roll=26); sun('#b8c4e8', 2, 20, -70)
    camera((0, -8, 2.4), (.4, 8, 4), 30)
    finish(storm_sky((.42, .8)), fog=('#4a5474', 14, 60, .8), fx=[('rain', '#c0ccec', 420)])


@scene
def bridge():
    ambient('#4a5678', .7); sun('#cfdcff', 3.4, 34, 60); sun('#8a90b0', .8, 30, -70)
    m = rocky('m', '#1a1d28', '#4a4e5e', .5); w = rocky('w', '#2c2018', '#6b5038', 2)
    rock((-7.6, 3, -6), 6, m, 3, 1, tall=1.5); rock((11.6, 15, -6), 6, m, 5, 1, tall=1.7)
    f = lambda t: V((-3.6 + 9.4 * t, 1.6 + 9.6 * t, 1.6 + 2.2 * t - 2.5 * math.sin(math.pi * t)))
    for i in range(34):
        if i in (13, 14, 15, 19):
            continue
        q = f(i / 33)
        box(q, (.24, 1.7, .08), w, 45 + (i % 3) * 3, .01, (i % 5 - 2) * 3)
    p = Parts()
    side = V((-.7, .7, 0))
    for s in (-1, 1):
        for up in (0, 1.05):
            p.tube([(*(f(i / 16) + side * s * .85 + V((0, 0, up))), .04) for i in range(17)], 60, 6)
        for i in range(12):
            q = f(i / 11) + side * s * .85
            p.tube([(*q, .02), (*(q + V((0, 0, 1.05))), .02)], 2, 5)
    p.build('rope', material('rope', '#6b5a40', .9))
    sun('#c8d4f4', 2.2, 25, -80); dragon('gale', 'prowl', f(.52) + V((0, 0, .05)), -135, .85, colors=dict(ISOLDE, back='#46608c', side='#7f9cc4', wing='#8fb0dc'), jaw=14)
    r = random.Random(3); pm = material('paper', '#f3e6c4', .8, emit='#f3e6c4', power=.25)
    for i in range(14):
        box((r.uniform(-1.5, 5), r.uniform(3, 7), r.uniform(-1.6, 3.2)), (.34, .24, .01), pm, r.uniform(0, 180), 0, r.uniform(-60, 60))
    lamp('#ffe0b0', 260, (.6, 3.4, 3.4), .4); camera((-2.2, -5, 3.2), (1.2, 6, 1), 34)
    finish(storm_sky((.86,), 5), fog=('#4a5474', 10, 34, .85), fx=[('rain', '#c0ccec', 380)])


@scene
def bell():
    ambient('#48547a', .7); sun('#c8d8ff', 3, 30, 70); lamp('#ffb450', 420, (-2.4, 1, 2.6), .4)
    m = rocky('m', '#26262e', '#5f5a60', 1)
    box((0, 4, -.2), (9, 8, .4), m)
    for x in (-3.6, 3.6):
        for y in (1.6, 7):
            column((x, y, 0), .42, 5.6, m)
    box((0, 1.6, 5.8), (8.8, .7, .6), m); box((0, 7, 5.8), (8.8, .7, .6), m); box((0, 4.3, 5.7), (.5, 6, .5), rocky('b', '#2c2018', '#5b4430', 2))
    prof = [(.35, 5.2), (.62, 5.05), (.78, 4.6), (.86, 3.9), (1.02, 3.2), (1.42, 2.7), (1.48, 2.55)]
    p = Parts()
    p.tube([(1.1, 4.3, z, r) for r, z in prof[::-1]], 40, 36, up=V((1, 0, 0)))
    b = p.build('bell', material('bz', '#8a5a24', .3, .95))
    dragon('gale', 'sit', (-1.7, 4.2, 0), -30, .92, colors=ISOLDE)
    camera((.3, -5, 2.3), (0, 4, 2.7), 33)
    finish(storm_sky((.9,), 8), fog=('#4a5474', 14, 40, .8), fx=[('rain', '#aab8dc', 120)])


@scene
def storm_eye():
    ambient('#8fa6e0', .9); sun('#fff0d0', 6, 70, 60)
    r = random.Random(5)
    m = material('cl', '#dfe6fa', 1)
    p = Parts()
    for i in range(330):
        a, z = r.uniform(.15, 3), r.uniform(-9, 18)
        R = 19 + r.uniform(-1.5, 3) + z * .35
        q = r.uniform(1.3, 3)
        p.ball((R * math.cos(a), 12 + R * math.sin(a), z), (q, q, q * .7), seg=10)
    c = p.build('cloud', m, .5, 6)
    t = bpy.data.textures.new('n', 'CLOUDS'); t.noise_scale = 1.6
    d = c.modifiers.new('d', 'DISPLACE'); d.texture, d.strength = t, 1.7
    dragon('gale', 'fly', (-1, 8, 2.2), -30, 1, tilt=22, roll=-20, colors=dict(back='#141c34', side='#2c3a62', wing='#3d5590')); dragon('gale', 'swoop', (4.6, 14, 5.4), -150, .75, colors=dict(back='#141c34', side='#2c3a62', wing='#3d5590'))
    camera((0, -3.5, .2), (0, 10, 4), 26)
    finish(S('#1c3c86', '#4a78c8', '#a8c4f0', .9, .5), fog=('#6f8cd0', 14, 44, .7), fx=[('mote', '#ffffff', 60)])


# ---------------------------------------------------------------- the Glasswood
def glass(color='#8fe0dc', rough=.06):
    m = material('glass', color, rough, emit=color, power=.12)
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Transmission Weight'].default_value, b.inputs['IOR'].default_value = .55, 1.3
    return m


def glass_wood(seed=3, n=20, clear=2.6):
    g = glass()
    r = random.Random(seed)
    for i in range(n):
        x, y = r.uniform(clear, 14) * r.choice((-1, 1)), r.uniform(4, 26)
        tree((x, y, 0), r.uniform(6, 11), g, seed=seed * 9 + i, bare=True)
    for i in range(14):
        crystal((r.uniform(-8, 8), r.uniform(2, 14), 0), r.uniform(.4, 1.2), g, i)


@scene
def glasswood():
    ambient('#5a78b0', .9); sun('#ffc8e0', 4, 24, 70); sun('#80ffe8', 1.6, 40, -120)
    ground(rocky('g', '#23323e', '#6d8f98', .6), .35)
    glass_wood()
    w = material('w', '#ffb35a', .4, emit='#ff8c2a', power=5)
    p = Parts(); r = random.Random(1)
    for i in range(16):
        p.ball((math.sin(i * .5) * 1.1, i * 1.05, .06), (r.uniform(.05, .12), r.uniform(.05, .12), .03), seg=8)
    p.build('drops', w)
    camera((0, -5.5, 1.7), (0, 9, 2.8), 32)
    finish(S('#141d4a', '#4a5a9a', '#d49ac0', .75, .7, (.3, .22, .035, '#ffe6f2')), fog=('#7f86b8', 9, 32, .85), fx=[('mote', '#c8fff6', 80)])


@scene
def glass_touch():
    ambient('#5a78b0', .8); sun('#ffc8e0', 3, 30, 60); lamp('#8ffff0', 220, (.6, .4, 2), .4)
    ground(rocky('g', '#23323e', '#6d8f98', .6), .3)
    g = glass('#9ff0ea')
    tree((.9, 2.2, 0), 7, g, seed=12, bare=True); crystal((2.3, 2.6, 0), 1.7, g, 4); crystal((-.6, 3, 0), 1.2, g, 6)
    glow = Parts()
    for i in range(6):
        glow.tube([(.9 + .5 * (i + 1) * math.cos(a) * .55, 2.15, 2 + .5 * (i + 1) * math.sin(a) * .55, .012) for a in (2 * math.pi * k / 20 for k in range(21))], 40, 5)
    glow.build('ring', material('ring', '#d8fffa', .3, emit='#a8fff4', power=1.5))
    glass_wood(4, 14, 4)
    camera((-.6, -2.8, 1.8), (.8, 2.2, 2), 34)
    finish(S('#141d4a', '#4a5a9a', '#d49ac0', .75, .7), fog=('#7f86b8', 6, 24, .85), fx=[('mote', '#d8fffa', 120)])


@scene
def glass_dragon():
    ambient('#5a78b0', .85); sun('#ffc8e0', 4, 30, 70); sun('#9fe8ff', 2, 30, -60); lamp('#cdbcff', 240, (1.8, .6, 1.2), .3)
    ground(rocky('g', '#23323e', '#6d8f98', .6), .25)
    glass_wood(5, 18, 4)
    d = dragon('dusk', 'proud', (-.8, 4.2, 0), -38, 1.1)
    g = glass('#7f9fd8', .12)
    for o in d.children:
        if not o.name.startswith(('eyes', 'pupils')):
            o.data.materials.clear(); o.data.materials.append(g)
    lantern((1.5, 2.7, 0))
    camera((.5, -3.8, 1.7), (.1, 4, 2.2), 35)
    finish(S('#141d4a', '#4a5a9a', '#d49ac0', .75, .7), fog=('#7f86b8', 8, 28, .85), fx=[('mote', '#e8dcff', 80)])


def lantern(at, k=1.0):
    p, q = Parts(), Parts()
    x, y, z = at
    for a in range(6):
        c, s_ = math.cos(a * math.pi / 3) * .28 * k, math.sin(a * math.pi / 3) * .28 * k
        p.tube([(x + c, y + s_, z + .06, .025 * k), (x + c, y + s_, z + .8 * k, .025 * k)], 2, 6)
    p.tube([(x, y, z, .36 * k), (x, y, z + .08 * k, .33 * k)], 2, 14); p.tube([(x, y, z + .78 * k, .34 * k), (x, y, z + .95 * k, .2 * k), (x, y, z + 1.05 * k, .05 * k)], 6, 14)
    p.tube([(x + .18 * k * math.cos(a), y, z + 1.12 * k + .2 * k * math.sin(a), .02 * k) for a in (math.pi * i / 8 for i in range(9))], 16, 6)
    p.build('frame', material('lf', '#6b4c9a', .3, .8))
    q.ball((x, y, z + .42 * k), .15 * k)
    q.build('star', material('st', '#f0e6ff', .3, emit='#d2c0ff', power=3))


@scene
def item_lantern():
    ambient('#3a3f70', .5); lamp('#cdbcff', 40, (.8, -1.2, 1.5), .2); lamp('#cdbcff', 14, (0, 0, .75), .1)
    ground(rocky('g', '#23263a', '#5a5a7a', 1.6), .15, .5, 7, .15)
    lantern((0, 0, .05), 1.35)
    camera((0, -3.8, 1.35), (0, 0, .78), 46)
    finish(S('#0a0c20', '#1b1c40', '#2a2a55', .8, .8), fog=('#1b1c40', 4, 10, .8), fx=[('mote', '#d8c8ff', 60)], vignette=.6)


@scene
def vesper():
    ambient('#4a5a9a', .8); sun('#d8c0ff', 3.4, 30, 65); lamp('#ff9040', 300, (1.9, 1.1, .8), .3); sun('#9fb0ff', 1.6, 30, -70)
    ground(rocky('g', '#23323e', '#6d8f98', .6), .25)
    glass_wood(6, 16, 4)
    dragon('dusk', 'lie', (-.9, 4, .05), -36, 1.05, torn=True)
    egg((1.5, 2.5, .5), .42, 7)
    camera((.6, -3, 1.45), (.2, 3.7, 1.15), 36)
    finish(S('#10163c', '#3c4684', '#a87ab0', .75, .8), fog=('#5a62a0', 8, 28, .85), fx=[('ember', '#ff9a4a', 30)])


# ---------------------------------------------------------------- the forges
def foundry():
    m = rocky('m', '#17120f', '#40312a', .8)
    ground(m, .08, .4, 22, .4)
    box((0, 20, 5), (30, 1, 14), m)
    for s in (-1, 1):
        for i in range(3):
            column((s * 6.6, 3 + i * 6, 0), .9, 12, m, seed=i)
    arch((0, 15, 0), 5.4, 8, 1.1, m)
    mesh('fl', [(-2.6, 15.4, 0), (2.6, 15.4, 0), (2.6, 15.4, 5.6), (-2.6, 15.4, 5.6)], [(0, 1, 2, 3)], material('fg', '#ff6a1a', 1, emit='#ff5a10', power=1.7))
    lamp('#ff8a34', 1300, (0, 12, 4.5), 1.5)
    return m


@scene
def forge():
    ambient('#54424a', .7); m = foundry(); sun('#a0b0e8', 2.2, 45, -60)
    steel = material('st', '#8b8f98', .25, 1)
    for s in (-1, 1):
        for i in range(4):
            box((s * 4.3, 3 + i * 3, 1), (1.6, 2.2, .16), rocky('w', '#241a14', '#51392a', 2))
            p = Parts()
            for k in range(6):
                x, y = s * 4.3 + (k % 2 - .5) * .7, 2.3 + i * 3 + (k // 2) * .7
                for j in (-.12, 0, .12):
                    p.tube([(x + j, y, 1.1, .05), (x + j, y - .1, 1.4, .045), (x + j, y - .32, 1.55, .004)], 8, 7)
            p.build('claws', steel)
    dragon('cinder', 'stand', (-1.9, 8.6, 0), -20, .95); dragon('cinder', 'prowl', (2.4, 11, 0), 160, .85)
    box((.6, 6.4, .5), (1.3, .8, 1), steel, 10); lamp('#ffb050', 160, (.6, 5.8, 1.6), .2)
    camera((-.2, -4.6, 2.6), (0, 9, 2.2), 31)
    finish('#1a0c08', fog=('#7a3014', 10, 34, .6), fx=[('ember', '#ffa23c', 170)])


@scene
def ferro():
    ambient('#54424a', .6); foundry(); sun('#ffc898', 3, 28, -50); sun('#8aa0ff', 1.6, 34, 120)
    dragon('cinder', 'sit', (-1, 4.4, 0), -36, 1.12, colors=FERRO)
    steel = material('st', '#8b8f98', .25, 1)
    box((2.1, 3, .45), (1.5, .9, .9), steel, -15); box((2.1, 3, .98), (2.1, .7, .25), steel, -15)
    h = material('hot', '#ffb040', .5, emit='#ff7a1a', power=6)
    box((2.1, 2.95, 1.16), (.9, .14, .1), h, -15); lamp('#ff8a30', 120, (2.1, 2.4, 1.7), .2)
    camera((.7, -3.2, 2.1), (.25, 4, 2.2), 36)
    finish('#1a0c08', fog=('#7a3014', 9, 30, .65), fx=[('ember', '#ffa23c', 110)])


@scene
def forge_fire():
    ambient('#5a3a34', .7); foundry(); sun('#ffc090', 2, 40, -80)
    for i, (x, y, h) in enumerate(((-5, 6, 3.4), (5.2, 6, 4), (-3.6, 11, 4.4), (3.6, 12, 3.6), (0, 14, 2.6), (-7, 9, 4))):
        fire((x, y, 0), h, seed=i, light=260)
    b = rocky('b', '#120c0a', '#3a2820', 1.5)
    box((.6, 6.6, 2.1), (8, .6, .6), b, 12).rotation_euler = (0, math.radians(24), .2)
    dragon('cinder', 'lie', (1.9, 4, 0), -150, .7, head=(.9, .1, .5), jaw=16, colors=dict(glow=None)); dragon('cinder', 'sit', (-1.7, 4.4, 0), -30, .7, colors=dict(glow=None, side='#8f3a1a'))
    camera((0, -4.4, 1.9), (0, 7, 2.1), 31)
    finish('#3a1008', fog=('#a83c10', 8, 28, .6), fx=[('ember', '#ffc04c', 260)])


# ---------------------------------------------------------------- on the road
@varied
def camp(f):
    ambient('#24345e', .6); sun('#9fb8ff', 1.8, 40, 70); fire((.9, 3.1, 0), 1, light=420)
    ground(rocky('g', '#1b2020', '#434840', .8), .2)
    r = random.Random(6); b = rocky('bark', '#17120e', '#3a2c20', 2); l = material('n', '#18302c', .9)
    for i in range(24):
        tree((r.uniform(3, 15) * r.choice((-1, 1)), r.uniform(7, 24), 0), r.uniform(6, 11), b, l, i, pine=True)
    dragon(f, 'lie', (-1.5, 4, .05), -30, 1)
    for i in range(6):
        rock((.9 + .75 * math.cos(i), 3.1 + .75 * math.sin(i), .02), .2, b, i)
    camera((.4, -4, 1.7), (0, 4, 1.35), 34)
    finish(S('#070c22', '#1a2a54', '#3f5478', .7, 1), fog=('#24365c', 9, 30, .85), fx=[('ember', '#ff9a3c', 45)])


@scene
def bird():
    ambient('#3a4a78', .7); sun('#cfdcff', 3.4, 36, 70); sun('#8090c0', .8, 30, -70)
    m = rocky('m', '#22252e', '#575a64', .8, snow='#c4d0ea')
    ground(m, .3); rock((-.8, 4.4, -.7), 2, m, 3, .7)
    dragon('gale', 'sit', (-1, 4, .55), -24, .8, colors=ROOK, torn=True, head=(1, -.25, .25))
    k = material('crow', '#0a0a10', .5); p = Parts()
    c = V((1.55, 3, 3.1))
    p.tube([(*(c + V((-.42, 0, -.06))), .02), (*(c + V((-.2, 0, 0))), .09), (*(c + V((.05, 0, .05))), .1), (*(c + V((.2, 0, .13))), .065), (*(c + V((.36, 0, .1))), .004)], 20, 9)
    for s in (1, -1):
        w = [c + V((.1, .05 * s, .05)), c + V((.05, .45 * s, .4)), c + V((-.2, 1 * s, .55)), c + V((-.4, .7 * s, .25)), c + V((-.2, .05 * s, 0))]
        p.add((w, [(0, 1, 2, 3, 4)]))
    p.build('crow', k); box(c + V((0, -.02, -.2)), (.12, .08, .2), material('pp', '#f5e6c0', .8, emit='#f5e6c0', power=.5), 0, .01)
    for i in range(9):
        tree((-12 + i * 3, 12 + (i % 3) * 3, 0), 8, k, k, i, pine=True)
    camera((.5, -3.6, 2.1), (.2, 4, 2.2), 36)
    finish(S('#0c1638', '#2a4078', '#7a8cb4', .75, .8, (.74, .3, .07, '#f4f6ff')), fog=('#4a5c90', 9, 28, .85), fx=[('snow', '#eef4ff', 110)])


@scene
def patrol():
    ambient('#4a5a86', .8); sun('#cfdcff', 3, 30, 75); lamp('#ff9a4a', 260, (-1.6, 2, 2.6), .3); lamp('#ff9a4a', 260, (2.8, 3, 2.8), .3)
    m = rocky('m', '#22252e', '#575a64', .8, snow='#c4d0ea')
    ground(m, .25)
    b = material('k', '#0e1014', .9)
    for i in range(16):
        tree(((-1) ** i * (4 + i * .7), 7 + (i % 5) * 3, 0), 9, b, b, i, pine=True)
    dragon('cinder', 'prowl', (-2.4, 4.4, 0), -48, .95); dragon('gale', 'stand', (2.4, 5.4, 0), -130, .95); dragon('thorn', 'stand', (.2, 9, 0), -80, .95)
    camera((0, -4, 1.3), (0, 5, 1.7), 33)
    finish(S('#0c1638', '#2a4078', '#6a7ca4', .75, .7), fog=('#3c4c7c', 8, 24, .88), fx=[('snow', '#eef4ff', 190)])


@varied
def north(f):
    ambient('#4a6a90', .8); sun('#a8ffe0', 2, 40, 80); sun('#c0ccff', 2.4, 26, -50)
    m = rocky('m', '#1d2836', '#4d5c70', .3, snow='#cfdcf4')
    ground(m, .8, .09, 60, .9, lift=lambda x, y: -3)
    for i in range(7):
        peak((-46 + i * 15, 52 + (i % 3) * 14, -7), 20, 13 + (i * 7 % 6), m, i + 2)
    sun('#ffc890', 2.6, 25, -70)
    dragon(f, 'fly', (-.6, 7, 2.1), -24, 1, tilt=10, roll=-8, colors=dict(back='#33415c', side='#56688c', wing='#6f86b4') if f == 'gale' else None)
    camera((0, -7, 2.4), (.2, 8, 2.2), 32)
    finish(S('#050c20', '#122a48', '#3a6a80', .72, 1, (.8, .17, .032, '#fff4dc'), None, ('#3affa8', '#8a6aff')), fog=('#33586e', 16, 90, .8), fx=[('snow', '#eef4ff', 90)])


@scene
def battle():
    ambient('#5a608a', .8); sun('#ff8a50', 5, 8, 82, 2); sun('#8fa0e0', 1.4, 40, -90)
    ground(rocky('g', '#2a2c36', '#6a6c7a', .4, snow='#a8b0cc'), .4, .1, 40, .6)
    r = random.Random(9)
    for i in range(12):
        s = -1 if i % 2 else 1
        f = (('cinder', 'thorn'), ('tide', 'gale'))[s > 0][i // 2 % 2]
        dragon(f, r.choice(('stand', 'proud', 'prowl')), (s * r.uniform(3, 9.5), 5 + i * 1.15, 0), 0 if s < 0 else 180, r.uniform(.8, 1), jaw=r.choice((0, 14)))
    for i in range(8):
        s = -1 if i % 2 else 1
        x, y = s * (4 + i * .9), 7 + i * 1.6
        p = Parts(); p.tube([(x, y, 0, .05), (x, y, 5, .04)], 2, 6); p.build('pole', material('pl', '#2a1c14', .9))
        c = ('#9c2a1a', '#1f7a80')[s > 0]
        land(lambda u, v: .16 * math.sin(u * 4), 0, 1.6, 0, 2, .1, material('bn', c, .9)).matrix_world = Matrix.Translation((x, y, 2.9)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    camera((0, -5.5, 2.4), (0, 9, 2.1), 30)
    finish(S('#1a1a3c', '#6a4264', '#ff8a4a', .62, .3, (.5, .4, .06, '#ffe0b8'), ('#a04c4c', .6)), fog=('#a85a4c', 12, 40, .75), fx=[('snow', '#ffe8dc', 80)])


@scene
def cats_night():
    ambient('#465a90', .8); sun('#cfdcff', 3, 40, 70); lamp('#ff9a4a', 220, (-3.4, 4.4, 1.5), .3)
    ground(rocky('g', '#2a2c36', '#6a6c7a', .4, snow='#a8b0cc'), .2)
    st = material('st', '#a4a9b4', .22, 1)
    r = random.Random(3)
    for i, (l, x, y, t) in enumerate((('three', -1.1, 1.8, -25), ('night', 1, 3, -15), ('pale', -2.7, 4.2, -30), ('eight', 2.8, 4.6, -10), ('night', -.4, 6, -20), ('three', 3.6, 7.4, -10), ('pale', .9, 8.4, -20))):
        cat(l, 'walk', (x, y, 0), t, .52)
        p = Parts(); a = math.radians(t); hx, hy = x + .78 * math.cos(a), y + .78 * math.sin(a) - .08
        for j in (-.07, 0, .07):
            p.tube([(hx + j, hy, .86, .03), (hx + j, hy - .06, .68, .028), (hx + j, hy - .2, .56, .003)], 8, 6)
        p.build('claw', st)
    dragon('cinder', 'curl', (-4.2, 8, 0), 20, 1, colors=dict(glow=None)); dragon('gale', 'curl', (5, 11, 0), 150, 1)
    camera((.3, -3.2, 1.2), (.1, 5, .8), 34)
    finish(S('#0a1432', '#24386c', '#5a6c98', .7, 1), fog=('#33467a', 8, 26, .85), fx=[('snow', '#eef4ff', 60)])


# ---------------------------------------------------------------- the Starwell
@scene
def door():
    ambient('#4a6a90', .8); sun('#c0d4ff', 2.6, 34, -60); lamp('#cdbcff', 420, (0, 3, 3), .5)
    m = rocky('m', '#1d2430', '#525c70', .6, snow='#cfdcf4')
    ground(m, .3)
    for i, (x, y, r) in enumerate(((-7.6, 8, 4.4), (7.6, 8, 4.4), (0, 21, 8), (-10, 6, 4), (10, 6, 4))):
        rock((x, y, 1), r, m, i + 1, 1.2)
    st = rocky('st', '#14141f', '#33334a', 1)
    box((0, 6, 2.6), (5, .7, 6), st, bevel=.12)
    p = Parts()
    for i in range(5):
        a = math.radians(90 + i * 72); c = V((math.cos(a), 0, math.sin(a))); s_ = V((-math.sin(a), 0, math.cos(a))); o = V((0, 5.6, 3))
        for k in (-.34, 0, .34):
            p.tube([(*(o + c * .3), .05), (*(o + c * 1.0 + s_ * k * .8), .04), (*(o + c * 1.65 + s_ * k * 1.7), .01)], 8, 6)
    p.tube([(1.95 * math.cos(a), 5.6, 3 + 1.95 * math.sin(a), .035) for a in (2 * math.pi * i / 30 for i in range(31))], 60, 6)
    p.build('sign', material('sg', '#e6dcff', .4, emit='#b9a5ff', power=3))
    camera((0, -4.6, 1.7), (0, 6, 2.7), 32)
    finish(S('#050c20', '#122a48', '#3a6a80', .72, 1, None, None, ('#3affa8', '#8a6aff')), fog=('#33586e', 11, 34, .75), fx=[('snow', '#eef4ff', 100)])


def starwell():
    m = rocky('m', '#171c2c', '#434c66', .6, snow='#aebcdc')
    r = random.Random(2)
    for i in range(18):
        a = math.pi * i / 17
        rock((17 * math.cos(a), 10 + 17 * math.sin(a), 0), r.uniform(4, 6.5), m, i, 1.3)
    water(0, '#060a1c', .03, .06, .3, 40)
    st = Parts()
    for i in range(420):
        x, y = r.uniform(-15, 15), r.uniform(-5, 24)
        q = .012 + .045 * r.random() ** 4
        st.ball((x, y, .012), (q, q, .008), seg=5)
    st.build('stars', material('st', '#e8ecff', .3, emit='#dfe6ff', power=9))
    rock((0, 8.6, -1.45), 3.4, m, 9, .5)
    return m


@scene
def starwell_far():
    ambient('#33406e', .7); sun('#b8c8ff', 2, 50, 70); starwell()
    egg((.5, 6.6, .85), .52, 9)
    dragon('dusk', 'proud', (-1.3, 8, .25), -30, .95)
    camera((0, -6.5, 2.7), (0, 8, 1.9), 31)
    finish(S('#050822', '#141c4c', '#33407a', .8, 1.6, (.72, .13, .034, '#fff6e2')), fog=('#26305e', 12, 40, .6), fx=[('mote', '#d8e0ff', 60)])


@scene
def vesper_close():
    ambient('#33406e', .7); sun('#c8d0ff', 2.6, 40, 60); starwell(); lamp('#ff9040', 420, (2.2, 4, 1.6), .4); sun('#a898ff', 1.4, 30, -60)
    dragon('dusk', 'proud', (-1.2, 7.2, .2), -40, 1.05)
    camera((.8, 1.4, 2.6), (.05, 6.8, 2.75), 38)
    finish(S('#050822', '#141c4c', '#33407a', .8, 1.6), fog=('#26305e', 10, 36, .6), fx=[('ember', '#ff9a4a', 35)])


@scene
def ember_close():
    ambient('#26305a', .5); starwell(); lamp('#a898ff', 120, (-2.4, 4.4, 2.4), .4)
    egg((0, 7, 1.75), .85, 6, cracked=.04)
    camera((0, 2, 2.4), (0, 7, 1.75), 36)
    finish(S('#050822', '#141c4c', '#33407a', .8, 1.6), fog=('#26305e', 8, 34, .6), fx=[('ember', '#ffb05a', 80)], vignette=.6)


@scene
def warden_comes():
    ambient('#33406e', .7); sun('#fff0d0', 3.4, 38, 80); starwell(); lamp('#ffa860', 900, (1.4, 4, 2.6), .4)
    dragon('warden', 'fly', (-.4, 9.5, 2.9), -52, 1.3, tilt=4, wings='up', jaw=16)
    dragon('cinder', 'fly', (-6.5, 16, 6), -40, .85); dragon('gale', 'fly', (6, 17, 6.4), -130, .85); dragon('thorn', 'fly', (3, 22, 9), -100, .8)
    camera((0, -4, 1.6), (0, 9, 4), 29)
    finish(S('#0a0a24', '#2a1c4a', '#5a3a5a', .8, 1, (.55, .16, .06, '#ffe8c8')), fog=('#3a2c54', 12, 44, .6), fx=[('ember', '#ff9a4a', 60)])


@scene
def fight():
    ambient('#33406e', .7); sun('#ffd0a0', 3.4, 30, 60); starwell(); fire((.4, 6.6, .6), 1.6, light=900)
    dragon('warden', 'proud', (2.6, 7.6, .1), -165, 1.15, jaw=20, wings='up')
    dragon('dusk', 'prowl', (-2.6, 7.4, .1), -15, 1, jaw=18, wings='half')
    cat('three', 'walk', (.2, 4.6, .9), 12, .55)
    rock((.1, 4.7, -.35), 1.15, rocky('r', '#171c2c', '#434c66', .8), 4, .9)
    camera((0, -3.4, 1.7), (.1, 7, 2.1), 30)
    finish(S('#0a0a24', '#2a1c4a', '#5a3a5a', .8, 1), fog=('#3a2c54', 11, 40, .6), fx=[('ember', '#ffae4a', 220)])


# ---------------------------------------------------------------- things
def table():
    ambient('#6a6478', .6); sun('#ffd2a0', 3.4, 40, 140); lamp('#ff8a3a', 60, (-1.8, .8, 1), .3); lamp('#8fa8ff', 50, (2, .3, 1.2), .3)
    ground(rocky('g', '#241c18', '#54443a', 2), .1, .7, 7, .12)


@scene
def item_letters():
    table()
    pm = rocky('p', '#cdb27e', '#efdfb4', 2)
    for i in range(5):
        box((-.3 + i * .15, -.1 + i * .12, .12 + i * .05), (1.5, 1, .04), pm, -22 + i * 15, .02)
    w = Parts(); w.ball((.34, .3, .42), (.2, .2, .06)); w.build('wax', material('wx', '#8f1420', .3))
    box((.34, .3, .48), (.16, .05, .03), material('wx2', '#5e0a14', .3), 30, .01); box((.34, .3, .48), (.05, .16, .03), material('wx3', '#5e0a14', .3), 30, .01)
    camera((0, -2.9, 2.1), (0, .1, .2), 46)
    finish('#100a0c', fog=('#20161c', 4, 9, .8), vignette=.6)


@scene
def item_key():
    table()
    g = material('g', '#b8bcc8', .22, 1); p = Parts()
    p.tube([(-.95 + .34 * math.cos(a), .34 * math.sin(a), .2, .07) for a in (2 * math.pi * i / 20 for i in range(21))], 50, 10)
    p.tube([(-.62, 0, .2, .07), (.95, 0, .2, .07)], 4, 10)
    for x, h in ((.9, .34), (.7, .24), (.5, .34)):
        p.tube([(x, 0, .2, .055), (x, -h, .2, .055)], 3, 8)
    o = p.build('key', g); o.rotation_euler = (0, 0, .45)
    camera((0, -2.7, 2), (0, 0, .15), 46)
    finish('#100a0c', fog=('#20161c', 4, 9, .8), vignette=.6)


@scene
def item_claws():
    table()
    st, le = material('s', '#a4a9b4', .2, 1), material('l', '#4a2c1c', .8)
    p, q = Parts(), Parts()
    for x in (-.65, .65):
        for j in (-.27, 0, .27):
            p.tube([(x + j, .35, .3, .1), (x + j * 1.15, -.05, .42, .095), (x + j * 1.3, -.5, .3, .05), (x + j * 1.35, -.68, .08, .004)], 16, 9)
        q.tube([(x - .45, .4, .28, .14), (x + .45, .4, .28, .14)], 4, 10)
    p.build('c', st); q.build('b', le)
    camera((0, -3, 1.9), (0, -.05, .22), 44)
    finish('#100a0c', fog=('#20161c', 4, 9, .8), vignette=.6)


@scene
def item_shell():
    ambient('#5a80a0', .7); sun('#ffd0b0', 3.4, 40, 130); lamp('#7ffff0', 60, (1.6, -.8, .9), .3)
    ground(rocky('g', '#6a5844', '#b09a78', 1.4), .12, .7, 7, .12)
    p = Parts()
    pts = []
    for i in range(60):
        t = i / 59; a = t * 4.6 * math.pi; R = .04 + .62 * t ** 1.7
        pts.append((R * math.cos(a), R * math.sin(a) * .5 + .0, .55 + R * math.sin(a) * .8 - (1 - t) * .0, .03 + .34 * t ** 1.8))
    p.tube(pts, 150, 14)
    p.build('shell', rocky('sh', '#c87a5a', '#ffe6cc', 2.2, .3), .02, 3)
    camera((.1, -4.4, 1.7), (.15, 0, .75), 44)
    finish(S('#2a4a6a', '#6a8aa0', '#e0b090', .7), fog=('#8a8a90', 4, 10, .8), vignette=.5)


@scene
def item_stars():
    """The road not taken: night sky and one small light far below."""
    ambient('#22305a', .6); sun('#a0b4ff', 1.6, 40, 60)
    m = rocky('m', '#10141f', '#2c3446', .3)
    for i in range(8):
        peak((-40 + i * 11, 40 + (i % 3) * 9, -9), 15, 13 + i % 4 * 2, m, i)
    lamp('#ffa040', 4000, (3, 27, 1), .6)
    camera((0, -7, 2), (0, 20, 5), 32)
    finish(S('#04071a', '#101c46', '#2c4270', .8, 2, (.24, .24, .03, '#fff4dc', .5)), fog=('#1c2c54', 18, 80, .8))


# ---------------------------------------------------------------- endings
@scene
def e_home():
    ambient('#5a5a78', .7); sun('#ffb878', 3.6, 14, 60); fire((1.6, 4.4, 0), .9, light=360)
    m = rocky('m', '#2a2628', '#5f5652', .8, snow='#c8d0e6')
    ground(m, .2); rock((-5, 8, 0), 4.6, m, 2, 1.1); rock((6, 10, 0), 5, m, 5, 1.1); arch((0, 9, 0), 6, 7, 1.6, m)
    for f, x, y, t in (('cinder', -1.7, 5, -30), ('gale', 3.4, 6, -150), ('thorn', .4, 7, -80)):
        dragon(f, 'curl' if f != 'cinder' else 'lie', (x, y, 0), t, .85, colors=dict(glow=None))
    camera((0, -4, 1.9), (0, 6, 1.7), 32)
    finish(S('#2a2c58', '#8a5a78', '#ffb070', .7, .5), fog=('#8a6474', 10, 34, .75), fx=[('snow', '#fff0e4', 90)])


@scene
def e_cats():
    ambient('#5a6a9a', .8); sun('#ffc48a', 4, 18, 50); sun('#8fa8ff', 1.2, 40, -90)
    m = rocky('m', '#3a3638', '#8a7c70', .9)
    ground(rocky('g', '#2a3226', '#5a5c40', .7), .25); ruins(m)
    r = random.Random(8)
    for i in range(12):
        x, y = r.uniform(-4.4, 4.4), r.uniform(2.4, 7)
        cat(r.choice(('three', 'eight', 'night', 'pale')), r.choice(('sit', 'sit', 'walk')), (x, y, 0), r.uniform(-150, -30), .5)
    cat('eight', 'sit', (4.4, 6, 2.5), -120, .55)
    camera((0, -4.6, 1.7), (0, 6, 2), 32)
    finish(S('#2a3a70', '#a8708a', '#ffc080', .75, .3, None, ('#ffb080', .4)), fog=('#c08a80', 9, 34, .75), fx=[('mote', '#ffe6b0', 60)])


@scene
def e_storm():
    ambient('#6a78b0', .8); sun('#fff0c8', 5, 24, 60); sun('#8090ff', 1, 30, -100)
    for i, (x, y, z, t, s_, p) in enumerate(((-1.4, 7, 2, -28, 1.1, 'fly'), (4, 13, 4.6, -30, .85, 'swoop'), (-6, 14, 5.4, -28, .8, 'fly'), (1, 22, 7.6, -30, .8, 'fly'), (8, 24, 8, -30, .8, 'fly'))):
        dragon('gale', p, (x, y, z), t, s_, tilt=12, roll=-14)
    camera((0, -5, 1.4), (0, 9, 4), 30)
    finish(storm_sky((.2, .9), 11), fog=('#5a6690', 12, 40, .7), fx=[('rain', '#dfe6ff', 160)])


@scene
def e_glass():
    ambient('#6a88c0', .9); sun('#ffd8ea', 4, 34, 60); lamp('#8ffff0', 300, (1.8, 1.6, 2), .5)
    ground(rocky('g', '#23323e', '#6d8f98', .6), .25); glass_wood(8, 20, 4)
    d = dragon('gale', 'curl', (.2, 4, .05), -20, 1.15, colors=dict(horns='sweep'), asleep=True)
    g = glass('#a8f0f0', .1)
    for o in d.children:
        o.data.materials.clear(); o.data.materials.append(g)
    camera((0, -3.4, 1.9), (0, 4.4, 1.1), 34)
    finish(S('#1c2656', '#5a6aaa', '#e0a8cc', .75, .9), fog=('#8a92c4', 8, 28, .85), fx=[('mote', '#e0fffa', 140), ('snow', '#ffffff', 40)])


@scene
def e_war():
    ambient('#4a3444', .7); sun('#ff6a30', 5, 8, 80, 2)
    ground(rocky('g', '#1c181c', '#453a3c', .4), .5, .1, 40, .6)
    r = random.Random(4)
    for i in range(6):
        fire((r.uniform(4, 13) * r.choice((-1, 1)), r.uniform(8, 22), 0), r.uniform(2, 3.6), seed=i, light=700)
    for i in range(7):
        x, y = r.uniform(-7, 7), r.uniform(2, 15)
        p = Parts(); a = r.uniform(-.5, .5); p.tube([(x, y, -.1, .06), (x + a * 2.6, y, 2.6, .05)], 2, 6); p.build('pole', material('pl', '#160e0c', .9))
        mesh('rag', [(x + a * 2.6, y, 2.6), (x + a * 1.6, y, 1.6), (x + a * 1.6 + 1, y + .1, 1.4), (x + a * 2.6 + .7, y + .1, 2.2)], [(0, 1, 2, 3)], material('rg', '#5a1a16', .9))
    dragon('cinder', 'fly', (-3.4, 15, 7), -30, .8, jaw=20); dragon('tide', 'swoop', (4, 16, 8), -150, .8, jaw=20)
    camera((0, -5, 1.7), (0, 9, 3), 30)
    finish(S('#120c1c', '#4a1c28', '#d4501e', .66, 0, (.5, .2, .06, '#ff9a6a'), ('#5a2a2c', 1)), fog=('#7a2c1c', 10, 40, .8), fx=[('ember', '#ff9a3c', 200)])


@scene
def e_chains():
    ambient('#34457c', .8); dungeon(); sun('#c8d4ff', 9, 52, -70, .6); lamp('#a0b4ff', 200, (2, 2, 3), .4)
    iron = material('iron', '#16161a', .35, .9); p = Parts()
    for i in range(-9, 10):
        p.tube([(i * .55, .4, 0, .07), (i * .55, .4, 7, .07)], 2, 8)
    p.build('bars', iron)
    dragon('dusk', 'curl', (.2, 4, 0), -15, .95, asleep=False)
    camera((0, -3.6, 1.8), (0, 4, 1.2), 34)
    finish('#0a0c16', fog=('#141c3a', 6, 15, .6), vignette=.7, fx=[('mote', '#c0ccff', 40)])


@scene
def e_return():
    ambient('#6a5468', .8); hall(); sun('#c0b4ff', 2, 40, -70); egg((0, 9, 2.6), 1.15, 8, cracked=.04)
    iron = material('iron', '#1a1a20', .3, .95)
    p = Parts()
    for s in (-1, 1):
        for i in range(12):
            t = i / 11
            x, z = s * (1.1 + 4.6 * t), 2.6 + 4.4 * t ** 1.4
            p.tube([(x + .3 * math.cos(a), 9 + (0 if i % 2 else .2 * math.sin(a)), z + (.2 * math.sin(a) if i % 2 else 0) + .1 * s * math.cos(a), .07) for a in (2 * math.pi * k / 10 for k in range(11))], 20, 6)
    for z in (2.1, 2.9):
        p.tube([(1.2 * math.cos(a), 9 + 1.2 * math.sin(a), z, .09) for a in (2 * math.pi * k / 20 for k in range(21))], 50, 8)
    p.build('chain', iron)
    for f, x, y, t in (('cinder', -4.2, 6, 20), ('gale', 4.6, 6, 160), ('thorn', -4.6, 12, 0), ('tide', 4.8, 12, 180)):
        dragon(f, 'sit', (x, y, 0), t, .8)
    camera((0, -6, 2.8), (0, 9, 2.8), 33)
    finish('#0c0810', fog=('#4a2218', 13, 42, .6), fx=[('ember', '#ffa03c', 90)])


@varied
def e_next(f):
    ambient('#4a4058', .5); hall(); sun('#ffb070', 3.4, 24, -40); sun('#8fa0ff', 2.6, 30, 130); fire((-4.4, 9, 0), 1.6, light=500)
    gold = dict(horn='#c9962e', gold=True)
    dragon(f, 'proud', (-.9, 4.2, 0), -40, 1.08, colors=gold)
    p = Parts(); p.tube([(-.38 + .3 * math.cos(a) * .9, 3.72 + .3 * math.sin(a), 2.0 + .1 * math.cos(a), .06) for a in (2 * math.pi * k / 20 for k in range(21))], 40, 8)
    dragon('warden', 'sit', (3.6, 8.6, 0), -140, 1)
    camera((.8, -2.6, 2.3), (.2, 4, 2.4), 36)
    finish('#0c0a12', fog=('#3a2028', 9, 34, .75), fx=[('ember', '#ffa03c', 30)])


@scene
def e_winter():
    ambient('#6a80b0', .8); sun('#ffc890', 3, 12, 70); fire((0, 7, 0), 2, light=1100)
    m = rocky('m', '#2a3240', '#5a6678', .4, snow='#dce6fa')
    ground(m, .4)
    for i in range(6):
        peak((-38 + i * 15, 48 + (i % 3) * 9, -4), 17, 15 + i % 3 * 3, m, i)
    for i, (f, a) in enumerate((('cinder', 200), ('tide', 250), ('gale', 320), ('thorn', 20), ('dusk', 80), ('gale', 140))):
        x, y = 3.4 * math.cos(math.radians(a)), 7.4 + 3 * math.sin(math.radians(a))
        dragon(f, 'sit' if i % 2 else 'lie', (x, y, 0), a + 180, .8)
    dragon('sun', 'lie', (.9, 5.9, 0), 150, .3)
    camera((0, -4.4, 3), (0, 7, 1.5), 33)
    finish(S('#1a2450', '#5a5a8a', '#f0a880', .66, .6), fog=('#8a7c9a', 13, 60, .75), fx=[('snow', '#ffffff', 240)])


@varied
def e_heart(f):
    ambient('#33406e', .6); starwell(); sun('#a8b8ff', 1.6, 40, 60); lamp('#ffa040', 900, (1.4, 5.4, 2.6), .5)
    dragon(f, 'proud', (-.5, 7.4, .2), -38, 1.15, wings='up', colors=dict(glow=('#ffb03a', 9, False), eye='#fff2c0', wingglow=.35), jaw=8)
    camera((.4, -1.6, 2.1), (0, 7.4, 3), 32)
    finish(S('#050822', '#1c1c4c', '#5a407a', .8, 1.6), fog=('#3a3060', 12, 40, .5), fx=[('ember', '#ffb84a', 260)])


@varied
def e_fifth(f):
    ambient('#33406e', .75); sun('#c8d0ff', 2.6, 40, 60); starwell(); sun('#b8a8ff', 1.4, 30, -70)
    egg((.2, 6, .8), .46, 5)
    dragon(f, 'sit', (-2.3, 7.4, .2), -20, .95); dragon('dusk', 'sit', (2.5, 7.6, .2), -160, .95)
    dragon('dusk', 'fly', (-4, 17, 7), -30, .8); dragon('dusk', 'fly', (4.6, 19, 8.4), -40, .8)
    camera((0, -3.6, 2.2), (0, 7.4, 2.4), 31)
    finish(S('#050822', '#141c4c', '#33407a', .8, 1.8, (.5, .12, .03, '#fff6e2')), fog=('#26305e', 12, 40, .6), fx=[('mote', '#e0d8ff', 90)])


@scene
def e_rook():
    ambient('#7a8ac0', .9); sun('#ffd8a0', 5.5, 22, 55); sun('#8fa8ff', 1.2, 30, -90)
    m = rocky('m', '#1f2838', '#56647a', .3, snow='#dce6fa')
    for i in range(7):
        peak((-46 + i * 15, 50 + (i % 3) * 14, -16), 20, 20 + (i * 7 % 9), m, i + 2)
    dragon('gale', 'fly', (-.5, 6, 1.4), -30, 1.2, tilt=16, roll=-12, colors=dict(ROOK, glow=('#ffb03a', 1.6, False)), jaw=12)
    camera((0, -5.6, 1.9), (0, 6, 3), 32)
    finish(S('#2c4a90', '#a8a0c8', '#ffd090', .8, .2, None, ('#ffe0c0', .6)), fog=('#c8a8a8', 16, 90, .8), fx=[('ember', '#ffc060', 60)])


@scene
def e_sun():
    ambient('#c89a70', .8); sun('#fff0c0', 6, 40, 70); sun('#ffb870', 2, 25, -60)
    m = rocky('m', '#3a3a44', '#7a7470', .35, snow='#f4ead8')
    ground(m, .5, .1, 60, .9, lift=lambda x, y: -2.4)
    for i in range(7):
        peak((-46 + i * 15, 56 + (i % 3) * 14, -8), 20, 17 + (i * 7 % 9), m, i + 2)
    dragon('sun', 'fly', (.2, 9, 3.3), -34, 1.75, tilt=18, wings='up')
    for i, (f, x, y, z, t) in enumerate((('cinder', -5, 10, 1.4, -20), ('tide', 5.6, 12, 1.2, -150), ('gale', -7, 17, 6.4, -30), ('thorn', 6.4, 9, -.6, -150), ('dusk', 7, 20, 8, -140))):
        dragon(f, 'fly', (x, y, z), t, .75)
    camera((0, -6.5, 1.2), (0, 9, 4.3), 28)
    finish(S('#1c3f8c', '#7a86c0', '#ffb868', .8, 0, (.82, .5, .05, '#fff2cc'), ('#ffd8b0', .5)), fog=('#d8a080', 16, 90, .8), fx=[('ember', '#ffe08a', 220)], expose=.9)


@scene
def e_vote():
    ambient('#6a78a8', .85); sun('#ffc48a', 4, 14, 75); starwell(); lamp('#ff9a4a', 700, (0, 7, 2.4), .5)
    egg((0, 8, 1.1), .62, 8)
    for i in range(12):
        a = math.radians(15 + i * 30)
        x, y = 5.6 * math.cos(a), 9 + 4.6 * math.sin(a)
        if y < 5:
            continue
        dragon(('cinder', 'tide', 'gale', 'thorn', 'dusk')[i % 5], 'sit', (x, y, .15), math.degrees(a) + 180, .72)
    dragon('warden', 'sit', (-3.7, 5, .15), 30, .72)
    camera((0, -4.6, 3.6), (0, 8.4, 1.7), 31)
    finish(S('#1c2450', '#7a5a88', '#ffb880', .7, .7), fog=('#8a6a88', 13, 44, .65), fx=[('ember', '#ffb45a', 50)])


@scene
def e_mercy():
    ambient('#5a4a68', .7); starwell(); lamp('#ffb050', 900, (.5, 5, 1.8), .5); sun('#c8b8ff', 2, 36, 70)
    egg((.5, 6.8, .9), .55, 14, cracked=.09)
    dragon('warden', 'lie', (-2.6, 7.6, .2), -12, 1.1, head=(1, -.1, -.45)); dragon('dusk', 'sit', (3.6, 8.4, .2), -165, .95)
    camera((0, -2.6, 2), (.2, 7.4, 1.8), 32)
    finish(S('#0a0a24', '#3a2450', '#8a5068', .8, 1.2), fog=('#4a3058', 11, 40, .55), fx=[('ember', '#ffc060', 200)])


@scene
def e_dream():
    ambient('#6a5a90', .7); lamp('#ffd070', 1600, (0, 10, 5), 1.5); sun('#ffe0a0', 2.4, 40, -60)
    d = dragon('sun', 'curl', (.4, 9, 1.4), -20, 2.1, asleep=False)
    st = Parts(); r = random.Random(2)
    for i in range(500):
        a, R = r.uniform(0, 6.28), r.uniform(5, 26)
        q = .02 + .1 * r.random() ** 4
        st.ball((R * math.cos(a), 14 + r.uniform(-6, 16), 4 + R * math.sin(a) * .6), q, seg=5)
    st.build('st', material('s', '#ffffff', .3, emit='#ffe8c0', power=6))
    lo = ('cinder', 'tide', 'gale', 'thorn')
    for i in range(10):
        a = 2 * math.pi * i / 10
        g = dragon(lo[i % 4], 'fly', (7.4 * math.cos(a), 12, 4 + 4.3 * math.sin(a)), -30 if math.sin(a) > 0 else -150, .5)
    camera((0, -5, 3.6), (0, 10, 3.9), 30)
    finish(S('#0c0624', '#3a1c5c', '#c8704a', .95, 2, None, ('#7a3a7a', .5)), fx=[('mote', '#ffe6a0', 200)])


# ---------------------------------------------------------------- portraits
def face(look, back, m, fx, key='#ffd0a0', rim='#8fb0ff', fog='#30406a', **kw):
    ambient('#5a6488', .75); sun(key, 4, 28, -50); sun(rim, 3, 34, 115)
    ground(rocky('g', m[0], m[1], .7), .2)
    for i, (x, y, r) in enumerate(((-6, 11, 4), (6.4, 12, 4.6), (0, 20, 6))):
        rock((x, y, 0), r, rocky('r', m[0], m[1], .7), i + 2, 1.2)
    dragon(look, 'proud', (-1, 3.6, 0), -40, 1.05, **kw)
    camera((.8, -1.7, 2.5), (.1, 3.3, 2.65), 38)
    finish(back, fog=(fog, 6, 26, .85), fx=fx)


@scene
def cinder_face():
    face('cinder', S('#12070c', '#5a1a14', '#d4581a', .7, .2), ('#1c1210', '#4a2c24'), [('ember', '#ff8a2c', 60)], fog='#7a2c18')


@scene
def tide_face():
    face('tide', S('#4cc7cf', '#126a80', '#0a3b50', .8), ('#0c2c33', '#2c6a66'), [('mote', '#a8fff0', 70)], '#c8fff0', '#7fe0ff', '#0e5a70')


@scene
def gale_face():
    face('gale', S('#3a68b0', '#a9bfe0', '#ffd2a0', .85, 0, None, ('#fff0e2', .6)), ('#4a4a58', '#8b8790'), [('snow', '#ffffff', 25)], fog='#b8b8cc')


@scene
def thorn_face():
    face('thorn', S('#4d5a2a', '#a8984c', '#ffe9a0', .8), ('#1c2612', '#46502a'), [('mote', '#fff0a0', 50)], '#ffe6a0', '#b8e08a', '#8c8a48')


@scene
def ledge():
    ambient('#4a5a8c', .8); sun('#c8d6ff', 3, 34, 60); sun('#ffb070', 1.2, 20, -40); lamp('#ffa040', 200, (-3.4, 3.4, 2.4), .3)
    m = rocky('m', '#1f222c', '#565a68', .6, snow='#c4d0ea')
    rock((-7, 6, -1), 6, m, 3, 1.3)
    for i in range(14):
        box((-3.6 + i * .52, 3.4 + i * .5, .9 - i * .3), (1, 1.7, .4), m, 40, .05)
    for i in range(6):
        peak((-34 + i * 14, 46 + (i % 3) * 12, -16), 17, 21, m, i)
    camera((.4, -4, 2.8), (.6, 6, .7), 33)
    finish(S('#0a1230', '#263a6c', '#7a80a4', .75, 1, (.76, .2, .04, '#fff2d8', .5)), fog=('#3e4c7c', 14, 80, .8), fx=[('snow', '#eef4ff', 170)])


NAME = ''
if __name__ == '__main__':
    OUT = sys.argv[1]
    os.makedirs(OUT, exist_ok=True)
    want = sys.argv[2:]
    want = [n for w in want for n in ([f'{w}_{f}' for f in FLIGHTS] if w in VARIED else [w])]
    todo = want or [n for n in SCENES if not os.path.exists(f'{OUT}/{n}.webp')]
    for NAME in todo:
        t = time.time()
        reset(6 if DRAFT else 14, .35 if DRAFT else 1)
        try:
            SCENES[NAME]()
            print('PAINTED', NAME, round(time.time() - t), 's', flush=True)
        except Exception as e:
            import traceback
            traceback.print_exc()
            print('FAILED', NAME, e, flush=True)
