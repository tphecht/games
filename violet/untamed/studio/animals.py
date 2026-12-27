"""Every animal of the valley.  python3 animals.py [names]  writes ../models/<name>.bin"""
import sys, os
from clay import *

step = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
lerp = lambda a, b, t: a + (A(*b) - A(*a)) * t


def skeleton(an, J):
    """J holds the places of the joints. Legs are for the left side; the right side is made from them."""
    an.bone('root', None, J['root']); an.bone('spine', 'root', J['spine']); an.bone('chest', 'spine', J['chest']); an.bone('neck', 'chest', J['neck']); an.bone('neck2', 'neck', J['neck2']); an.bone('head', 'neck2', J['head']); an.bone('jaw', 'head', J['jaw'])
    last = 'root'
    for i, p in enumerate(J['tail']): last = an.bone(f'tail{i}', last, p)
    for s, m in (('L', 1), ('R', -1)):
        f = lambda p: A(p[0] * m, p[1], p[2]); an.bone('ear' + s, 'head', f(J['ear']))
        for n, up in (('arm', 'chest'), ('leg', 'root')):
            for i, p in enumerate(J[n]): up = an.bone(f'{n}{i}{s}', up, f(p))


def tail(an, J, r, end, **o):
    pts = [A(*p) for p in J['tail']] + [A(*end)]; n = len(pts) - 1; s = o.pop('s', None)
    for i in range(n):
        t = dict(o)
        if s: t['s'] = (s[0] + (s[1] - s[0]) * i / n, s[0] + (s[1] - s[0]) * (i + 1) / n)
        an.limb(f'tail{i}', pts[i], pts[i + 1], r[i], r[i + 1], **t)


# ---------- Dogs: wolf, coyote, fox ----------
def dog(name, bulk=1, leg=1, muzzle=1, ear=1, brush=1, ruff=1, fur=.034, info=None):
    L = lambda y: y * leg if y < .5 else y + .5 * (leg - 1); P = lambda x, y, z: A(x, L(y), z); hs = 1.13; H0 = P(0, .95, .58); H = lambda x, y, z: H0 + (P(x, y, z) - H0) * hs
    J = dict(root=P(0, .72, -.36), spine=P(0, .75, -.10), chest=P(0, .72, .16), neck=P(0, .76, .34), neck2=P(0, .86, .46), head=P(0, .95, .56), jaw=H(0, .925, .635), ear=H(.052, 1.045, .60),
             tail=[P(0, .745, -.48), P(0, .70, -.565), P(0, .61, -.635), P(0, .50, -.68), P(0, .39, -.70)],
             arm=[P(.075, .74, .20), P(.095, .575, .315), P(.098, .465, .19), P(.098, .185, .225), P(.098, .055, .245)],
             leg=[P(.075, .67, -.37), P(.10, .455, -.235), P(.10, .27, -.465), P(.10, .06, -.43)])
    an = Animal(name, step=.016, wide=.24, tall=1.3 + (leg - 1) * .5, back=-.95, front=1.02, fx=[(.0, .10, .010)], fy=[(-.03, .1, .010), (H(0, .93, 0)[1] + .012, H(0, .93, 0)[1] - .014, .0035), (L(.84), L(1.26), .0085)], fz=[(.52, 1.0, .0085), (.18, .32, .012), (-.5, -.36, .012)], fur=fur, care=dict(y=[(L(.84), L(1.26), 1.8)], z=[(.52, 1.0, 2.1)]), info=dict(info or {}, high=float(L(.8))))
    skeleton(an, J); b = bulk
    # body
    an.ball('chest', P(0, .635, .15), (.135 * b, .175 * b, .27), .06, flow=(0, -.25, -1)); an.ball('spine', P(0, .665, -.13), (.108 * b, .135 * b, .26), .09, flow=(0, -.2, -1)); an.ball('root', P(0, .675, -.36), (.108 * b, .130 * b, .165), .09, flow=(0, -.4, -1)); an.ball('chest', P(0, .755, .15), (.07 * b, .06, .18), .08)
    # neck and ruff
    an.limb('neck', P(0, .70, .28), P(0, .84, .45), .128 * b, .108 * b, .08, flow=(0, -.6, -1), fur=fur * 1.5 * ruff); an.limb('neck2', P(0, .84, .45), P(0, .95, .56), .106 * b, .082, .07, flow=(0, -.5, -1), fur=fur * 1.35 * ruff); an.ball('neck', P(0, .68, .38), (.085 * b, .12 * b, .09 * ruff), .08, flow=(0, -1, -.3), fur=fur * 1.5 * ruff)
    # head, drawn at one size and made a little larger
    m = muzzle; tip = .70 + .175 * m; an.ball('head', H(0, .985, .60), (.084, .068, .092), .05, flow=(0, .1, -1), fur=fur * .55); an.ball('head', H(.046, .95, .60), (.045, .052, .062), .04, flow=(.4, -.5, -1), fur=fur * 1.0 * ruff); an.ball('head', H(.032, 1.0135, .664), (.026, .015, .034), .03, flow=(0, .3, -1), fur=fur * .3)
    an.limb('head', H(0, .968, .665), H(0, .953, tip - .015), .051, .037, .035, flat=(1, .88), flow=(0, .1, -1), fur=fur * .16); an.ball('head', H(0, .958, tip), (.0200, .0160, .015), .012, flow=(0, 0, -1), fur=.001)
    an.limb('jaw', H(0, .917, .65), H(0, .915, tip - .035), .034, .0225, .010, flat=(1.05, .72), flow=(0, -.2, -1), fur=fur * .22)
    an.cut(H(0, .9275, .715 + .085 * m), (.044, .0034, .088 * m), tilt=.03, k=.003)
    e = ear; an.limb('earL', H(.052, 1.025, .598), H(.066, 1.035 + .092 * e, .588), .036, .0085, .022, flat=(1, .52), flow=(0, 1, -.1), fur=fur * .3); an.cut(H(.063, 1.066 + .014 * e, .622), (.021, .046 * e, .016), tilt=.05, k=.01)
    an.eye = [float(x) for x in H(.0425, .9935, .676)] + [.0165]
    # legs
    an.ball('arm0L', P(.082, .645, .235), (.055 * b, .135, .085), .05, flow=(0, -1, -.4)); an.limb('arm1L', P(.092, .575, .300), P(.098, .47, .195), .060 * b, .047, .04, flow=(0, -1, -.6)); an.limb('arm2L', P(.098, .47, .195), P(.098, .19, .222), .043, .0265, .03, fur=fur * .45, soft=.012); an.limb('arm3L', P(.098, .19, .222), P(.098, .06, .243), .0265, .0255, .02, fur=fur * .3, soft=.012)
    an.ball('arm4L', P(.098, .032, .268), (.036, .030, .046), .02, fur=fur * .25, soft=.01, flow=(0, 0, 1))
    an.ball('leg0L', P(.078, .60, -.335), (.062 * b, .150, .115), .06, flow=(0, -1, -.5)); an.limb('leg0L', P(.085, .58, -.32), P(.10, .455, -.25), .082 * b, .052, .04, flow=(0, -1, -.3)); an.limb('leg1L', P(.10, .455, -.25), P(.10, .275, -.455), .051, .0275, .035, fur=fur * .6, soft=.014); an.limb('leg2L', P(.10, .275, -.460), P(.10, .06, -.43), .0265, .0255, .02, fur=fur * .3, soft=.012)
    an.ball('leg3L', P(.10, .031, -.405), (.034, .029, .046), .02, fur=fur * .25, soft=.01, flow=(0, 0, 1))
    for i, x in enumerate((-.024, -.0085, .0085, .024)):
        for bone, c in (('arm4L', P(.098 + x, .021, .300 - abs(x) * .5)), ('leg3L', P(.10 + x, .021, -.373 - abs(x) * .5))):
            an.ball(bone, c, (.0112, .0165, .019), .008, fur=fur * .15, soft=.01, flow=(0, 0, 1)); v, f = tube([c + A(0, .004, .014), c + A(0, .001, .026), c + A(0, -.012, .033)], [.0045, .0034, .001], 4); pair(an, v, f, bone, 'horn', fine=1)
    for x, z, h in ((.0135, tip - .026, .017), (.0165, tip - .055, .008), (.018, tip - .075, .008)): v, f = tube([H(x, .934, z), H(x, .934, z) - A(0, h, 0)], [.0042, .0008], 4); pair(an, v, f, 'head', 'tooth', fine=1)
    for x, z, h in ((.0115, tip - .040, .014),): v, f = tube([H(x, .919, z), H(x, .919, z) + A(.001, h, 0)], [.0036, .0008], 4); pair(an, v, f, 'jaw', 'tooth', fine=1)
    B = brush; tail(an, J, [.050, .054 * B, .062 * B, .058 * B, .045 * B, .016], P(0, .29, -.695), k=.04, fur=fur * 1.5, s=(0, 1), soft=.03)

    def mark(an, p, n):
        x, y, z = p.T; y = np.where(y > .5 * leg, y - .5 * (leg - 1), y / leg); front = z > .52; ys = L(.95); m = {}; hy = .95 + (p[:, 1] - H0[1]) / hs; hz = .58 + (z - .58) / hs; y = np.where(front, hy, y); z = np.where(front, hz, z)
        belly = step(-n[:, 1], -.15, .75) * step(y, .42, .52) * (1 - step(z, .5, .56)); throat = step(-n[:, 1] + n[:, 2] * .5, -.1, .7) * step(z, .28, .4) * (1 - step(z, .56, .60)); inner = step(.10 - x, 0, .04) * (1 - step(y, .4, .6)) * .8 * (z > -.56)
        cheek = front * step(.965 + (z - .6) * -.12 - y, -.012, .03); m['light'] = np.maximum.reduce([belly, throat, inner, cheek])
        back = step(y, .66, .80) * step(n[:, 1], .0, .75) * (z < .52); neck = step(n[:, 1], .1, .8) * (z >= .26) * (z < .56); tail_ = (z < -.52) * step(y, .3, .6) * step(n[:, 2] * -1 + n[:, 1], -.4, .8) * .8; m['dark'] = np.maximum.reduce([back, neck, tail_, (z < -.6) * step(.40 - y, 0, .06), front * (y > .985) * step(y, 1.0, 1.05) * .5])
        m['face'] = front * step(z, .62, .72); m['sock'] = 1 - step(y, .25, .45); nose = ((z > tip + .001) & (y > .943) & (y < .985)); ear_ = (y > 1.052) & (n[:, 2] > .42) & (np.abs(z - .6) < .05); mouth = front & (np.abs(y - .9275) < .0042) & (z > .70) & (z < tip - .012) & (x < .055)
        m['part'] = np.select([nose, mouth, ear_], [1, 3, 6], 0); return m
    return an, mark


# ---------- Cats: wildcat and the great cat ----------
def cat(name, great=0, info=None):
    g = great; S = 1; fur = .026 - .006 * g; dy, dz = (.012, -.085) if g else (-.004, -.150); short = .93 if g else .84; P = lambda x, y, z: A(x, y, z * short if z < 0 else z); b = 1 + .16 * g
    # the wildcat has a shorter face, larger ears and a fuller tail; the great cat is longer and heavier. dy, dz: where the head sits (a cat has hardly any neck)
    hs = 1.24 if g else 1.36; H = lambda x, y, z: A(x * hs, .785 + dy + (y - .785) * hs, .60 + dz + (z - .60) * hs)
    J = dict(root=P(0, .60, -.40), spine=P(0, .60, -.12), chest=P(0, .60, .17), neck=P(0, .640, .29), neck2=P(0, .700 + dy * .6, .46 + dz * .85), head=P(0, .765 + dy, .55 + dz), jaw=P(0, .735 + dy, .60 + dz), ear=P(.056 * hs / 1.1, .785 + dy + .056 * hs, .59 + dz),
             tail=[P(0, .605, -.52), P(0, .55, -.63), P(0, .45, -.73), P(0, .36, -.84), P(0, .32, -.97), P(0, .34, -1.10)],
             arm=[P(.075, .62, .20), P(.095, .47, .305), P(.10, .365, .19), P(.10, .14, .225), P(.10, .045, .245)],
             leg=[P(.08, .56, -.41), P(.105, .38, -.27), P(.105, .215, -.49), P(.105, .05, -.455)])
    an = Animal(name, step=.015, wide=.24, tall=1.16, back=-1.36 * short, front=.92, fx=[(0, .11, .009)], fy=[(-.03, .09, .010), (H(0, .7495, 0)[1] + .012, H(0, .7495, 0)[1] - .014, .0035), (.70, 1.04, .008)], fz=[(.34 if not g else .42, .80, .008), (.18, .33, .011), (-.52 * short, -.38 * short, .011)], fur=fur, care=dict(y=[(.70, 1.06, 1.6)], z=[(.38 if not g else .43, .80, 1.9)]), info=dict(info or {}, high=.62))
    skeleton(an, J)
    an.ball('chest', P(0, .545, .16), (.118 * b, .142 * b, .26), .06); an.ball('spine', P(0, .545, -.14), (.105 * b, .118 * b, .28), .10); an.ball('root', P(0, .555, -.40), (.112 * b, .122 * b, .17), .09, flow=(0, -.4, -1))
    an.limb('neck', P(0, .600, .23), P(0, .69 + dy * .6, .46 + dz * .85), .112 * b, .098 * b, .08, flow=(0, -.4, -1), fur=fur * 1.3); an.limb('neck2', P(0, .69 + dy * .6, .46 + dz * .85), P(0, .765 + dy, .55 + dz), .098 * b, .088, .06, flow=(0, -.4, -1), fur=fur * 1.2); an.ball('neck', P(0, .60, .32), ((.086 if g else .098) * b, .10, .080), .07, flow=(0, -1, -.3), fur=fur * (1.5 if g else 1.9))
    # a round head with a short broad muzzle
    an.ball('head', H(0, .800, .605), (.080 * hs, .070 * hs, .083 * hs), .045, flow=(0, .1, -1), fur=fur * .5); an.ball('head', H(.046, .765, .612), (.041 * hs, .043 * hs, .047 * hs), .04, flow=(.9, -.6, -1), fur=fur * (.7 if g else 1.35)); an.limb('head', H(0, .810, .665), H(0, .782, .708), .026 * hs, .0165 * hs, .03, flow=(0, 1, -.6), fur=fur * .12)
    an.ball('head', H(.0195, .7655, .700), (.0235 * hs, .0195 * hs, .026 * hs), .012, flow=(1, 0, -1), fur=fur * .2); an.ball('head', H(0, .782, .7215), (.0125 * hs, .0085 * hs, .009 * hs), .008, flow=(0, 0, -1), fur=.001); an.ball('head', H(.036, .828, .657), (.024 * hs, .011 * hs, .022 * hs), .018, flow=(0, .4, -1), fur=fur * .25)
    an.limb('jaw', H(0, .738, .635), H(0, .7385, .697), .029 * hs, .0195 * hs, .010, flat=(1, .85), flow=(0, -.4, -1), fur=fur * .3); an.cut(H(0, .7495, .695), (.031 * hs, .0024, .036 * hs), k=.003)
    e = .75 if g else 1.05
    if g: an.ball('earL', H(.060, .852, .590), (.030, .032, .017), .02, flow=(0, 1, -.2), fur=fur * .4); an.cut(H(.062, .858, .612), (.019, .022, .014), k=.01)
    else: an.limb('earL', H(.052, .838, .592), H(.074, .918, .582), .047, .0085, .022, flat=(1, .45), flow=(0, 1, -.1), fur=fur * .3); an.cut(H(.066, .880, .616), (.029, .054, .018), k=.01)
    an.eye = [float(x) for x in H(.0355, .8055, .6665)] + [(.0165 if g else .0195) * hs]
    t = 1 + .22 * g
    an.ball('arm0L', P(.080, .53, .225), (.050 * b, .115, .085), .05, flow=(0, -1, -.4)); an.limb('arm1L', P(.092, .47, .295), P(.10, .37, .195), .056 * b, .046 * b, .04, flow=(0, -1, -.6)); an.limb('arm2L', P(.10, .37, .195), P(.10, .145, .222), .044 * t, .030 * t, .03, fur=fur * .6, soft=.012, s=(0, .5)); an.limb('arm3L', P(.10, .145, .222), P(.10, .05, .243), .030 * t, .029 * t, .02, fur=fur * .45, soft=.012, s=(.5, .8))
    an.ball('arm4L', P(.10, .031, .265), (.037 * t, .029, .044 * t), .02, fur=fur * .4, soft=.01, flow=(0, 0, 1))
    an.ball('leg0L', P(.085, .50, -.375), (.060 * b, .130, .125), .06, flow=(0, -1, -.5)); an.limb('leg0L', P(.09, .49, -.36), P(.105, .385, -.285), .080 * b, .054 * b, .04, flow=(0, -1, -.3)); an.limb('leg1L', P(.105, .385, -.285), P(.105, .222, -.478), .052 * b, .0285 * t, .035, fur=fur * .7, soft=.014, s=(0, .5)); an.limb('leg2L', P(.105, .22, -.485), P(.105, .05, -.455), .0275 * t, .0265 * t, .02, fur=fur * .4, soft=.012, s=(.5, .9))
    an.ball('leg3L', P(.105, .029, -.430), (.035 * t, .027, .046 * t), .02, fur=fur * .35, soft=.01, flow=(0, 0, 1))
    for x in (-.024, -.0085, .0085, .024):
        for bone, c in (('arm4L', P(.10 + x * t, .020, .298 * (1 if not g else 1.02) - abs(x) * .5)), ('leg3L', P(.105 + x * t, .020, -.394 + .006 * g - abs(x) * .5))): an.ball(bone, c, (.0115 * t, .0155, .017 * t), .008, fur=fur * .2, soft=.01, flow=(0, 0, 1))
    if g: v, f = tube([H(.0125, .754, .706), H(.0125, .734 if g else .7455, .703)], [.0045, .0008], 4); pair(an, v, f, 'head', 'tooth', fine=1)
    r = [.046, .040, .037, .036, .037, .036, .012] if g else [.044, .045, .050, .055, .058, .054, .018]; tail(an, J, r, P(0, .40, -1.20), k=.04, fur=fur * (.8 if g else 1.6), s=(0, 1.2), soft=.03)

    def mark(an, p, n):
        x, y, z = p.T; m = {}; hy, hz = .785 + (y - dy - .785) / hs, .60 + (z - dz - .60) / hs; front = hz > .54; zz = np.where(z < 0, z / short, z); hd = dz
        belly = step(-n[:, 1], -.05, .7) * step(y, .33, .43) * (1 - step(z, .5 + hd, .56 + hd)) * (zz > -.55); throat = step(-n[:, 1] + n[:, 2] * .6, 0, .8) * step(z, .20, .32) * (1 - step(hz, .55, .60)); muzzle = front * step(hz, .655, .69) * step(.792 - hy, -.004, .012); chin = front * step(.752 - hy, 0, .012); inner = step(.10 - x, 0, .04) * (1 - step(y, .3, .45)) * .7 * (zz > -.56)
        m['light'] = np.maximum.reduce([belly, throat, muzzle, chin, inner]); back = step(y, .55, .66) * step(n[:, 1], .1, .9) * (z < .5 + hd); m['dark'] = np.maximum.reduce([back, (zz < -.55) * step(-zz, 1.08, 1.16)]); m['face'] = front * step(hz, .58, .64); m['sock'] = 1 - step(y, .06, .22)
        nose = (hz > .7165) & (hy > .7755) & (hy < .795) & (x < .0135 * hs); mouth = front & (np.abs(hy - .7495) < .0030) & (hz > .665) & (hz < .722) & (x < .036 * hs); ear_ = (x > .036 * hs) & (hy > .858) & (n[:, 2] > .4) & (hz < .635); m['part'] = np.select([nose, mouth, ear_], [1, 3, 6], 0); return m
    return an, mark


# ---------- Deer: elk, deer. Goats and bison share the plan ----------
def hoofed(name, high=1.35, bulk=1, neck=1, head=1, hump=0, antlers=None, beard=0, fur=.022, rump=1, short=1, info=None, mane=1, coat=1):
    """high is the height of the withers. Drawn at 1.35 m and made larger or smaller as a whole in the game."""
    b = bulk; h = high; ls = short; L = lambda y: y * ls if y < .75 else y - .75 * (1 - ls); P = lambda x, y, z: A(x, L(y), z); n1, n2 = (1.22, .66), (1.42, .80); hx = P(0, 1.60, .90)
    if hump: n1, n2 = (1.10, .74), (1.08, .90); hx = P(0, 1.06, 1.04)
    if beard: n1, n2 = (1.16, .62), (1.27, .73); hx = P(0, 1.38, .80)
    low = .55 if hump else .28; d = A(0, -np.sin(low), np.cos(low)); u = A(0, np.cos(low), np.sin(low)); hs = head; H = lambda x, y, z: hx + (A(x, 0, 0) + u * y + d * z) * hs
    J = dict(root=P(0, 1.18, -.62), spine=P(0, 1.18, -.15), chest=P(0, 1.18, .30), neck=P(0, n1[0], n1[1] - .1), neck2=P(0, n2[0], n2[1]), head=H(0, 0, 0), jaw=H(0, -.055, .075), ear=H(.065, .055, -.01), tail=[P(0, 1.20, -.84), P(0, 1.10, -.91)],
             arm=[P(.10, 1.20, .36), P(.14, .93, .50), P(.145, .78, .33), P(.145, .40, .365), P(.145, .09, .385)], leg=[P(.11, 1.08, -.62), P(.15, .80, -.42), P(.15, .55, -.72), P(.15, .09, -.655)])
    an = Animal(name, step=.028, wide=.46 * max(b, 1), tall=2.0 + .12 * hump, back=-1.15, front=1.55, fx=[(0, .14, .017)], fy=[(-.03, .12, .017), (hx[1] - .25, hx[1] + .28, .016)], fz=[(hx[2] - .12, 1.42, .016), (.3, .42, .02), (-.78, -.62, .02)], fur=fur, soft=.035, size=1.6, care=dict(y=[(hx[1] - .25, hx[1] + .25, 1.6)], z=[(hx[2] - .1, 1.4, 1.7)]), info=dict(info or {}, high=float(L(h))))
    skeleton(an, J)
    an.ball('chest', P(0, 1.02, .27), (.215 * b, .285 * b, .41), .1); an.ball('spine', P(0, 1.02, -.18), (.225 * b, .265 * b, .43), .14); an.ball('root', P(0, 1.07, -.60), (.185 * b, .215 * b, .25 * rump), .12, flow=(0, -.4, -1)); an.ball('chest', P(0, 1.24, .25), (.09 * b, .09, .26), .12)
    if hump: an.ball('chest', P(0, 1.36, .24), (.15, .32, .40), .2, fur=fur * 1.5); an.ball('neck', P(0, 1.05, .62), (.23, .32, .27), .15, fur=fur * 2.2, flow=(0, -1, -.3)); an.ball('head', H(0, -.02, -.02), (.13, .13, .13), .08, fur=fur * 2, flow=(0, -.4, 1)); an.limb('jaw', H(0, -.09, .08), H(0, -.24, .06), .06, .02, .05, fur=fur * 2, flow=(0, -1, 0))
    nk = neck; an.limb('neck', P(0, 1.12, .48), P(0, n1[0] + .05, n1[1]), .175 * b, .130 * nk, .12, flow=(0, -.8, -.6), fur=fur * mane); an.limb('neck', P(0, n1[0] + .02, n1[1] - .02), P(0, n2[0], n2[1]), .130 * nk, .096 * nk, .08, flow=(0, -1, -.4), fur=fur * mane); an.limb('neck2', P(0, n2[0], n2[1]), H(0, -.02, .0), .096 * nk, .074 * hs, .06, flow=(0, -1, -.3), fur=fur * mane * .8)
    wide = 1.5 if hump else 1
    an.ball('head', H(0, .012, .035), A(.070 * wide, .075, .105) * hs, .05, flow=(0, 0, -1), fur=fur * .35); an.limb('head', H(0, -.005, .09), H(0, -.022, .325), .060 * hs * wide ** .6, .036 * hs * wide, .05, flow=(0, 0, -1), fur=fur * .2); an.ball('head', H(0, -.018, .345), A(.036 * wide, .036, .030) * hs, .02, flow=(0, 0, -1), fur=.002); an.ball('head', H(.045, .028, .075), A(.026 * wide, .026, .042) * hs, .03, fur=fur * .2)
    an.limb('jaw', H(0, -.070, .07), H(0, -.066, .315), .040 * hs, .021 * hs * wide, .018, flow=(0, 0, -1), fur=fur * .25); an.cut(H(0, -.0535, .285), (.045 * wide, .0065, .085 * hs), tilt=-low)
    ee = H(.075, .06, -.015); et = H(.205, .115, -.045)
    if hump: ee, et = H(.12, .02, -.02), H(.21, .0, -.05)
    if beard: et = H(.17, .085, -.05)
    an.limb('earL', ee, (ee + et) / 2, .018 * hs, .036 * hs, .02, flat=(1, 1), flow=et - ee, fur=fur * .3); an.limb('earL', (ee + et) / 2, et, .036 * hs, .008 * hs, .02, flow=et - ee, fur=fur * .3); an.cut((ee * .45 + et * .55) + d * .034 * hs, (.05 * hs, .021 * hs, .028 * hs), k=.012)
    an.eye = [float((H(.0625 * wide ** .8, .034, .075))[i]) for i in range(3)] + [.0195 * hs]
    q = b ** .7; r = ls ** -.5
    an.ball('arm0L', P(.125 * q, 1.05, .37), (.075 * b, .215, .13), .08, flow=(0, -1, -.4)); an.limb('arm1L', P(.14, .93, .47), P(.145, .78, .335), .085 * q, .066 * q, .06, flow=(0, -1, -.5)); an.limb('arm2L', P(.145, .79, .33), P(.145, .42, .36), .060 * q, .034 * r, .04, fur=fur * .4, soft=.02); an.ball('arm2L', P(.145, .405, .364), .037 * r, .03, fur=fur * .2); an.limb('arm3L', P(.145, .39, .364), P(.145, .12, .38), .027 * r, .0245 * r, .03, fur=fur * .15, soft=.02); an.ball('arm3L', P(.145, .115, .383), .031 * r, .02, fur=fur * .3)
    an.limb('arm4L', P(.145, .085, .392), P(.145, .02, .425), .027 * r, .039 * r, .015, fur=0, soft=.01)
    an.ball('leg0L', P(.115 * q, .98, -.56), (.092 * b, .235, .185), .08, flow=(0, -1, -.4)); an.limb('leg0L', P(.13, .95, -.53), P(.15, .80, -.45), .125 * q, .080 * q, .06, flow=(0, -1, -.3)); an.limb('leg1L', P(.15, .80, -.46), P(.15, .57, -.70), .078 * q, .038 * r, .05, fur=fur * .6, soft=.02); an.limb('leg2L', P(.15, .56, -.715), P(.15, .12, -.665), .034 * r, .026 * r, .03, fur=fur * .15, soft=.02); an.ball('leg2L', P(.15, .115, -.66), .032 * r, .02, fur=fur * .3)
    an.limb('leg3L', P(.15, .085, -.648), P(.15, .02, -.615), .027 * r, .038 * r, .015, fur=0, soft=.01)
    if hump: tail(an, J, [.035, .03, .035], P(0, .92, -.93), k=.03, fur=fur)
    else: tail(an, J, [.05, .045, .015], P(0, 1.03, -.93), k=.04, fur=fur * 1.2)
    def horn(path, r, part='horn', sides=6): v, f = tube([H(*p) for p in path], [x * hs for x in r], sides); pair(an, v, f, 'head', part)
    if antlers == 'elk':
        beam = [(.035, .07, 0), (.10, .20, -.06), (.24, .40, -.20), (.36, .56, -.42), (.40, .72, -.62), (.37, .84, -.82), (.31, .88, -.98)]; horn(beam, [.034, .032, .030, .028, .024, .017, .004])
        for i, tip, r in ((1, (.10, .22, .24), .021), (1.5, (.20, .38, .18), .021), (2.4, (.34, .60, .04), .020), (3.3, (.45, .88, -.24), .022), (4.2, (.45, 1.02, -.54), .018)): a = lerp(beam[int(i)], beam[int(i) + 1], i % 1); t = A(*tip); m = (a + t) / 2 - A(0, .05, 0); horn([a, m, t], [r, r * .8, .002], sides=5)
    if antlers == 'deer':
        beam = [(.03, .07, 0), (.10, .19, -.05), (.22, .32, -.05), (.30, .46, .06), (.30, .56, .18)]; horn(beam, [.025, .023, .021, .016, .003])
        for i, tip, r in ((.5, (.05, .24, .03), .013), (1.6, (.17, .50, -.10), .016), (2.4, (.25, .62, -.02), .015)): a = lerp(beam[int(i)], beam[int(i) + 1], i % 1); horn([a, (a + A(*tip)) / 2 + A(0, .01, -.02), tip], [r, r * .8, .002], sides=5)
    if beard: horn([(.028, .07, .02), (.034, .17, -.01), (.045, .25, -.08), (.058, .30, -.17)], [.019, .015, .009, .001]); an.limb('jaw', H(0, -.09, .20), H(0, -.20, .16), .026, .008, .03, fur=.05, flow=(0, -1, 0))
    if hump: horn([(.10, .07, .02), (.20, .09, .03), (.25, .17, .03), (.225, .26, .02)], [.034, .028, .018, .002])

    def mark(an, p, n):
        x, y, z = p.T; y0 = np.where(y > .75 * ls, y + .75 * (1 - ls), y / ls); m = {}; rel = p - hx; hu, hd = rel @ u / hs, rel @ d / hs; front = (hd > -.02) & (z > hx[2] - .15) & (y > hx[1] - .5)
        belly = step(-n[:, 1], 0, .7) * step(y0, .74, .85) * (z < .5); back_end = step(-n[:, 2], .15, .5) * step(y0, .84, .92) * (z < -.66); m['light'] = np.maximum(back_end, belly * .45) if not hump else belly * 0; ne = step(z, .42, .62) * (1 - front) * step(y0, .8, 1.0); m['dark'] = np.maximum.reduce([ne, step(-n[:, 1], .2, .9) * (y0 > .7) * .5, (y0 < .72) * .6]); m['face'] = front * step(hd, .0, .1); m['sock'] = 1 - step(y0, .55, .85)
        hoof = y0 < .062; nose = front & (hd > .335) & (hu > -.05); mouth = front & (np.abs(hu + .0535) < .010) & (hd > .2) & (hd < .355); m['part'] = np.select([hoof, nose, mouth], [7, 1, 3], 0); return m
    return an, mark


# ---------- Bear ----------
def bear(name, info=None):
    P = A; fur = .055; J = dict(root=P(0, .92, -.55), spine=P(0, .95, -.15), chest=P(0, .98, .25), neck=P(0, .97, .50), neck2=P(0, .98, .66), head=P(0, 1.0, .80), jaw=P(0, .93, .90), ear=P(.10, 1.13, .84), tail=[P(0, .95, -.80), P(0, .90, -.87)],
        arm=[P(.14, 1.0, .30), P(.19, .72, .42), P(.20, .55, .26), P(.20, .19, .30), P(.20, .08, .31)], leg=[P(.14, .85, -.55), P(.18, .52, -.38), P(.18, .24, -.62), P(.18, .075, -.60)])
    an = Animal(name, step=.025, wide=.48, tall=1.42, back=-1.1, front=1.4, fx=[(0, .12, .016)], fy=[(-.03, .1, .017), (.85, 1.25, .015)], fz=[(.78, 1.25, .014)], fur=fur, soft=.035, size=1.5, care=dict(y=[(.85, 1.25, 1.5)], z=[(.76, 1.25, 1.8)]), info=dict(info or {}, high=1.1))
    skeleton(an, J)
    an.ball('chest', P(0, .80, .22), (.27, .30, .42), .1); an.ball('spine', P(0, .77, -.16), (.29, .29, .44), .15); an.ball('root', P(0, .78, -.52), (.27, .27, .30), .14, flow=(0, -.4, -1)); an.ball('chest', P(0, 1.02, .28), (.15, .17, .24), .14)
    an.limb('neck', P(0, .90, .42), P(0, .97, .70), .215, .165, .12, flow=(0, -.5, -1)); an.ball('head', P(0, 1.01, .84), (.135, .12, .145), .08, flow=(0, 0, -1), fur=fur * .6); an.ball('head', P(.085, .965, .84), (.07, .08, .09), .06, flow=(.4, -.5, -1), fur=fur * .8); an.limb('head', P(0, .985, .92), P(0, .955, 1.12), .078, .044, .05, flow=(0, 0, -1), fur=fur * .15); an.ball('head', P(0, .965, 1.155), (.032, .026, .022), .015, flow=(0, 0, -1), fur=.002)
    an.limb('jaw', P(0, .905, .90), P(0, .905, 1.10), .048, .027, .02, flow=(0, -.2, -1), fur=fur * .2); an.cut(P(0, .921, 1.05), (.07, .0075, .11)); an.ball('earL', P(.105, 1.125, .82), (.045, .05, .025), .03, flow=(0, 1, 0), fur=fur * .5); an.cut(P(.108, 1.135, .85), (.027, .032, .018), k=.012); an.eye = [.052, 1.022, .958, .0135]
    an.ball('arm0L', P(.16, .80, .34), (.10, .23, .16), .08, flow=(0, -1, -.4)); an.limb('arm1L', P(.185, .72, .40), P(.20, .55, .27), .125, .105, .07, flow=(0, -1, -.5)); an.limb('arm2L', P(.20, .55, .27), P(.20, .20, .30), .103, .075, .05, soft=.03); an.limb('arm3L', P(.20, .20, .30), P(.20, .08, .31), .075, .072, .04, fur=fur * .5, soft=.02); an.ball('arm4L', P(.20, .052, .36), (.078, .055, .10), .04, fur=fur * .4, flow=(0, 0, 1), soft=.02)
    an.ball('leg0L', P(.15, .68, -.52), (.12, .23, .21), .1, flow=(0, -1, -.4)); an.limb('leg0L', P(.16, .66, -.48), P(.18, .52, -.40), .155, .115, .07, flow=(0, -1, -.3)); an.limb('leg1L', P(.18, .52, -.40), P(.18, .25, -.60), .112, .070, .06, soft=.03); an.limb('leg2L', P(.18, .25, -.605), P(.18, .08, -.60), .068, .066, .04, fur=fur * .5, soft=.02); an.ball('leg3L', P(.18, .050, -.53), (.072, .052, .12), .04, fur=fur * .4, flow=(0, 0, 1), soft=.02); tail(an, J, [.05, .05, .03], P(0, .84, -.90), k=.05)
    for x in (-.05, -.025, 0, .025, .05):
        for bone, c, l in (('arm4L', P(.20 + x, .045, .445 - abs(x) * .5), 1), ('leg3L', P(.18 + x * .9, .035, -.425 - abs(x) * .5), .6)): v, f = tube([c, c + A(0, .01, .035 * l), c + A(0, -.03, .07 * l)], [.0095, .008, .0015], 5); pair(an, v, f, bone, 'horn')
    for x, z, h, y, bone in ((.024, 1.115, -.032, .938, 'head'), (.02, 1.09, .025, .915, 'jaw')): v, f = tube([P(x, y, z), P(x, y + h, z)], [.0075, .001], 4); pair(an, v, f, bone, 'tooth', fine=1)
    def mark(an, p, n):
        x, y, z = p.T; m = {}; f = z > .8; m['light'] = np.maximum(f * step(z, .95, 1.05) * .9, step(n[:, 1], .3, 1) * step(y, .9, 1.1) * (z < .6) * .7); m['dark'] = np.maximum(1 - step(y, .25, .6), step(-n[:, 1], 0, .8) * .6); m['face'] = f * step(z, .9, 1.0); m['sock'] = 1 - step(y, .2, .5); nose = (z > 1.142) & (y > .945); mouth = f & (np.abs(y - .921) < .009) & (z > .94) & (z < 1.14); m['part'] = np.select([nose, mouth, (n[:, 2] > .4) & (y > 1.12) & f], [1, 3, 6], 0); return m
    return an, mark


# ---------- Hare ----------
def hare(name, info=None):
    P = lambda *v: A(*v) * 2.5; fur = .03   # drawn large, so that fine things survive; the game makes it small again
    J = dict(root=P(0, .15, -.12), spine=P(0, .175, -.04), chest=P(0, .15, .06), neck=P(0, .165, .11), neck2=P(0, .19, .13), head=P(0, .215, .145), jaw=P(0, .20, .175), ear=P(.018, .25, .145), tail=[P(0, .14, -.19), P(0, .145, -.21)],
             arm=[P(.03, .16, .08), P(.035, .12, .105), P(.035, .09, .075), P(.035, .035, .095), P(.035, .012, .10)], leg=[P(.035, .14, -.11), P(.045, .10, -.03), P(.045, .05, -.135), P(.045, .012, -.10)])
    an = Animal(name, step=.018, wide=.22, tall=.98, back=-.64, front=.66, fx=[(0, .1, .011)], fy=[(-.03, .06, .011), (.46, .95, .011)], fz=[(.33, .6, .011)], fur=fur, care=dict(y=[(.45, .97, 1.5)]), info=dict(info or {}, high=.5))
    skeleton(an, J); s = lambda *r: tuple(2.5 * x for x in r)
    an.ball('chest', P(0, .135, .055), s(.045, .052, .075), .08); an.ball('spine', P(0, .15, -.03), s(.052, .060, .085), .1); an.ball('root', P(0, .13, -.11), s(.060, .068, .080), .1, flow=(0, -.4, -1)); an.limb('neck', P(0, .16, .10), P(0, .205, .145), .10, .08, .06, flow=(0, -.5, -1))
    an.ball('head', P(0, .222, .165), s(.028, .030, .040), .05, flow=(0, 0, -1), fur=.015); an.limb('head', P(0, .216, .185), P(0, .208, .208), .055, .036, .03, flow=(0, 0, -1), fur=.008); an.ball('head', P(0, .212, .2225), s(.0055, .0045, .004), .01, fur=.001); an.limb('jaw', P(0, .196, .175), P(0, .197, .205), .035, .022, .012, flow=(0, 0, -1), fur=.008); an.cut(P(0, .2025, .208), s(.012, .0018, .018)); an.eye = [.062, .565, .435, .0225]
    an.limb('earL', P(.016, .245, .148), P(.023, .30, .128), .024, .036, .03, flat=(1, .6), flow=(0, 1, -.3), fur=.006); an.limb('earL', P(.023, .30, .128), P(.030, .365, .108), .036, .009, .02, flat=(1, .6), flow=(0, 1, -.3), fur=.006); an.cut(P(.024, .305, .1385), s(.0085, .044, .007), tilt=-.32, k=.01)
    an.ball('arm0L', P(.030, .125, .08), s(.018, .035, .025), .05, flow=(0, -1, 0)); an.limb('arm1L', P(.033, .115, .10), P(.035, .09, .078), .045, .036, .04); an.limb('arm2L', P(.035, .09, .078), P(.035, .035, .095), .034, .022, .03, fur=.015, soft=.012); an.limb('arm3L', P(.035, .035, .095), P(.035, .012, .102), .022, .022, .02, fur=.01, soft=.01); an.ball('arm4L', P(.035, .010, .110), s(.010, .009, .018), .02, fur=.01, flow=(0, 0, 1), soft=.01)
    an.ball('leg0L', P(.040, .115, -.075), s(.026, .050, .058), .06, flow=(0, -1, -.4)); an.limb('leg1L', P(.045, .095, -.035), P(.045, .05, -.13), .075, .034, .05, fur=.02, soft=.014); an.limb('leg2L', P(.045, .045, -.135), P(.045, .014, -.105), .032, .026, .02, fur=.012, soft=.012); an.limb('leg3L', P(.045, .013, -.11), P(.045, .010, -.045), .028, .024, .02, fur=.012, flow=(0, 0, 1), soft=.012); tail(an, J, [.05, .055, .04], P(0, .155, -.22), k=.03, fur=.05)
    def mark(an, p, n):
        x, y, z = (p / 2.5).T; m = dict(light=np.maximum(step(-n[:, 1], 0, .8), (z < -.195) * 1.0), dark=np.maximum(step(n[:, 1], .2, 1) * step(y, .17, .2) * .8, step(y, .338, .352)), face=(z > .15) * 1.0, sock=1 - step(y, .03, .07)); m['part'] = np.select([(z > .2205) & (y > .206), (y > .255) & (n[:, 2] > .55)], [1, 6], 0); return m
    return an, mark


# ---------- Dragon ----------
def dragon(name, info=None):
    P = A; J = dict(root=P(0, 1.12, -.72), spine=P(0, 1.16, -.22), chest=P(0, 1.15, .30), neck=P(0, 1.30, .66), neck2=P(0, 1.62, .98), head=P(0, 1.90, 1.24), jaw=P(0, 1.855, 1.33), ear=P(.085, 1.98, 1.27),
        tail=[P(0, 1.13, -1.02), P(0, 1.03, -1.38), P(0, .87, -1.78), P(0, .70, -2.18), P(0, .58, -2.58), P(0, .54, -2.96), P(0, .56, -3.30)],
        arm=[P(.15, 1.16, .36), P(.20, .87, .56), P(.21, .67, .32), P(.21, .22, .40), P(.21, .085, .43)], leg=[P(.16, 1.03, -.72), P(.22, .70, -.46), P(.22, .37, -.86), P(.22, .09, -.79)])
    an = Animal(name, step=.03, wide=.50, tall=2.25, back=-3.9, front=2.0, fx=[(0, .13, .017)], fy=[(-.03, .14, .018), (1.72, 2.12, .0135)], fz=[(1.18, 1.85, .0135), (.36, .52, .02), (-.92, -.7, .02)], fur=0, soft=.04, size=1.6, care=dict(y=[(1.72, 2.15, 1.6)], z=[(1.15, 1.9, 2.2)]), info=dict(info or {}, high=1.25))
    skeleton(an, J)
    an.ball('chest', P(0, 1.02, .30), (.225, .27, .40), .1); an.ball('spine', P(0, 1.03, -.22), (.185, .205, .44), .15); an.ball('root', P(0, 1.04, -.70), (.185, .195, .30), .13); an.ball('chest', P(0, 1.20, .20), (.13, .10, .30), .12)
    an.limb('neck', P(0, 1.13, .50), P(0, 1.40, .80), .185, .128, .12, flow=(0, -.7, -1)); an.limb('neck', P(0, 1.40, .80), P(0, 1.62, .98), .128, .108, .06, flow=(0, -.7, -1)); an.limb('neck2', P(0, 1.62, .98), P(0, 1.90, 1.22), .108, .094, .06, flow=(0, -.7, -1))
    # a long wedge of a head with a strong brow and nostrils
    an.ball('head', P(0, 1.925, 1.29), (.098, .078, .130), .05); an.ball('head', P(.055, 1.885, 1.31), (.052, .055, .095), .04); an.limb('head', P(0, 1.915, 1.38), P(0, 1.875, 1.665), .070, .043, .05, flat=(1.05, .85)); an.ball('head', P(.022, 1.888, 1.675), (.026, .025, .034), .025); an.limb('head', P(.050, 1.962, 1.31), P(.040, 1.948, 1.44), .024, .014, .025); an.ball('head', P(0, 1.925, 1.50), (.016, .022, .12), .04)
    an.cut(P(.030, 1.898, 1.700), (.009, .008, .012), k=.006); an.limb('jaw', P(0, 1.833, 1.33), P(0, 1.823, 1.635), .055, .027, .016, flat=(1.1, .75)); an.cut(P(0, 1.845, 1.58), (.085, .0062, .165), tilt=.05); an.eye = [.0640, 1.930, 1.400, .0270]
    an.ball('arm0L', P(.17, 1.02, .38), (.095, .23, .15), .08); an.limb('arm1L', P(.19, .87, .52), P(.21, .67, .335), .105, .075, .06); an.limb('arm2L', P(.21, .67, .33), P(.21, .23, .395), .072, .045, .04, soft=.025); an.limb('arm3L', P(.21, .22, .40), P(.21, .09, .43), .045, .044, .03, soft=.02); an.ball('arm4L', P(.21, .050, .47), (.056, .046, .075), .03, soft=.02)
    an.ball('leg0L', P(.17, .92, -.66), (.110, .25, .22), .1); an.limb('leg0L', P(.18, .88, -.62), P(.22, .70, -.49), .145, .095, .07); an.limb('leg1L', P(.22, .70, -.49), P(.22, .385, -.84), .092, .047, .05, soft=.025); an.limb('leg2L', P(.22, .375, -.855), P(.22, .10, -.79), .045, .044, .03, soft=.02); an.ball('leg3L', P(.22, .050, -.745), (.056, .046, .080), .03, soft=.02)
    for x in (-.036, 0, .036):
        for bone, c in (('arm4L', P(.21 + x, .036, .535 - abs(x) * .5)), ('leg3L', P(.22 + x, .036, -.675 - abs(x) * .5))): an.ball(bone, c, (.019, .028, .038), .014, soft=.02); v, f = tube([c + A(0, .008, .022), c + A(0, .012, .055), c + A(0, -.028, .088)], [.013, .010, .0015], 5); pair(an, v, f, bone, 'horn')
    tail(an, J, [.155, .125, .098, .075, .056, .042, .030, .014], P(0, .62, -3.62), k=.06, s=(0, 3))
    def spike(at, back, h, w, bone, **o): c = A(*at); v, f = tube([c - A(0, .02, 0), c + A(0, h * .55, -back * .35), c + A(0, h, -back)], [w, w * .7, .002], 5, flat=.45); an.hard.append(dict(v=v, f=f, w={bone: 1}, part='horn', **o))
    for t in np.linspace(0, 1, 5): p = lerp(P(0, 1.55, .80), P(0, 1.98, 1.16), t); spike(p, .10, .10 + .03 * np.sin(t * 3), .030, 'neck2' if t > .4 else 'neck')
    for z, y, bo in ((.62, 1.36, 'neck'), (.44, 1.29, 'chest'), (.24, 1.28, 'chest'), (.02, 1.25, 'chest'), (-.20, 1.215, 'spine'), (-.42, 1.21, 'spine'), (-.64, 1.215, 'root'), (-.86, 1.21, 'root')): spike((0, y, z), .10, .10, .032, bo)
    for i, (a, b, s) in enumerate(zip(J['tail'], J['tail'][1:], (.10, .095, .085, .075, .065, .055))):
        for t in (.15, .65): p = lerp(a, b, t); spike(p + A(0, .12 - .015 * i - .008 * t, 0), .08, s, .026, f'tail{i}', fine=i > 3)
    # horns, cheek spikes, the blade at the end of the tail, teeth
    for path, r in (([(.055, 1.975, 1.22), (.085, 2.03, 1.10), (.115, 2.055, .94), (.125, 2.10, .78)], (.032, .027, .018, .002)), ([(.095, 1.90, 1.22), (.135, 1.90, 1.13), (.16, 1.925, 1.03)], (.020, .015, .002)), ([(.085, 1.855, 1.24), (.115, 1.835, 1.17), (.13, 1.83, 1.10)], (.015, .011, .002))): v, f = tube([P(*p) for p in path], r, 7); pair(an, v, f, 'head', 'horn')
    v = np.array([(0, .60, -3.50), (.13, .63, -3.68), (.02, .63, -3.98), (-.13, .63, -3.68), (0, .655, -3.66), (0, .605, -3.66)]); f = np.array([(0, 4, 1), (1, 4, 2), (2, 4, 3), (3, 4, 0), (0, 1, 5), (1, 2, 5), (2, 3, 5), (3, 0, 5)]); an.hard.append(dict(v=v[f].reshape(-1, 3), f=np.arange(24).reshape(-1, 3), w={'tail6': 1}, part='horn'))
    for x, z, h in ((.030, 1.655, .036), (.034, 1.60, .020), (.040, 1.55, .024), (.046, 1.49, .018)): v, f = tube([P(x, 1.858, z), P(x, 1.858 - h, z)], [.0065, .001], 4); pair(an, v, f, 'head', 'tooth', fine=1)
    for x, z, h in ((.024, 1.628, .030), (.030, 1.575, .018), (.036, 1.52, .018)): v, f = tube([P(x, 1.832, z), P(x, 1.832 + h, z)], [.006, .001], 4); pair(an, v, f, 'jaw', 'tooth', fine=1)
    wings(an); hi = 1.8

    def mark(an, p, n):
        x, y, z = p.T; m = {}; f = z > 1.2; under = step(-n[:, 1] + n[:, 2] * (z > .4) * .8, .25, .75) * ((x < .11) | (y > .75)) * (y > .5) ; m['light'] = np.where(f, step(1.845 - y, -.01, .012), under * step(.17 - x, -.02, .05)); m['dark'] = np.maximum(step(n[:, 1], .2, .95) * (y > .55), step(-z, 2.4, 3.4)); m['face'] = f * step(z, 1.3, 1.45); m['sock'] = 1 - step(y, .1, .5)
        mouth = f & (np.abs(y - 1.845 + (z - 1.56) * .05) < .008) & (z > 1.40) & (z < 1.70); m['part'] = np.select([mouth], [3], 0); return m
    return an, mark


def wings(an):
    """Spread to the side in the resting model: an arm, a wrist and four fingers with skin between them."""
    sh, el, wr = A(.16, 1.24, .24), A(.62, 1.42, .02), A(1.22, 1.50, .42)
    tips = [A(3.05, 1.50, -.10), A(2.72, 1.44, -1.02), A(1.98, 1.36, -1.52), A(1.18, 1.28, -1.50)]
    for s, m in (('L', 1), ('R', -1)):
        f = lambda p: p * A(m, 1, 1); an.bone('wing0' + s, 'chest', f(sh)); an.bone('wing1' + s, 'wing0' + s, f(el)); an.bone('wing2' + s, 'wing1' + s, f(wr))
        for i, t in enumerate(tips): an.bone(f'fing{i}{s}', 'wing2' + s, f(wr + (t - wr) * .02)); an.bone(f'fing{i}b{s}', f'fing{i}{s}', f(lerp(wr, t, .5) + A(0, .05, 0)))
    def bones(path, r, names, **o): v, f = tube(path, r, 7); w = {}; d = np.stack([np.linalg.norm(v - an.at(n), axis=1) for n in names], 1); return v, f
    def limb(a, b, ra, rb, bone, bend=0):
        c = (a + b) / 2 + A(0, bend, 0); v, f = tube([a, lerp(a, c, .5), c, lerp(c, b, .5), b], np.linspace(ra, rb, 5), 7); pair_part(an, v, f, bone, 'skin')
    limb(sh - A(.04, 0, 0), el, .085, .050, 'wing0L'); limb(el, wr, .052, .034, 'wing1L')
    v, f = tube([wr, wr + A(.02, .04, .10), wr + A(.01, .02, .20)], [.024, .016, .002], 6); pair(an, v, f, 'wing2L', 'horn')
    for i, t in enumerate(tips): mid = lerp(wr, t, .5) + A(0, .05, 0); limb(wr, mid, .026, .016, f'fing{i}L'); limb(mid, t, .016, .003, f'fing{i}bL')
    # the skin of the wing. Each sheet lies between two ribs; its free edge hangs in a curve
    def rib(k):
        if k < 4: t = tips[k]; mid = lerp(wr, t, .5) + A(0, .05, 0); return lambda s: ((1 - s) ** 2 * wr + 2 * s * (1 - s) * (mid * 2 - (wr + t) / 2) + s * s * t), (f'fing{k}L', f'fing{k}bL')
    rows, cols = 7, 6; names = an.joints
    def sheet(P0, W0, P1, W1, dip, lift=.0):
        v, w, al = [], [], []
        for r in range(rows + 1):
            for c in range(cols + 1):
                t = c / cols; s = r / rows * (1 - dip * 4 * t * (1 - t)); a, b = P0(s), P1(s); v.append(a + (b - a) * t + A(0, lift * np.sin(np.pi * t) * s, 0)); wa, wb = W0(s), W1(s); row = np.zeros(len(names))
                for (x, y) in wa: row[names.index(x)] += y * (1 - t)
                for (x, y) in wb: row[names.index(x)] += y * t
                w.append(row); al.append(abs(t - .5) * 2)
        f = []
        for r in range(rows):
            for c in range(cols): i = r * (cols + 1) + c; f += [(i, i + 1, i + cols + 1), (i + 1, i + cols + 2, i + cols + 1)]
        return np.array(v), np.array(w), np.array(f), np.array(al)
    def fw(k): return lambda s: [(f'fing{k}L', float(np.clip(1.5 - s * 2, 0, 1))), (f'fing{k}bL', float(np.clip(s * 2 - .5, 0, 1)))]
    sheets = [sheet(rib(k)[0], fw(k), rib(k + 1)[0], fw(k + 1), .16, .03) for k in range(3)]
    # from the last finger to the body: along the arm at the front, along the flank at the back
    def arm(s): return None
    flank = [sh + A(-.05, -.04, -.02), A(.15, 1.16, -.62)]
    top = lambda t: lerp(wr, el, t * 2) if t < .5 else lerp(el, sh, t * 2 - 1); low = lambda t: lerp(tips[3], flank[1], t)
    v, w, al = [], [], []; C = 12
    for r in range(rows + 1):
        for c in range(C + 1):
            t = c / C; s = r / rows * (1 - .20 * 4 * t * (1 - t)); a, b = top(t), low(t); p = a + (b - a) * s; e = rib(3)[0](r / rows) if c == 0 else None; v.append(e if e is not None else p); row = np.zeros(len(names)); add = lambda n, x: row.__setitem__(names.index(n), row[names.index(n)] + x)
            if t < .5: k = t * 2; ends = ((1 - k), [('wing1L', k)]); fg = fw(3)(r / rows); [add(n, x * (1 - k)) for n, x in fg]; add('wing1L', k * (1 - s * .5)); add('wing0L', k * s * .5)
            else: k = t * 2 - 1; add('wing1L', (1 - k) * (1 - s * .5)); add('wing0L', (1 - k) * s * .5 + k * (1 - s)); add('chest', k * s * .5); add('spine', k * s * .5)
            w.append(row); al.append(abs(((t * 2) % 1) - .5) * 2)
    f = []
    for r in range(rows):
        for c in range(C): i = r * (C + 1) + c; f += [(i, i + 1, i + C + 1), (i + 1, i + C + 2, i + C + 1)]
    sheets.append((np.array(v), np.array(w), np.array(f), np.array(al)))
    for v, w, f, al in sheets:
        for s in (1, -1):
            W = w if s > 0 else flip(w, names); vv, ff = (v, f) if s > 0 else mirror(v, f); an.hard.append(dict(v=vv, f=ff, w={}, W=W, part='wing', along=al))


def flip(w, names): return w[:, [names.index(n[:-1] + ('R' if n[-1] == 'L' else 'L')) if n[-1] in 'LR' and n[:-1] + 'L' in names else i for i, n in enumerate(names)]]
def pair_part(an, v, f, bone, part): an.hard.append(dict(v=v, f=f, w={bone: 1}, part='fur')); v, f = mirror(v, f); an.hard.append(dict(v=v, f=f, w={bone[:-1] + 'R': 1}, part='fur'))


ALL = dict(
    wolf=lambda: dog('wolf', bulk=1.07, muzzle=.72, ear=.80, ruff=1.15), coyote=lambda: dog('coyote', bulk=.86, leg=.97, muzzle=.92, ear=1.25, ruff=.8, fur=.028), fox=lambda: dog('fox', bulk=.84, leg=.86, muzzle=.9, ear=1.35, brush=1.35, ruff=.9, fur=.032),
    wildcat=lambda: cat('wildcat'), greatcat=lambda: cat('greatcat', 1), dragon=lambda: dragon('dragon'),
    elk=lambda: hoofed('elk', antlers='elk', neck=1.12, mane=2.2, fur=.026), cow=lambda: hoofed('cow', bulk=.94, mane=1.5, fur=.024), stag=lambda: hoofed('stag', antlers='deer', bulk=.88, neck=.92, fur=.022), doe=lambda: hoofed('doe', bulk=.82, neck=.80, fur=.02),
    goat=lambda: hoofed('goat', bulk=1.08, neck=1.05, head=.92, beard=1, short=.74, fur=.075, mane=1.2), bison=lambda: hoofed('bison', bulk=1.42, neck=1.5, head=1.3, hump=1, short=.68, fur=.035, mane=2), bear=lambda: bear('bear'), hare=lambda: hare('hare'))
if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    for n in sys.argv[1:] or ALL:
        an, mark = ALL[n](); big = n in ('wolf', 'wildcat', 'greatcat', 'dragon'); write(an, mark, here + '/../models', (7500, 1800) if big else (4200, 1100))
