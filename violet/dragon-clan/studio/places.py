"""The camps, the map, the mission places and the things built in camp.

  python places.py out_dir                   paint everything that is missing
  python places.py out_dir hills camp_tide   paint these again (camp_tide does all four seasons)
  DRAFT=1 python places.py out_dir hills     small and quick

Uses the brushes in ../../ember-thief/studio; see scenes.py there for the setup.
The clan's own dragons are placed on top by the game, so the ground in front is left empty.
"""
import os
import sys
import time
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../ember-thief/studio'))
import scenes as K
from scenes import *

SCENES = {}
SEASONS = ('spring', 'summer', 'autumn', 'winter')
HOMES = ('cinder', 'tide', 'gale', 'thorn')
THINGS = {}


def scene(fn):
    SCENES[fn.__name__] = fn
    return fn


def thing(fn):
    for level in (1, 2, 3):
        THINGS[f'{fn.__name__}_{level}'] = lambda level=level: fn(level)
    return fn


# ---------------------------------------------------------------- animals
def beast(kind, at, turn=0, size=1, head=None):
    """Deer, boar, bear, wolf or goat, facing +X, about 1.6 units tall at the shoulder."""
    A = dict(
        deer=dict(fur='#8a5a32', dark='#4a2e1a', belly='#d8c09a', k=.82, leg=1.0, neck=(.35, .75), nose=.3, antlers=True),
        goat=dict(fur='#d9d4c8', dark='#8b8374', belly='#f4f0e6', k=1.0, leg=.8, neck=(.3, .45), nose=.24, horns=True),
        boar=dict(fur='#4a3626', dark='#1f1610', belly='#6b5038', k=1.45, leg=.62, neck=(.45, .02), nose=.42, tusks=True),
        bear=dict(fur='#4b3220', dark='#24170e', belly='#7a5636', k=1.7, leg=.75, neck=(.42, .22), nose=.26),
        wolf=dict(fur='#70747e', dark='#2f323a', belly='#c6c8cc', k=.95, leg=.85, neck=(.4, .35), nose=.3, brush=True),
    )[kind]
    k, lg = A['k'], A['leg']
    top = 1.15 * lg + .3 * k
    body, dark, eyes, ivory = Parts(), Parts(), Parts(), Parts()
    nx, nz = A['neck']
    h = V((.62 + nx, 0, top + nz))
    body.tube([(-.85, 0, top - .02, .2 * k, .24 * k), (-.55, 0, top + .03, .28 * k, .33 * k), (0, 0, top, .27 * k, .34 * k), (.45, 0, top + .05, .26 * k, .36 * k),
               (.62 + nx * .5, 0, top + nz * .55 + .04, .17 * k, .22 * k), (h.x, 0, h.z, .15 * k, .16 * k)], 44, 18)
    for s in (1, -1):
        for x, foot in ((.45, .52 if s > 0 else .3), (-.68, -.62 if s > 0 else -.92)):
            body.tube([(x, .16 * s * k, top - .1, .17 * k), (x + (-.02 if x > 0 else -.1), .18 * s * k, top * .55, .085 * k), (foot, .18 * s * k, .28, .05 * k), (foot + .02, .18 * s * k, .05, .06 * k)], 18, 10)
            dark.ball((foot + .05, .18 * s * k, .05), (.09 * k, .06 * k, .06))
    hm = K.sys.modules['creatures'].frame(h, head or (1, 0, -.35))
    n = A['nose']
    body.tube([(-.12 * k, 0, 0, .13 * k), (.05, 0, .03, .15 * k), (.05 + n * .5, 0, -.01, .1 * k), (.05 + n, 0, -.03, .065 * k), (.09 + n, 0, -.04, .02)], 24, 14, hm)
    dark.ball((.09 + n, 0, -.02), .035 * k, hm, 10)
    for s in (1, -1):
        big = kind == 'deer'
        body.tube([(-.05, .1 * s * k, .1 * k, .05), (-.1, (.2 if big else .15) * s * k, .22 * k, .06, .03), (-.14, (.32 if big else .18) * s * k, (.3 if big else .33) * k, .008)], 12, 8, hm)
        eyes.ball((.1, .115 * s * k, .06 * k), .024 * k, hm, 10)
        if A.get('antlers'):
            ivory.tube([(-.05, .07 * s, .14, .032), (-.2, .24 * s, .42, .026), (-.1, .42 * s, .72, .02), (.08, .4 * s, .95, .004)], 20, 7, hm)
            ivory.tube([(-.16, .2 * s, .36, .022), (.06, .24 * s, .52, .015), (.16, .22 * s, .66, .003)], 10, 6, hm)
            ivory.tube([(-.13, .38 * s, .64, .02), (-.3, .5 * s, .8, .013), (-.34, .52 * s, .96, .003)], 10, 6, hm)
        if A.get('horns'):
            ivory.tube([(-.03, .06 * s, .13, .04), (-.16, .1 * s, .36, .032), (-.38, .14 * s, .44, .018), (-.5, .16 * s, .36, .003)], 16, 7, hm)
        if A.get('tusks'):
            ivory.tube([(.3, .09 * s, -.09, .035), (.4, .17 * s, -.04, .028), (.42, .2 * s, .14, .004)], 10, 7, hm)
    if A.get('brush'):
        body.tube([(-.95, 0, top, .09), (-1.3, 0, top - .25, .13), (-1.65, 0, top - .55, .1), (-1.85, 0, top - .68, .01)], 18, 10)
    else:
        body.tube([(-.98, 0, top + .06, .07), (-1.12, 0, top - .08, .06), (-1.18, 0, top - .2, .01)], 8, 8)
    look = dict(A, dark=A['fur']) if kind != 'boar' else dict(A)
    root = bpy.data.objects.new('beast', None)
    bpy.context.collection.objects.link(root)
    for o in (body.build('b', K.sys.modules['creatures'].fur('fur', look), .024, 5), dark.build('d', material('hoof', A['dark'], .6)),
              eyes.build('e', material('eye', '#1a0f08', .15)), ivory.build('i', material('iv', '#d9c7a0', .5)) if ivory.v else None):
        if o:
            o.parent = root
    root.rotation_euler, root.location, root.scale = (0, 0, math.radians(turn)), at, (size,) * 3
    return root


def coins(at, r, h, seed=1, n=260, gems=14):
    """A heap of gold with jewels in it."""
    rnd = random.Random(seed)
    gold = material('gold', '#f0b43a', .35, .45)
    p = Parts()
    slope = lambda q: h * max(0, 1 - q / r) ** .8
    base = Parts()
    base.tube([(0, 0, slope(r * q) - .02, r * q + .01) for q in (1, .85, .7, .5, .3, .12, .02)], 24, 36, up=V((1, 0, 0)))
    base.build('heap', gold).location = at
    turn = K.sys.modules['creatures'].Matrix
    for i in range(n):
        a, q = rnd.uniform(0, 6.28), r * 1.1 * math.sqrt(rnd.random())
        m = turn.Translation((q * math.cos(a), q * math.sin(a), slope(q) + .03)) @ turn.Rotation(rnd.uniform(-.8, .8), 4, 'X') @ turn.Rotation(rnd.uniform(-.8, .8), 4, 'Y')
        p.tube([(0, 0, -.014, .1), (0, 0, .014, .1)], 1, 12, m, up=V((1, 0, 0)))
    o = p.build('coins', gold)
    o.location = at
    for i in range(gems):
        a, q = rnd.uniform(0, 6.28), r * .9 * math.sqrt(rnd.random())
        c = rnd.choice(('#e02a4a', '#2a8ce0', '#35c070', '#a050e0', '#50e0d8'))
        crystal((at[0] + q * math.cos(a), at[1] + q * math.sin(a), at[2] + slope(q)), .2 + .12 * rnd.random(), material('gem', c, .1, emit=c, power=.35), i, 2, .5)


# ---------------------------------------------------------------- camps
AIR = {
    #         ambient, power, sun, power, height, sky top, middle, low, clouds, fog
    'spring': ('#a8c0e0', .75, '#ffeccc', 3.6, 38, '#4f86bc', '#9cc4dc', '#f2e6c4', '#ffffff', '#c6d6d8'),
    'summer': ('#a8b8d8', .7, '#ffd9a0', 4.4, 30, '#2f6cae', '#86b4d2', '#ffe0a4', '#fff0dc', '#d8ccb0'),
    'autumn': ('#8a90b8', .7, '#ffa860', 4.2, 18, '#3e4a7c', '#a8809a', '#ffb070', '#e0a090', '#c89a86'),
    'winter': ('#a8bce8', .75, '#ffdcc8', 2.9, 22, '#6886b4', '#a6bcd8', '#ecdcdc', '#e8eefa', '#c4d0e4'),
}
SNOW = '#dfe8f8'


def air(season):
    a = AIR[season]
    ambient(a[0], a[1])
    sun(a[2], a[3], a[4], -142, 5)
    sun('#a8c0ff', .9, 40, 70)
    return S(a[5], a[6], a[7], .5, 0, None, (a[8], .75)), a[9]


def yard(low, high, season, lift, grass=None, amp=.12):
    snow = SNOW if season == 'winter' else None
    m = rocky('yard', low, high, .5, snow=snow)
    land(lambda x, y: fbm(x, y, .3, 4) * amp + lift(x, y), -22, 22, -9, 34, .25, m)
    if grass and not snow:
        r = random.Random(8)
        p = Parts()
        for i in range(2600):
            x, y = r.uniform(-14, 14), r.uniform(-3, 18)
            if abs(x) < 5.5 and y < 9 and r.random() < .8:
                continue
            z = fbm(x, y, .3, 4) * amp + lift(x, y)
            for k in range(3):
                a, h = r.uniform(0, 6.28), r.uniform(.12, .38)
                p.tube([(x + .05 * k, y, z - .03, .016), (x + .05 * k + .12 * math.cos(a) * h * 2, y + .1 * math.sin(a), z + h, .002)], 2, 4)
        p.build('grass', material('gr', grass, .8))
    return m


CAMERA = ((0, -8.6, 4.3), (0, 6, 1.5), 30)


def camp_cinder(season):
    back, fog = air(season)
    snow = SNOW if season == 'winter' else None
    m = rocky('m', '#1c1212', '#4e342e', .6, snow=snow)
    yard('#2c1d1a', '#6a4a3e', season, lambda x, y: -1.4 * max(0, min(1, (y - 12) / 2)) + .05 * max(0, abs(x) - 7) ** 1.4)
    water(-.75, '#ff4a0a', 1, .4, 1.2, 60, '#ff4d0c', .95)
    peak((-15, 58, -3), 26, 19, m, 2, .2)
    peak((17, 66, -3), 24, 13, m, 5, .1)
    for i, (x, y, r) in enumerate(((-9.5, 8, 3.4), (9.8, 9, 3.8), (-13, 15, 5), (13.5, 17, 5.4), (-6, 19, 2.6), (7, 21, 3), (1, 25, 2.4))):
        rock((x, y, -.4), r, m, i, 1.1, tall=1.35)
    for x in (-3, 4):
        lamp('#ff7a2c', 520, (x, 16, .6), 1.5)
    camera(*CAMERA)
    finish(back, fog=(fog, 16, 90, .8), fx=[('ember', '#ff9a4c', 45)] + ([('snow', '#ffffff', 90)] if snow else []))


def camp_tide(season):
    back, fog = air(season)
    snow = SNOW if season == 'winter' else None
    m = rocky('m', '#3c464a', '#86908a', .7, snow=snow)
    yard('#8a7a5c', '#cdb98c', season, lambda x, y: .4 - .75 * max(0, min(1, (y - 7 - abs(x) * .12) / 6)) - .6 * max(0, min(1, (y - 12) / 6)), amp=.08)
    water(0, '#0f4a5c' if season != 'winter' else '#2a4a62', .1, .3, .7, 600)
    arch((7.2, 17, -1), 5, 7, 1.3, m, -14)
    for i, (x, y, h) in enumerate(((-6.6, 13, 5), (-9.4, 18, 7), (-3.6, 22, 4), (12.5, 13, 3.6), (1.6, 28, 6))):
        column((x, y, -.6), .8, h, m, True, i)
    for i, (x, y, r) in enumerate(((-10.6, 7, 2.9), (11.4, 6.8, 2.6), (-14, 12, 4.4), (17, 18, 5), (-20, 34, 9), (23, 42, 10))):
        rock((x, y, -.4), r, m, i + 3, 1, tall=1.3)
    c = material('co', '#d8697e', .6)
    r = random.Random(3)
    for i in range(9):
        x = r.choice((-1, 1)) * r.uniform(6.4, 9)
        tree((x, r.uniform(3, 7), .25), r.uniform(.5, 1.1), c if i % 2 else material('c2', '#e0a860', .6), seed=i, bare=True)
    camera(*CAMERA)
    finish(back, fog=(fog, 18, 90, .8), fx=[('snow', '#ffffff', 110)] if snow else [('mote', '#fff4d8', 24)])


def camp_gale(season):
    back, fog = air(season)
    high = SNOW
    m = rocky('m', '#474a58', '#8d8c94', .5, snow=high)
    near = rocky('n', '#565560', '#9a958f', .6, snow=high if season in ('winter', 'spring') else None)
    yard('#5b5a5c', '#a19a88', season, lambda x, y: -9 * max(0, min(1, (y - 11 - 1.5 * math.sin(x * .5)) / 3)), grass={'spring': '#7c9a58', 'summer': '#a39a58', 'autumn': '#a8783c'}.get(season))
    for i, (x, y, r, h) in enumerate(((-20, 44, 17, 22), (3, 60, 20, 22), (25, 50, 18, 25), (-42, 70, 22, 26), (46, 76, 24, 27))):
        peak((x, y, -12), r, h, m, i + 2, 0, .32)
    for i, (x, y, r) in enumerate(((-9.6, 7, 3), (10, 8, 3.2), (-12.5, 10, 4), (13.5, 12, 4.4))):
        rock((x, y, -.8), r, near, i + 6, .9, tall=1.8)
    for i, (x, y) in enumerate(((-6.6, 10.4), (6.8, 10.8))):
        column((x, y, -.2), .5, 4.6, near, True, i)
    camera(*CAMERA)
    finish(back, fog=(fog, 22, 100, .75), fx=[('snow', '#ffffff', 130)] if season == 'winter' else [])


def camp_thorn(season):
    back, fog = air(season)
    snow = SNOW if season == 'winter' else None
    leaf = {'spring': '#7fae4a', 'summer': '#4d7a30', 'autumn': '#d0702a', 'winter': '#8a98a8'}[season]
    yard('#2e3018', '#66682e', season, lambda x, y: .05 * max(0, abs(x) - 6) ** 1.3, grass={'spring': '#7ca048', 'summer': '#5e8236', 'autumn': '#9a7434'}.get(season))
    bark = rocky('bark', '#2a1e15', '#5e4632', 2, snow=snow)
    lf = material('leaf', leaf, .8)
    for i, (x, y, h) in enumerate(((-8.6, 7.5, 13), (8.8, 8, 14), (-5.6, 15, 14), (5.8, 16, 13), (-12, 13, 15), (12.4, 14, 15))):
        tree((x, y, -.2), h, bark, None if snow else lf, i + 3, 1.2, bare=bool(snow))
    wood(4, 34, near=18, far=44, clear=2.6, wide=24, mat=bark, lf=lf if not snow else material('fr', '#c4d0e0', .9))
    m = rocky('m', '#3a4030', '#7d8064', .8, snow=snow)
    for i, (x, y, r) in enumerate(((-7, 4.6, 1.1), (7.6, 5, 1.2), (-3.4, 13, .9), (4, 12.6, 1))):
        rock((x, y, -.2), r, m, i)
    camera(*CAMERA)
    finish(back, fog=(fog, 20, 58, .8), fx=[('snow', '#ffffff', 120)] if snow else [('mote', '#ffe8a0', 40)])


for home in HOMES:
    for season in SEASONS:
        SCENES[f'camp_{home}_{season}'] = lambda f=globals()[f'camp_{home}'], s=season: f(s)


# ---------------------------------------------------------------- places on missions
@scene
def map():
    ambient('#93a6cc', .7); sun('#ffe6bc', 4.2, 42, 150, 3)
    r = random.Random(4)

    def height(x, y):
        n = fbm(x, y, .42, 6)
        coast = 1.1 - .5 * max(0, (-x - 2.6 - .5 * math.sin(y * 1.3))) * 2.2 - .5 * max(0, -y - 3.1 - .3 * math.sin(x * 1.7)) * 2
        north = max(0, min(1, (y - 1.4) / 1.4)) * max(0, 1 - max(0, x - 2.4) * .9)
        return .22 * n + min(.35, coast * .4) + north * (.35 + .95 * abs(ridge(x, y, .8, 3)))
    m = rocky('land', '#56683a', '#9a9a5c', .7, snow=None)
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    geo, sep, ramp, mix = (n.new('ShaderNode' + t) for t in ('NewGeometry', 'SeparateXYZ', 'ValToRGB', 'MixRGB'))
    l.new(geo.outputs['Position'], sep.inputs[0])
    l.new(sep.outputs['Z'], ramp.inputs[0])
    e = ramp.color_ramp.elements
    e[0].position, e[0].color = .03, rgb('#d8c08a')
    e[1].position, e[1].color = 1, rgb('#ffffff')
    for p_, c in ((.1, '#7d9450'), (.45, '#6d7a4c'), (.62, '#7d7468'), (.85, '#a8a4a4')):
        x = e.new(p_); x.color = rgb(c)
    old = b.inputs['Base Color'].links[0].from_socket
    mix.blend_type, mix.inputs[0].default_value = 'OVERLAY', .5
    l.new(ramp.outputs[0], mix.inputs[1]); l.new(old, mix.inputs[2]); l.new(mix.outputs[0], b.inputs['Base Color'])
    land(height, -7, 7, -5, 5, .05, m)
    water(.02, '#1f6478', .4, .08, 2, 60)
    bark, lf, dk = material('bk', '#3a2a1c', .9), material('lf', '#3f6a30', .9), material('dk', '#2c5030', .9)
    for i in range(190):       # the Whisperwood
        a, q = r.uniform(0, 6.28), 1.35 * math.sqrt(r.random())
        x, y = -1.9 + q * 1.15 * math.cos(a), -.1 + q * .8 * math.sin(a)
        p = Parts(); h = height(x, y); s = r.uniform(.12, .2)
        p.ball((x, y, h + s), (s, s, s * 1.15), seg=7)
        p.build('t', lf if i % 3 else dk)
    g = glass('#8fe6e0')
    for i in range(46):        # the Glasswood
        a, q = r.uniform(0, 6.28), 1.1 * math.sqrt(r.random())
        x, y = 1.7 + q * 1.1 * math.cos(a), -1.75 + q * .75 * math.sin(a)
        crystal((x, y, height(x, y)), r.uniform(.25, .5), g, i, 3, .25)
    k = rocky('k', '#1e1414', '#5a3c34', 2)
    peak((3.9, .75, .1), 1.35, 1.5, k, 3, .2)   # the Cinder Rift
    peak((5, -.3, .1), .8, .8, k, 4, .2)
    hot = material('hot', '#ff5a14', 1, emit='#ff5a14', power=4)
    p = Parts()
    p.ball((3.9, .75, 1.32), (.2, .2, .08))
    p.tube([(3.85, .6, 1.38, .05), (3.75, .2, .98, .05), (3.9, -.2, .6, .06), (3.7, -.6, .42, .05)], 24, 7)
    p.build('lava', hot); lamp('#ff7a30', 30, (3.9, .5, 2), .2)
    st = material('st', '#c9c2ae', .8)
    for i, (x, y, h) in enumerate(((-4.0, -1.5, .7), (-4.4, -1.9, .5), (-3.7, -2.1, .9), (-4.7, -1.3, .8), (-4.9, -2.3, .5))):   # the Drowned City
        column((x + .6, y + .2, -.1), .1, h * 1.3, st, True, i)
    arch((-3.4, -2.75, -.1), .6, 1, .16, st, 20)
    p = Parts()          # the Starwell
    p.ball((.6, 2.15, height(.6, 2.15) + .16), (.34, .26, .06)); p.tube([(.6, 2.15, .6, .05), (.6, 2.15, 3.4, .012)], 6, 8); p.build('well', material('w', '#dfe6ff', .2, emit='#a8b8ff', power=3)); lamp('#b8c8ff', 40, (.6, 1.9, 1.7), .3)
    camera((0, -8.6, 7.6), (0, -.25, .2), 38)
    finish(S('#4f86bc', '#9cc4dc', '#f2e6c4', .5), fog=('#d8e2e6', 12, 26, .35), vignette=.7)


@scene
def hills():
    back, fog = air('summer')
    yard('#5a6a34', '#a09a54', 'summer', lambda x, y: .9 * fbm(x, y, .08, 3) * max(0, min(1, (y - 5) / 6)), grass='#8a9a48')
    for i, (x, y) in enumerate(((3.4, 10), (5.6, 12.5), (7.6, 10.6), (1.2, 14), (9, 15))):
        beast('deer', (x, y, .9 * fbm(x, y, .08, 3) + .02), (160, 200, 20, 175, 150)[i], .95)
    bark, lf = rocky('b', '#2a1e15', '#5e4632', 2), material('l', '#4d7a30', .8)
    for i, (x, y) in enumerate(((-8, 13), (-12, 18), (12, 20), (-4, 26), (17, 28))):
        tree((x, y, .2), 6 + i % 3, bark, lf, i)
    m = rocky('m', '#5a6878', '#8c98a0', .4)
    for i in range(6):
        peak((-40 + i * 17, 80 + i % 3 * 9, -6), 17, 14, m, i)
    camera((0, -7, 3), (0, 6, 1.8), 32)
    finish(back, fog=(fog, 16, 90, .85), fx=[('mote', '#fff0b0', 40)])


@scene
def stream():
    back, fog = air('spring')
    y0 = lambda x: 8.6 + 1.2 * math.sin(x * .32)
    yard('#4a5232', '#8d8a58', 'spring', lambda x, y: -1.3 * math.exp(-((y - y0(x)) / 2.1) ** 2) + .1 * max(0, y - 12) ** .9, grass='#7ca048')
    water(-.42, '#2a6a78', .06, .35, 1.3, 60)
    m = rocky('m', '#4a4e4c', '#8f8f84', .8)
    for i, (x, y, r) in enumerate(((-4, 8, .9), (3.4, 9.4, .8), (6.6, 8.6, 1.2), (-7.6, 9, 1.3), (.6, 10.4, .6))):
        rock((x, y, -.7), r, m, i)
    fish = material('fi', '#c8785a', .25, .5)
    for i, (x, y, z, a) in enumerate(((2, 8.3, .75, 35), (4.6, 8.9, .5, -20), (-1.6, 8.8, .3, 10))):
        p = Parts()
        p.tube([(-.5, 0, 0, .02, .1), (-.38, 0, 0, .03, .05), (0, 0, 0, .1, .16), (.32, 0, 0, .08, .11), (.45, 0, 0, .02)], 22, 12)
        p.add(([(-.4, 0, 0), (-.68, .02, .2), (-.6, 0, 0), (-.68, -.02, -.2)], [(0, 1, 2, 3)]))
        o = p.build('fish', fish); o.location = (x, y, z); o.rotation_euler = (0, math.radians(-a), .3)
    wood(6, 30, leaf='#7fae4a', near=14, far=34, clear=1.6, wide=20)
    camera((0, -6, 3), (0, 7, 1.1), 32)
    finish(back, fog=(fog, 13, 46, .8), fx=[('mote', '#ffffff', 50)])


def woodland(night, seed=2, leaf='#5a7a2c'):
    if night:
        ambient('#3c5682', .6); sun('#b8ccff', 2.6, 40, 60)
    else:
        ambient('#8ea070', .8); sun('#ffe49a', 4.4, 36, 70)
    ground(rocky('g', '#1c2018' if night else '#3a3a1e', '#424a38' if night else '#77743c', .6), .3)
    wood(seed, 34, leaf='#1c3428' if night else leaf, near=6, far=34, clear=3.4, wide=18)


WOOD_SKY = S('#a8b058', '#d4cf84', '#f6ecb0', .8)
NIGHT_SKY = S('#0a1630', '#1e3862', '#50749a', .7, .8, (.7, .2, .045, '#f2f6ff'))


@scene
def whisper():
    woodland(False)
    m = rocky('m', '#3f4a30', '#7d865c', .8)
    for i in range(9):
        rock((-6 + i * 1.7, 9 + (i % 3) * 1.4, -.1), .5 + .2 * (i % 3), m, i)
    camera((0, -6, 2.4), (0, 8, 2.8), 32)
    finish(WOOD_SKY, fog=('#c4c478', 9, 34, .9), fx=[('mote', '#fff2b0', 90)])


@scene
def boar():
    woodland(False, 5, '#a8622a')
    beast('boar', (2.7, 5.4, .1), 196, 1.45, head=(1, .2, -.25))
    camera((0, -6, 2.2), (0.3, 7, 2.2), 32)
    finish(S('#a08850', '#d8b878', '#ffe2a8', .8), fog=('#cca870', 9, 34, .88), fx=[('mote', '#ffe0a0', 60)])


@scene
def wolves():
    woodland(True, 7)
    for x, y, t in ((1.6, 7.4, 205), (4.2, 6.2, 190), (5.6, 9.5, 200), (-1, 11, 220)):
        beast('wolf', (x, y, .1), t, 1.15, head=(1, .1, -.12))
    camera((0, -6, 2.2), (0.2, 7, 2.2), 32)
    finish(NIGHT_SKY, fog=('#2c4a74', 9, 32, .85), fx=[('snow', '#e8f0ff', 30)])


@scene
def bear():
    back, fog = air('autumn')
    yard('#3a3222', '#7d6c44', 'autumn', lambda x, y: 0, grass='#9a7434')
    m = rocky('m', '#3a3430', '#857a6c', .6)
    rock((3.6, 13, -1), 6.4, m, 3, .95, tall=1.1)
    dark = material('dark', '#050405', 1)
    p = Parts(); p.ball((2.3, 7.9, 1.1), (1.9, 1.3, 2.1)); p.build('mouth', dark)
    for i, x in enumerate((-.1, 4.7)):
        rock((x, 7.2, -.2), 1.3, m, i, 1.4)
    rock((2.3, 7.4, 3), 1.8, m, 5, .5)
    beast('bear', (1.7, 5.3, 0), 200, 1.25)
    wood(6, 24, leaf='#c0702a', near=12, far=34, clear=4, wide=20)
    camera((-.2, -6, 2.4), (0, 7, 2), 32)
    finish(back, fog=(fog, 14, 50, .8))


@scene
def hollow():
    ambient('#4a6a5a', .7); sun('#fff0b0', 3, 50, 70); lamp('#8dffb8', 460, (.6, 8.4, 1.8), .5)
    ground(rocky('g', '#1e2418', '#4a5232', .6), .3)
    bark = rocky('bark', '#2a2016', '#6a5238', 1.4)
    p = Parts()
    p.tube([(.6, 11, -1, 5), (.6, 11, 1.5, 3.8), (.6, 11, 5, 3.3), (.6, 11, 14, 3.6)], 30, 30, up=V((1, 0, 0)))
    r = random.Random(4)
    for i in range(11):
        a = math.pi * (1 + i / 10)
        p.tube([(.6 + 3.2 * math.cos(a), 11 + 3.2 * math.sin(a), 1.6, .8), (.6 + 5 * math.cos(a), 11 + 4.6 * math.sin(a), .5, .55), (.6 + 7.6 * math.cos(a + .1), 11 + 6 * math.sin(a), -.1, .2)], 20, 10)
    p.build('oak', bark, .12, 3)
    d = Parts(); d.ball((.6, 7.3, 1.9), (1.25, .9, 1.9)); d.build('hole', material('dk', '#04120a', 1, emit='#2fae6a', power=.12))
    e = Parts()
    for s in (-1, 1):
        e.ball((.6 + .36 * s, 6.5, 2.5), (.15, .05, .12))
    e.build('eyes', material('ey', '#ffe27a', .3, emit='#ffc83a', power=5))
    wood(8, 18, near=15, far=34, clear=5, wide=20)
    camera((0, -6, 2.4), (.2, 8, 3), 32)
    finish(S('#2c5040', '#6a9058', '#d8dc90', .8), fog=('#6a9468', 11, 36, .85), fx=[('mote', '#b8ffcc', 90)])


@scene
def beach():
    back, fog = air('summer')
    m = rocky('m', '#3c464a', '#86908a', .7)
    yard('#a08c64', '#dcc896', 'summer', lambda x, y: .5 - .8 * max(0, min(1, (y - 5) / 6)), amp=.06)
    water(0, '#0f5468', .08, .3, .7, 600)
    p = Parts(); w = rocky('wreck', '#2c2018', '#6b5038', 1.5)
    for i in range(8):
        x = 1.4 + i * .85
        for s in (-1, 1):
            p.tube([(x, 9, -.3, .11), (x, 9 + s * 1.3, .5, .1), (x, 9 + s * 1.7, 1.8, .08), (x, 9 + s * 1.5, 2.6 - abs(i - 3.5) * .2, .05)], 14, 7)
    p.tube([(.2, 9, .8, .18), (1.4, 9, -.2, .2), (7.4, 9, -.2, .2), (8.6, 9, 1.6, .15)], 20, 8)
    p.tube([(4.4, 9, -.2, .16), (4.9, 9.2, 3.2, .13), (5.3, 9.3, 5.2, .08)], 12, 8)
    p.build('ship', w)
    for i, (x, y, r) in enumerate(((-9, 11, 3), (-13, 18, 5), (15, 22, 5), (-4, 30, 4))):
        rock((x, y, -.6), r, m, i + 2, 1.1, tall=1.4)
    camera((0, -6, 2.8), (0, 8, 1.6), 32)
    finish(back, fog=(fog, 18, 90, .8), fx=[('mote', '#ffffff', 20)])


def deep(murk=.92):
    ambient('#1c5a6a', .9); sun('#aef7ff', 3, 65, 60)
    m = rocky('m', '#0c2c33', '#3a7a74', .8)
    ground(m, .4, .25)
    return m


@scene
def drowned():
    m = deep()
    ruins(m)
    r = random.Random(3)
    glow = material('c', '#ff6f91', .6, emit='#ff4f7e', power=.5); amber = material('c2', '#ffc26a', .6, emit='#ff9a3a', power=.4)
    for i in range(20):
        x = r.uniform(3, 9) * r.choice((-1, 1))
        tree((x, r.uniform(3, 14), 0), r.uniform(.7, 1.8), glow if i % 2 else amber, seed=i, bare=True)
    p = Parts()
    for i in range(24):
        c = V((r.uniform(-3, 5), r.uniform(9, 12), r.uniform(3, 5)))
        p.tube([(*(c + V((-.22, 0, 0))), .01), (*c, .05), (*(c + V((.16, 0, 0))), .01)], 8, 6)
    p.build('fish', material('f', '#ffd98a', .3, .4))
    camera((0, -6, 2.2), (0, 7, 2.8), 32)
    finish(S('#4cc7cf', '#126a80', '#0a3b50', .8), fog=('#0e5a70', 8, 32, .92), fx=[('mote', '#a8fff0', 160)])


@scene
def serpent():
    m = deep()
    for i in range(7):
        rock((-10 + i * 3.4, 13 + i % 3, -.4), 2 + i % 2, m, i, 1.2)
    L = dict(back='#06232e', side='#15606a', belly='#a8dcc8', wing='#1c8a8c', horn='#cfe8d8', eye='#fff3a0', glow=('#6dffe0', 2.2, True), horns='sweep', legless=True, bulk=1.25, wingspan=.32)
    p = Parts()
    p.tube([(12, 14, 1, .5), (8, 13, 4.6, .95), (4.6, 13, 1, 1.05), (.8, 13.4, 3.2, .85), (-2, 14, 1, .7), (-5, 15, 2.8, .5), (-8.6, 15.5, 2, .06)], 120, 22)
    p.build('coil', scales('sk', L['back'], L['side'], L['belly'], 9, L['glow']))
    dragon('tide', 'proud', (4.1, 7.6, -1.5), -152, 1.9, colors=L, wings='fold', jaw=12, head=(1, .15, -.1))
    lamp('#c8fff0', 520, (0, 4, 4.5), .8); sun('#9ff0e8', 1.6, 35, -120)
    camera((-.2, -6, 2.4), (.4, 8, 2.9), 31)
    finish(S('#2f9aa8', '#0e5468', '#062c3c', .8), fog=('#0c4a5c', 13, 36, .88), fx=[('mote', '#a8fff0', 140)])


@scene
def cliffs():
    ambient('#9fb6e6', .8); sun('#ffc58a', 4.5, 16, -140); sun('#a0b8ff', 1, 40, 70)
    m = rocky('m', '#4a4a58', '#8b8790', .5, snow='#e8eefc')
    land(lambda x, y: fbm(x, y, .3, 2) * .3 - 9 * max(0, min(1, (y - 7 - math.sin(x)) / 3)), -16, 16, -8, 16, .2, m)
    for i, (x, y, h) in enumerate(((-9, 16, 8), (7, 14, 9), (-2, 26, 10), (14, 26, 13), (-18, 30, 12), (4, 44, 15))):
        rock((x, y, -5), 4.2, m, i + 2, 1, tall=h / 4)
    beast('goat', (3.4, 6.2, .1), 200, .8); beast('goat', (4.9, 6.8, 0), 170, .6)
    camera((0, -7, 3.2), (0, 7, 2.2), 32)
    finish(S('#4a78c0', '#a9bfe0', '#ffd2a0', .75, 0, None, ('#fff0e2', .7)), fog=('#d9cbd0', 16, 62, .85), fx=[('snow', '#ffffff', 40)])


@scene
def avalanche():
    ambient('#a8bce8', .8); sun('#ffe6d0', 3.4, 30, -140); sun('#a8c0ff', 1, 40, 70)
    m = rocky('m', '#3f4456', '#7d8090', .5, snow='#e8eefc')
    snow = rocky('s', '#b8c6e4', '#eef3ff', .5)
    ground(snow, .5, .2)
    peak((3, 34, -2), 22, 24, m, 3, 0, .3); peak((-20, 40, -2), 16, 17, m, 5)
    p = Parts(); r = random.Random(4)
    for i in range(260):
        t = r.random()
        c = V((4.6 - 1.5 * t + r.gauss(0, 1.6 + 3 * (1 - t)), 24 - 13 * t + r.gauss(0, 1), 11 - 10.6 * t + abs(r.gauss(0, .9 + 1.3 * t))))
        q = r.uniform(.3, 1.3)
        p.ball(c, (q, q, q * .8), seg=9)
    c = p.build('slide', material('sn', '#eef4ff', 1), .3, 4)
    t = bpy.data.textures.new('n', 'CLOUDS'); t.noise_scale = .8
    d = c.modifiers.new('d', 'DISPLACE'); d.texture, d.strength = t, .9
    for i in range(9):
        tree((-9 + i * 2.3, 11 + i % 3 * 2, 0), 5 + i % 3, rocky('b', '#17120e', '#3a2c20', 2), material('n', '#24423c', .9), i, pine=True)
    camera((0, -7, 2.6), (.2, 8, 3.4), 32)
    finish(S('#4a6aa8', '#9ab4dc', '#e8e4f0', .7), fog=('#ccd8f0', 14, 60, .75), fx=[('snow', '#ffffff', 220)])


@scene
def belltower():
    ambient('#48547a', .8); sun('#c8d8ff', 3, 30, 70); sun('#9ab0e8', 1.6, 34, -130)
    m = rocky('m', '#26262e', '#6f6a70', 1)
    ground(m, .15, .4, 22, .3)
    for x in (.6, 6.2):
        for y in (7.5, 11.5):
            column((x, y, 0), .42, 5.6, m)
    box((3.4, 7.5, 5.8), (7.4, .7, .6), m); box((3.4, 11.5, 5.8), (7.4, .7, .6), m); box((3.4, 9.5, 5.7), (.5, 5, .5), rocky('b', '#2c2018', '#5b4430', 2))
    p = Parts()
    p.tube([(3.4, 9.5, z, q) for q, z in [(.35, 5.4), (.62, 5.25), (.78, 4.8), (.9, 4.1), (1.1, 3.3), (1.5, 2.8), (1.56, 2.65)][::-1]], 40, 36, up=V((1, 0, 0)))
    p.build('bell', material('bz', '#a86c2a', .3, .95)); lamp('#ffb450', 420, (3.2, 5.6, 1.8), .4)
    camera((0, -6, 2.6), (.4, 8, 2.9), 32)
    finish(storm_sky((.2,), 8), fog=('#4a5474', 16, 44, .8), fx=[('rain', '#aab8dc', 200)])


def glassy():
    ambient('#5a78b0', .9); sun('#ffc8e0', 3.6, 28, 70); sun('#80ffe8', 1.8, 40, -120)
    ground(rocky('g', '#23323e', '#6d8f98', .6), .3)


GLASS_SKY = S('#141d4a', '#4a5a9a', '#d49ac0', .75, .7, (.3, .2, .035, '#ffe6f2'))
GLASS_FOG = ('#7f86b8', 10, 34, .85)


@scene
def glasswood():
    glassy(); glass_wood(3, 24, 3.6)
    camera((0, -6, 2.2), (0, 8, 2.8), 32)
    finish(GLASS_SKY, fog=GLASS_FOG, fx=[('mote', '#c8fff6', 90)])


@scene
def mirror():
    glassy(); glass_wood(6, 20, 5)
    g = glass('#a8d8ff', .04)
    keep = K.sys.modules['creatures'].scales, K.sys.modules['creatures'].membrane
    K.sys.modules['creatures'].scales = lambda name, *a, **k: glass('#7fc0f0', .1)
    K.sys.modules['creatures'].membrane = lambda name, *a, **k: glass('#b8e8ff', .05)
    dragon('gale', 'proud', (2.9, 5.6, .1), -152, 1.15, colors=dict(horn='#e0f4ff', eye='#ffffff'))
    K.sys.modules['creatures'].scales, K.sys.modules['creatures'].membrane = keep
    lamp('#a8e8ff', 260, (2.6, 3.4, 3), .5)
    camera((0, -6, 2.3), (.3, 7, 2.6), 32)
    finish(GLASS_SKY, fog=GLASS_FOG, fx=[('mote', '#d8f4ff', 130)])


@scene
def crystals():
    ambient('#2a3466', .7); lamp('#7fe8ff', 700, (-1, 9, 4), 1); lamp('#c08aff', 620, (5, 8, 2.4), 1); sun('#ffe0c0', 1.3, 40, -120)
    m = rocky('m', '#14141f', '#454560', .7)
    ground(m, .3, .3, 20, .25)
    for i in range(13):
        a = math.pi * i / 12
        rock((11 * math.cos(a), 9 + 9 * math.sin(a), 1), 5, m, i, 1.4)
    rock((0, 12, 13), 11, m, 9, .6)
    r = random.Random(6)
    for i in range(18):
        x = r.uniform(3, 7.5) * r.choice((-1, 1))
        c = r.choice(('#7fe8ff', '#c08aff', '#8affc8'))
        crystal((x, r.uniform(6, 14), 0), r.uniform(1, 3.2), material('cr', c, .12, emit=c, power=.7), i)
    camera((0, -6, 2.4), (0, 8, 2.6), 32)
    finish('#0c0e20', fog=('#2a2c5c', 9, 28, .7), fx=[('mote', '#c8d8ff', 80)])


@scene
def rift():
    ambient('#4a3438', .8); sun('#ffc090', 3, 38, -130)
    m = rocky('m', '#160d0d', '#4a2e28', .6)
    land(lambda x, y: fbm(x, y, .2) * .4 - 2 * math.exp(-((y - 10 - math.sin(x * .5)) / 1.9) ** 2), -20, 20, -8, 30, .2, m)
    water(-.7, '#ff4a0a', 1, .4, 1.2, 60, '#ff4d0c', 1.1)
    for i, (x, y, r) in enumerate(((-3.6, 9.6, .8), (-.9, 10.8, .7), (1.7, 9.8, .75), (4.4, 10.8, .8))):
        rock((x, y, -.8), r, m, i, .8)
    for i, x in enumerate((-13, -8, 8.6, 13.6)):
        rock((x, 15 + i % 2 * 3, 0), 4, m, i, 1.2, tall=1.7)
    peak((3, 52, -2), 26, 22, m, 2, .2)
    for x in (-4, 1, 6):
        lamp('#ff7a2c', 340, (x, 10, .4), 1)
    camera((0, -6.6, 3), (0, 8, 1.4), 32)
    finish(S('#12070c', '#4a1414', '#d4481a', .55, .2, None, ('#7a2a1c', .7)), fog=('#8a2c14', 16, 62, .75), fx=[('ember', '#ff8a2c', 140)])


@scene
def smith():
    ambient('#54424a', .7); foundry(); sun('#ffc898', 2.6, 30, -60)
    dragon('cinder', 'sit', (3.1, 6.4, 0), -148, 1.3, colors=FERRO)
    steel = material('st', '#8b8f98', .25, 1)
    box((.1, 7, .45), (1.4, .9, .9), steel, 10); box((.1, 7, .98), (2, .7, .25), steel, 10)
    box((.1, 6.95, 1.16), (.9, .14, .1), material('hot', '#ffb040', .5, emit='#ff7a1a', power=6), 10); lamp('#ff8a30', 160, (.1, 6, 1.9), .2)
    camera((-.2, -6, 2.5), (0.2, 8, 2.5), 32)
    finish('#1a0c08', fog=('#7a3014', 11, 34, .6), fx=[('ember', '#ffa23c', 130)])


@scene
def border():
    ambient('#6a6c98', .8); sun('#ff9a60', 3.8, 14, 60, 5); sun('#a0b0ff', 1.6, 40, -120)
    ground(rocky('g', '#33302c', '#77694e', .6), .4)
    m = rocky('m', '#3a3a42', '#827c78', .9)
    cut = material('cut', '#e8dcc0', .8, emit='#e8c890', power=.5)
    for i, x in enumerate((-8.4, -4, .6, 5.2, 10)):
        y = 9 + (i % 2) * 1.2
        rock((x, y, 0), 1.25, m, i + 3, 1, tall=1.9)
        p = Parts()
        for k in (-.22, 0, .22):
            p.tube([(x + k - .1, y - 1.32, 1.9, .012), (x + k, y - 1.42, 1.4, .05), (x + k + .1, y - 1.4, .9, .012)], 10, 6)
        p.build('marks', cut)
    for i in range(6):
        peak((-34 + i * 14, 50 + i % 3 * 9, -4), 15, 13, m, i)
    camera((0, -6, 2.6), (0, 8, 1.9), 32)
    finish(S('#232c5c', '#8a5a80', '#ff9a5a', .6, .3, None, ('#d08078', .7)), fog=('#b87868', 15, 70, .75))


@scene
def games():
    ambient('#7a86b8', .8); sun('#fff0cc', 3.6, 40, -140); sun('#a8c0ff', 1, 30, 60)
    sand = rocky('g', '#8a7450', '#d0b480', .6)
    ground(sand, .1, .3)
    m = rocky('m', '#5a5658', '#a09a94', .8)
    for row in range(3):
        for i in range(19):
            a = math.pi * (i + .5) / 19
            q = 11.5 + row * 2
            box((q * math.cos(a), 7 + q * .8 * math.sin(a), .6 + row * 1.1), (2.4, 1.8, 1.3 + row), m, math.degrees(a) + 90, .08)
    r = random.Random(5)
    for i in range(17):
        a = math.pi * r.uniform(.1, .9); row = r.randrange(3); q = 11.5 + row * 2
        dragon(r.choice(FLIGHTS), r.choice(('sit', 'sit', 'lie')), (q * math.cos(a), 7 + q * .8 * math.sin(a), 1.25 + row * 1.6), math.degrees(a) + 180, .62, seed=i)
    for i, (x, c) in enumerate(((-7.4, '#b8381a'), (-3.8, '#1c8a8c'), (3.8, '#7f93c0'), (7.4, '#6d8f35'))):
        p = Parts(); p.tube([(x, 11.4, 0, .07), (x, 11.4, 6, .05)], 2, 7); p.build('pole', rocky('w', '#2c2018', '#6b5038', 2))
        mesh('flag', [(x, 11.4, 5.9), (x + 1.5, 11.2, 5.5), (x + 1.4, 11.3, 4.7), (x, 11.4, 4.4)], [(0, 1, 2, 3)], material('fl', c, .8))
    camera((0, -6.4, 3.4), (0, 8, 2.2), 32)
    finish(S('#3c70b4', '#90b8dc', '#ffe8c0', .6, 0, None, ('#ffffff', .8)), fog=('#d8d4d0', 20, 70, .6), fx=[('mote', '#ffe8b0', 50)])


@scene
def hoard():
    ambient('#6a5444', .8); sun('#ffdca0', 2.2, 42, -120); lamp('#ffcf7a', 700, (0, 3, 6), .8); lamp('#ffb050', 260, (-4, 4, 3), .4)
    m = rocky('m', '#1c1716', '#54463c', .7)
    ground(m, .15, .3, 20, .25)
    for i in range(12):
        a = math.pi * i / 11
        rock((11 * math.cos(a), 9 + 8 * math.sin(a), 1), 4.8, m, i, 1.5)
    rock((0, 12, 13), 11, m, 9, .6)
    coins((2.4, 9, -.2), 4.2, 3, 3, 2600, 40); coins((-3.4, 11, -.2), 2.6, 1.6, 5, 900, 14)
    camera((0, -6, 2.6), (.2, 8, 2.1), 32)
    finish('#140c08', fog=('#5a3c20', 11, 30, .5), fx=[('mote', '#ffe08a', 110)])


@scene
def door():
    ambient('#3a4a78', .9); sun('#c0d0ff', 3, 38, -130); lamp('#a08aff', 240, (.8, 6.2, 2.4), .4)
    m = rocky('m', '#23253a', '#5e6078', .7, snow='#b8c6e8')
    ground(m, .3, .2, 22, .3)
    for i, (x, y, r) in enumerate(((-6, 12, 5), (7.4, 12, 5), (.8, 17, 8))):
        rock((x, y, 0), r, m, i, 1.2, tall=1.6)
    st = rocky('st', '#34364c', '#70728c', 1.2)
    box((.8, 9, 2.4), (4.4, .8, 5.6), st, 0, .1)
    glow = material('gl', '#d8ccff', .3, emit='#a890ff', power=3.2)
    p = Parts()
    ring = lambda q: [(.8 + q * math.cos(a), 8.56, 2.7 + q * math.sin(a), .03) for a in (2 * math.pi * i / 40 for i in range(41))]
    p.tube(ring(1.6), 80, 6); p.tube(ring(.42), 60, 6)
    for i in range(5):
        a = math.pi / 2 + i * 2 * math.pi / 5
        c = V((.8 + 1.02 * math.cos(a), 8.56, 2.7 + 1.02 * math.sin(a)))
        p.tube([(c.x + .24 * math.cos(b), 8.56, c.z + .24 * math.sin(b), .025) for b in (2 * math.pi * k / 16 for k in range(17))], 30, 6)
    p.build('signs', glow)
    camera((0, -6, 2.4), (.2, 8, 2.6), 32)
    finish(S('#0a1230', '#263a6c', '#7a80a4', .7, 1), fog=('#3e4c7c', 13, 50, .7), fx=[('snow', '#eef4ff', 90)])


@scene
def nest():
    ambient('#7a86a8', .8); sun('#ffd8a0', 3.8, 30, -130); sun('#a8c0ff', 1.2, 40, 70)
    yard('#4a4630', '#8d8258', 'spring', lambda x, y: 0, grass='#7ca048')
    tw = rocky('tw', '#3a2a1c', '#7d6040', 3); r = random.Random(3); p = Parts()
    for i in range(130):
        a, q, z = r.uniform(0, 6.28), r.uniform(1, 1.5), r.uniform(0, .6)
        t = a + r.uniform(.4, .9)
        p.tube([(2.2 + q * math.cos(a), 6 + q * math.sin(a), z, .035), (2.2 + (q + .1) * math.cos((a + t) / 2), 6 + (q + .1) * math.sin((a + t) / 2), z + .08, .04), (2.2 + q * math.cos(t), 6 + q * math.sin(t), z + r.uniform(-.1, .15), .02)], 6, 5)
    p.build('nest', tw)
    s = scales('eg', '#3a5a9a', '#7fa8d8', '#dfeaf6', 9, ('#c8e8ff', 1.6, True), .3)
    e = Parts(); e.ball((0, 0, 0), 1, seg=32)
    o = mesh('egg', [(v[0] * (1 - .16 * v[2]), v[1] * (1 - .16 * v[2]), v[2] * 1.32) for v in e.v], e.f, s)
    o.location, o.scale, o.rotation_euler = (2.2, 6, 1.05), (.72,) * 3, (.12, .16, 0)
    m = rocky('m', '#4a4a48', '#8f8c80', .8)
    for i, (x, y, q) in enumerate(((-6, 11, 2.4), (7.5, 11, 3), (11, 15, 4), (-11, 14, 4))):
        rock((x, y, -.3), q, m, i, 1.1)
    wood(3, 18, leaf='#7fae4a', near=16, far=34, clear=2, wide=20)
    camera((0, -5, 2.4), (.2, 7, 1.5), 32)
    finish(S('#4f86bc', '#9cc4dc', '#f2e6c4', .6), fog=('#c6d6d8', 13, 48, .8), fx=[('mote', '#fff4c8', 60)])


@scene
def cats():
    ambient('#5a6a98', .8); sun('#ffb070', 3.4, 16, 55); sun('#a0b0ff', 1.8, 40, -120)
    m = rocky('m', '#4a4440', '#9a8c7c', .9)
    ground(rocky('g', '#3a3a2c', '#7d7654', .7), .25); ruins(m)
    for i, (look, pose, x, y, z, t, s) in enumerate((('three', 'sit', 1.6, 5.4, 0, -150, .62), ('eight', 'sit', 3.2, 6.2, 0, -150, .6), ('night', 'walk', 5, 5.6, 0, 200, .55), ('pale', 'sit', 4.4, 6, 2.9, -140, .55), ('eight', 'walk', -1, 8.6, 0, 190, .5), ('three', 'walk', 6.6, 8, 0, 185, .5))):
        cat(look, pose, (x, y, z), t, s)
    camera((0, -5.6, 2), (.3, 7, 2), 32)
    finish(S('#2c3668', '#94688c', '#ffac6c', .6, .3, None, ('#e09080', .6)), fog=('#b88078', 12, 44, .75), fx=[('mote', '#ffe0a8', 40)])


@scene
def starwell():
    ambient('#33447e', .8); sun('#c8d4ff', 2.4, 34, 60); sun('#8898e0', 1.4, 34, -130)
    K.starwell()
    land(lambda x, y: .35 - .5 * max(0, min(1, (y - 2.6) / 2)) + .1 * fbm(x, y, .4), -16, 16, -8, 7, .2, rocky('sh', '#1f2538', '#56607c', .6, snow='#aebcdc'))
    camera((0, -7, 3), (0, 8, 1.9), 32)
    finish(S('#060a1e', '#141c48', '#3a4a86', .7, 2.2), fog=('#26346a', 16, 50, .6), fx=[('mote', '#c8d8ff', 90)])


@scene
def moondragon():
    ambient('#4456a0', .9); sun('#dfe6ff', 3, 40, 70); sun('#8898e0', 1.4, 34, -130)
    K.starwell()
    land(lambda x, y: .35 - .5 * max(0, min(1, (y - 2.6) / 2)) + .1 * fbm(x, y, .4), -16, 16, -8, 7, .2, rocky('sh', '#1f2538', '#56607c', .6, snow='#aebcdc'))
    dragon('sun', 'proud', (.6, 10.5, .1), -34, 1.75, wings='up', colors=dict(back='#8fa8f0', side='#c8d8ff', belly='#ffffff', wing='#b8ccff', vein='#7890e8', horn='#ffffff', glow=('#e8f0ff', 3, True), wingglow=.55, gold=False))
    lamp('#dfe8ff', 1400, (0, 7, 5), 1)
    camera((0, -7, 3), (0, 8, 3.3), 31)
    finish(S('#0a1030', '#24307a', '#5a70c0', .7, 2.2, (.42, .2, .13, '#e8eeff')), fog=('#3a4a90', 16, 50, .5), fx=[('mote', '#e8f0ff', 220)])


@scene
def title():
    ambient('#33406a', .7); sun('#ffb070', 4, 12, 60); sun('#8fa8ff', 2, 40, -130)
    m = rocky('m', '#191823', '#4a4656', .4, snow='#a8b4d8')
    peak((-10, 60, -6), 30, 26, m, 4, 0); peak((24, 70, -6), 30, 22, m, 7)
    rock((3.4, 8, -4.4), 5.4, rocky('r', '#191820', '#4c4854', .7), 3, .9, tall=1.05)
    dragon('cinder', 'proud', (2.9, 6.8, .95), -150, 1.2, wings='half')
    dragon('gale', 'sit', (5.4, 8.6, .85), -160, .85); dragon('thorn', 'lie', (.4, 8.6, .4), -150, .8)
    dragon('tide', 'fly', (-6.4, 15, 5.6), -20, .9, tilt=8); dragon('dusk', 'fly', (-2.4, 22, 9.2), -20, .9, tilt=5)
    camera((0, -8, 2), (0, 7, 3.1), 33)
    finish(S('#080c24', '#2c2c62', '#e0784a', .72, 1.2, (.3, .24, .085, '#fff0d8'), ('#a0586a', .4)), fog=('#8a5058', 18, 100, .75), fx=[('mote', '#ffd8a0', 60)])


# ---------------------------------------------------------------- things built in camp
def stone():
    return rocky('m', '#4c4844', '#9a9184', .9)


def timber():
    return rocky('w', '#3a2818', '#80603e', 2)


@thing
def den(n):
    m = stone()
    rock((0, 1, -.5), 1.9 + .35 * n, m, 3, .85, tall=.95 + .08 * n)
    p = Parts(); p.ball((0, -.75 - .3 * n, .55), (.75 + .08 * n, .5, .95)); p.build('h', material('dk', '#060405', 1))
    for x in (-1, 1):
        rock((x * (1.05 + .1 * n), -.8 - .3 * n, 0), .5, m, x + 4, 1.4)
    if n > 1:
        for x in (-1, 1):
            rock((x * 2.9, .6, -.4), 1.4 + .2 * n, m, x + 8, .8)
            p = Parts(); p.ball((x * 2.8, -.72 - .12 * n, .4), (.55, .4, .7)); p.build('h', material('dk', '#060405', 1))
    if n > 2:
        for i, x in enumerate((-1.6, 1.6)):
            fire((x, -1.7, 0), .7, seed=i, light=50)


@thing
def hearth(n):
    m = stone()
    q = .7 + .22 * n
    for i in range(11):
        a = 2 * math.pi * i / 11
        rock((q * math.cos(a), q * math.sin(a), 0), .24 + .03 * n, m, i)
    fire((0, 0, .05), .9 + .5 * n, light=90 + 40 * n)
    t = timber(); p = Parts()
    for i in range(5):
        a = i * 1.25
        p.tube([(.55 * math.cos(a), .55 * math.sin(a), .08, .09), (-.1 * math.cos(a), -.1 * math.sin(a), .4, .07)], 3, 8)
    p.build('logs', t)
    for i in range(3 if n > 1 else 0):
        a = math.radians(200 + i * 70)
        box((2.3 * math.cos(a), 1.7 * math.sin(a), .2), (1.2, .5, .4), m, math.degrees(a) + 90, .1)
    if n > 2:
        for x in (-2.2, 2.2):
            column((x, 1.1, 0), .3, 2.4, m); fire((x, 1.1, 2.5), .6, light=30)


@thing
def garden(n):
    r = random.Random(3); m = stone()
    greens = [material('g1', c, .8) for c in ('#6fa04a', '#8fb85a', '#4d8a5a')]
    blooms = [material('b', c, .6, emit=c, power=.25) for c in ('#c890f0', '#f0c050', '#f07a8a', '#80d8e8')]
    for row in range(n + 1):
        y = .9 - row * .8
        box((0, y, .06), (3 + .4 * n, .55, .2), rocky('soil', '#2a1c12', '#54402c', 2), 0, .06)
        for i in range(9 + n):
            x = -1.35 - .2 * n + i * .34
            p, h = Parts(), r.uniform(.3, .55)
            for k in range(6):
                a = r.uniform(0, 6.28)
                p.tube([(x, y, .12, .03), (x + .12 * math.cos(a), y + .12 * math.sin(a), h * .7, .035), (x + .24 * math.cos(a), y + .2 * math.sin(a), h, .004)], 6, 5)
            p.build('leaf', greens[(row + i) % 3])
            if n > 1 and i % 2:
                q = Parts(); q.ball((x, y, h + .1), .08, seg=8); q.build('bl', blooms[(row + i) % 4])
    for i in range(6 + n * 3):
        a = 2 * math.pi * i / (6 + n * 3)
        rock(((2 + .25 * n) * math.cos(a), .1 + (1.1 + .3 * n) * math.sin(a), 0), .17, m, i)


@thing
def ring(n):
    t, m = timber(), stone()
    q = 1.6 + .25 * n
    for i in range(12):
        a = 2 * math.pi * i / 12
        rock((q * 1.25 * math.cos(a), q * .8 * math.sin(a), 0), .2, m, i)
    p = Parts()
    for i in range(n):
        x = -.9 + i * .95 if n > 1 else 0
        p.tube([(x, .3, 0, .13), (x, .3, 1.9, .11)], 3, 9); p.tube([(x - .5, .3, 1.35, .07), (x + .5, .3, 1.35, .07)], 2, 8)
    p.build('posts', t)
    s = Parts()
    for i in range(n):
        x = -.9 + i * .95 if n > 1 else 0
        s.ball((x, .3, 1.15), (.3, .26, .42)); s.ball((x, .3, 1.95), .22)
    s.build('straw', rocky('st', '#8a6a30', '#d8b868', 4))
    if n > 2:
        a = Parts(); a.tube([(1.7 + .55 * math.cos(v), .5, 1.5 + .55 * math.sin(v), .07) for v in (2 * math.pi * i / 20 for i in range(21))], 40, 8); a.tube([(1.7, .5, 0, .08), (1.7, .5, .95, .08)], 2, 8)
        a.build('hoop', t)


@thing
def larder(n):
    t = timber(); w = 1 + .5 * n
    p = Parts()
    for x in (-w, w):
        p.tube([(x - .25, 0, 0, .09), (x, 0, 2.1, .07)], 2, 8); p.tube([(x + .25, 0, 0, .09), (x, 0, 2.1, .07)], 2, 8)
    p.tube([(-w - .3, 0, 2, .07), (w + .3, 0, 2, .07)], 2, 8)
    p.build('rack', t)
    f = material('fi', '#b8806a', .35, .3); g = material('f2', '#8aa0a8', .3, .4)
    for i in range(3 + n * 2):
        x = -w + .3 + i * (2 * w - .6) / (2 + n * 2); q = Parts()
        q.tube([(x, -.02, 1.9, .01), (x, -.02, 1.75, .1, .04), (x, -.02, 1.62, .03, .03), (x, -.02, 1.3, .16, .08), (x, -.02, 1.02, .03, .02)], 16, 9, up=V((0, 1, 0)))
        q.build('fish', f if i % 2 else g)
    for i in range(n):
        q = Parts(); x = -w + .5 + i * .95
        q.tube([(x, -.8, 0, .32), (x, -.8, .3, .42), (x, -.8, .6, .38)], 10, 16, up=V((1, 0, 0))); q.build('basket', rocky('bk', '#6a4a28', '#b08850', 6))
        b = Parts(); r = random.Random(i)
        for k in range(16):
            b.ball((x + r.uniform(-.26, .26), -.8 + r.uniform(-.26, .26), .62 + r.uniform(0, .12)), .1, seg=8)
        b.build('berries', material('be', ('#c03048', '#e08a30', '#6a5ac0')[i], .3))


@thing
def tower(n):
    m = stone(); h = 1.5 + 1.25 * n
    column((0, 0, -.1), .95, h, m, seed=2)
    box((0, 0, h), (2.5, 2.2, .3), m, 0, .08)
    for i in range(6):
        a = 2 * math.pi * i / 6
        box((1.05 * math.cos(a), .9 * math.sin(a), h + .32), (.4, .4, .45), m, math.degrees(a), .05)
    for i in range(5):
        rock((1.2 * math.cos(i * 1.3), 1.1 * math.sin(i * 1.3), 0), .4, m, i)
    if n > 1:
        fire((0, 0, h + .1), .9, light=60)
    if n > 2:
        p = Parts(); p.tube([(.9, 0, h, .06), (.9, 0, h + 2, .04)], 2, 7); p.build('pole', timber())
        mesh('fl', [(.9, 0, h + 1.95), (2.2, -.1, h + 1.65), (.9, 0, h + 1.2)], [(0, 1, 2)], material('fl', '#b8432a', .8))


@thing
def vault(n):
    coins((0, 0, 0), .8 + .42 * n, .5 + .32 * n, n, 260 + 330 * n, 4 + 5 * n)
    t = timber(); box((-1 - .3 * n, .2, .35), (.9, .6, .7), t, 20, .05)
    p = Parts(); p.tube([(-1 - .3 * n - .47, .03, .72, .3, .26), (-1 - .3 * n + .47, .37, .72, .3, .26)], 4, 14); p.build('lid', t)
    if n > 2:
        crystal((1.7, .4, 0), 1.7, material('cr', '#8fe0ff', .1, emit='#60c8ff', power=.6), 3)


@thing
def cradle(n):
    tw = rocky('tw', '#3a2a1c', '#8a6a46', 3); r = random.Random(3); p = Parts(); q0 = 1 + .2 * n
    for i in range(90 + 20 * n):
        a, q, z = r.uniform(0, 6.28), r.uniform(q0, q0 + .4), r.uniform(0, .5)
        t = a + r.uniform(.4, .9)
        p.tube([(q * math.cos(a), q * math.sin(a), z, .035), ((q + .1) * math.cos((a + t) / 2), (q + .1) * math.sin((a + t) / 2), z + .08, .04), (q * math.cos(t), q * math.sin(t), z + r.uniform(-.1, .15), .02)], 6, 5)
    p.build('nest', tw)
    s = Parts(); s.ball((0, 0, .12), (q0, q0, .25)); s.build('moss', rocky('ms', '#4a6a34', '#8aa85a', 5))
    if n > 1:
        for i in range(5 + 2 * n):
            a = math.pi * i / (4 + 2 * n)
            crystal(((q0 + .75) * math.cos(a), (q0 + .6) * math.sin(a), 0), .55 + .2 * n, material('w', '#ffb070', .2, emit='#ff9040', power=.8), i, 3, .25)
    if n > 2:
        arch((0, 1.5, 0), 3, 3.1, .5, stone())


@thing
def egg_only(n):
    c = [('#7a2a1c', '#d07040', '#ffd8a0', '#ffb060'), ('#1c4a7a', '#5a9ad0', '#d8ecff', '#c8f0ff'), ('#3a2a6a', '#8a70c8', '#e4d8ff', '#e0ccff')][n - 1]
    e = Parts(); e.ball((0, 0, 0), 1, seg=32)
    o = mesh('egg', [(v[0] * (1 - .16 * v[2]), v[1] * (1 - .16 * v[2]), v[2] * 1.32) for v in e.v], e.f, scales('eg', c[0], c[1], c[2], 9, (c[3], 1.4, True), .3))
    o.location, o.scale, o.rotation_euler = (0, 0, .6), (.46,) * 3, (.1, .12, 0)


def paint_thing(name):
    """Seen from the same height as the dragons in sprites.py, and at the same scale."""
    unit, size = 84, 760
    s = bpy.context.scene
    s.render.resolution_x = s.render.resolution_y = size
    ambient('#aebbe0', .4); sun('#fff0d8', 3.6, 46, -135, 6); sun('#bcd0ff', 1.6, 38, 62, 6)
    THINGS[name]()
    cam = bpy.data.cameras.new('cam')
    cam.type, cam.ortho_scale = 'ORTHO', size / unit
    o = bpy.data.objects.new('cam', cam)
    e = math.radians(13); d = V((0, -math.cos(e), math.sin(e)))
    o.location, o.rotation_euler = V((0, 0, 3.2)) + d * 40, (-d).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.collection.objects.link(o)
    s.camera = o
    rgba, _ = shot(f'/tmp/_{name}_{os.getpid()}')
    a = np.clip(rgba[..., 3:], 0, 1)
    img = 1 - np.exp(-rgba[..., :3] / np.maximum(a, .02) * 1.35)
    img = np.clip(img, 0, 1) ** (1 / 2.2)
    ys, xs = np.where(a[..., 0] > .03)
    y0, y1, x0, x1 = max(0, ys.min() - 2), ys.max() + 3, max(0, xs.min() - 2), xs.max() + 3
    out = np.concatenate([img[..., ::-1], a], 2)[y0:y1, x0:x1]
    cv2.imwrite(f'{K.OUT}/{name}.webp', (out * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 85])


if __name__ == '__main__':
    K.OUT = sys.argv[1]
    os.makedirs(K.OUT, exist_ok=True)
    every = [*SCENES, *THINGS]
    want = [n for w in sys.argv[2:] for n in every if n == w or n.startswith(w + '_')]
    for name in want or [n for n in every if not os.path.exists(f'{K.OUT}/{n}.webp')]:
        t = time.time()
        K.NAME = name
        flat = name in SCENES
        reset(6 if K.DRAFT and flat else 14, .35 if K.DRAFT and flat else 1)
        try:
            SCENES[name]() if flat else paint_thing(name)
            print('PAINTED', name, round(time.time() - t), 's', flush=True)
        except Exception as e:
            import traceback
            traceback.print_exc()
            print('FAILED', name, e, flush=True)
