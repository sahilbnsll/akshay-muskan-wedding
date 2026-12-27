"""Everything the rooms are built from: arches, pillars, domes, cloth, flowers, lamps. Metres; the couple stands at the origin, the guest looks along +Y."""
import bpy, math, random, sys, os
from mathutils import Vector, Matrix, noise
TAU, PI = math.tau, math.pi; R = random.Random(7)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); return bpy.context.scene
def S(): return bpy.context.scene
def lin(h): c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]; return [((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c] + [1]
def link(o): S().collection.objects.link(o); return o
def mesh(name, v, f, mat=None, smooth=True, uv=None):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f)
    if smooth: me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    if uv: l = me.uv_layers.new(name="uv"); [setattr(l.data[q.index], "uv", uv[q.vertex_index]) for q in me.loops]
    if mat: me.materials.append(mat)
    return link(bpy.data.objects.new(name, me))
def copy(o, at=(0, 0, 0), turn=(0, 0, 0), size=1.):
    n = bpy.data.objects.new(o.name, o.data); n.location = at; n.rotation_euler = turn; n.scale = (size,) * 3 if isinstance(size, (int, float)) else size
    for m in o.modifiers: k = n.modifiers.new(m.name, m.type); [setattr(k, p.identifier, getattr(m, p.identifier)) for p in m.bl_rna.properties if not p.is_readonly and p.identifier not in ("name", "type")]
    return link(n)
def move(o, at=(0, 0, 0), turn=(0, 0, 0), size=1.): o.location = at; o.rotation_euler = turn; o.scale = (size,) * 3 if isinstance(size, (int, float)) else size; return o

# ───────── what things are made of ─────────
TEX = ""; _img = {}
def image(n):
    if n not in _img: _img[n] = bpy.data.images.load(os.path.join(TEX, n + ".png")); _img[n].colorspace_settings.name = "Non-Color"
    return _img[n]
class Mat:
    def __init__(s, name): s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree; s.b = s.t.nodes["Principled BSDF"]
    def n(s, kind, **kw):
        x = s.t.nodes.new(kind)
        for k, v in kw.items():
            if k in x.inputs: x.inputs[k].default_value = v
            else: setattr(x, k, v)
        return x
    def l(s, a, b): s.t.links.new(a, b)
    def set(s, **kw):
        for k, v in kw.items():
            k = k.replace("_", " ")
            if k in s.b.inputs: s.b.inputs[k].default_value = v
        return s
    def where(s, plane, scale, off=(0, 0)):
        g = s.n("ShaderNodeNewGeometry"); sp = s.n("ShaderNodeSeparateXYZ"); s.l(g.outputs["Position"], sp.inputs[0]); c = s.n("ShaderNodeCombineXYZ")
        for i, ax in enumerate(plane):
            m = s.n("ShaderNodeMath", operation="MULTIPLY_ADD"); m.inputs[1].default_value = 1 / scale[i]; m.inputs[2].default_value = off[i]; s.l(sp.outputs["xyz".index(ax)], m.inputs[0]); s.l(m.outputs[0], c.inputs[i])
        return c.outputs[0]
def stone(name, c, c2=None, rough=.55, bump=.25, scale=3., coat=0.):
    m = Mat(name); g = m.n("ShaderNodeNewGeometry"); a = m.n("ShaderNodeTexNoise", Scale=scale, Detail=8., Roughness=.62); m.l(g.outputs["Position"], a.inputs["Vector"]); r = m.n("ShaderNodeValToRGB"); r.color_ramp.elements[0].color = lin(c2 or c); r.color_ramp.elements[1].color = lin(c); r.color_ramp.elements[0].position = .30; r.color_ramp.elements[1].position = .62; m.l(a.outputs[0], r.inputs[0]); m.l(r.outputs[0], m.b.inputs["Base Color"])
    f = m.n("ShaderNodeTexNoise", Scale=scale * 14, Detail=5.); m.l(g.outputs["Position"], f.inputs["Vector"]); b = m.n("ShaderNodeBump", Strength=bump, Distance=.012); m.l(f.outputs[0], b.inputs["Height"]); m.l(b.outputs[0], m.b.inputs["Normal"]); m.set(Roughness=rough, Coat_Weight=coat, Coat_Roughness=.06); return m
def painted(name, base, paint, stencil, plane="xz", size=(1, 1), off=(0, 0), gold=False, rough=.5, bump=.5, base2=None, coat=0., paint2=None):
    """Stone or cloth with a stencil on it, in colour or in gold leaf."""
    m = stone(name, base, base2, rough, .12, 2.4, coat); i = m.n("ShaderNodeTexImage", image=image(stencil)); m.l(m.where(plane, size, off), i.inputs[0]); mask = m.n("ShaderNodeSeparateColor"); m.l(i.outputs[0], mask.inputs[0]); old = m.b.inputs["Base Color"].links[0].from_socket
    ramp = m.n("ShaderNodeValToRGB"); e = ramp.color_ramp.elements; e[0].position = .30; e[1].position = .85; e[0].color = lin(paint2 or paint); e[1].color = lin(paint); m.l(mask.outputs[0], ramp.inputs[0]); fac = m.n("ShaderNodeMapRange"); fac.inputs[1].default_value = .08; fac.inputs[2].default_value = .22; m.l(mask.outputs[0], fac.inputs[0])
    x = m.n("ShaderNodeMix", data_type="RGBA"); m.l(fac.outputs[0], x.inputs[0]); m.l(old, x.inputs[6]); m.l(ramp.outputs[0], x.inputs[7]); m.l(x.outputs[2], m.b.inputs["Base Color"])
    if gold: m.l(fac.outputs[0], m.b.inputs["Metallic"]); q = m.n("ShaderNodeMapRange"); q.inputs[3].default_value = rough; q.inputs[4].default_value = .26; m.l(fac.outputs[0], q.inputs[0]); m.l(q.outputs[0], m.b.inputs["Roughness"])
    b = m.n("ShaderNodeBump", Strength=bump, Distance=.012); m.l(mask.outputs[0], b.inputs["Height"]); m.l(m.b.inputs["Normal"].links[0].from_socket, b.inputs["Normal"]); m.l(b.outputs[0], m.b.inputs["Normal"]); return m
def metal(name="brass", c="#c98b2c", rough=.26): return Mat(name).set(Base_Color=lin(c), Metallic=1., Roughness=rough)
def silk(name, c, stencil=None, gold="#e8b54a", size=(.42, .42), plane="xz", see=.25, c2=None):
    m = painted(name, c, gold, stencil, plane, size, gold=True, rough=.46, bump=.2, base2=c2) if stencil else stone(name, c, c2, .46, .04, 2.)
    m.set(Sheen_Weight=.7, Sheen_Roughness=.35, Specular_IOR_Level=.4)
    if see: # light comes through thin cloth
        out = m.t.nodes["Material Output"]; tr = m.n("ShaderNodeBsdfTranslucent"); src = m.b.inputs["Base Color"].links; tr.inputs[0].default_value = lin(c); 
        if src: m.l(src[0].from_socket, tr.inputs[0])
        x = m.n("ShaderNodeMixShader"); x.inputs[0].default_value = see; m.l(m.b.outputs[0], x.inputs[1]); m.l(tr.outputs[0], x.inputs[2]); m.l(x.outputs[0], out.inputs[0])
    return m
def glow(name, c, power): m = Mat(name); m.set(Base_Color=lin(c), Emission_Color=lin(c), Emission_Strength=power); return m
def plain(name, c, rough=.6, **kw): return Mat(name).set(Base_Color=lin(c), Roughness=rough, **kw)
def glass(name="glass", c="#ffffff", rough=.02): return Mat(name).set(Base_Color=lin(c), Roughness=rough, Transmission_Weight=1., IOR=1.45)

# ───────── building ─────────
def arch_line(w, spring, rise, foils=9, depth=.36, tip=.10, fine=9):
    """The opening of a cusped arch, from its left foot up and over to its right foot."""
    a = w / 2; cusp = [(-a * math.cos(PI * k / foils), spring + rise * math.sin(PI * k / foils) ** .92) for k in range(foils + 1)]; p = [(-a, 0)]
    for k in range(foils):
        (x0, z0), (x1, z1) = cusp[k], cusp[k + 1]; mx, mz = (x0 + x1) / 2, (z0 + z1) / 2; nx, nz = mx, (mz - spring) * (a / rise) ** 1; l = math.hypot(nx, nz) or 1; c = math.hypot(x1 - x0, z1 - z0); nx, nz = nx / l, nz / l
        for j in range(fine):
            t = j / fine; s = math.sin(PI * t) ** .8 * c * depth; q = 0
            if foils % 2 and k == foils // 2: q = tip * max(0, 1 - abs(t - .5) * 5) ** 1.6
            p.append((x0 + (x1 - x0) * t + nx * s, z0 + (z1 - z0) * t + nz * s + q))
    return p + [cusp[-1], (a, 0)]
def slab(name, outline, holes, thick, mat, bevel=.012):
    """A flat piece cut from stone: an outline with openings, standing up in the XZ plane."""
    c = bpy.data.curves.new(name, "CURVE"); c.dimensions = "2D"; c.fill_mode = "BOTH"; c.extrude = thick / 2; c.bevel_depth = bevel; c.bevel_resolution = 2; c.offset = -bevel
    for ring in [outline, *holes]:
        s = c.splines.new("POLY"); s.points.add(len(ring) - 1)
        for q, (x, z) in zip(s.points, ring): q.co = (x, z, 0, 1)
        s.use_cyclic_u = True
    c.materials.append(mat.m if isinstance(mat, Mat) else mat); o = link(bpy.data.objects.new(name, c)); o.rotation_euler = (PI / 2, 0, 0); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o); bpy.data.objects.remove(o); n = link(bpy.data.objects.new(name, me)); me.transform(Matrix.Rotation(PI / 2, 4, "X")); return n
def wall_arch(w, h, opening, spring, rise, mat, thick=.35, foils=9, **kw): return slab("arch", [(-w / 2, 0), (w / 2, 0), (w / 2, h), (-w / 2, h)], [arch_line(opening, spring, rise, foils, **kw)], thick, mat)
def rim(line, mat, r=.022, y=0., beads=None):
    """A moulding along an arch, or a string of pearls."""
    c = bpy.data.curves.new("rim", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 3; s = c.splines.new("POLY"); s.points.add(len(line) - 1)
    for q, (x, z) in zip(s.points, line): q.co = (x, y, z, 1)
    c.materials.append(mat.m); return link(bpy.data.objects.new("rim", c))
def lathe(pts, mat, seg=48, flute=0, depth=0., name="lathe", smooth=True, sub=1):
    v, f = [], []
    for r, z in pts:
        for i in range(seg): a = i / seg * TAU; k = r * (1 - depth * (.5 + .5 * math.cos(a * flute))) if flute else r; v.append((k * math.cos(a), k * math.sin(a), z))
    for j in range(len(pts) - 1):
        for i in range(seg): f.append((j * seg + i, j * seg + (i + 1) % seg, (j + 1) * seg + (i + 1) % seg, (j + 1) * seg + i))
    o = mesh(name, v, f, mat.m, smooth)
    if sub: d = o.modifiers.new("s", "SUBSURF"); d.levels = d.render_levels = sub
    return o
def pillar(h, r, mat, gold=None):
    k = r; body = lathe([(k * 1.55, 0), (k * 1.6, .06), (k * 1.6, .16), (k * 1.25, .20), (k * 1.45, .30), (k * 1.62, .42), (k * 1.1, .52), (k * .98, .56), (k * .92, h * .5), (k * .82, h - .50), (k * .95, h - .46), (k * .86, h - .42), (k * 1.05, h - .30), (k * 1.6, h - .14), (k * 1.7, h - .06), (k * 1.7, h)], mat, 60, 12, .10); parts = [body]
    if gold: parts += [lathe([(k * a, z - .018), (k * a + .02, z), (k * a, z + .018)], gold, 48) for a, z in ((1.02, .54), (.86, h - .44), (1.62, h - .10), (1.62, .11))]
    return parts
def dome(r, mat, gold, ribs=16, h=1.18):
    p = [(r * a, r * h * b) for a, b in ((1.0, 0), (1.07, .10), (1.12, .22), (1.10, .36), (1.0, .52), (.82, .68), (.58, .82), (.34, .93), (.16, 1.03), (.07, 1.12))]; d = lathe(p, mat, 96, ribs, .07); g = lathe([(r * a, r * h * b) for a, b in ((.075, 1.10), (.15, 1.16), (.05, 1.21), (.11, 1.28), (.04, 1.34), (.07, 1.40), (.012, 1.50), (.004, 1.68))], gold, 24); return [d, g]
def group(parts, at=(0, 0, 0), turn=0., size=1.):
    M = Matrix.Translation(at) @ Matrix.Rotation(turn, 4, "Z") @ Matrix.Scale(size, 4); bpy.context.view_layer.update()
    for o in parts: o.matrix_world = M @ o.matrix_world
    return parts
def again(parts, at=(0, 0, 0), turn=0., size=1.):
    bpy.context.view_layer.update(); M = Matrix.Translation(at) @ Matrix.Rotation(turn, 4, "Z") @ Matrix.Scale(size, 4); out = []
    for o in parts: n = copy(o); n.matrix_world = M @ o.matrix_world; out.append(n)
    return out
def chhatri(r, stone_, white, gold, h=1.5):
    parts = dome(r, white, gold); [setattr(o, "location", (0, 0, h + .16)) for o in parts]; parts.append(lathe([(r * 1.02, h - .02), (r * 1.42, h), (r * 1.46, h + .05), (r * 1.1, h + .16), (r * 1.0, h + .17)], stone_, 48))
    for i in range(8): a = i / 8 * TAU + .39; parts.append(move(lathe([(r * .075, 0), (r * .055, h * .5), (r * .075, h)], stone_, 12, sub=0), (r * .92 * math.cos(a), r * .92 * math.sin(a), 0)))
    parts.append(lathe([(r * 1.12, -.06), (r * 1.16, 0), (r * 1.0, .02), (0, .02)], stone_, 40)); return parts
def box(w, d, h, mat, at=(0, 0, 0), bevel=.012):
    v = [(sx * w / 2, sy * d / 2, z) for z in (0, h) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; o = mesh("box", v, [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], mat.m, False); o.location = at
    if bevel: b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = 3
    return o

# ───────── cloth ─────────
def cloth(fn, nu, nv, mat, thick=.004):
    v = [fn(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]; f = [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)]; o = mesh("cloth", v, f, mat.m); return o
def curtain(w, h, mat, pleats=9, tie=.42, pull=.55, side=1, deep=.07, seed=1):
    """Hangs from the top, is caught by a cord at `tie` of its height and falls free below. side: towards which it is pulled."""
    def f(u, t):
        z = h * (1 - t); k = 1 - t; near = math.exp(-((k - tie) / .16) ** 2); full = 1 - (1 - pull) * (near if k > tie else near * .75 + .25 * (1 - k / tie) * 0); c = side * w * .5; x = (u - .5) * w; x = c + (x - c) * (full if k > tie else mixf(pull * .92, .95, (tie - k) / tie)); n = noise.noise(Vector((u * 3, t * 2, seed)))
        y = deep * math.sin(u * pleats * TAU + 1.2 * n) * (.55 + .45 * abs(math.sin(t * 2))) * (.5 + .5 * full) + .05 * n; return (x, y, z)
    return cloth(f, pleats * 14, 60, mat)
def mixf(a, b, t): return a + (b - a) * max(0, min(1, t))
def swag(a, b, drop, mat, wide=.55, folds=6, seed=0):
    """Cloth slung between two points."""
    a, b = Vector(a), Vector(b)
    def f(u, t):
        p = a.lerp(b, u); s = 4 * u * (1 - u); z = -drop * s * (.28 + .72 * t) - wide * .10 * t; fo = .045 * math.sin(t * folds * TAU + .8 * math.sin(u * 3 + seed)) * (.35 + .65 * s); return (p.x, p.y - fo - .10 * s * math.sin(t * PI), p.z + z)
    return cloth(f, 60, folds * 12, mat)

# ───────── flowers, simple enough to be used by the thousand ─────────
G = math.radians(137.508); BLOOM = {}
def _petal(v, f, uv, M, L, W, bend, cup, blunt, nu=4, nv=4, seed=0):
    b = len(v); y = z = 0.
    for j in range(nv + 1):
        t = j / nv; a = bend * t * t + .25 * t
        if j: y += math.cos(a) * L / nv; z += math.sin(a) * L / nv
        w = W * ((.35 + .65 * min(1, t * 1.5)) * (1 if blunt else math.sqrt(max(.04, 1 - max(0, t - .55) ** 2 / .22))))
        for i in range(nu + 1): u = i / nu * 2 - 1; h = cup * W * u * u + .10 * W * noise.noise(Vector((u * 2 + seed, t * 3, seed * .7))); v.append(M @ Vector((u * w, y - math.sin(a) * h, z + math.cos(a) * h))); uv.append((i / nu, t))
    for j in range(nv):
        for i in range(nu): k = b + j * (nu + 1) + i; f.append((k, k + 1, k + nu + 2, k + nu + 1))
def bloom(kind, c_in, c_out, n=70, form="genda"):
    if kind in BLOOM: return BLOOM[kind]
    v, f, uv = [], [], []; r = random.Random(len(BLOOM) + 3)
    for i in range(n):
        q = (i + .5) / n; op = math.radians(6 + (90 if form == "genda" else 76) * q ** (.7 if form == "genda" else 1.15) + r.uniform(-5, 5)); M = Matrix.Rotation(i * G + r.uniform(-.1, .1), 4, "Z") @ Matrix.Translation((0, .03 + .13 * q, (.32 if form == "genda" else .12) * (1 - q) - .1)) @ Matrix.Rotation(PI / 2 - op, 4, "X")
        if form == "genda": _petal(v, f, uv, M, .36 + .6 * q ** .6, .11 + .13 * q ** .5, -.8, .15, True, seed=i)
        else: _petal(v, f, uv, M, .5 + .45 * q, .2 + .34 * q ** .7, .5 - 1.7 * q, .75 - .4 * q, False, seed=i)
    m = Mat(kind); u = m.n("ShaderNodeUVMap", uv_map="uv"); s = m.n("ShaderNodeSeparateXYZ"); m.l(u.outputs[0], s.inputs[0]); rp = m.n("ShaderNodeValToRGB"); rp.color_ramp.elements[0].color = lin(c_in); rp.color_ramp.elements[1].color = lin(c_out); rp.color_ramp.elements[0].position = .1; rp.color_ramp.elements[1].position = .8; m.l(s.outputs[1], rp.inputs[0]); hs = m.n("ShaderNodeHueSaturation"); oi = m.n("ShaderNodeObjectInfo"); mr = m.n("ShaderNodeMapRange"); mr.inputs[3].default_value = .78; mr.inputs[4].default_value = 1.12; m.l(oi.outputs["Random"], mr.inputs[0]); m.l(mr.outputs[0], hs.inputs["Value"]); m.l(rp.outputs[0], hs.inputs["Color"]); m.l(hs.outputs[0], m.b.inputs["Base Color"]); m.set(Roughness=.6)
    tr = m.n("ShaderNodeBsdfTranslucent"); m.l(hs.outputs[0], tr.inputs[0]); x = m.n("ShaderNodeMixShader"); x.inputs[0].default_value = .28; m.l(m.b.outputs[0], x.inputs[1]); m.l(tr.outputs[0], x.inputs[2]); m.l(x.outputs[0], m.t.nodes["Material Output"].inputs[0])
    o = mesh(kind, v, f, m.m, uv=uv); o.location = (0, 0, -50); BLOOM[kind] = o; return o
def flowers():
    bloom("genda", "#d85400", "#ff9410"); bloom("gold", "#e89a00", "#ffd02a"); bloom("ivory", "#e6cf96", "#fffbe8"); bloom("rose", "#5c0008", "#cf1022", 26, "rose"); bloom("blush", "#e8a99a", "#fbd3cd", 26, "rose"); bloom("coral", "#e06a35", "#ffa27a", 26, "rose"); bloom("white", "#d8dcae", "#ffffff", 20, "rose"); bloom("magenta", "#8a0640", "#ec2f7e", 60); bloom("violet", "#4a1f86", "#9a62dd", 60)
    v, f, uv = [], [], []; _petal(v, f, uv, Matrix.Identity(4), 1., .17, -.7, -.35, False, 4, 8); m = plain("leaf", "#1f5a1a", .42); o = mesh("leaf", v, f, m.m); o.location = (0, 0, -50); BLOOM["leaf"] = o
def put(kind, at, d, face=(0, -1, 0), spin=None):
    """One flower of diameter d that looks towards `face`."""
    q = Vector(face).normalized().to_track_quat("Z", "Y").to_matrix().to_4x4(); n = bpy.data.objects.new(kind, BLOOM[kind].data); n.matrix_world = Matrix.Translation(at) @ q @ Matrix.Rotation(R.uniform(0, TAU) if spin is None else spin, 4, "Z") @ Matrix.Scale(d / 2, 4); return link(n)
def leafs(at, l, face=(0, -1, 0), n=2):
    for _ in range(n): d = Vector(face) * .35 + Vector((R.uniform(-1, 1), R.uniform(-.3, .3), R.uniform(-1, .7))); q = d.normalized().to_track_quat("Y", "Z").to_matrix().to_4x4(); o = bpy.data.objects.new("leaf", BLOOM["leaf"].data); o.matrix_world = Matrix.Translation(at) @ q @ Matrix.Scale(l * R.uniform(.8, 1.2), 4); link(o)
def along(pts, kinds, d, pack=.62, jitter=.0, leaf=0, face=None):
    """A garland that follows a line."""
    run, k, last = 0., 0, Vector(pts[0])
    for a, b in zip(pts, pts[1:]):
        a, b = Vector(a), Vector(b); L = (b - a).length; t = 0.
        while run + (L - t) >= d * pack:
            t += d * pack - run; run = 0.; p = a.lerp(b, t / L); fc = face or (R.uniform(-.7, .7), -1, R.uniform(-.5, .7)); s = d * R.uniform(.88, 1.1); put(kinds[k % len(kinds)], p + Vector([R.uniform(-jitter, jitter) for _ in range(3)]), s, fc); k += 1
            if leaf and k % leaf == 0: leafs(p, d * 1.15, fc, 2)
        run += L - t
def hang(at, l, kinds, d, tip="leaf"): x, y, z = at; along([(x, y, z), (x + R.uniform(-.01, .01), y, z - l)], kinds, d, .58); leafs((x, y, z - l), d * 1.6, (0, 0, -1), 3)
def swagline(a, b, drop, n=24): a, b = Vector(a), Vector(b); return [tuple(a.lerp(b, i / n) - Vector((0, 0, drop * 4 * (i / n) * (1 - i / n)))) for i in range(n + 1)]
def bunch(at, r, kinds, d, n=26, face=(0, -1, .4), leaf=10, flat=.6):
    """A full arrangement: flowers pressed together into half a ball."""
    f = Vector(face).normalized(); M = f.to_track_quat("Z", "Y").to_matrix()
    for i in range(n): z = 1 - (i + .5) / n * 1.05; q = math.sqrt(max(0, 1 - z * z)); a = i * G; o = M @ Vector((q * math.cos(a), q * math.sin(a), z)); put(kinds[(i * 7 + i // 3) % len(kinds)], Vector(at) + Vector((o.x * r, o.y * r * flat, o.z * r)), d * R.uniform(.78, 1.2), o + f * .5)
    for i in range(leaf): a = R.uniform(0, TAU); o = M @ Vector((math.cos(a), math.sin(a), R.uniform(-.1, .4))); leafs(Vector(at) + o * r * .86, d * 1.5, o, 1)
def strewn(n, area, kinds, d=.035, z=.004):
    """Petals on the floor."""
    x0, x1, y0, y1 = area; ms = {k: BLOOM[k].data.materials[0] for k in kinds}
    if "petal" not in BLOOM: v, f, uv = [], [], []; _petal(v, f, uv, Matrix.Identity(4), 1., .42, .5, .5, False, 4, 4); BLOOM["petal"] = {k: None for k in ()}; BLOOM["_p"] = (v, f, uv)
    v, f, uv = BLOOM["_p"]; made = {}
    for k in kinds: me = bpy.data.meshes.new("p-" + k); me.from_pydata(v, [], f); l = me.uv_layers.new(name="uv"); [setattr(l.data[q.index], "uv", uv[q.vertex_index]) for q in me.loops]; me.polygons.foreach_set("use_smooth", [True] * len(f)); me.materials.append(ms[k]); made[k] = me
    for i in range(n): o = link(bpy.data.objects.new("p", made[R.choice(kinds)])); o.location = (R.uniform(x0, x1), R.uniform(y0, y1), z); o.rotation_euler = (R.uniform(-.3, .3), R.uniform(-.3, .3), R.uniform(0, TAU)); o.scale = (d * R.uniform(.7, 1.4),) * 3

# ───────── light ─────────
def lamp(kind, at, power, c="#ffd9a0", size=.1, towards=None, spot=None):
    l = bpy.data.lights.new(kind, kind); l.energy = power; l.color = lin(c)[:3]; o = link(bpy.data.objects.new(kind, l)); o.location = at
    if kind == "SUN": l.angle = size
    elif kind == "AREA": l.size = size
    else: l.shadow_soft_size = size
    if spot: l.spot_size = spot; l.spot_blend = .8
    if towards: o.rotation_euler = (Vector(at) - Vector(towards)).to_track_quat("Z", "Y").to_euler()
    return o
FLAME = None
def flame(at, h=.05, light=0.):
    global FLAME
    if FLAME is None: FLAME = lathe([(0, 0), (.22, .16), (.30, .36), (.20, .62), (.07, .86), (0, 1)], glow("flame", "#ffb54a", 26), 12, sub=1); FLAME.location = (0, 0, -50)
    copy(FLAME, at, (0, 0, 0), h)
    if light: lamp("POINT", (at[0], at[1] - .01, at[2] + h * .5), light, "#ffae52", .02)
def samai(at, h=.9, light=0., wicks=5):
    """The tall brass lamp of a mandap: a stepped foot, a turned stem, a dish of oil with its wicks, and a finial. No wax candles anywhere: this is an Indian wedding."""
    x, y, z = at; k = h; lathe([(0, 0), (.19 * k, 0), (.20 * k, .02 * k), (.15 * k, .045 * k), (.16 * k, .06 * k), (.10 * k, .09 * k), (.045 * k, .13 * k), (.030 * k, .20 * k), (.055 * k, .24 * k), (.028 * k, .28 * k), (.024 * k, .46 * k), (.050 * k, .50 * k), (.026 * k, .54 * k), (.024 * k, .70 * k), (.050 * k, .735 * k), (.030 * k, .765 * k), (.13 * k, .79 * k), (.165 * k, .825 * k), (.150 * k, .822 * k), (.03 * k, .80 * k), (.022 * k, .86 * k), (.042 * k, .90 * k), (.016 * k, .94 * k), (.026 * k, .965 * k), (0, 1.0 * k)], BRASS, 48).location = at
    for i in range(wicks): a = i / wicks * TAU - PI / 2; flame((x + .150 * k * math.cos(a), y + .150 * k * math.sin(a), z + .825 * k), .075 * k)
    if light: lamp("POINT", (x, y - .1, z + .92 * k), light, "#ffae52", .06)
def thali_of_diyas(at, r=.16, n=6, light=0.):
    x, y, z = at; lathe([(0, 0), (r, 0), (r * 1.08, .018), (r * 1.02, .020), (r * .95, .008), (0, .006)], BRASS, 40).location = at
    for i in range(n): a = i / n * TAU; diya((x + r * .66 * math.cos(a), y + r * .66 * math.sin(a), z + .008), r * .21)
    if light: lamp("POINT", (x, y, z + .12), light, "#ffae52", .05)
def diya(at, s=.05, light=0.): lathe([(0, 0), (s * .5, 0), (s * .95, s * .35), (s * 1.0, s * .5), (s * .86, s * .42), (0, s * .2)], BRASS, 24).location = at; flame((at[0], at[1] - s * .5, at[2] + s * .4), s * .95, light)
def lantern(at, s=.32, light=0., mat=None):
    b = mat or BRASS; x, y, z = at; parts = [lathe([(0, 0), (.40, 0), (.42, .05), (.36, .10), (.36, .12), (0, .12)], b, 6, sub=0, smooth=False), lathe([(.40, .92), (.42, .97), (.30, 1.10), (.12, 1.24), (.05, 1.30), (.05, 1.36), (0, 1.38)], b, 6, sub=0, smooth=False), lathe([(.33, .12), (.33, .92)], PANE, 6, sub=0, smooth=False)]
    for i in range(6): a = i / 6 * TAU; parts.append(move(box(.035, .035, .82, b, bevel=0), (.355 * math.cos(a), .355 * math.sin(a), .11)))
    t = lathe([(.09, 1.36), (.10, 1.42), (.07, 1.50), (0, 1.52)], b, 16); parts.append(t); group(parts, at, .3, s); diya((x, y, z + .13 * s), .20 * s, light)
def chandelier(at, r=.6, tiers=3, light=0.):
    x, y, z = at; lathe([(.02, 0), (.05, .1), (.02, .2), (.07, .32), (.03, .45), (.015, 1.6)], BRASS, 20).location = (x, y, z)
    for t in range(tiers):
        rr = r * (1 - t * .32); zz = z + t * r * .42; n = max(6, int(14 * (1 - t * .25))); bpy.ops.mesh.primitive_torus_add(major_radius=rr, minor_radius=.012, major_segments=64, minor_segments=8, location=(x, y, zz)); bpy.context.object.data.materials.append(BRASS.m)
        for i in range(n):
            a = i / n * TAU + t; px, py = x + rr * math.cos(a), y + rr * math.sin(a); lathe([(0, 0), (.014, .004), (.034, .030), (.040, .062), (.036, .062), (.028, .034), (0, .020)], CRYSTAL, 16, sub=0).location = (px, py, zz); flame((px, py, zz + .030), .044)
            for q in range(5): lathe([(0, -.020), (.008, -.006), (0, .010)], CRYSTAL, 6, sub=0, smooth=False).location = (px, py, zz - .03 - q * .036)
        for i in range(n * 2):
            a = i / n / 2 * TAU
            for q in range(6): u = q / 5; lathe([(0, -.014), (.007, 0), (0, .010)], CRYSTAL, 6, sub=0, smooth=False).location = (x + rr * (1 - u * .95) * math.cos(a), y + rr * (1 - u * .95) * math.sin(a), zz - .10 * 4 * u * (1 - u) + u * r * .36)
    if light: lamp("POINT", (x, y, z + .2), light, "#ffd59a", r * .5)
def lights_on(line, every=.12, r=.012, power=22, c="#ffcf87"):
    """A string of small bulbs along a line."""
    m = bpy.data.materials.get("bulb" + c) or glow("bulb" + c, c, power).m; b = bpy.data.meshes.get("bulb")
    if b is None: bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1); o = bpy.context.object; b = o.data; b.name = "bulb"; bpy.data.objects.remove(o)
    me = bpy.data.meshes.get("bulb" + c) or b.copy(); me.name = "bulb" + c
    if not me.materials: me.materials.append(m)
    run = 0.
    for a, q in zip(line, line[1:]):
        a, q = Vector(a), Vector(q); L = (q - a).length; t = 0.
        while run + (L - t) >= every: t += every - run; run = 0.; o = link(bpy.data.objects.new("bulb", me)); o.location = a.lerp(q, t / L); o.scale = (r,) * 3
        run += L - t
BRASS = PANE = CRYSTAL = None
def begin(tex):
    global TEX, BRASS, PANE, CRYSTAL, FLAME; TEX = tex; FLAME = None; BLOOM.clear(); _img.clear(); reset(); BRASS = metal(); PANE = Mat("pane").set(Base_Color=lin("#ffe9c4"), Roughness=.12, Transmission_Weight=.9, IOR=1.1, Alpha=.35); CRYSTAL = Mat("crystal").set(Base_Color=lin("#ffffff"), Roughness=.0, Transmission_Weight=1., IOR=1.6, Emission_Color=lin("#ffdca8"), Emission_Strength=.25); flowers()
def sky(top, low, power=1., mid=None):
    w = bpy.data.worlds.new("w"); S().world = w; w.use_nodes = True; t = w.node_tree; tc = t.nodes.new("ShaderNodeTexCoord"); sp = t.nodes.new("ShaderNodeSeparateXYZ"); t.links.new(tc.outputs["Generated"], sp.inputs[0]); r = t.nodes.new("ShaderNodeValToRGB"); e = r.color_ramp.elements; e[0].position = .0; e[1].position = .55; e[0].color = lin(low); e[1].color = lin(top)
    if mid: x = e.new(.22); x.color = lin(mid)
    t.links.new(sp.outputs[2], r.inputs[0]); t.links.new(r.outputs[0], t.nodes["Background"].inputs[0]); t.nodes["Background"].inputs[1].default_value = power
def shoot(out, shape, px, samples, focus=6.1, stop=1.6, look="AgX", exposure=0., contrast="AgX - Medium High Contrast"):
    """shape: tall or wide. The couple's feet land where weddingEvents.ts expects them."""
    s = S(); tall = shape == "tall"; W, H = (1440, 2620) if tall else (2560, 1440); s.render.engine = "CYCLES"; s.cycles.device = "CPU"; s.cycles.samples = samples; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .045; s.cycles.adaptive_min_samples = 12; s.cycles.use_denoising = True; s.cycles.max_bounces = 7; s.cycles.diffuse_bounces = 3; s.cycles.glossy_bounces = 3; s.cycles.transmission_bounces = 5; s.cycles.sample_clamp_indirect = 6; s.cycles.caustics_reflective = s.cycles.caustics_refractive = False
    s.render.resolution_x, s.render.resolution_y = W, H; s.render.resolution_percentage = max(1, round(100 * px / H)); s.render.filepath = out; s.render.image_settings.file_format = "PNG"; s.view_settings.view_transform = look; s.view_settings.exposure = exposure
    try: s.view_settings.look = contrast
    except TypeError: s.view_settings.look = "None"
    high = 3.6 if tall else 2.95; under = .135 * high if tall else .085 * high; c = bpy.data.cameras.new("cam"); o = link(bpy.data.objects.new("cam", c)); o.location = (0, -6, 1.35); o.rotation_euler = (PI / 2, 0, 0); c.sensor_fit = "VERTICAL"; c.angle_y = 2 * math.atan(high / 2 / 6); c.shift_y = ((high / 2 - under) - 1.35) / high * (1 if tall else 1); c.dof.use_dof = True; c.dof.focus_distance = focus; c.dof.aperture_fstop = stop; c.clip_end = 400; s.camera = o; bpy.ops.render.render(write_still=True); bpy.data.objects.remove(o)

# ───────── things of a wedding ─────────
def urli(at, r=.45, kinds=("genda", "gold"), light=0.):
    """A wide brass bowl of water, covered in flowers, with diyas afloat."""
    x, y, z = at; lathe([(0, 0), (r * .5, 0), (r * .62, .02), (r * .92, r * .30), (r, r * .46), (r * 1.10, r * .52), (r * 1.10, r * .56), (r * .97, r * .54), (r * .88, r * .34), (0, r * .28)], BRASS, 72).location = at; n = int(90 * (r / .45) ** 2)
    for i in range(n): q = math.sqrt((i + .5) / n); a = i * G; put(kinds[(i * 5 + i // 4) % len(kinds)], (x + r * .88 * q * math.cos(a), y + r * .88 * q * math.sin(a), z + r * .50 + .05 * (1 - q * q)), .115 * R.uniform(.8, 1.15), (.3 * math.cos(a) * q, .3 * math.sin(a) * q - .25, 1))
    for i in range(3): a = i * 2.1 + 3.6; diya((x + r * .5 * math.cos(a), y + r * .5 * math.sin(a), z + r * .62), r * .11, light)
def kalash(at, s=.3, mat=None):
    """A brass pot with mango leaves and a coconut."""
    x, y, z = at; lathe([(0, 0), (s * .28, 0), (s * .30, s * .05), (s * .22, s * .10), (s * .46, s * .34), (s * .50, s * .52), (s * .40, s * .76), (s * .22, s * .86), (s * .20, s * .95), (s * .34, s * 1.04), (s * .33, s * 1.07), (0, s * 1.02)], mat or BRASS, 48).location = at
    for i in range(9): a = i / 9 * TAU; d = Vector((math.cos(a), math.sin(a), .75)); q = d.normalized().to_track_quat("Y", "Z").to_matrix().to_4x4(); o = bpy.data.objects.new("leaf", BLOOM["leaf"].data); o.matrix_world = Matrix.Translation((x, y, z + s * 1.0)) @ q @ Matrix.Scale(s * .85, 4); link(o)
    lathe([(0, 0), (s * .20, s * .08), (s * .25, s * .26), (s * .18, s * .46), (s * .05, s * .60), (0, s * .62)], stone("coconut" + str(R.random()), "#8a5a2c", "#5e3a18", .8, .8, 30.), 24).location = (x, y, z + s * 1.02)
def umbrella(at, r, h, mat, trim, tilt=0., pole=True):
    """A silk parasol with a scalloped rim and tassels, the kind carried over a groom."""
    v, f, uv = [], [], []; n, m = 96, 14
    for j in range(m + 1):
        t = j / m
        for i in range(n): a = i / n * TAU; k = r * math.sin(t * 1.45) / math.sin(1.45) * (1 - .035 * (.5 + .5 * math.cos(a * 12)) * t); zz = h + r * .52 * (math.cos(t * 1.45) - .12) - (.05 * r * abs(math.sin(a * 6)) if j == m else 0); v.append((k * math.cos(a), k * math.sin(a), zz))
    for j in range(m):
        for i in range(n): f.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    parts = [mesh("umbrella", v, f, mat.m)]
    b = len(v); v2 = []; [v2.append((v[m * n + i][0] * k, v[m * n + i][1] * k, v[m * n + i][2] - d)) for k, d in ((1.0, 0), (1.03, r * .10), (1.02, r * .20 + 0)) for i in range(n)]
    v2 = [(p[0], p[1], p[2] - (.03 * r * abs(math.sin((q % n) / n * TAU * 12)) if q >= 2 * n else 0)) for q, p in enumerate(v2)]; parts.append(mesh("frill", v2, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(2) for i in range(n)], trim.m))
    if pole: parts.append(lathe([(.016, 0), (.016, h + r * .5), (.05, h + r * .5), (.03, h + r * .56), (.012, h + r * .70), (0, h + r * .72)], BRASS, 16))
    group(parts, at); [setattr(o, "rotation_euler", (0, tilt, 0)) for o in parts if tilt]; return parts
def dhol(at, turn=0., s=.5, c="#8f1d2a"):
    body = lathe([(s * .30, -s * .52), (s * .36, -s * .50), (s * .40, -s * .30), (s * .44, 0), (s * .40, s * .30), (s * .36, s * .50), (s * .30, s * .52)], painted("dhol", c, "#efc46a", "silk", "xz", (.16, .16), gold=True, rough=.4), 48); skin = lathe([(0, -s * .525), (s * .34, -s * .525), (s * .36, -s * .50)], plain("skin", "#f0dcb8", .7), 48); skin2 = lathe([(s * .36, s * .50), (s * .34, s * .525), (0, s * .525)], plain("skin2", "#f0dcb8", .7), 48); rope = bpy.data.curves.new("rope", "CURVE"); rope.dimensions = "3D"; rope.bevel_depth = .006; sp = rope.splines.new("POLY"); sp.points.add(48)
    for i in range(49): a = i / 48 * TAU; e = i % 2; k = s * .385; sp.points[i].co = (k * math.cos(a), k * math.sin(a), (s * .47 if e else -s * .47), 1)
    rope.materials.append(plain("cord", "#f4e2b8", .8).m); ro = link(bpy.data.objects.new("rope", rope)); parts = [body, skin, skin2, ro]
    for z in (-s * .47, s * .47): bpy.ops.mesh.primitive_torus_add(major_radius=s * .37, minor_radius=s * .03, major_segments=48, minor_segments=12, location=(0, 0, z)); o = bpy.context.object; o.data.materials.append(BRASS.m); parts.append(o)
    M = Matrix.Translation((at[0], at[1], at[2] + s * .46)) @ Matrix.Rotation(turn, 4, "Z") @ Matrix.Rotation(PI / 2, 4, "Y"); bpy.context.view_layer.update()
    for o in parts: o.matrix_world = M @ o.matrix_world
def bolster(at, l, r, mat, turn=0.):
    o = lathe([(0, -l / 2 - r * .25), (r * .35, -l / 2 - r * .18), (r * .9, -l / 2), (r, -l / 2 + r * .3), (r, l / 2 - r * .3), (r * .9, l / 2), (r * .35, l / 2 + r * .18), (0, l / 2 + r * .25)], mat, 40); o.rotation_euler = (0, PI / 2, turn); o.location = (at[0], at[1], at[2] + r); return o
def trunk(at, w, h, d, mat, turn=0.):
    """A gift box tied with ribbon."""
    a = box(w, d, h, mat, bevel=.01); lid = box(w * 1.04, d * 1.04, h * .20, mat, (0, 0, h), .01); g = plain("ribbon", "#f3cf7c", .35, Metallic=.6); b = box(w * .13, d * 1.05, h * 1.215, g, bevel=0); c = box(w * 1.05, d * .13, h * 1.215, g, bevel=0); group([a, lid, b, c], at, turn)
def tree(at, h, r, leaves=("#2f6b24", "#5f9a34"), blossom=None, n=2600):
    """A trunk that forks, and a crown of single leaves (or blossom)."""
    x, y, z = at; bark = stone("bark" + str(R.random()), "#6b4a30", "#3e2a1a", .9, .9, 9.); c = bpy.data.curves.new("trunk", "CURVE"); c.dimensions = "3D"; c.bevel_depth = h * .035; c.bevel_resolution = 4
    for i in range(7):
        s = c.splines.new("POLY"); s.points.add(9); a = i / 7 * TAU + R.uniform(-.3, .3); spread = r * R.uniform(.5, .85)
        for j in range(10): t = j / 9; k = max(0, (t - .42) / .58) ** 1.3; s.points[j].co = (spread * k * math.cos(a) + .05 * math.sin(t * 6 + i), spread * k * math.sin(a), h * t * (.72 + .12 * (i % 3)), 1); s.points[j].radius = 1.15 - .95 * t
    c.materials.append(bark.m); link(bpy.data.objects.new("trunk", c)).location = at; ms = [plain("lf" + str(i) + str(R.random()), q, .5) for i, q in enumerate(leaves)]; made = []
    for m in ms: me = BLOOM["leaf"].data.copy(); me.materials.clear(); me.materials.append(m.m); made.append(me)
    for i in range(n):
        q = (i + .5) / n; ph = math.acos(1 - 2 * q); th = i * G; k = R.uniform(.72, 1.04); p = Vector((r * k * math.sin(ph) * math.cos(th), r * k * math.sin(ph) * math.sin(th), h * .80 + r * .78 * k * math.cos(ph))) + noise.noise_vector(Vector((ph * 2, th, i * .001))) * r * .16
        if blossom and i % 3 == 0: put(blossom[i % len(blossom)], Vector(at) + p, r * .11 * R.uniform(.8, 1.2), p - Vector((0, 0, h * .8))); continue
        o = link(bpy.data.objects.new("leaf", made[i % len(made)])); o.location = Vector(at) + p; o.rotation_euler = (R.uniform(-1, 1), R.uniform(-1, 1), R.uniform(0, TAU)); o.scale = (r * R.uniform(.14, .22),) * 3
def rangoli(at, r, colours):
    """A round of coloured petals on the floor, ring by ring."""
    x, y, z = at
    for k, kind in enumerate(colours):
        q = r * (k + .6) / len(colours); n = max(6, int(TAU * q / .052))
        for i in range(n): a = i / n * TAU; w = 1 + .10 * math.cos(a * 8) * (k % 2); put(kind, (x + q * w * math.cos(a), y + q * w * math.sin(a), z + .012), .062, (0, -.15, 1))
