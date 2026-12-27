"""
The walk through the courtyard, filmed along the camera path in src/config/flights.json, so that the page's figures and its door still fit.
  blender -b --factory-startup -P scripts/blender/walk.py -- <stencils> <out folder> <tall|wide> <height> <samples> [first,last,step] [cycles|eevee]
Film space (x to the right, y up, z towards the guest) becomes Blender space (x, -z, y).
"""
import sys, os, math, json, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
A = sys.argv[sys.argv.index("--") + 1:]; sys.argv = sys.argv[:sys.argv.index("--")] + ["--", A[0], A[1], "none", A[2]]
import kit, rooms; from kit import *; from rooms import palace, DAY, garlanded
TEXD, OUT, SHAPE, PX, SPP = A[0], A[1], A[2], int(A[3]), int(A[4]); PART = [int(v) for v in A[5].split(",")] if len(A) > 5 else None; ENGINE = A[6] if len(A) > 6 else "cycles"
B = kit.BRASS; k = 2.62 / 1.9; m = stone("cm", "#fffaf0", "#e8dcc6", .28, .08, 1.6, .3)
sky("#8fc3e6", "#fff0d4", 1.0, "#e2edf2"); st = palace(9.28, "#f3dcb8", "#dc9f86", "#d9a441", "#fffaf0", B, scale=k)
box(34, 40, .02, painted("cf", "#f8ebd4", "#d8a488", "floor", "xy", (1.7, 1.7), rough=.32, bump=.06, coat=.2), (0, -2, -.02), 0); box(2.0, 16, .012, painted("wr", "#a8283e", "#f0c878", "silk", "xy", (.6, .6), gold=True, rough=.85), (0, -8.6, 0), 0)
for s in (-1, 1): # the wings on both sides, arcade below and windows above
    for i in range(10):
        y = 7.6 - i * 2.9; x = s * 7.4; q = wall_arch(2.9, 3.6, 1.8, 1.7, .9, st, .4, 7); q.rotation_euler = (0, 0, PI / 2); q.location = (x, y, 0); q = wall_arch(2.9, 2.7, 1.2, 1.1, .6, st, .4, 7); q.rotation_euler = (0, 0, PI / 2); q.location = (x, y, 3.66); box(.9, 2.9, .12, m, (x - s * .25, y, 3.58)); w = painted("wback", "#c98a62", "#f0cf9a", "plant", "yz", (1.1, 2.2), (.5, 0)); box(.1, 2.9, 3.5, w, (x + s * 1.8, y, 0)); box(.1, 2.9, 2.6, plain("dk", "#5a2c1a", .8), (x + s * .9, y, 3.7)); lantern((x - s * .1, y + 1.45, 2.5), .36, 0)
        along([(x - s * .34, y - 1.4 + 2.8 * t / 22, 3.50 - .30 * math.sin(PI * t / 22)) for t in range(23)], ["coral", "ivory", "genda", "blush"], .15, .56, .02, 5)
        if i % 3 == 1: [setattr(o, "location", (o.location.x + x, o.location.y + y, o.location.z + 6.4)) for o in chhatri(.62, m, m, B, 1.2)]
# the entrance hall behind the open doors has walls and a ceiling of its own: the walk looks in from the side
hw = painted("hside", "#d9a06c", "#fff0cf", "plant", "yz", (.9 * k, 1.9 * k), (.5, 0))
for s in (-1, 1): box(.12, 4.3, 4 * k, hw, (s * 1.62 * k, 9.28 + 2.35, 0), 0)
box(3.4 * k, 4.3, .12, m, (0, 9.28 + 2.35, 3.0 * k), 0)
# beds of flowers along the path, wide enough for the camera to pass on the left of the fountain
FB = [(2.0, 4.6, -14.0, -4.6), (3.3, 6.0, -3.2, 3.6), (2.3, 5.2, 4.7, 8.2)]
for x0, x1, y0, y1 in FB:
    for s in (-1, 1):
        box(x1 - x0 + .2, y1 - y0 + .2, .20, m, (s * (x0 + x1) / 2, (y0 + y1) / 2, 0)); n = int((x1 - x0) * (y1 - y0) * 62)
        for i in range(n): x = R.uniform(x0, x1); y = R.uniform(y0, y1); c = ["blush", "coral", "ivory", "gold", "rose", "white"][int((x - x0) * 2.4 + (y - y0) * .55) % 6]; put(c, (s * x, y, .27 + R.uniform(0, .10)), .19 * R.uniform(.8, 1.25), (R.uniform(-.4, .4), -.75, 1)); (leafs((s * x, y, .22), .19, (0, -.4, 1), 1) if i % 2 else None)
for s in (-1, 1):
    for y, h in ((-8.8, 2.9), (.2, 3.1), (6.4, 3.0)): tree((s * (3.9 if y < 0 else 4.9), y, .1), h, 1.05, blossom=["magenta", "blush"] if y < 1 else ["white", "blush"], n=1300)
    kalash((s * 1.75, 7.5, 0), .55); samai((s * 1.25, 8.2, 0), 1.35, 0); bunch((s * 1.62, 8.95, 1.0), .34, ["blush", "coral", "ivory", "rose"], .18, 40, (0, -1, .2), 14); bunch((s * 1.62, 8.95, 3.5), .40, ["coral", "blush", "ivory", "white"], .19, 46, (0, -1, .1), 16)
garlanded([(x, z) for x, z in arch_line(2.62, 1.75 * k, 1.0 * k)[2:-2]], ["coral", "ivory", "blush", "genda"], .17, 8.86, 2)
for r, z, h in ((1.35, 0, .55), (.78, 1.15, .28), (.42, 1.95, .18)): lathe([(0, z + h * .3), (r * .5, z + h * .2), (r * .94, z + h * .7), (r, z + h), (r * 1.06, z + h * 1.05), (r * 1.06, z + h * .92), (r * .9, z + h * .3), (r * .35, z), (0, z)], m, 96, 16, .03).location = (0, .6, 0)
lathe([(.30, 0), (.16, .5), (.20, 1.1), (.10, 1.6), (.14, 2.05), (.06, 2.45), (.10, 2.6), (0, 2.75)], m, 40).location = (0, .6, 0); wt = Mat("water").set(Base_Color=lin("#dff4ff"), Roughness=.03, Transmission_Weight=.95, IOR=1.33)
for r, z in ((1.28, .50), (.73, 1.41), (.39, 2.11)): lathe([(0, z), (r, z)], wt, 64, sub=0).location = (0, .6, 0)
for r0, z0, z1 in ((.80, 1.44, .50), (.44, 2.13, 1.41)):
    for i in range(44):
        a = i / 44 * TAU; q = bpy.data.curves.new("w", "CURVE"); q.dimensions = "3D"; q.bevel_depth = .007; sp = q.splines.new("POLY"); sp.points.add(9)
        for t, p in enumerate(sp.points): p.co = ((r0 + .22 * t / 9) * math.cos(a), .6 + (r0 + .22 * t / 9) * math.sin(a), z0 - (z0 - z1) * (t / 9) ** 1.8, 1)
        q.materials.append(wt.m); link(bpy.data.objects.new("w", q))
for i in range(26): a = i / 26 * TAU; put(["blush", "white", "coral"][i % 3], (1.5 * math.cos(a), .6 + 1.5 * math.sin(a), .10), .2, (.6 * math.cos(a), .6 * math.sin(a), 1))
strewn(420, (-2, 2, -14, 9), ["blush", "coral", "ivory", "rose"], .05); lamp("SUN", (-6.5, -5.5, 8), 4.9, "#ffe6be", .02, (0, 2, .4)); lamp("AREA", (3, -14, 5), 260, "#fff0dc", 5, (0, 0, 1))
S_ = bpy.context.scene; F = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../src/config/flights.json")))["arrival"]; tall = SHAPE == "tall"; ratio = F["tall" if tall else "wide"]; S_.render.resolution_y = PX; S_.render.resolution_x = round(PX * ratio / 2) * 2; S_.render.resolution_percentage = 100; S_.render.image_settings.file_format = "PNG"; S_.view_settings.view_transform = DAY["look"]; S_.view_settings.exposure = DAY["exposure"]
if ENGINE == "eevee":
    S_.render.engine = "BLENDER_EEVEE"
    for a, v in dict(taa_render_samples=SPP, use_raytracing=True, use_shadows=True, use_fast_gi=True).items():
        if hasattr(S_.eevee, a): setattr(S_.eevee, a, v)
else: S_.render.engine = "CYCLES"; c = S_.cycles; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = .06; c.adaptive_min_samples = 8; c.use_denoising = True; c.max_bounces = 5; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 4; c.sample_clamp_indirect = 5; S_.render.use_persistent_data = True
cam = bpy.data.cameras.new("cam"); co = link(bpy.data.objects.new("cam", cam)); S_.camera = co; cam.sensor_fit = "VERTICAL"; cam.clip_end = 300; a0, a1, step = PART or (0, len(F["at"]) - 1, 1)
for i in range(a0, a1 + 1, step):
    f = f"{OUT}/{SHAPE}-{i:03d}.png"
    if os.path.exists(f): continue
    still = i in (0, len(F["at"]) - 1); S_.render.resolution_percentage = 100 if still else 70 # what stands still on the page is painted in full; in motion a smaller picture looks the same
    if ENGINE != "eevee": S_.cycles.samples = SPP if still else max(8, round(SPP * .7)); S_.cycles.adaptive_threshold = .06 if still else .09
    ex, ey, ez, lx, ly, lz, zw, zt = F["cam"][i]; z = zt if tall else zw; dx, dy, dz = lx - ex, ly - ey, lz - ez; co.location = (ex, -ez, ey); co.rotation_euler = (PI / 2, 0, math.atan2(-dx, -dz)); cam.angle_y = 2 * math.atan(z); cam.shift_y = dy / math.hypot(dx, dz) / (2 * z); t = time.time(); S_.render.filepath = f; bpy.ops.render.render(write_still=True); print("FRAME", SHAPE, i, round(time.time() - t, 1), flush=True)
print("WALK_DONE", SHAPE)
