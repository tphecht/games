"""Dragons and cats for The Ember Thief, built from code in Blender.

Every creature faces +X, stands on z=0 and has its left side at +Y.
A body is a set of swept tubes fused into one skin; wings, horns, claws and eyes go on top.
"""
import math
import random
import bpy
from mathutils import Vector, Matrix, noise

V = Vector


def rgb(h, a=1.0):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c) + (a,)


# ---------- materials ----------
def material(name, color, rough=.6, metal=0, emit=None, power=0, alpha=1):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = rgb(color)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Alpha'].default_value = alpha
    if emit:
        b.inputs['Emission Color'].default_value = rgb(emit)
        b.inputs['Emission Strength'].default_value = power
    return m


def scales(name, back, side, belly, size=24, glow=None, rough=.42, bump=.55):
    """Dragon skin: raised scales, darker along the back, paler underneath."""
    m = material(name, side, rough)
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    co = n.new('ShaderNodeTexCoord')
    vor = n.new('ShaderNodeTexVoronoi')
    vor.inputs['Scale'].default_value = size
    vor.inputs['Randomness'].default_value = .8
    l.new(co.outputs['Object'], vor.inputs['Vector'])
    geo = n.new('ShaderNodeNewGeometry')
    sep = n.new('ShaderNodeSeparateXYZ')
    l.new(geo.outputs['Normal'], sep.inputs[0])
    ramp = n.new('ShaderNodeValToRGB')
    e = ramp.color_ramp.elements
    e[0].position, e[0].color = .12, rgb(belly)
    e[1].position, e[1].color = .92, rgb(back)
    mid = e.new(.42)
    mid.color = rgb(side)
    fit = n.new('ShaderNodeMapRange')
    fit.inputs[1].default_value = -1
    l.new(sep.outputs['Z'], fit.inputs[0])
    l.new(fit.outputs[0], ramp.inputs[0])
    # each scale gets its own shade
    hsv = n.new('ShaderNodeHueSaturation')
    sh = n.new('ShaderNodeMapRange')
    sh.inputs[3].default_value, sh.inputs[4].default_value = .55, 1.45
    sepc = n.new('ShaderNodeSeparateColor')
    l.new(vor.outputs['Color'], sepc.inputs[0])
    l.new(sepc.outputs[0], sh.inputs[0])
    l.new(sh.outputs[0], hsv.inputs['Value'])
    l.new(ramp.outputs[0], hsv.inputs['Color'])
    l.new(hsv.outputs[0], b.inputs['Base Color'])
    bp = n.new('ShaderNodeBump')
    bp.inputs['Strength'].default_value = bump
    bp.inputs['Distance'].default_value = .03
    bp.invert = True
    l.new(vor.outputs['Distance'], bp.inputs['Height'])
    l.new(bp.outputs[0], b.inputs['Normal'])
    if glow:  # light between or on the scales
        color, power, dots = glow
        g = n.new('ShaderNodeValToRGB')
        g.color_ramp.interpolation = 'EASE'
        ge = g.color_ramp.elements
        if dots:
            v2 = n.new('ShaderNodeTexVoronoi')
            v2.inputs['Scale'].default_value = size * .3
            l.new(co.outputs['Object'], v2.inputs['Vector'])
            l.new(v2.outputs['Distance'], g.inputs[0])
            ge[0].position, ge[0].color = .07, (1, 1, 1, 1)
            ge[1].position, ge[1].color = .12, (0, 0, 0, 1)
        else:
            v2 = n.new('ShaderNodeTexVoronoi')
            v2.feature = 'DISTANCE_TO_EDGE'
            v2.inputs['Scale'].default_value = size * .3
            l.new(co.outputs['Object'], v2.inputs['Vector'])
            l.new(v2.outputs['Distance'], g.inputs[0])
            ge[0].position, ge[0].color = .0, (1, 1, 1, 1)
            ge[1].position, ge[1].color = .035, (0, 0, 0, 1)
        mul = n.new('ShaderNodeMath')
        mul.operation = 'MULTIPLY'
        mul.inputs[1].default_value = power
        l.new(g.outputs[0], mul.inputs[0])
        # only in patches, never all over
        pn, pr, both = n.new('ShaderNodeTexNoise'), n.new('ShaderNodeMapRange'), n.new('ShaderNodeMath')
        pn.inputs['Scale'].default_value = 1.1
        pr.inputs[1].default_value, pr.inputs[2].default_value = .5, .66
        l.new(co.outputs['Object'], pn.inputs['Vector'])
        l.new(pn.outputs[0], pr.inputs[0])
        both.operation = 'MULTIPLY'
        l.new(mul.outputs[0], both.inputs[0])
        l.new(pr.outputs[0], both.inputs[1])
        l.new(both.outputs[0], b.inputs['Emission Strength'])
        b.inputs['Emission Color'].default_value = rgb(color)
    return m


def membrane(name, color, vein, glow=0):
    """Thin wing skin that lets light through."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    out = n['Material Output']
    n.remove(n['Principled BSDF'])
    co = n.new('ShaderNodeTexCoord')
    nz = n.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 3.5
    nz.inputs['Detail'].default_value = 8
    l.new(co.outputs['Object'], nz.inputs['Vector'])
    ramp = n.new('ShaderNodeValToRGB')
    e = ramp.color_ramp.elements
    e[0].position, e[0].color = .35, rgb(vein)
    e[1].position, e[1].color = .62, rgb(color)
    l.new(nz.outputs[0], ramp.inputs[0])
    d, t, mix = n.new('ShaderNodeBsdfDiffuse'), n.new('ShaderNodeBsdfTranslucent'), n.new('ShaderNodeMixShader')
    mix.inputs[0].default_value = .5
    l.new(ramp.outputs[0], d.inputs[0])
    l.new(ramp.outputs[0], t.inputs[0])
    l.new(d.outputs[0], mix.inputs[1])
    l.new(t.outputs[0], mix.inputs[2])
    top = mix
    if glow:
        em, add = n.new('ShaderNodeEmission'), n.new('ShaderNodeAddShader')
        em.inputs[1].default_value = glow
        l.new(ramp.outputs[0], em.inputs[0])
        l.new(mix.outputs[0], add.inputs[0])
        l.new(em.outputs[0], add.inputs[1])
        top = add
    l.new(top.outputs[0], out.inputs[0])
    return m


# ---------- meshes ----------
def mesh(name, verts, faces, mat=None, smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.validate()
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    if mat:
        me.materials.append(mat)
    if smooth:
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return ob


def curve(points, n):
    """Smooth (Catmull-Rom) samples through points of any length."""
    p = [tuple(q) for q in points]
    p = [tuple(2 * a - b for a, b in zip(p[0], p[1]))] + p + [tuple(2 * a - b for a, b in zip(p[-1], p[-2]))]
    out, segs = [], len(p) - 3
    for i in range(n + 1):
        t = i / n * segs
        k = min(int(t), segs - 1)
        t -= k
        a, b, c, d = p[k:k + 4]
        out.append(tuple(.5 * (2 * w1 + (w2 - w0) * t + (2 * w0 - 5 * w1 + 4 * w2 - w3) * t * t
                               + (3 * w1 - w0 - 3 * w2 + w3) * t ** 3) for w0, w1, w2, w3 in zip(a, b, c, d)))
    return out


def tube(points, n=24, ring=12, up=V((0, 0, 1))):
    """Sweep an ellipse. Points are (x, y, z, r) or (x, y, z, r_side, r_up). Returns verts, faces."""
    pts = [q if len(q) == 5 else (*q, q[3]) for q in points]
    s = curve(pts, n)
    verts, faces = [], []
    for i, q in enumerate(s):
        c = V(q[:3])
        d = (V(s[min(i + 1, n)][:3]) - V(s[max(i - 1, 0)][:3])).normalized()
        side = up.cross(d)
        if side.length < .05:
            side = V((0, 1, 0)).cross(d)
            side = side if side.length > .05 else V((1, 0, 0))
        side.normalize()
        u = d.cross(side)
        for k in range(ring):
            a = 2 * math.pi * k / ring
            verts.append(c + side * math.cos(a) * max(q[3], .002) + u * math.sin(a) * max(q[4], .002))
    for i in range(n):
        for k in range(ring):
            a, b = i * ring + k, i * ring + (k + 1) % ring
            faces.append((a, b, b + ring, a + ring))
    faces.append(tuple(range(ring))[::-1])
    faces.append(tuple(range(n * ring, (n + 1) * ring)))
    return verts, faces


class Parts:
    """Gathers pieces that share a material into one mesh."""
    def __init__(self):
        self.v, self.f = [], []

    def add(self, vf, m=None):
        k = len(self.v)
        self.v += [m @ V(v) for v in vf[0]] if m else [V(v) for v in vf[0]]
        self.f += [tuple(i + k for i in f) for f in vf[1]]

    def tube(self, pts, n=14, ring=9, m=None, up=V((0, 0, 1))):
        self.add(tube(pts, n, ring, up), m)

    def ball(self, c, r, m=None, seg=16):
        rx, ry, rz = r if isinstance(r, (tuple, list)) else (r, r, r)
        vs, fs = [], []
        for i in range(seg + 1):
            t = math.pi * i / seg
            for k in range(seg):
                a = 2 * math.pi * k / seg
                vs.append(V((c[0] + rx * math.sin(t) * math.cos(a), c[1] + ry * math.sin(t) * math.sin(a), c[2] + rz * math.cos(t))))
        for i in range(seg):
            for k in range(seg):
                a, b = i * seg + k, i * seg + (k + 1) % seg
                fs.append((a, a + seg, b + seg, b))
        self.add((vs, fs), m)

    def build(self, name, mat, fuse=0, smooth=0):
        ob = mesh(name, self.v, self.f, mat)
        if fuse:
            r = ob.modifiers.new('fuse', 'REMESH')
            r.mode, r.voxel_size, r.use_smooth_shade = 'VOXEL', fuse, True
        if smooth:
            s = ob.modifiers.new('smooth', 'SMOOTH')
            s.factor, s.iterations = .5, smooth
        return ob


# ---------- dragons ----------
LOOKS = {
    # heavy, dark red, fire showing between the scales
    'cinder': dict(back='#2a0d0c', side='#7c1d14', belly='#c9722f', wing='#b8381a', vein='#3d0d0a', horn='#1d1414', eye='#ffb42e',
                   glow=('#ff5a14', 1.5, False), horns='ram', bulk=1.12, spikes=1.0),
    # sleek, deep teal, rows of light, a sail down the back
    'tide': dict(back='#06262f', side='#0f5a63', belly='#8fcfbe', wing='#1c8a8c', vein='#073038', horn='#9fc7bd', eye='#b9ffe4',
                 glow=('#4dffe0', 1.6, True), horns='sweep', bulk=.95, sail=True, barbels=True),
    # slim, storm grey, long feathery crest
    'gale': dict(back='#3c4a63', side='#8494ad', belly='#e6e9ee', wing='#a9b9d0', vein='#46566f', horn='#e9e3d2', eye='#5fd0ff',
                 horns='crest', bulk=.86, spikes=.6, wingspan=1.18),
    # mossy green and bark brown, thorns everywhere
    'thorn': dict(back='#1c2410', side='#4b5a24', belly='#b39a5e', wing='#7d7a2c', vein='#2b2c10', horn='#4a3220', eye='#ffe169',
                  horns='antler', bulk=1.03, spikes=1.35, extra_spikes=True),
    # the forgotten fifth flight: night black with stars on it
    'dusk': dict(back='#07060f', side='#1d1838', belly='#5a4b8c', wing='#3a2a6e', vein='#0d0a20', horn='#c9c3dd', eye='#e6d5ff',
                 glow=('#cdbcff', 2.6, True), horns='sweep', bulk=.95, spikes=.85, wingspan=1.08),
    # High Warden Corvane: bone white and gold
    'warden': dict(back='#8d8674', side='#cfc7b0', belly='#f0e8d2', wing='#8f1f2c', vein='#3a0a12', horn='#c9962e', eye='#ff4b3a',
                   horns='crown', bulk=1.1, spikes=1.1, gold=True),
    # the sunwyrm
    'sun': dict(back='#e8801a', side='#ffb52e', belly='#fff2c4', wing='#ffcf5a', vein='#ff8a1e', horn='#fff3d0', eye='#ffffff',
                glow=('#ffd76a', 5, False), horns='crown', bulk=1.0, spikes=1.0, wingspan=1.15, wingglow=.9),
}

# Wing skeletons: forward, outward, up from the shoulder.
WINGS = {
    'spread': dict(elbow=(-.15, .75, .42), wrist=(.45, 1.5, .85),
                   tips=[(-.25, 3.5, 1.05), (-1.35, 3.15, .7), (-2.0, 2.35, .4), (-2.05, 1.35, .15)], root=(-1.25, .12, -.02)),
    'glide': dict(elbow=(-.1, .8, .15), wrist=(.45, 1.65, .28),
                  tips=[(-.35, 3.7, .12), (-1.45, 3.2, -.02), (-2.1, 2.3, -.05), (-2.05, 1.3, -.05)], root=(-1.25, .12, -.02)),
    'up': dict(elbow=(-.2, .5, .62), wrist=(.2, .95, 1.4),
               tips=[(-1.0, 1.75, 3.2), (-2.0, 1.7, 2.5), (-2.4, 1.4, 1.6), (-2.1, 1.0, .75)], root=(-1.25, .12, -.02)),
    'down': dict(elbow=(-.1, .75, .1), wrist=(.5, 1.4, -.2),
                 tips=[(-.1, 2.6, -1.9), (-1.2, 2.5, -1.75), (-1.9, 2.0, -1.2), (-2.0, 1.2, -.6)], root=(-1.25, .12, -.02)),
    'half': dict(elbow=(-.45, .42, .55), wrist=(.1, .72, 1.25),
                 tips=[(-2.0, 1.15, 1.75), (-2.25, 1.1, 1.05), (-2.1, .95, .5), (-1.7, .75, .1)], root=(-1.25, .12, -.02)),
    'fold': dict(elbow=(-.62, .24, .42), wrist=(.12, .4, .62),
                 tips=[(-2.35, .42, .3), (-2.25, .47, .06), (-1.95, .46, -.14), (-1.5, .4, -.26)], root=(-1.1, .16, -.1)),
}

# Spine from hips to skull, plus where the feet go. y bends the body sideways.
POSES = {
    'stand': dict(spine=[(-1.0, 0, 1.12), (-.45, 0, 1.2), (.15, 0, 1.18), (.62, 0, 1.3), (.95, 0, 1.68), (1.15, 0, 2.12), (1.42, 0, 2.42)],
                  tail=[(-1.6, .05, .95), (-2.3, .2, .55), (-3.0, .45, .28), (-3.7, .35, .3), (-4.2, .05, .45)],
                  head=(1, 0, -.12), front=[(.5, 0), (.05, 0)], back=[(-1.0, 0), (-.65, 0)], wings='fold'),
    'proud': dict(spine=[(-1.0, 0, 1.12), (-.45, 0, 1.22), (.15, 0, 1.26), (.6, 0, 1.46), (.78, 0, 1.95), (.88, 0, 2.45), (1.12, 0, 2.8)],
                  tail=[(-1.6, .05, .95), (-2.3, .3, .5), (-2.9, .8, .22), (-3.2, 1.4, .2), (-3.0, 1.95, .28)],
                  head=(1, 0, -.18), front=[(.45, 0), (.3, 0)], back=[(-1.0, 0), (-.7, 0)], wings='half'),
    'prowl': dict(spine=[(-1.0, 0, 1.1), (-.45, 0, 1.08), (.15, 0, .95), (.65, 0, .92), (1.1, 0, 1.05), (1.5, 0, 1.2), (1.9, 0, 1.22)],
                  tail=[(-1.6, .05, 1.0), (-2.3, .25, .75), (-3.0, .3, .6), (-3.7, 0, .75), (-4.2, -.3, 1.05)],
                  head=(1, 0, -.1), front=[(.95, 0), (.25, 0)], back=[(-1.35, 0), (-.6, 0)], wings='fold'),
    'sit': dict(spine=[(-.75, 0, .55), (-.5, 0, .98), (-.12, 0, 1.45), (.12, 0, 1.85), (.28, 0, 2.3), (.4, 0, 2.7), (.66, 0, 2.98)],
                tail=[(-1.2, .1, .28), (-1.7, .5, .15), (-1.7, 1.15, .13), (-1.0, 1.5, .13), (-.2, 1.45, .14)],
                head=(1, 0, -.12), front=[(.22, 0), (.12, 0)], back=[(-.35, 0), (-.35, 0)], wings='fold', sit=True),
    'fly': dict(spine=[(-1.0, 0, 1.0), (-.45, 0, 1.1), (.15, 0, 1.18), (.65, 0, 1.3), (1.1, 0, 1.52), (1.5, 0, 1.7), (1.9, 0, 1.78)],
                tail=[(-1.6, .05, .88), (-2.3, .1, .7), (-3.0, -.1, .55), (-3.7, -.35, .6), (-4.3, -.4, .8)],
                head=(1, 0, -.08), wings='spread', air=True),
    'swoop': dict(spine=[(-1.0, 0, 1.45), (-.45, 0, 1.3), (.15, 0, 1.18), (.65, 0, 1.08), (1.1, 0, 1.02), (1.5, 0, 1.02), (1.9, 0, 1.0)],
                  tail=[(-1.6, .05, 1.65), (-2.3, .2, 1.95), (-3.0, .2, 2.15), (-3.7, 0, 2.2), (-4.3, -.2, 2.1)],
                  head=(1, 0, -.15), wings='up', air=True),
    'lie': dict(spine=[(-1.0, 0, .45), (-.45, 0, .52), (.15, 0, .52), (.62, 0, .6), (.95, 0, .95), (1.1, 0, 1.35), (1.36, 0, 1.6)],
                tail=[(-1.6, .1, .3), (-2.2, .5, .16), (-2.2, 1.2, .13), (-1.4, 1.6, .13), (-.6, 1.55, .13)],
                head=(1, 0, -.12), wings='fold', lie=True),
    'curl': dict(spine=[(-1.0, 0, .42), (-.45, -.22, .5), (.15, -.2, .5), (.62, .05, .46), (.85, .5, .36), (.7, 1.0, .28), (.3, 1.25, .26)],
                 tail=[(-1.6, .35, .3), (-1.7, 1.0, .18), (-1.2, 1.6, .14), (-.4, 1.85, .13), (.4, 1.8, .12)],
                 head=(-1, .1, -.05), wings='fold', lie=True, asleep=True),
}


def frame(at, fwd, up=V((0, 0, 1))):
    x = V(fwd).normalized()
    y = up.cross(x).normalized()
    z = x.cross(y)
    m = Matrix((x, y, z)).transposed().to_4x4()
    m.translation = V(at)
    return m


def dragon(look='cinder', pose='stand', at=(0, 0, 0), turn=0, size=1, tilt=0, roll=0, head=None, spine=None, wings=None,
           wings2=None, jaw=-3, colors=None, asleep=None, torn=False, seed=1):
    """turn/tilt/roll in degrees. head: direction the head points. wings2: pose of the right wing if different."""
    L = dict(LOOKS[look], **(colors or {}))
    P = dict(POSES[pose])
    if spine:
        P['spine'] = spine
    asleep = P.get('asleep') if asleep is None else asleep
    rnd = random.Random(seed)
    k = L['bulk']
    skin = scales('skin', L['back'], L['side'], L['belly'], glow=L.get('glow'))
    horn = material('horn', L['horn'], .35, .9 if L.get('gold') else 0)
    dark = material('dark', '#080506', .4)
    body, hard, eyes, pupils, mouth, gold = Parts(), Parts(), Parts(), Parts(), Parts(), Parts()

    # trunk, neck and tail
    sp, tl = P['spine'], P['tail']
    rs = [(.33, .38), (.36, .42), (.40, .47), (.36, .42), (.25, .29), (.19, .22), (.17, .19)]
    rt = [(.22, .25), (.14, .16), (.085, .095), (.05, .055), (.012, .014)]
    line = [(*p, a * k, b * k) for p, (a, b) in zip(tl[::-1], rt[::-1])] + [(*p, a * k, b * k) for p, (a, b) in zip(sp, rs)]
    body.tube(line, 90, 20)
    smooth = curve(line, 90)

    # legs
    def leg(points, foot, sgn, big):
        body.tube(points, 18, 12)
        x, y, z = foot
        for a in (-26, 0, 26):
            d = V((math.cos(math.radians(a)), math.sin(math.radians(a)) + .12 * sgn, 0))
            r = .06 * big
            b, m, e = V(foot), V(foot) + d * .16 * big + V((0, 0, .02)), V(foot) + d * .3 * big
            body.tube([(*b, r), (*m, r * .95), (*e, r * .7)], 8, 8)
            hard.tube([(*(e - d * .03), r * .72), (*(e + d * .09 * big + V((0, 0, .02))), r * .5), (*(e + d * .2 * big - V((0, 0, r * .75))), .004)], 8, 7)

    sh, hp = V(sp[3]), V(sp[0])
    for i, sgn in enumerate((1, -1) if not L.get('legless') else ()):
        s = .27 * k * sgn
        if P.get('air'):
            f0 = sh + V((-.12, s, -.18))
            leg([(*f0, .19 * k), (*(f0 + V((-.22, s * .5, -.32))), .13), (*(f0 + V((.06, s * .5, -.52))), .075), (*(f0 + V((.16, s * .5, -.66))), .065)],
                f0 + V((.18, s * .5, -.68)), sgn, .85)
            b0 = hp + V((-.02, s, -.1))
            leg([(*b0, .25 * k), (*(b0 + V((-.1, s * .5, -.42))), .17), (*(b0 + V((-.55, s * .5, -.5))), .085), (*(b0 + V((-.82, s * .5, -.68))), .07)],
                b0 + V((-.86, s * .5, -.72)), sgn, .95)
        elif P.get('lie'):
            f0 = sh + V((-.1, s, -.12))
            leg([(*f0, .19 * k), (f0.x - .32, f0.y + s * .5, .3, .13), (f0.x + .1, f0.y + s * .6, .1, .08), (f0.x + .5, f0.y + s * .5, .075, .07)],
                (f0.x + .55, f0.y + s * .5, .07), sgn, .95)
            b0 = hp + V((0, s, -.02))
            leg([(*b0, .27 * k), (b0.x + .42, b0.y + s * .55, .4, .18), (b0.x + .05, b0.y + s * .8, .12, .09), (b0.x + .45, b0.y + s * .8, .08, .08)],
                (b0.x + .5, b0.y + s * .8, .07), sgn, 1)
        else:
            fx, bx = P['front'][i][0], P['back'][i][0]
            f0 = (V(sp[2]) if P.get('sit') else sh) + V((-.08, s, -.16))
            leg([(*f0, .21 * k), (f0.x - .16, f0.y + s * .35, f0.z * .56, .135), ((f0.x + fx) / 2 + .02, f0.y + s * .3, f0.z * .3, .085), (fx, f0.y + s * .3, .09, .075)],
                (fx + .03, f0.y + s * .3, .065), sgn, 1)
            b0 = hp + V((0, s, -.05))
            if P.get('sit'):
                leg([(*b0, .3 * k), (b0.x + .5, b0.y + s * .7, .62, .19), (b0.x + .18, b0.y + s * .9, .16, .09), (bx + .1, b0.y + s * .9, .09, .085)],
                    (bx + .2, b0.y + s * .9, .07), sgn, 1.05)
            else:
                leg([(*b0, .29 * k), (b0.x + .2, b0.y + s * .4, b0.z * .62, .19), (bx - .34, b0.y + s * .4, b0.z * .34, .09), (bx - .12, b0.y + s * .4, .1, .08)],
                    (bx - .08, b0.y + s * .4, .065), sgn, 1.08)

    # head
    hm = frame(sp[-1], head or P['head']) @ Matrix.Diagonal((1.02, 1.22, 1.28, 1))
    skull = [(-.16, 0, 0, .15, .16), (.05, 0, .05, .19, .185), (.22, 0, .035, .15, .145), (.42, 0, -.015, .105, .092),
             (.62, 0, -.015, .092, .08), (.74, 0, -.04, .06, .05), (.775, 0, -.055, .02, .02)]
    body.tube(skull, 30, 18, hm)
    ja = hm @ Matrix.Translation((.02, 0, -.09)) @ Matrix.Rotation(math.radians(jaw), 4, 'Y')
    body.tube([(-.1, 0, -.01, .12, .08), (.12, 0, -.05, .125, .062), (.4, 0, -.05, .085, .045), (.62, 0, -.035, .066, .036), (.7, 0, -.025, .02, .016)], 24, 14, ja)
    for s in (1, -1):
        body.tube([(-.12, .12 * s, .15, .03), (.06, .155 * s, .185, .055), (.22, .145 * s, .128, .046), (.36, .08 * s, .06, .022)], 12, 9, hm)   # brow
        body.tube([(-.1, .14 * s, -.06, .05), (.1, .165 * s, -.035, .055), (.34, .115 * s, -.03, .03)], 10, 9, hm)                          # cheek
        body.ball((.66, .062 * s, .03), (.045, .03, .028), hm)
        pupils.ball((.7, .078 * s, .035), (.017, .012, .011), hm, 8)
        if asleep:
            pupils.tube([(.1, .178 * s, .055, .008), (.18, .176 * s, .035, .01), (.27, .15 * s, .045, .006)], 8, 6, hm)
        else:
            eyes.ball((.2, .118 * s, .062), (.07, .05, .046), hm)
            pupils.ball((.212, .16 * s, .062), (.013, .014, .04), hm, 10)
        for j in range(6):   # teeth
            x = .3 + j * .075
            w = .098 - .045 * j / 6
            hard_t = (x, w * s, -.06 + .012 * j / 6)
            mouth.tube([(*hard_t, .013), (x + .004, w * s, hard_t[2] - (.05 if j in (1, 5) else .032), .002)], 4, 6, hm)
        style = L['horns']
        if style == 'ram':
            hard.tube([(-.05, .1 * s, .12, .07), (-.3, .19 * s, .27, .06), (-.55, .28 * s, .22, .045), (-.68, .33 * s, .02, .028), (-.6, .36 * s, -.14, .004)], 24, 10, hm)
        elif style == 'sweep':
            hard.tube([(-.05, .09 * s, .12, .055), (-.32, .15 * s, .25, .045), (-.65, .2 * s, .3, .028), (-.95, .2 * s, .42, .003)], 20, 9, hm)
            hard.tube([(-.1, .14 * s, .03, .035), (-.35, .23 * s, .06, .024), (-.55, .27 * s, .12, .003)], 14, 8, hm)
        elif style == 'crest':
            for j in range(5):
                a = j / 4
                hard.tube([(-.1, (.03 + .11 * a) * s, .15 - .15 * a, .03), (-.4, (.05 + .2 * a) * s, .27 - .27 * a, .026 - .008 * a), (-.82 + .22 * a, (.06 + .28 * a) * s, .3 - .32 * a, .003)], 12, 7, hm)
        elif style == 'antler':
            hard.tube([(-.04, .1 * s, .13, .055), (-.22, .2 * s, .36, .042), (-.3, .34 * s, .62, .028), (-.18, .42 * s, .86, .003)], 18, 8, hm)
            hard.tube([(-.21, .2 * s, .36, .032), (-.42, .24 * s, .48, .02), (-.6, .26 * s, .68, .003)], 12, 7, hm)
            hard.tube([(-.28, .3 * s, .56, .026), (-.4, .42 * s, .72, .016), (-.5, .48 * s, .9, .003)], 12, 7, hm)
        elif style == 'crown':
            for j, (b, h) in enumerate(((.04, .5), (.12, .62), (.17, .42))):
                hard.tube([(-.06 - j * .03, b * s, .14 - j * .04, .05), (-.26, (b + .06) * s, .22 + h * .3 - j * .1, .04), (-.42, (b + .14) * s, .2 + h - j * .22, .003)], 16, 8, hm)
        for j in range(4):   # jaw spikes
            hard.tube([(-.02 - j * .045, .15 * s, -.08 + j * .045, .024), (-.13 - j * .05, .2 * s, -.12 + j * .06, .016), (-.27 - j * .03, .24 * s, -.15 + j * .085, .002)], 8, 6, hm)
        if L.get('barbels'):
            hard.tube([(.66, .05 * s, -.08, .014), (.72, .14 * s, -.25, .011), (.55, .2 * s, -.5, .008), (.35, .18 * s, -.62, .002)], 16, 6, hm)
    # spines down the back
    if not L.get('sail'):
        for i in range(8, 89, 3):
            q, d = smooth[i], (V(smooth[i + 1][:3]) - V(smooth[i - 1][:3])).normalized()
            side = V((0, 0, 1)).cross(d).normalized()
            u = d.cross(side)
            t = i / 90
            h = L.get('spikes', 1) * (.07 + .17 * math.sin(min(1, t * 1.05) * math.pi) ** .8)
            b = V(q[:3]) + u * q[4] * .9
            hard.tube([(*b, .035 + h * .12, .03), (*(b + u * h * .7 - d * h * .35), .022, .02), (*(b + u * h - d * h * .95), .002)], 8, 7)
            if L.get('extra_spikes') and i % 2 == 0:
                for s in (1, -1):
                    w = (u * .75 + side * s * .75).normalized()
                    b = V(q[:3]) + w * q[4] * .88
                    hard.tube([(*b, .03), (*(b + w * h * .5 - d * h * .3), .016), (*(b + w * h * .75 - d * h * .7), .002)], 6, 6)
    root = bpy.data.objects.new('dragon', None)
    bpy.context.collection.objects.link(root)
    kids = [body.build('body', skin, .026, 6)]
    wing_mat = membrane('wing', L['wing'], L['vein'], L.get('wingglow', 0))
    if L.get('sail'):
        vs, fs = [], []
        idx = list(range(10, 90, 2))
        for i in idx:
            q, d = smooth[i], (V(smooth[i + 1][:3]) - V(smooth[i - 1][:3])).normalized()
            u = d.cross(V((0, 0, 1)).cross(d).normalized())
            h = (.12 + .3 * math.sin(i / 90 * math.pi) ** .7) * (1 if (i // 2) % 2 else .78)
            b = V(q[:3]) + u * q[4] * .85
            vs += [b, b + u * h * .55 - d * h * .2, b + u * h - d * h * .55]
        for i in range(len(idx) - 1):
            for j in (0, 1):
                fs.append((i * 3 + j, i * 3 + j + 1, i * 3 + j + 4, i * 3 + j + 3))
        kids.append(mesh('sail', vs, fs, wing_mat))

    # wings
    wv = Parts()
    ws = L.get('wingspan', 1)
    for sgn, name in ((1, wings or P['wings']), (-1, wings2 or wings or P['wings'])):
        W = WINGS[name]
        base = V(sp[3]) * .75 + V(sp[2]) * .25 + V((-.05, .2 * k * sgn, .26 * k))
        if P.get('sit'):
            # a sitting dragon's wings hang down the back
            R = Matrix.Rotation(math.radians(-52), 4, 'Y')
        else:
            d = V(sp[3]) - V(sp[1])
            R = Matrix.Rotation(-math.atan2(d.z, d.x) * .8, 4, 'Y')
        at_ = lambda p: base + R @ V((p[0] * ws, p[1] * ws * sgn, p[2] * ws))
        el, wr, ro = at_(W['elbow']), at_(W['wrist']), at_(W['root'])
        tips = [at_(t) for t in W['tips']]
        body2 = Parts()
        body2.tube([(*base, .13 * k), (*(base.lerp(el, .5)), .1), (*el, .075), (*(el.lerp(wr, .5)), .065), (*wr, .06)], 24, 10)
        hard.tube([(*wr, .035), (*(wr + (wr - el).normalized() * .14 + V((0, 0, .05))), .02), (*(wr + (wr - el).normalized() * .24), .003)], 8, 7)
        nrm = (tips[0] - wr).cross(tips[-1] - wr).normalized()
        mids = []
        for t in tips:
            mid = wr.lerp(t, .5) + nrm * .1 * (t - wr).length * (.5 if sgn > 0 else -.5)
            mids.append(mid)
            body2.tube([(*wr, .042), (*mid, .03), (*t, .007)], 18, 7)
        kids.append(body2.build('arm', skin))

        def finger(j, s):
            a, b, c = wr, mids[j], tips[j]
            ctrl = b * 2 - (a + c) / 2
            return a * (1 - s) ** 2 + ctrl * 2 * s * (1 - s) + c * s * s

        S, T = 14, 12
        for j in range(len(tips) - 1):
            vs, fs = [], []
            for a in range(S + 1):
                for b in range(T + 1):
                    t, s = b / T, a / S
                    sc = s * (1 - .2 * math.sin(math.pi * t) * s)
                    if torn and sgn > 0:
                        sc *= 1 - max(0, noise.noise(V((t * 5, j * 3.1, 0)))) * 1.1 * s
                    p = finger(j, sc).lerp(finger(j + 1, sc), t)
                    vs.append(p - nrm * sgn * .1 * math.sin(math.pi * t) * s)
            for a in range(S):
                for b in range(T):
                    q = a * (T + 1) + b
                    fs.append((q, q + 1, q + T + 2, q + T + 1))
            wv.add((vs, fs))
        # inner panel, from the arm back to the body
        vs, fs = [], []
        arm = curve([tuple(wr), tuple(el), tuple(base)], T)
        for a in range(S + 1):
            s = a / S
            for b in range(T + 1):
                t = b / T
                end = tips[-1].lerp(ro, t)
                sc = s * (1 - .2 * math.sin(math.pi * t) * s)
                start = V(arm[b])
                vs.append((finger(len(tips) - 1, sc) if b == 0 else start.lerp(end, sc)))
        for a in range(S):
            for b in range(T):
                q = a * (T + 1) + b
                fs.append((q, q + 1, q + T + 2, q + T + 1))
        wv.add((vs, fs))
    kids.append(wv.build('wings', wing_mat))
    kids.append(hard.build('hard', horn))
    kids.append(mouth.build('teeth', material('teeth', '#efe6cf', .3)))
    if eyes.v:
        kids.append(eyes.build('eyes', material('eye', L['eye'], .2, emit=L['eye'], power=.8)))
    kids.append(pupils.build('pupils', dark))
    for o in kids:
        o.parent = root
    root.rotation_mode = 'XYZ'
    root.rotation_euler = (math.radians(roll), math.radians(-tilt), math.radians(turn))
    root.location = at
    root.scale = (size,) * 3
    return root


# ---------- cats ----------
CATS = {
    'three': dict(fur='#8a4a1e', dark='#3a1c0c', belly='#e2b98a', eye='#8dff6a'),
    'eight': dict(fur='#8b8d95', dark='#33353e', belly='#d9d9de', eye='#ffc73a'),
    'night': dict(fur='#1b1b26', dark='#08080d', belly='#3d3d50', eye='#7fe7ff'),
    'pale': dict(fur='#cfc3ad', dark='#7b6a52', belly='#f3ece0', eye='#6fb6ff'),
}


def fur(name, L):
    m = material(name, L['fur'], .9)
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    co, wv, ramp = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeTexWave'), n.new('ShaderNodeValToRGB')
    wv.inputs['Scale'].default_value, wv.inputs['Distortion'].default_value = 1.7, 5
    wv.inputs['Detail'].default_value, wv.inputs['Detail Scale'].default_value = 3, 1.6
    l.new(co.outputs['Object'], wv.inputs['Vector'])
    e = ramp.color_ramp.elements
    e[0].position, e[0].color = .22, rgb(L['dark'])
    e[1].position, e[1].color = .5, rgb(L['fur'])
    l.new(wv.outputs[0], ramp.inputs[0])
    l.new(ramp.outputs[0], b.inputs['Base Color'])
    nz, bp = n.new('ShaderNodeTexNoise'), n.new('ShaderNodeBump')
    nz.inputs['Scale'].default_value, nz.inputs['Detail'].default_value = 40, 4
    l.new(co.outputs['Object'], nz.inputs['Vector'])
    l.new(nz.outputs[0], bp.inputs['Height'])
    bp.inputs['Strength'].default_value, bp.inputs['Distance'].default_value = .7, .03
    l.new(bp.outputs[0], b.inputs['Normal'])
    return m


def cat(look='three', pose='sit', at=(0, 0, 0), turn=0, size=.3, head=None):
    """A long-legged wildcat, about 2.4 units tall sitting at size 1."""
    L = CATS[look]
    body, ears, eyes, pup, white, whisk = Parts(), Parts(), Parts(), Parts(), Parts(), Parts()
    if pose == 'sit':
        body.tube([(-.62, 0, .3, .3, .28), (-.5, 0, .62, .37, .36), (-.2, 0, 1.0, .33, .35), (.05, 0, 1.34, .28, .3), (.15, 0, 1.58, .24, .25), (.22, 0, 1.76, .22, .22)], 40, 18)
        body.tube([(-.8, 0, .16, .09), (-1.1, .35, .1, .085), (-.75, .75, .09, .085), (-.1, .72, .09, .08), (.35, .5, .09, .07), (.5, .3, .1, .03)], 40, 10)
        for s in (1, -1):
            body.tube([(-.02, .16 * s, 1.15, .13), (.06, .18 * s, .7, .1), (.12, .16 * s, .3, .08), (.14, .16 * s, .08, .08)], 16, 10)
            body.ball((.22, .16 * s, .07), (.14, .095, .075))
            body.tube([(-.55, .25 * s, .5, .22), (-.2, .36 * s, .45, .2), (-.25, .38 * s, .15, .13), (.05, .38 * s, .07, .08)], 16, 10)
        hp = V((.3, 0, 1.86))
    else:  # walk
        body.tube([(-1.0, 0, 1.15, .22, .24), (-.75, 0, 1.2, .28, .3), (-.2, 0, 1.18, .27, .31), (.35, 0, 1.2, .26, .32), (.65, 0, 1.36, .19, .22), (.85, 0, 1.56, .18, .19)], 40, 18)
        body.tube([(-1.15, 0, 1.2, .1), (-1.6, .05, 1.0, .08), (-2.0, .1, 1.1, .08), (-2.3, .1, 1.5, .075), (-2.25, .05, 1.85, .03)], 34, 10)
        for s, f, b in ((1, .75, -1.25), (-1, .25, -.65)):
            body.tube([(.35, .15 * s, 1.1, .16), (.38, .18 * s, .72, .1), ((.38 + f) / 2, .17 * s, .38, .075), (f, .17 * s, .1, .07)], 16, 10)
            body.ball((f + .08, .17 * s, .07), (.13, .09, .07))
            body.tube([(-.85, .15 * s, 1.1, .21), (-.72, .19 * s, .72, .14), (b - .2, .18 * s, .42, .075), (b, .18 * s, .1, .07)], 16, 10)
            body.ball((b + .08, .18 * s, .07), (.13, .09, .07))
        hp = V((1.0, 0, 1.76))
    hm = frame(hp, head or (1, 0, -.05)) @ Matrix.Scale(1.22, 4)
    body.ball((0, 0, 0), (.27, .27, .235), hm)
    body.ball((.17, 0, -.06), (.16, .14, .1), hm)
    for s in (1, -1):
        body.ball((.08, .17 * s, -.07), (.14, .1, .11), hm)
        body.tube([(-.03, .15 * s, .13, .13, .06), (-.03, .2 * s, .3, .085, .035), (-.02, .235 * s, .48, .006, .005)], 12, 10, hm, up=V((1, 0, 0)))
        ears.tube([(.03, .155 * s, .17, .07, .015), (.02, .2 * s, .3, .045, .012), (.0, .228 * s, .42, .004, .004)], 8, 8, hm, up=V((1, 0, 0)))
        eyes.ball((.2, .108 * s, .035), (.045, .056, .038), hm)
        pup.ball((.232, .138 * s, .035), (.016, .024, .034), hm, 10)
        body.tube([(.2, .02 * s, .05, .02), (.215, .1 * s, .088, .03), (.13, .2 * s, .09, .02)], 10, 8, hm)
        white.ball((.27, .045 * s, -.1), (.065, .055, .045), hm)
        for j in range(3):
            whisk.tube([(.3, .07 * s, -.09 - j * .02, .004), (.3, .3 * s, -.04 - j * .06, .003), (.2, .55 * s, -.05 - j * .1, .001)], 8, 5, hm)
    pup.ball((.33, 0, -.05), (.025, .032, .02), hm, 10)
    root = bpy.data.objects.new('cat', None)
    bpy.context.collection.objects.link(root)
    for o in (body.build('cat', fur('fur', L), .022, 5), ears.build('ears', material('ear', L['belly'], .9)),
              eyes.build('eyes', material('eye', L['eye'], .2, emit=L['eye'], power=.5)), pup.build('pup', material('pup', '#050505', .3)),
              white.build('muzzle', material('muz', L['belly'], .9)), whisk.build('whisk', material('wh', '#ffffff', .5))):
        o.parent = root
    root.rotation_euler = (0, 0, math.radians(turn))
    root.location, root.scale = at, (size,) * 3
    return root
