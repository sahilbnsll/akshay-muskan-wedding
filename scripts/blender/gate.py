"""
The front of the palace, which every guest sees first, and one leaf of its door.
  blender -b --factory-startup -P scripts/blender/gate.py -- <stencils> <out folder> <tall|wide|door|portal> <height px> <samples>
The sky and the doorway stay empty: the page puts its own sky behind the palace and hangs the doors in the opening.
The wall stands at y = 0. In the picture its foot is .74 m above the lower edge; the picture is 10 m high (tall) or 8.584 m (wide). opening.css places the doors, the seal and the couple by these numbers.
"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
A = sys.argv[sys.argv.index("--") + 1:]; SHAPE, PX, SPP = A[2], int(A[3]), int(A[4]); sys.argv = sys.argv[:sys.argv.index("--")] + ["--", A[0], A[1], "none", "wide" if SHAPE == "wide" else "tall"]
import kit; from kit import *; import rooms; from rooms import front, garlanded, toran, lattice, DAY
B = kit.BRASS; K = 1.15; S_ = bpy.context.scene

def leaf():
    """One door leaf, 1.145 by 3.3 m, hinged on its left."""
    W, H = 1.145, 3.3; wood = stone("wood", "#9a4a1c", "#6a2c0e", .42, .10, 5, .35); deep = painted("deep", "#7a3210", "#e8b651", "silk", "xz", (.32, .32), (.5, .1), gold=True, rough=.45, bump=.6)
    box(W, .06, H, deep, (W / 2, .05, 0), 0)
    for x in (.055, W - .055): box(.11, .07, H, wood, (x, 0, 0), .014)
    n = 5; h = H / n
    for i in range(n + 1): box(W, .066, .10 if 0 < i < n else .14, wood, (W / 2, 0, min(max(i * h - .05, 0), H - .14)), .014)
    for i in range(n):
        z = i * h + h / 2 + .01; o = lathe([(.215, 0), (.215, .02), (.19, .035), (.17, .03), (.15, .018), (0, .018)], B, 48, 12, .06); o.rotation_euler = (PI / 2, 0, 0); o.location = (W / 2, .02, z); o = lathe([(.12, 0), (.11, .035), (.07, .055), (.05, .10), (.02, .12), (0, .122)], B, 32, 8, .14); o.rotation_euler = (PI / 2, 0, 0); o.location = (W / 2, .015, z)
        for a in range(8): o = lathe([(.022, 0), (.02, .012), (0, .02)], B, 12, sub=0); o.rotation_euler = (PI / 2, 0, 0); o.location = (W / 2 + .245 * math.cos(a * TAU / 8 + .39), .018, z + .215 * math.sin(a * TAU / 8 + .39))
        rim([(x, q) for x, q in ((.125, z - h / 2 + .075), (W - .125, z - h / 2 + .075), (W - .125, z + h / 2 - .075), (.125, z + h / 2 - .075), (.125, z - h / 2 + .075))], B, .010, .0)
    for i in range(1, n):
        for q in range(6): o = lathe([(.034, 0), (.03, .02), (.012, .045), (0, .05)], B, 16, sub=0); o.rotation_euler = (PI / 2, 0, 0); o.location = (.13 + q * (W - .26) / 5, -.03, i * h)
    bpy.ops.mesh.primitive_torus_add(major_radius=.085, minor_radius=.014, major_segments=48, minor_segments=12, location=(W - .15, -.075, H * .43 - .07), rotation=(PI / 2 - .12, 0, 0)); bpy.context.object.data.materials.append(B.m); bpy.ops.object.shade_smooth(); o = lathe([(.05, 0), (.045, .03), (.02, .06), (0, .065)], B, 24); o.rotation_euler = (PI / 2, 0, 0); o.location = (W - .15, -.02, H * .43)
    sky("#cfe2ee", "#ffe9c8", .9); lamp("SUN", (-4, -5, 7), 3.6, "#ffe6be", .03, (0, 0, 0)); lamp("AREA", (2, -3, 2), 60, "#fff0dc", 2, (W / 2, 0, 1.6)); return W, H

def palace_front(wide):
    st = stone("gst", "#f1cfa0", "#e6b783", .62, .3, 2.2); wh = stone("gw", "#fff6e6", "#efdcc0", .5, .2, 2); fr = painted("gfr", "#f8e2ba", "#d79a2e", "frieze", "xz", (1.7, .42), (0, .0), gold=True, rough=.5); pl = painted("gpl", "#fdf0d8", "#c9574a", "plant", "xz", (.86, 1.72), (.5, .0), rough=.6, paint2="#e58f6f"); lit = lattice("gl", "#ffb457", 1.5); dk = plain("gd", "#5a2c1a", .8)
    op, sp, ri = 1.9 * K, 1.75 * K, 1.0 * K; line = arch_line(op, sp, ri)
    slab("wall", [(-2.5, 0), (2.5, 0), (2.5, 5.72), (-2.5, 5.72)], [line], .5, st); p = slab("panel", [(-1.72, .0), (1.72, .0), (1.72, 3.42), (-1.72, 3.42)], [arch_line(op + .10, sp, ri + .05)], .05, pl); p.location = (0, -.27, 0); rim([(-1.72, 0), (-1.72, 3.42), (1.72, 3.42), (1.72, 0)], B, .028, -.30); rim(line, B, .040, -.30); rim(arch_line(op + .56, sp + .02, ri + .28), B, .016, -.30)
    front(0, K, wh, st, lit); q = slab("fr", [(-2.55, 5.72), (2.55, 5.72), (2.55, 6.10), (-2.55, 6.10)], [], .62, fr); box(5.3, .9, .09, wh, (0, -.05, 6.10)); box(5.2, .8, .07, wh, (0, -.05, 5.66))
    for i in range(13 if True else 0): # the row of petals along the roof
        x = -1.44 + i * .24; o = slab("petal", [(x + .105 * math.sin(a) * (1 if a < PI else 1), 6.18 + .15 - .17 * math.cos(a)) for a in [t / 16 * TAU for t in range(16)]], [], .10, wh, .02); o.location = (0, -.1, 0)
    for s in (-1, 1):
        group(chhatri(.36, wh, wh, B, .78), (s * 2.03, .0, 6.24))
        for z in (0, 3.62): group(pillar(3.5 if z == 0 else 2.0, .105 if z == 0 else .085, wh, B), (s * 2.22, -.42, z))
        box(.62, .62, .10, wh, (s * 2.22, -.36, 3.50))
        # flowers: a full cluster on each shoulder of the arch, strings falling from it, more along the balcony
        bunch((s * 1.42, -.50, 3.10), .34, ["coral", "blush", "ivory", "genda", "rose"], .175, 46, (s * .1, -1, .15), 16)
        for i, (dx, l) in enumerate(((-.24, .95), (-.08, 1.35), (.10, 1.12), (.24, .75))): hang((s * (1.42 + dx), -.46, 2.92), l, [["genda", "gold"], ["ivory", "coral"], ["coral", "blush"], ["genda", "gold"]][i], .098)
        along([(s * (.98 * t / 10), -.88 - .02, 3.62 - .16 * math.sin(PI * t / 10)) for t in range(11)], ["genda", "coral", "ivory"], .12, .55, .03, 4); hang((s * 1.0, -.90, 3.62), .55, ["coral", "ivory"], .10); bunch((s * 1.0, -.92, 3.64), .15, ["rose", "blush", "ivory"], .12, 16, (0, -1, .2), 6)
        lantern((s * 2.22, -.95, 2.36), .42, 5); lathe([(.012, 2.98), (.012, 3.5)], B, 8, sub=0).location = (s * 2.22, -.95, 0)
        along([(s * (1.12 + 1.36 * t / 14), -.44, 5.60 - .26 * math.sin(PI * t / 14)) for t in range(15)], ["genda", "gold", "coral"], .125, .55, .02, 4); hang((s * 2.42, -.46, 5.62), .8, ["genda", "ivory"], .11)
    garlanded(line[1:-1], ["coral", "ivory", "genda", "blush", "genda"], .165, -.36, 2); along(swagline((-1.1, -.45, 5.60), (1.1, -.45, 5.60), .30), ["genda", "gold", "coral"], .125, .55, .02, 4)
    # wings
    for s in (-1, 1):
        for i in range(5 if wide else 1):
            x = s * (2.5 + 1.2 + i * 2.4); y = .55; o = slab("wing", [(x - 1.2, 0), (x + 1.2, 0), (x + 1.2, 4.75), (x - 1.2, 4.75)], [[(a + x, b) for a, b in arch_line(1.5, 1.72, .82, 7)], [(a + x, b + 3.02) for a, b in arch_line(.92, .72, .46, 7)]], .4, st); o.location = (0, y, 0)
            for l, zz in ((arch_line(1.5, 1.72, .82, 7), 0), (arch_line(.92, .72, .46, 7), 3.02)): rim([(a + x, b + zz) for a, b in l], B, .024, y - .22)
            box(2.4, .1, 2.8, painted("gin", "#d58a5e", "#ffe2b4", "plant", "xz", (.8, 1.6), (.5, 0)), (x, y + .7, 0)); box(2.4, .8, .03, wh, (x, y + .3, -.01), 0); box(1.0, .08, 1.3, lit, (x, y + .12, 3.02)); q = slab("band", [(x - 1.2, 2.66), (x + 1.2, 2.66), (x + 1.2, 2.92), (x - 1.2, 2.92)], [], .5, painted("gfr2", "#f8e2ba", "#d79a2e", "frieze", "xz", (1.05, .26), (0, .05), gold=True)); q.location = (0, y, 0); box(2.4, .72, .07, wh, (x, y - .05, 2.92)); box(2.4, .8, .10, wh, (x, y - .05, 4.75)); box(1.3, .34, .07, wh, (x, y - .34, 2.96)); toranline = swagline((x - .72, y - .30, 2.56), (x + .72, y - .30, 2.56), .22); along(toranline, ["genda", "gold"], .11, .55, .02, 4)
            for j in range(8): o = slab("petal", [(x - 1.05 + j * .3 + .13 * math.sin(a), 4.85 + .18 - .20 * math.cos(a)) for a in [t / 16 * TAU for t in range(16)]], [], .10, wh, .02); o.location = (0, y, 0)
            box(1.34, .05, .05, wh, (x, y - .50, 3.32)); [setattr(lathe([(.02, 0), (.035, .10), (.018, .22), (.026, .30)], wh, 10, sub=0), "location", (x - .6 + .2 * j, y - .50, 3.03)) for j in range(7)]; (group(chhatri(.42, wh, wh, B, .85), (x, y + .5, 4.86)) if i % 2 == 1 else None)
        if wide:
            for x, h, r in ((4.9, 3.2, 1.0), (9.7, 3.5, 1.15)): tree((s * x, -1.5, 0), h, r, blossom=["magenta", "blush"] if x < 6 else ["white", "blush"], n=1900)
            for x in (3.7, 6.1, 7.3, 8.5, 10.9): kalash((s * x, -.9, 0), .42)
            box(8.2, .9, .20, wh, (s * 7.7, -2.35, 0)); n = 420
            for i in range(n): x = 3.7 + 8.0 * i / n; k = ["blush", "coral", "ivory", "gold", "rose"][int(x * 2.1) % 5]; put(k, (s * x, -2.35 + R.uniform(-.38, .38), .26 + R.uniform(0, .1)), .2 * R.uniform(.8, 1.25), (R.uniform(-.4, .4), -.9, 1)); (leafs((s * x, -2.4, .2), .19, (0, -.4, 1), 1) if i % 2 else None)
    # ground: broad steps, a carpet, lamps on either side
    fl = painted("gfl", "#f6e2c4", "#d08a72", "floor", "xy", (1.5, 1.5), rough=.3, bump=.06, coat=.25); box(40, 5.2, .02, fl, (0, -2.95, -.02), 0); box(4.6, .75, .10, wh, (0, -.62, 0)); box(4.0, .45, .10, wh, (0, -.50, .10)); box(op, .56, .02, wh, (0, -.05, .19), 0); box(1.7, 4.4, .012, painted("gwr", "#a8283e", "#f0c878", "silk", "xy", (.5, .5), gold=True, rough=.85), (0, -3.2, .0), 0)
    for s in (-1, 1):
        for i in range(3): diya((s * (1.05 + .36 * i), -1.12, .10), .10, 1.2)
        samai((s * 1.22, -.86, .10), 1.05, 0)
    strewn(340, (-2.6, 2.6, -5.2, -.9), ["blush", "coral", "ivory", "rose"], .05)
    sky("#7fb4cc", "#ffdca6", .95, "#cfe0dc"); lamp("SUN", (-6.5, -7, 7.5), 4.6, "#ffdca8", .02, (0, 0, 1)); lamp("AREA", (4, -9, 4), 420, "#ffe6c8", 4, (0, 0, 2))

def passage_line():
    """The outline of archPath() in src/lib/journey.ts, half the opening being 1 m: the page cuts the next scene to exactly this shape."""
    spring = 3.122 - 1.15; head = [(-1, 0), (-.9, .42), (-.62, .74), (-.27, .95), (0, 1.15)]; pts = head + [(-a, b) for a, b in reversed(head[:-1])]; out = [(-1., 0.)]
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        c = math.hypot(x1 - x0, y1 - y0); r = c * .56; mx, my = (x0 + x1) / 2, (y0 + y1) / 2; nx, ny = -(y1 - y0) / c, (x1 - x0) / c; d = math.sqrt(r * r - c * c / 4); cx, cy = mx - nx * d, my - ny * d; a0 = math.atan2(y0 - cy, x0 - cx); a1 = math.atan2(y1 - cy, x1 - cx)
        while a1 > a0: a1 -= TAU
        out += [(cx + r * math.cos(a0 + (a1 - a0) * t / 10), spring + cy + r * math.sin(a0 + (a1 - a0) * t / 10)) for t in range(10)]
    return out + [(1., spring), (1., 0.)]

def passage():
    """The free-standing arch one walks through from scene to scene. The picture is 4 m wide and 4.704 m high, its floor .064 m above the lower edge."""
    line = passage_line(); st = stone("pst", "#f6dcb4", "#ecc596", .6, .3, 2.4); wh = stone("pwh", "#fff6e6", "#efdcc0", .5, .2, 2); fr = painted("pfr", "#f8e2ba", "#d79a2e", "frieze", "xz", (1.0, .25), (0, .3), gold=True, rough=.5); pl = painted("ppl", "#fdf0d8", "#c9574a", "plant", "xz", (.56, 1.12), (.5, 0), rough=.6, paint2="#e58f6f")
    slab("wall", [(-1.56, 0), *line, (1.56, 0), (1.56, 3.60), (-1.56, 3.60)], [], .36, st); p = slab("panel", [(-1.40, 0), *[(x * 1.035, z * 1.012) for x, z in line], (1.40, 0), (1.40, 3.50), (-1.40, 3.50)], [], .04, pl); p.location = (0, -.19, 0); rim(line, B, .030, -.21); rim([(x * 1.12, z * 1.03) for x, z in line], B, .011, -.22); rim([(-1.40, 0), (-1.40, 3.5), (1.40, 3.5), (1.40, 0)], B, .016, -.21)
    box(3.36, .62, .07, wh, (0, -.05, 3.60)); q = slab("fr", [(-1.60, 3.67), (1.60, 3.67), (1.60, 3.90), (-1.60, 3.90)], [], .44, fr); box(3.40, .64, .06, wh, (0, -.05, 3.90))
    for i in range(11): x = -1.05 + i * .21; o = slab("petal", [(x + .092 * math.sin(a), 3.95 + .13 - .15 * math.cos(a)) for a in [t / 16 * TAU for t in range(16)]], [], .08, wh, .015); o.location = (0, -.05, 0)
    for s in (-1, 1):
        group(chhatri(.17, wh, wh, B, .30), (s * 1.42, -.05, 3.96), 0, .78); group(pillar(3.55, .085, wh, B), (s * 1.52, -.28, .02)); box(.34, .34, .06, wh, (s * 1.52, -.26, 0))
        bunch((s * 1.06, -.34, 2.72), .25, ["coral", "blush", "ivory", "genda", "rose"], .135, 44, (s * .1, -1, .15), 14)
        for i, (dx, l) in enumerate(((-.12, .62), (0, 1.02), (.12, .80), (.22, .50))): hang((s * (1.10 + dx), -.32, 2.60), l, [["genda", "gold"], ["ivory", "coral"], ["coral", "blush"], ["genda", "gold"]][i], .078)
        along([(s * (1.36 * t / 14), -.34, 3.56 - .17 * math.sin(PI * t / 14)) for t in range(15)], ["genda", "gold", "coral"], .10, .55, .02, 4); hang((s * 1.36, -.36, 3.56), .58, ["genda", "ivory"], .09); lantern((s * 1.52, -.55, 1.78), .20, 3); diya((s * 1.24, -.42, .0), .07, .8); samai((s * 1.24, -.30, 0), .78, 0)
    bunch((0, -.36, 3.42), .15, ["rose", "blush", "ivory"], .11, 18, (0, -1, .1), 8); garlanded([(x * 1.02, z * 1.008) for x, z in line[1:-1]], ["coral", "ivory", "genda", "blush", "genda"], .125, -.25, 2)
    sky("#9cc4d6", "#ffe0b0", .95, "#dbe4de"); lamp("SUN", (-6.5, -7, 7.5), 4.4, "#ffdca8", .02, (0, 0, 1)); lamp("AREA", (3, -7, 3), 240, "#ffe6c8", 3, (0, 0, 2))

cam = bpy.data.cameras.new("cam"); co = link(bpy.data.objects.new("cam", cam)); S_.camera = co; cam.sensor_fit = "VERTICAL"; cam.clip_end = 200; co.rotation_euler = (PI / 2, 0, 0)
if SHAPE == "door": W, H = leaf(); cam.type = "ORTHO"; cam.ortho_scale = H; co.location = (W / 2, -6, H / 2); ratio = 770 / 2200
elif SHAPE == "portal": passage(); high = 4.704; ratio = 4 / 4.704; co.location = (0, -12, 1.7); cam.angle_y = 2 * math.atan(high / 24); cam.shift_y = ((high / 2 - .064) - 1.7) / high; S_.render.film_transparent = True
else:
    wide = SHAPE == "wide"; palace_front(wide); high = 8.584 if wide else 10; ratio = 2.9 if wide else .5; co.location = (0, -16, 3.2); cam.angle_y = 2 * math.atan(high / 32); cam.shift_y = ((high / 2 - .74) - 3.2) / high; S_.render.film_transparent = True
r = S_.render; r.resolution_y = PX; r.resolution_x = round(PX * ratio); r.resolution_percentage = 100; r.image_settings.file_format = "PNG"; r.image_settings.color_mode = "RGBA"; S_.view_settings.view_transform = DAY["look"]; S_.view_settings.exposure = -.5
r.engine = "CYCLES"; c = S_.cycles; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = .045; c.adaptive_min_samples = 12; c.use_denoising = True; c.max_bounces = 6; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.transmission_bounces = 4; c.sample_clamp_indirect = 6
r.filepath = f"{A[1]}/gate-{SHAPE}.png"; bpy.ops.render.render(write_still=True); print("GATE_DONE", SHAPE)
