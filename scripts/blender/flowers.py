"""
The florist's table, modelled petal by petal: every flower, leaf and trinket the garlands, boards and petals are made of.
  blender -b --factory-startup -P scripts/blender/flowers.py -- <out folder> [kinds, comma separated] [cell pixels] [samples] [views]
Each kind is painted from eight sides, one picture per side: <kind>-<side>.png. scripts/blender/sheet.mjs lays them out as
public/assets/decor/flowers.webp (8 sides across, 12 rows down), which src/lib/garland.ts reads.
"""
import bpy, math, random, sys
from mathutils import Vector, Matrix, Euler, noise

A = sys.argv[sys.argv.index("--") + 1:]
OUT, KINDS, PX, SAMPLES = A[0], (A[1].split(",") if len(A) > 1 and A[1] else None), int(A[2]) if len(A) > 2 else 192, int(A[3]) if len(A) > 3 else 96
VIEWS = [int(v) for v in A[4].split(",")] if len(A) > 4 else range(8)
GOLDEN = math.radians(137.508)
# how far each side is turned away from the viewer, and in which direction
TILT = [(0, 0), (16, 200), (24, 320), (30, 75), (46, 265), (50, 150), (68, 275), (82, 5)]

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; S.render.engine = "CYCLES"; S.cycles.device = "CPU"; S.cycles.samples = SAMPLES; S.cycles.use_denoising = True
S.cycles.max_bounces = 8; S.cycles.transmission_bounces = 6; S.cycles.transparent_max_bounces = 8
S.render.film_transparent = True; S.render.resolution_x = S.render.resolution_y = PX; S.render.image_settings.file_format = "PNG"; S.render.image_settings.color_mode = "RGBA"
S.view_settings.view_transform = "Standard"; S.view_settings.exposure = .12

def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]; return [((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c] + [1]

def node(nt, kind, **kw):
    n = nt.nodes.new(kind)
    for k, v in kw.items():
        if k in n.inputs: n.inputs[k].default_value = v
        else: setattr(n, k, v)
    return n

def petal_mat(name, ramp, vein=.10, see=.28, rough=.5, sheen=.25, sss=.12):
    """ramp: colours from the base of a petal to its tip. The rim is a little lighter, and fine veins run along it."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); L = nt.links.new
    uv = node(nt, "ShaderNodeUVMap", uv_map="petal"); sep = node(nt, "ShaderNodeSeparateXYZ"); L(uv.outputs[0], sep.inputs[0])
    cr = node(nt, "ShaderNodeValToRGB"); e = cr.color_ramp.elements
    while len(e) < len(ramp): e.new(.5)
    for i, (p, c) in enumerate(ramp): e[i].position = p; e[i].color = lin(c)
    L(sep.outputs[1], cr.inputs[0])
    # veins: thin dark lines that fan out from the base, broken up by noise
    at = node(nt, "ShaderNodeMapping"); at.inputs["Scale"].default_value = (17, 1.3, 1); L(uv.outputs[0], at.inputs[0])
    nz = node(nt, "ShaderNodeTexNoise", Scale=2.2, Detail=4.0, Roughness=.55); L(at.outputs[0], nz.inputs["Vector"])
    vr = node(nt, "ShaderNodeMapRange"); vr.inputs[1].default_value = .3; vr.inputs[2].default_value = .72; vr.inputs[3].default_value = 1 - vein * 1.9; vr.inputs[4].default_value = 1 + vein; L(nz.outputs[0], vr.inputs[0])
    own = node(nt, "ShaderNodeAttribute", attribute_name="own", attribute_type="GEOMETRY")  # every petal has its own shade
    mul = node(nt, "ShaderNodeMath", operation="MULTIPLY"); L(vr.outputs[0], mul.inputs[0]); L(own.outputs["Fac"], mul.inputs[1])
    hsv = node(nt, "ShaderNodeHueSaturation"); L(cr.outputs[0], hsv.inputs["Color"]); L(mul.outputs[0], hsv.inputs["Value"])
    pb = node(nt, "ShaderNodeBsdfPrincipled", Roughness=rough); L(hsv.outputs[0], pb.inputs["Base Color"])
    for k, v in (("Subsurface Weight", sss), ("Subsurface Scale", .06), ("Sheen Weight", sheen), ("Sheen Roughness", .4), ("Specular IOR Level", .35)):
        if k in pb.inputs: pb.inputs[k].default_value = v
    bp = node(nt, "ShaderNodeBump", Strength=.32, Distance=.012); L(nz.outputs[0], bp.inputs["Height"]); L(bp.outputs[0], pb.inputs["Normal"])
    tr = node(nt, "ShaderNodeBsdfTranslucent"); L(hsv.outputs[0], tr.inputs[0]); mx = node(nt, "ShaderNodeMixShader"); mx.inputs[0].default_value = see
    out = node(nt, "ShaderNodeOutputMaterial"); L(pb.outputs[0], mx.inputs[1]); L(tr.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0]); return m

def plain(name, colour, rough=.4, metal=0., **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = lin(colour); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    for k, v in kw.items():
        if k.replace("_", " ") in b.inputs: b.inputs[k.replace("_", " ")].default_value = v
    return m

class Bunch:
    """Collects petals into one mesh."""
    def __init__(s): s.v, s.f, s.uv, s.own = [], [], [], []
    def petal(s, M, L, W, width, bend, cup, ruffle=0., notch=0., twist=0., seed=0, nu=9, nv=13, shade=1., roll=0.):
        """M places it. It grows along +Y from the origin and its face looks to +Z. width(t): share of W. bend(t): how far it has turned up (radians) by t. cup: hollow across. roll: the rim rolls back."""
        base = len(s.v); y = z = 0.; dt = 1 / nv
        for j in range(nv + 1):
            t = j / nv; a = bend(t)
            if j: y += math.cos(a) * L * dt; z += math.sin(a) * L * dt
            w = W * width(t)
            for i in range(nu + 1):
                u = i / nu * 2 - 1; x = u * w; ny, nz_ = -math.sin(a), math.cos(a)
                h = cup * w * (u * u) - roll * w * max(0, abs(u) - .55) ** 2 * t * 6
                n1 = noise.noise(Vector((x * 5.3 + seed * 7.1, t * 3.1, seed * 1.7))); n2 = noise.noise(Vector((x * 13 + seed * 3.3, t * 6, seed)))
                h += ruffle * (t ** 2.2) * (n1 + .5 * n2) * (.35 + .65 * abs(u)); back = -notch * L * (t ** 6) * (n2 * .9 + .55 * (1 - abs(u)) ** 3)
                p = Vector((x, y + back * math.cos(a) + ny * h, z + back * math.sin(a) + nz_ * h))
                if twist: p = Matrix.Rotation(twist * t, 3, "Y") @ p
                s.v.append(M @ p); s.uv.append((i / nu, t)); s.own.append(shade)
        for j in range(nv):
            for i in range(nu): k = base + j * (nu + 1) + i; s.f.append((k, k + 1, k + nu + 2, k + nu + 1))
    def object(s, name, mat, thick=0., smooth=1):
        me = bpy.data.meshes.new(name); me.from_pydata(s.v, [], s.f); uv = me.uv_layers.new(name="petal")
        for l in me.loops: uv.data[l.index].uv = s.uv[l.vertex_index]
        at = me.attributes.new("own", "FLOAT", "POINT"); at.data.foreach_set("value", s.own); me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); me.materials.append(mat)
        o = bpy.data.objects.new(name, me); S.collection.objects.link(o)
        if thick: d = o.modifiers.new("t", "SOLIDIFY"); d.thickness = thick; d.offset = 0
        if smooth: d = o.modifiers.new("s", "SUBSURF"); d.levels = d.render_levels = smooth
        return o

def place(turn, open_, r=0., up=0.):
    """A petal that leaves the middle towards `turn`; open_ 0 stands straight up, 90 degrees lies flat."""
    return Matrix.Rotation(turn, 4, "Z") @ Matrix.Translation((0, r, up)) @ Matrix.Rotation(math.pi / 2 - open_, 4, "X")

def ease(a, b, t): t = max(0, min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t)

# ───────── the flowers. All face +Z and are about 2 across ─────────
def marigold(name, ramp, n=180, seed=1, frill=1.):
    """A genda: a hundred and more spoon-shaped petals with frilled ends, packed into a dome."""
    R = random.Random(seed); b = Bunch()
    for i in range(n):
        f = (i + .5) / n; op = math.radians(6 + 92 * f ** .68 + R.uniform(-5, 5)); L = (.36 + .62 * f ** .62) * R.uniform(.92, 1.07); W = (.105 + .135 * f ** .5) * R.uniform(.9, 1.14)
        M = place(i * GOLDEN + R.uniform(-.12, .12), op, r=.05 + .10 * f, up=.36 * (1 - f) ** 1.1 - .10)
        b.petal(M, L, W, lambda t: .30 + .76 * ease(0, .85, t), lambda t, k=R.uniform(.7, 1.25), f=f: (.30 - .95 * t * t * k) * (1 - .25 * f), cup=.16, ruffle=.115 * frill, notch=.07 * frill, seed=seed * 100 + i, nu=11, nv=9, shade=R.uniform(.90, 1.10) * (.90 + .14 * f), roll=.12)
    for i in range(26): b.petal(place(i * GOLDEN, math.radians(4 + 22 * (i / 26)), r=.02 + .05 * (i / 26), up=.40), .24, .062, lambda t: .5 + .5 * ease(0, .6, t), lambda t: .35, cup=.8, ruffle=.05, notch=.12, seed=700 + i, nu=6, nv=7, shade=.92)
    return [b.object(name, petal_mat(name, ramp, vein=.12, see=.42, rough=.62, sheen=.12))]

def rose(name, ramp, seed=3, n=38):
    """A rose just past its best hour. Every petal is wrapped round the axis outside the one before it, so they spiral and never cross; the outer ones open and their rims roll back."""
    R = random.Random(seed); b = Bunch(); nu, nv = 18, 16
    for i in range(n):
        f = i / (n - 1); r0 = .018 + .40 * f ** .92; opening = .02 + .16 * f + .40 * f ** 3.2; high = (.60 + .10 * math.sin(f * 2.6)) * R.uniform(.95, 1.05); wide = math.radians(118 - 74 * f ** .7) * R.uniform(.93, 1.07); turn = i * GOLDEN + R.uniform(-.1, .1); droop = .04 + .62 * f ** 5; z0 = -.10 - .16 * f; roll = .012 + .12 * f ** 1.4; sd = seed * 60 + i; shade = R.uniform(.92, 1.07) * (.74 + .28 * f ** .6); base = len(b.v)
        for j in range(nv + 1):
            for q in range(nu + 1):
                u = q / nu * 2 - 1; top = 1 - .30 * abs(u) ** 2.8 - .05 * (1 - abs(u)) ** 4 * f; t = j / nv * top; w = .30 + .70 * ease(0, .5, t)
                wob = noise.noise(Vector((u * 1.7 + sd, t * 2.2, sd * .37))); fine = noise.noise(Vector((u * 5 + sd * 1.3, t * 4, sd * .7)))
                rim = ease(.74, 1.0, j / nv); rr = r0 * (.30 + .70 * ease(0, .42, t)) + opening * t ** 2.05 + .020 * u + (.030 + .075 * f) * wob * t + .022 * fine * t * t + roll * rim
                z = z0 + high * (math.sin(t * 1.45) - droop * t ** 3.1) - roll * .85 * rim ** 2 + .03 * f * fine * t
                p = turn + u * wide * w * .5 * 2 * (1 - .10 * rim); b.v.append((rr * math.cos(p), rr * math.sin(p), z)); b.uv.append((q / nu, t)); b.own.append(shade * (1 + .10 * rim))
        for j in range(nv):
            for q in range(nu): k = base + j * (nu + 1) + q; b.f.append((k, k + 1, k + nu + 2, k + nu + 1))
    s = Bunch()
    for i in range(5): s.petal(place(i * math.tau / 5 + .3, math.radians(108), r=.10, up=-.36), .60, .11, lambda t: (1 - t) ** .7 * (.5 + .5 * ease(0, .3, t)), lambda t: -.25 * t, cup=.5, seed=900 + i, shade=1)
    return [b.object(name, petal_mat(name, ramp, vein=.05, see=.16, rough=.55, sheen=.06, sss=.08), thick=.010), s.object(name + "-green", petal_mat(name + "g", [(0, "#2f5a22"), (1, "#5f8a34")]))]

def mogra(name, ramp, seed=8):
    """Double jasmine: three whorls of thick, rounded, waxy petals."""
    R = random.Random(seed); b = Bunch()
    for ring, (n, op, L, W, up) in enumerate([(8, 78, .96, .30, -.10), (7, 58, .74, .27, 0), (6, 36, .52, .23, .06), (4, 14, .34, .17, .08)]):
        for i in range(n):
            M = place(i * math.tau / n + ring * .43 + R.uniform(-.07, .07), math.radians(op + R.uniform(-6, 6)), r=.05, up=up)
            b.petal(M, L * R.uniform(.95, 1.05), W * R.uniform(.94, 1.06), lambda t: (.36 + .64 * ease(0, .5, t)) * math.sqrt(max(.03, 1 - (max(0, t - .55) / .47) ** 2)), lambda t, k=R.uniform(.8, 1.2): .42 * math.sin(t * 2.6) - .55 * k * ease(.6, 1, t), cup=.55, ruffle=.03, seed=seed * 10 + ring * 20 + i, nu=10, nv=12, shade=R.uniform(.95, 1.04))
    c = Bunch()
    for i in range(7): c.petal(place(i * GOLDEN, math.radians(2 + 2.4 * i), r=.030 + .012 * i, up=.02), .36 + .02 * i, .13 + .008 * i, lambda t: (.6 + .4 * ease(0, .5, t)) * math.sqrt(max(.03, 1 - (max(0, t - .5) / .52) ** 2)), lambda t: .55 * t, cup=1.25, seed=300 + i, nu=10, nv=10)
    ball(plain("calyx", "#7f9a45", .6), -.13, .13); g = bpy.context.object; g.location = (0, 0, -.13)
    return [g, b.object(name, petal_mat(name, ramp, vein=.03, see=.38, rough=.40, sheen=.1, sss=.35), thick=.010), c.object(name + "-bud", petal_mat(name + "b", [(0, "#e0eba6"), (.5, "#fbfbdc"), (1, "#ffffff")], vein=.02, see=.5, rough=.4, sss=.3))]

def leaf(name, seed=5):
    """An Ashoka leaf: long, wavy at the rim, glossy, with a pale midrib. It hangs from its stalk, tip down."""
    R = random.Random(seed); b = Bunch(); wave = R.uniform(.5, 1)
    b.petal(Matrix.Translation((0, 1.02, 0)) @ Matrix.Rotation(math.pi, 4, "Z"), 2.02, .27, lambda t: .07 + .93 * ease(.02, .26, t) * (1 - ease(.42, 1.0, t) * .985), lambda t: -.25 + .55 * t, cup=-.35, ruffle=.05 * wave, seed=seed, nu=16, nv=40)
    m = petal_mat(name, [(0, "#6f8f3a"), (.12, "#24661c"), (.7, "#1f5d18"), (1, "#4d8428")], vein=.12, see=.16, rough=.28, sheen=0, sss=.04)
    nt = m.node_tree; ramp = next(n for n in nt.nodes if n.type == "VALTORGB"); hs = next(n for n in nt.nodes if n.type == "HUE_SAT"); sep = next(n for n in nt.nodes if n.type == "SEPXYZ")
    # midrib and side veins
    d = node(nt, "ShaderNodeMath", operation="SUBTRACT"); d.inputs[1].default_value = .5; nt.links.new(sep.outputs[0], d.inputs[0]); ab = node(nt, "ShaderNodeMath", operation="ABSOLUTE"); nt.links.new(d.outputs[0], ab.inputs[0])
    rib = node(nt, "ShaderNodeMapRange"); rib.inputs[1].default_value = .018; rib.inputs[2].default_value = .05; rib.inputs[3].default_value = 1; rib.inputs[4].default_value = 0; nt.links.new(ab.outputs[0], rib.inputs[0])
    side = node(nt, "ShaderNodeMath", operation="MULTIPLY_ADD"); side.inputs[1].default_value = -.9; nt.links.new(ab.outputs[0], side.inputs[0]); nt.links.new(sep.outputs[1], side.inputs[2])
    fr = node(nt, "ShaderNodeMath", operation="PINGPONG"); fr.inputs[1].default_value = .046; nt.links.new(side.outputs[0], fr.inputs[0]); sv = node(nt, "ShaderNodeMapRange"); sv.inputs[1].default_value = 0; sv.inputs[2].default_value = .009; sv.inputs[3].default_value = .30; sv.inputs[4].default_value = 0; nt.links.new(fr.outputs[0], sv.inputs[0])
    mxv = node(nt, "ShaderNodeMath", operation="MAXIMUM"); nt.links.new(rib.outputs[0], mxv.inputs[0]); nt.links.new(sv.outputs[0], mxv.inputs[1])
    mix = node(nt, "ShaderNodeMix", data_type="RGBA"); nt.links.new(mxv.outputs[0], mix.inputs[0]); nt.links.new(ramp.outputs[0], mix.inputs[6]); mix.inputs[7].default_value = lin("#a9bf62"); nt.links.new(mix.outputs[2], hs.inputs["Color"])
    return [b.object(name, m)]

def pom(name, colours, seed=2, n=2600):
    """A woollen pom-pom, as sewn on gota and leheriya work: thousands of cut ends of yarn."""
    R = random.Random(seed); v, f, own = [], [], []; tau = math.tau
    for i in range(n):
        z = 1 - 2 * (i + .5) / n; r = math.sqrt(1 - z * z); a = i * GOLDEN; d = (Vector((r * math.cos(a), r * math.sin(a), z)) + Vector([R.uniform(-.05, .05) for _ in range(3)])).normalized()
        L = R.uniform(.91, 1.03); side = d.orthogonal().normalized(); other = d.cross(side); k = len(v); shade = R.uniform(.72, 1.12); w = R.uniform(.024, .034); lean = side * R.uniform(-.05, .05) + other * R.uniform(-.05, .05)
        for rr, h, s in ((.35, .5, .62), (1, L - .05, .95), (1.18, L, 1.12)):
            c = d * h + lean * h
            for q in range(5): v.append(c + (side * math.cos(q * tau / 5) + other * math.sin(q * tau / 5)) * w * rr); own.append(shade * s)
        v.append(d * (L + .012) + lean); own.append(shade * 1.15)
        for j in range(2):
            for q in range(5): f.append((k + j * 5 + q, k + j * 5 + (q + 1) % 5, k + j * 5 + 5 + (q + 1) % 5, k + j * 5 + 5 + q))
        for q in range(5): f.append((k + 10 + q, k + 10 + (q + 1) % 5, k + 15))
    b = Bunch(); b.v, b.f, b.own, b.uv = v, f, own, [(0, 0)] * len(v)
    return [b.object(name, petal_mat(name, [(0, colours[0]), (1, colours[1])], vein=0, see=.05, rough=.9, sheen=1., sss=.05), smooth=0)]

def lathe(name, pts, mat, seg=64, flute=0, depth=0.):
    v, f = [], []
    for r, y in pts:
        for i in range(seg): a = i / seg * math.tau; k = r * (1 - depth * (.5 + .5 * math.cos(a * flute))) if flute else r; v.append((k * math.cos(a), y, k * math.sin(a)))
    for j in range(len(pts) - 1):
        for i in range(seg): f.append((j * seg + i, j * seg + (i + 1) % seg, (j + 1) * seg + (i + 1) % seg, (j + 1) * seg + i))
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.polygons.foreach_set("use_smooth", [True] * len(f)); me.materials.append(mat); o = bpy.data.objects.new(name, me); S.collection.objects.link(o); d = o.modifiers.new("s", "SUBSURF"); d.levels = d.render_levels = 2; return o

GOLD = lambda: plain("gold", "#d9992b", .24, 1.); PEARL = lambda: plain("pearl", "#f4ead6", .16, 0., Coat_Weight=.8, Coat_Roughness=.08, Sheen_Weight=.3, Subsurface_Weight=.3)
def ring_of(mat, y, r, t): bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=t, major_segments=64, minor_segments=20, location=(0, y, 0)); o = bpy.context.object; o.data.materials.append(mat); bpy.ops.object.shade_smooth(); return o
def ball(mat, y, r): bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=64, ring_count=40, location=(0, y, 0)); o = bpy.context.object; o.data.materials.append(mat); bpy.ops.object.shade_smooth(); return o

def tassel(thread, dark, seed):
    g = GOLD(); R = random.Random(seed); parts = [ring_of(g, .98, .10, .030), ball(g, .80, .13), lathe("cap", [(.10, .70), (.22, .66), (.27, .54), (.28, .40), (.25, .37)], g, flute=20, depth=.10)]
    v, f, own = [], [], []
    for i in range(520):
        a, q = R.uniform(0, math.tau), math.sqrt(R.random()); x, z = .25 * q * math.cos(a), .25 * q * math.sin(a); k = len(v); L = R.uniform(1.28, 1.40); s = R.uniform(.75, 1.15); w = .0085
        for j in range(9):
            t = j / 8; y = .42 - L * t; sp = 1 + .55 * t ** 1.2; wob = .012 * math.sin(t * 7 + i); cx, cz = x * sp + wob, z * sp + wob * .7
            for c in range(4): b = c * math.pi / 2 + i; v.append((cx + w * math.cos(b), y, cz + w * math.sin(b))); own.append(s)
        for j in range(8):
            for c in range(4): f.append((k + j * 4 + c, k + j * 4 + (c + 1) % 4, k + j * 4 + 4 + (c + 1) % 4, k + j * 4 + 4 + c))
    b = Bunch(); b.v, b.f, b.own, b.uv = v, f, own, [(0, 0)] * len(v); parts.append(b.object("threads", petal_mat("silk" + thread, [(0, thread), (1, dark)], vein=0, see=.05, rough=.32, sheen=.8, sss=0), smooth=0)); return parts

def bell():
    g = GOLD(); return [ring_of(g, .84, .13, .042), ball(g, .66, .10), lathe("bell", [(.05, .62), (.26, .57), (.38, .42), (.43, .16), (.48, -.18), (.60, -.44), (.76, -.60), (.80, -.66), (.76, -.70), (.60, -.60), (.40, -.30)], g), *[ring_of(g, y, r, .022) for y, r in ((.30, .405), (-.12, .468), (-.20, .482))], ball(plain("clapper", "#8a5a14", .3, 1.), -.78, .15)]
def drop(): g = GOLD(); return [ring_of(g, .92, .085, .028), lathe("cup", [(.03, .84), (.10, .80), (.15, .70), (.20, .60), (.17, .56)], g, flute=12, depth=.15), lathe("pearl", [(.02, .64), (.17, .56), (.36, .28), (.50, -.10), (.53, -.38), (.44, -.68), (.22, -.86), (.0, -.90)], PEARL())]
def bead(): g = GOLD(); return [lathe("bead", [(.10, .92), (.34, .86), (.44, .80), (.72, .48), (.84, 0), (.72, -.48), (.44, -.80), (.34, -.86), (.10, -.92)], g, flute=18, depth=.14), ring_of(g, .80, .42, .05), ring_of(g, -.80, .42, .05)]

O, Y, I = [(0, "#d63000"), (.3, "#f75000"), (.78, "#ff6a00"), (1, "#ff9420")], [(0, "#f28a00"), (.3, "#ffa200"), (.78, "#ffb800"), (1, "#ffd63c")], [(0, "#c9a964"), (.35, "#efe0b4"), (.8, "#fbf3dc"), (1, "#fffdf4")]
TABLE = {
    "marigold": lambda: marigold("marigold", O, 185, 1), "gold": lambda: marigold("gold", Y, 185, 4), "ivory": lambda: marigold("ivory", I, 165, 7, .8),
    "rose": lambda: rose("rose", [(0, "#4a0006"), (.4, "#a3000f"), (.85, "#cb0418"), (1, "#e01a2a")], 3), "blush": lambda: rose("blush", [(0, "#e2b48a"), (.35, "#f0a9a2"), (.85, "#f7c1bd"), (1, "#fde0da")], 9), "coral": lambda: rose("coral", [(0, "#d9620e"), (.35, "#f0683a"), (.85, "#fa8a5e"), (1, "#ffb48c")], 12),
    "jasmine": lambda: mogra("jasmine", [(0, "#d7dfa0"), (.2, "#f7f3df"), (.7, "#fffdf6"), (1, "#ffffff")]), "leaf": None,
    "pom-pink": lambda: pom("pom-pink", ("#d11062", "#ff5c9c"), 2), "pom-teal": lambda: pom("pom-teal", ("#0b7d78", "#36c0b2"), 5), "pom-violet": lambda: pom("pom-violet", ("#5c2a9c", "#a06be0"), 6), "trinkets": None,
}

# ───────── light: a warm sun from the upper left, soft sky, a little gold from behind ─────────
def lamp(kind, energy, colour, towards, size=1.):
    l = bpy.data.lights.new(kind, kind); l.energy = energy; l.color = colour; o = bpy.data.objects.new(kind, l); S.collection.objects.link(o); d = Vector(towards); o.location = d * 6; o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    if kind == "SUN": l.angle = size
    else: l.size = size
    return o
KEEP = [lamp("SUN", 3.9, (1, .945, .86), Vector((-.46, .72, .62)).normalized(), .22), lamp("AREA", 42, (1, .93, .88), Vector((.5, .1, .9)).normalized(), 5), lamp("AREA", 170, (1, .80, .52), Vector((.75, .35, -.55)).normalized(), 3)]
W = bpy.data.worlds.new("w"); S.world = W; W.use_nodes = True; W.node_tree.nodes["Background"].inputs[0].default_value = (.95, .88, .80, 1); W.node_tree.nodes["Background"].inputs[1].default_value = .42
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); S.collection.objects.link(cam); cam.location = (0, 0, 8); cam.data.type = "ORTHO"; cam.data.ortho_scale = 2.5; S.camera = cam; KEEP.append(cam)

def shoot(kind, side, objs, turn=None):
    root = bpy.data.objects.new("root", None); S.collection.objects.link(root)
    for o in objs: o.parent = root
    if turn is None:
        tilt, az = TILT[side]; ax = Matrix.Rotation(math.radians(az), 4, "Z") @ Vector((1, 0, 0)); root.rotation_mode = "QUATERNION"; root.rotation_quaternion = (Matrix.Rotation(math.radians(tilt), 4, ax) @ Matrix.Rotation(side * 1.9, 4, "Z")).to_quaternion()
    else: root.rotation_euler = turn
    S.render.filepath = f"{OUT}/{kind}-{side}.png"; bpy.ops.render.render(write_still=True); print("PAINTED", kind, side, flush=True); bpy.data.objects.remove(root)
def clear():
    for o in list(S.collection.objects):
        if o not in KEEP: bpy.data.objects.remove(o, do_unlink=True)

for kind in ("marigold", "gold"):
    if KINDS and "turn" not in KINDS: break
    clear(); objs = TABLE[kind]()
    for v in range(16): shoot("turn-" + kind, v, objs, Euler((math.radians(22.5 * v), 0, .4)))
for kind, make in TABLE.items():
    if KINDS and kind not in KINDS: continue
    if kind == "leaf":
        for v in VIEWS: clear(); shoot(kind, v, leaf("leaf", 5 + v * 3), Euler((0, math.radians([0, 26, -24, 12, -14, 38, -36, 58][v]), math.radians([0, 2, -2, 4, -4, 5, -6, 9][v]))))
    elif kind == "trinkets":
        for v, m in enumerate([bell, lambda: tassel("#a80f1e", "#7c0a16", 1), lambda: tassel("#e8a51c", "#c07c0c", 2), lambda: [ball(PEARL(), 0, .92)], bead, drop]):
            if v in VIEWS: clear(); shoot(kind, v, m(), Euler((math.radians(8), 0, 0)))
    else:
        clear(); objs = make()
        for v in VIEWS: shoot(kind, v, objs)
print("ALL_PAINTED")
