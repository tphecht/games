"""Models animals out of soft shapes, the way one models with clay, and writes them for beasts.js.

An animal is a list of joints and a list of lumps. The lumps are melted into one smooth skin, which is cut into
triangles. Every point then gets: which bones pull it, which way the fur lies, how long the fur is, and where the
markings go. Directions: x is the animal's left, y is up, z is forward. Meters.
"""
import json, struct, zlib
import numpy as np
import fast_simplification
from skimage import measure

A = lambda *v: np.array(v, float)
PARTS = dict(fur=0, skin=1, horn=2, mouth=3, tooth=4, wing=5, ear=6, hoof=7)


class Animal:
    def __init__(self, name, **o):
        self.name, self.o = name, o
        self.joints, self.parent, self.pos = [], [], []   # skeleton
        self.lumps = []      # what is melted together
        self.cuts = []       # what is taken away
        self.hard = []       # horns, claws, wings: finished pieces of mesh
        self.eye = None

    # ---- bones ----
    def bone(self, name, parent, p):
        self.joints.append(name); self.parent.append(self.joints.index(parent) if parent else -1); self.pos.append(A(*p)); return name

    def at(self, name): return self.pos[self.joints.index(name)]

    # ---- lumps. k is how softly it melts into the rest. both=True makes a pair, left and right ----
    def ball(self, bone, c, r, k=.05, tilt=0, **t):
        r = A(*r) if np.ndim(r) else A(r, r, r)
        self.lumps.append(dict(kind='ball', bone=bone, c=A(*c), r=r, k=k, tilt=tilt, **t))

    def limb(self, bone, a, b, ra, rb, k=.04, flat=(1, 1), **t):
        self.lumps.append(dict(kind='limb', bone=bone, a=A(*a), b=A(*b), ra=ra, rb=rb, k=k, flat=flat, **t))

    def cut(self, c, r, tilt=0, k=.006): self.cuts.append(dict(kind='ball', c=A(*c), r=A(*r), tilt=tilt, k=k))


def turned(p, tilt):
    if not tilt: return p
    c, s = np.cos(tilt), np.sin(tilt); return np.stack([p[..., 0], c * p[..., 1] - s * p[..., 2], s * p[..., 1] + c * p[..., 2]], -1)


def dist(l, p):
    if l['kind'] == 'ball':
        q = turned(p - l['c'], l['tilt']); r = l['r']; k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / r ** 2, axis=-1) + 1e-9
        return np.where(k0 < 1e-3, -r.min(), k0 * (k0 - 1) / k1)
    a, b = l['a'], l['b']; ab = b - a; t = np.clip((p - a) @ ab / (ab @ ab), 0, 1); q = p - (a + t[..., None] * ab); fx, fy = l['flat']
    if fx != 1 or fy != 1: q = q / A(fx, fy, 1); return (np.linalg.norm(q, axis=-1) - (l['ra'] + (l['rb'] - l['ra']) * t)) * min(fx, fy, 1)
    return np.linalg.norm(q, axis=-1) - (l['ra'] + (l['rb'] - l['ra']) * t)


def melt(d, e, k): h = np.clip(k - np.abs(d - e), 0, None) / k; return np.minimum(d, e) - h * h * k * .25


def clay(an, p):
    p = p.copy(); p[..., 0] = np.abs(p[..., 0]); d = None
    for l in an.lumps: e = dist(l, p); d = e if d is None else melt(d, e, l['k'])
    for c in an.cuts: d = -melt(-d, dist(c, p), c['k'])
    return d


def grid(lo, hi, step, fine):
    """Steps along one direction, closer together inside the fine stretches (from, to, step)."""
    out = [lo]
    while out[-1] < hi:
        s = step
        for a, b, f in fine:
            if min(a, b) - .02 < out[-1] < max(a, b) + .02: s = min(s, f)
        out.append(out[-1] + s)
    return np.array(out)


def skin(an, triangles):
    o = an.o; xs = np.concatenate([-grid(o['step'] / 2, o['wide'], o['step'], o.get('fx', []))[::-1], grid(o['step'] / 2, o['wide'], o['step'], o.get('fx', []))])
    ys, zs = grid(-.03, o['tall'], o['step'], o.get('fy', [])), grid(o['back'], o['front'], o['step'], o.get('fz', []))
    half = xs[len(xs) // 2:]; vol = np.empty((len(half), len(ys), len(zs)), np.float32)
    Y, Z = np.meshgrid(ys, zs, indexing='ij')
    for i, x in enumerate(half): vol[i] = clay(an, np.stack([np.full_like(Y, x), Y, Z], -1))
    vol = np.concatenate([vol[::-1], vol]); v, f, _, _ = measure.marching_cubes(vol, 0)
    v = np.stack([np.interp(v[:, i], np.arange(len(s)), s) for i, s in enumerate([xs, ys, zs])], -1)
    v[:, 1] = np.maximum(v[:, 1], 0)
    # keep only the largest piece
    v, f = v.astype(np.float32), f.astype(np.int32)
    # Simplify in a space where the head is larger, so that it keeps more of its triangles
    def warp(axis, lo, hi):
        t = np.linspace(lo, hi, 600); d = np.ones_like(t)
        for a, b, k in o.get('care', {}).get(axis, []): d += (k - 1) * np.clip(np.minimum(t - a, b - t) / .04 + .5, 0, 1)
        return t, np.concatenate([[0], np.cumsum((d[1:] + d[:-1]) / 2 * np.diff(t))])
    ty, wy = warp('y', -.2, o['tall'] + .2); tz, wz = warp('z', o['back'] - .2, o['front'] + .2); w = v.copy(); w[:, 1] = np.interp(v[:, 1], ty, wy); w[:, 2] = np.interp(v[:, 2], tz, wz); out = []
    for n in triangles:
        a, b = fast_simplification.simplify(w, f, target_count=n, agg=3); a = a.copy(); a[:, 1] = np.interp(a[:, 1], wy, ty); a[:, 2] = np.interp(a[:, 2], wz, tz); used, inv = np.unique(b, return_inverse=True); out.append((a[used], inv.reshape(-1, 3)))
    return out


def finish(an, v, f, mark):
    """Bones, fur and markings for every point."""
    p = v.astype(float); q = p.copy(); q[:, 0] = np.abs(q[:, 0]); n = len(v)
    e = .004; nor = np.stack([clay(an, p + A(*(e if i == j else 0 for j in range(3)))) - clay(an, p - A(*(e if i == j else 0 for j in range(3)))) for i in range(3)], -1)
    nor /= np.linalg.norm(nor, axis=1, keepdims=True) + 1e-9
    D = np.stack([dist(l, q) for l in an.lumps], 1); base = D.min(1, keepdims=True)
    soft = np.array([l.get('soft', an.o.get('soft', .02)) for l in an.lumps]); W = np.exp(-(D - base) / soft)
    W *= np.array([l.get('pull', 1) for l in an.lumps]); W /= W.sum(1, keepdims=True)
    # bones: a lump of the left side pulls the left bone on the left and the right bone on the right
    B = np.zeros((n, len(an.joints))); left = p[:, 0] >= 0
    for i, l in enumerate(an.lumps):
        b = l['bone']
        if b.endswith('L'): B[left, an.joints.index(b)] += W[left, i]; B[~left, an.joints.index(b[:-1] + 'R')] += W[~left, i]
        else: B[:, an.joints.index(b)] += W[:, i]
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); cnt = np.bincount(e[:, 0], minlength=n)[:, None] + 1
    for _ in range(an.o.get('smooth', 3)):
        S = B.copy(); np.add.at(S, e[:, 0], B[e[:, 1]]); B = S / cnt
    # fur: which way, how long
    flow = np.zeros((n, 3)); fur = np.zeros(n); along = np.zeros(n)
    for i, l in enumerate(an.lumps):
        g = l.get('flow'); g = (l['b'] - l['a']) if g is None and l['kind'] == 'limb' else A(0, -.25, -1) if g is None else A(*g); g = g / (np.linalg.norm(g) + 1e-9)
        flow += W[:, i:i + 1] * g; fur += W[:, i] * l.get('fur', an.o.get('fur', .02))
        along += W[:, i] * (l['s'][0] + (l['s'][1] - l['s'][0]) * np.clip((q - l['a']) @ (l['b'] - l['a']) / ((l['b'] - l['a']) @ (l['b'] - l['a'])), 0, 1) if 's' in l else q[:, 2])
    flow[:, 0] *= np.sign(p[:, 0]); flow -= nor * (flow * nor).sum(1, keepdims=True)
    ao = np.zeros(n)
    for h in (.03, .08, .16): h *= an.o.get('size', 1); ao += np.clip(clay(an, p + nor * h) / h, 0, 1) / 3
    m = mark(an, q, nor); part = m.get('part', np.zeros(n)); fur = np.where(part > 0, 0, fur * m.get('fur', 1))
    soft = np.stack([np.isin(part, i).astype(float) for i in ((1, 7), (3,), (6,))], 1); part = part * 0
    masks = [m.get(k, np.zeros(n)) for k in ('light', 'dark', 'face', 'sock')]
    return dict(p=p, n=nor, B=B, flow=flow, fur=fur, ao=ao, along=along, masks=np.stack([np.clip(x, 0, 1) for x in masks], 1), part=part, soft=soft, f=f)


def with_hard(an, m, small=False):
    """Adds the finished pieces: horns, claws, teeth, wings."""
    for h in an.hard:
        if small and h.get('fine'): continue
        k = len(m['p']); v, f = h['v'], h['f']; n = len(v); nor = np.zeros((n, 3)); c = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
        for i in range(3): np.add.at(nor, f[:, i], c)
        nor /= np.linalg.norm(nor, axis=1, keepdims=True) + 1e-12; B = np.zeros((n, len(an.joints)))
        B += h.get('W', 0)
        for name, w in h['w'].items(): B[:, an.joints.index(name)] += w
        z = np.zeros(n); add = dict(p=v, n=nor, B=B, flow=np.zeros((n, 3)), fur=z, ao=h.get('ao', z + 1), along=h.get('along', z), masks=h.get('masks', np.zeros((n, 4))), part=z + PARTS[h['part']], soft=np.zeros((n, 3)), f=f + k)
        for key, x in add.items(): m[key] = np.concatenate([m[key], x])
    return m


def tube(path, radii, sides=6, flat=1):
    """A bent horn or spike along a path."""
    path = np.array(path, float); v, f = [], []; up = A(.01, .3, 1)
    for i, c in enumerate(path):
        d = path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]; d /= np.linalg.norm(d); a = np.cross(d, up); a /= np.linalg.norm(a); b = np.cross(d, a)
        for j in range(sides): t = j / sides * 2 * np.pi; v.append(c + (a * np.cos(t) + b * np.sin(t) * flat) * radii[i])
    for i in range(len(path) - 1):
        for j in range(sides): a, b = i * sides + j, i * sides + (j + 1) % sides; f += [(a, a + sides, b), (b, a + sides, b + sides)]
    v.append(path[-1]); f += [((len(path) - 1) * sides + j, len(v) - 1, (len(path) - 1) * sides + (j + 1) % sides) for j in range(sides)]
    v, f = np.array(v), np.array(f)
    c = v[f].mean(1); nn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); near = path[np.argmin(((c[:, None] - path) ** 2).sum(-1), 1)]
    if ((c - near) * nn).sum() < 0: f = f[:, ::-1]
    return v, f


def mirror(v, f): return v * A(-1, 1, 1), f[:, ::-1]


def pair(an, v, f, bone, part, **o):
    an.hard.append(dict(v=v, f=f, w={bone: 1}, part=part, **o)); v, f = mirror(v, f); an.hard.append(dict(v=v, f=f, w={bone[:-1] + 'R' if bone.endswith('L') else bone: 1}, part=part, **o))


def write(an, mark, folder, triangles=(6000, 1500)):
    shapes = []
    for i, (v, f) in enumerate(skin(an, triangles)): shapes.append(with_hard(an, finish(an, v, f, mark), small=i > 0))
    lo = np.min([s['p'].min(0) for s in shapes], 0); hi = np.max([s['p'].max(0) for s in shapes], 0); span = (hi - lo).max(); head = dict(joints=an.joints, parent=an.parent, pos=[[round(float(x), 4) for x in p] for p in an.pos], lo=lo.tolist(), span=float(span), eye=an.eye, info=an.o.get('info', {}), shapes=[]); body = b''
    def put(x): nonlocal body; body += b'\0' * (-len(body) % 4); at = len(body); body += x.tobytes(); return at
    for s in shapes:
        order = np.argsort(-s['B'], 1)[:, :4]; w = np.take_along_axis(s['B'], order, 1); w /= w.sum(1, keepdims=True); w = np.round(w * 255).astype(int); w[:, 0] += 255 - w.sum(1)
        i8 = lambda x: np.clip(np.round(x * 127), -127, 127).astype(np.int8); u8 = lambda x: np.clip(np.round(x * 255), 0, 255).astype(np.uint8); n = len(s['p']); assert n < 65536
        head['shapes'].append(dict(n=n, tri=len(s['f']), index=put(s['f'].astype(np.uint16)), position=put(np.concatenate([np.round((s['p'] - lo) / span * 65535), np.clip(np.round((s['along'] + 4) / 8 * 65535), 0, 65535)[:, None]], 1).astype(np.uint16)),
            normal=put(np.concatenate([i8(s['n']), i8(s['ao'][:, None])], 1)), flow=put(np.concatenate([i8(s['flow']), i8(np.clip(s['fur'][:, None] / .12, 0, 1))], 1)), bones=put(order.astype(np.uint8)), pull=put(w.astype(np.uint8)), masks=put(u8(s['masks'])), part=put(np.concatenate([s['part'][:, None], s['soft'] * 255], 1).astype(np.uint8))))
    h = json.dumps(head, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(f'{folder}/{an.name}.bin', 'wb').write(struct.pack('<I', len(h)) + h + body)
    print(an.name, [(s['n'], s['tri']) for s in head['shapes']], f'{(len(h) + len(body)) / 1024:.0f} KB')
