"""The clan's dragons, painted without color so the game can color each one differently.

  python sprites.py out_dir              paint everything that is missing
  python sprites.py out_dir ram_sit      paint one again

Needs the same setup as ../../ember-thief/studio/scenes.py, whose dragons these are.
Each sheet has the light and the outline side by side, then eight half-size maps saying where each color goes:
belly, back, wing, horn / eye, stripes, spots, patches. Every pose is at the same scale, cropped to its feet.
"""
import os
import sys
import time
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '../../ember-thief/studio'))
from stage import *
import creatures as C

BUILDS = {'ram': 'cinder', 'sail': 'tide', 'crest': 'gale', 'antler': 'thorn', 'sweep': 'dusk', 'young': 'gale'}
#         pose, turn, head direction, camera height
POSES = {
    'stand': ('stand', -28, (1, -.25, -.1)),
    'proud': ('proud', -30, (1, -.2, -.1)),
    'sit': ('sit', -32, (1, -.2, -.12)),
    'lie': ('lie', -26, (1, -.3, -.1)),
    'curl': ('curl', 168, None),
    'fly': ('fly', -30, (1, -.15, -.08)),
    'face': ('stand', -38, (1, -.1, -.12)),
}
YOUNG = ('stand', 'sit', 'curl', 'face')
UNIT = 84          # pixels for one unit of length
FACE_UNIT = 235
YOUNG_HEAD = 1.42


def aov(m, **maps):
    """Writes where each color goes: maps give a socket or a number for each of the eight."""
    n, l = m.node_tree.nodes, m.node_tree.links
    order = ('belly', 'back', 'wing', 'horn', 'eye', 'stripes', 'spots', 'patches')
    for i in range(3):
        mix = n.new('ShaderNodeCombineColor')
        for j, name in enumerate(order[i * 3:i * 3 + 3]):
            v = maps.get(name, 0)
            if isinstance(v, (int, float)):
                mix.inputs[j].default_value = v
            else:
                l.new(v, mix.inputs[j])
        o = n.new('ShaderNodeOutputAOV')
        o.aov_name = f'm{i}'
        l.new(mix.outputs[0], o.inputs['Color'])
    return m


def ranged(n, l, src, a, b, lo=0, hi=1):
    r = n.new('ShaderNodeMapRange')
    r.interpolation_type = 'SMOOTHSTEP'
    for i, v in enumerate((a, b, lo, hi)):
        r.inputs[i + 1].default_value = v
    l.new(src, r.inputs[0])
    return r.outputs[0]


def times(n, l, a, b):
    m = n.new('ShaderNodeMath')
    m.operation = 'MULTIPLY'
    l.new(a, m.inputs[0])
    l.new(b, m.inputs[1])
    return m.outputs[0]


plain_scales, plain_material, plain_frame = C.scales, C.material, C.frame


def skin(name, *a, **k):
    m = plain_scales(name, '#ffffff', '#ffffff', '#ffffff', bump=.5, rough=.45)
    n, l = m.node_tree.nodes, m.node_tree.links
    for x in n:
        if x.type == 'MAP_RANGE' and abs(x.inputs[3].default_value - .55) < .01:
            x.inputs[3].default_value, x.inputs[4].default_value = .5, .85
    co = n.new('ShaderNodeTexCoord').outputs['Object']
    sep = n.new('ShaderNodeSeparateXYZ')
    l.new(n.new('ShaderNodeNewGeometry').outputs['True Normal'], sep.inputs[0])
    lean = n.new('ShaderNodeMath')      # the front of the neck and chest counts as underneath
    lean.operation, lean.inputs[1].default_value = 'MULTIPLY_ADD', -.7
    turned = n.new('ShaderNodeSeparateXYZ')
    l.new(n.new('ShaderNodeTexCoord').outputs['Normal'], turned.inputs[0])
    l.new(turned.outputs['X'], lean.inputs[0])
    l.new(sep.outputs['Z'], lean.inputs[2])
    up = lean.outputs[0]
    top = ranged(n, l, up, -.45, .05)
    wave = n.new('ShaderNodeTexWave')
    wave.inputs['Scale'].default_value, wave.inputs['Distortion'].default_value = 1.15, 4.5
    wave.inputs['Detail'].default_value, wave.inputs['Detail Scale'].default_value = 2, 1.3
    vor = n.new('ShaderNodeTexVoronoi')
    vor.inputs['Scale'].default_value = 5.2
    nz = n.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value, nz.inputs['Detail'].default_value = 1.5, 3
    for t in (wave, vor, nz):
        l.new(co, t.inputs['Vector'])
    return aov(m, belly=ranged(n, l, up, -.3, -.72), back=ranged(n, l, up, .15, .85),
               stripes=times(n, l, ranged(n, l, wave.outputs['Fac'], .62, .74), top),
               spots=times(n, l, ranged(n, l, vor.outputs['Distance'], .5, 0), top),
               patches=ranged(n, l, nz.outputs[0], .5, .55))


def wing(name, *a, **k):
    m = C_membrane(name, '#ffffff', '#8c8c8c')
    return aov(m, wing=1)


def flat(name, color, rough=.6, *a, **k):
    if name in ('dark', 'pup'):
        return aov(plain_material(name, '#050505', .3))
    if name in ('horn', 'teeth'):
        return aov(plain_material(name, '#e8e8e8', .35), horn=1)
    if name == 'eye':
        return aov(plain_material(name, '#ffffff', .2, emit='#ffffff', power=.35), eye=1)
    return plain_material(name, color, rough, *a, **k)


C_membrane = C.membrane
C.scales, C.membrane, C.material = skin, wing, flat


plain_ball = C.Parts.ball


def big_eyes(self, c, r, *a, **k):
    if r in ((.07, .05, .046), (.013, .014, .04)):
        r = tuple(x * f for x, f in zip(r, (1.5, 1.12, 1.6)))
    plain_ball(self, c, r, *a, **k)


def one(name, out):
    build, pose = name.split('_')
    reset(28)
    s = bpy.context.scene
    face, young = pose == 'face', build == 'young'
    unit = FACE_UNIT if face else UNIT
    s.render.resolution_x = s.render.resolution_y = 460 if face else 860
    for i in range(3):
        a = s.view_layers[0].aovs.add()
        a.name, a.type = f'm{i}', 'COLOR'
    kind, turn, head = POSES[pose]
    C.LOOKS['clan'] = dict(C.LOOKS[BUILDS[build]], glow=None)
    grow = YOUNG_HEAD if young else 1
    C.Parts.ball = big_eyes if young else plain_ball
    if young:
        C.LOOKS['clan'].update(horns=None, bulk=1.06, spikes=.75, wingspan=.72)
    C.frame = lambda *a, **k: plain_frame(*a, **k) @ C.Matrix.Scale(grow, 4)
    spine = None
    if young:   # a short neck
        spine = [tuple(p) for p in C.POSES[kind]['spine']]
        base = V(spine[3])
        spine = spine[:4] + [tuple(base + (V(p) - base) * .72) for p in spine[4:]]
    C.dragon('clan', kind, (0, 0, 0), turn, head=head, spine=spine)
    ambient('#aebbe0', .34)
    sun('#fff0d8', 3.7, 46, -135, 8)      # upper left, toward us
    sun('#ffd9a8', .45, 20, -40, 20)
    sun('#bcd0ff', 2.0, 38, 62, 6)        # a cool edge from behind
    cam = bpy.data.cameras.new('cam')
    cam.type, cam.ortho_scale = 'ORTHO', s.render.resolution_x / unit
    o = bpy.data.objects.new('cam', cam)
    look = V((-.2, 0, 1.7))
    if face:
        tip = V((spine or C.POSES[kind]['spine'])[-1])
        look = C.Matrix.Rotation(math.radians(turn), 3, 'Z') @ (tip + V((-.02 if young else -.08, 0, .1)))
    e = math.radians(6 if face else 13)
    d = V((0, -math.cos(e), math.sin(e)))
    o.location, o.rotation_euler = look + d * 40, (-d).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.collection.objects.link(o)
    s.camera = o
    path = f'/tmp/_sprite_{name}'
    s.render.filepath = path
    bpy.ops.render.render(write_still=True)
    got = {}
    for p in OpenEXR.File(path + '.exr', separate_channels=False).parts:
        for k, c in p.channels.items():
            got[k] = np.array(c.pixels, np.float32)
    os.remove(path + '.exr')
    pick = lambda w: next(v for k, v in got.items() if w in k)
    lit = pick('ombined')
    a = lit[..., 3]
    maps = np.concatenate([pick(f'.m{i}')[..., :3] for i in range(3)], 2)[..., :8] / np.maximum(a, .02)[..., None]
    ys, xs = np.where(a > .03)
    x0, x1, y0, y1 = (0, 460, 0, 460) if face else (xs.min() - 2, xs.max() + 3, ys.min() - 2, ys.max() + 3)
    x1 += (x1 - x0) % 2
    y1 += (y1 - y0) % 2
    lit, a, maps = lit[y0:y1, x0:x1], np.clip(a[y0:y1, x0:x1], 0, 1), np.clip(maps[y0:y1, x0:x1], 0, 1)
    h, w = a.shape
    col = np.clip(lit[..., :3] / np.maximum(a, .02)[..., None] / 1.6, 0, 1) ** (1 / 2.2)
    # spread the edge colors outward, so no dark line shows round the dragon
    solid = (a > .5).astype(np.float32)[..., None]
    wide = cv2.GaussianBlur(col * solid, (0, 0), 3) / np.maximum(cv2.GaussianBlur(solid, (0, 0), 3)[..., None], 1e-3)
    col = col * solid + np.clip(wide, 0, 1) * (1 - solid)
    sheet = np.zeros((h * 2, w * 2, 3), np.float32)
    sheet[:h, :w], sheet[:h, w:] = col, a[..., None]
    for i in range(8):
        m = maps[..., i:i + 1]
        m = m * solid + np.clip(cv2.GaussianBlur(m * solid, (0, 0), 3)[..., None] / np.maximum(cv2.GaussianBlur(solid, (0, 0), 3)[..., None], 1e-3), 0, 1) * (1 - solid)
        y, x = h + (i // 4) * h // 2, (i % 4) * w // 2
        sheet[y:y + h // 2, x:x + w // 2] = cv2.resize(m, (w // 2, h // 2), interpolation=cv2.INTER_AREA)[..., None]
    cv2.imwrite(f'{out}/{name}.webp', (np.clip(sheet, 0, 1) * 255).astype(np.uint8)[..., ::-1], [cv2.IMWRITE_WEBP_QUALITY, 82])


if __name__ == '__main__':
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    names = [f'{b}_{p}' for b in BUILDS for p in POSES if b != 'young' or p in YOUNG]
    for name in sys.argv[2:] or [n for n in names if not os.path.exists(f'{out}/{n}.webp')]:
        t = time.time()
        one(name, out)
        print('PAINTED', name, round(time.time() - t), 's', flush=True)
