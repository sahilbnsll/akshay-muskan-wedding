"""
The rooms of the ceremonies, each with a light of its own.
  blender -b --factory-startup -P scripts/blender/rooms.py -- <folder with the stencils> <out folder> <room> <tall|wide> [height in pixels] [samples]
"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit; from kit import *
A = sys.argv[sys.argv.index("--") + 1:]; TEXD, OUT, ROOM, SHAPE = A[:4]; PX = int(A[4]) if len(A) > 4 else 600; SPP = int(A[5]) if len(A) > 5 else 40; WIDE = SHAPE == "wide"
kit.begin(TEXD); B = kit.BRASS; HALF = 2.6 if WIDE else 1.0   # half of what can be seen where the couple stands

def lattice(name, c, power):
    """A lit window behind a pierced stone screen."""
    m = Mat(name); m.set(Base_Color=lin("#5a2a16"), Roughness=.8, Emission_Color=lin(c)); i = m.n("ShaderNodeTexImage", image=kit.image("jali")); m.l(m.where("xz", (.17, .17)), i.inputs[0]); g = m.n("ShaderNodeMapRange"); g.inputs[3].default_value = power; g.inputs[4].default_value = .05; m.l(i.outputs[0], g.inputs[0]); m.l(g.outputs[0], m.b.inputs["Emission Strength"]); return m

DAY = dict(look="Khronos PBR Neutral", exposure=-.55, contrast="None"); NIGHT = dict(look="Khronos PBR Neutral", exposure=.1, contrast="None")

def gate_of(y, k, night):
    """Two carved doors, standing open on a lamplit hall."""
    wood = painted("door" + str(y), "#7a3d1a", "#e2ae4c", "silk", "xz", (.42 * k, .42 * k), gold=True, rough=.45); inner = painted("hall" + str(y), "#6b2a1c" if night else "#d9a06c", "#d79a48" if night else "#fff0cf", "plant", "xz", (.9 * k, 1.9 * k), (.5, 0), gold=night); box(3.2 * k, .1, 4 * k, inner, (0, y + 4.2, 0)); box(3.2 * k, 4, .02, painted("halld" + str(y), "#a5283a", "#e8bd66", "silk", "xy", (.6, .6), gold=True), (0, y + 2.3, .005))
    for s in (-1, 1):
        d = box(.94 * k, .09, 2.75 * k, wood, (0, 0, 0)); d.rotation_euler = (0, 0, s * 1.12); d.location = (s * .93 * k + s * .02 - s * .20 * k, y + .62, 0)
        for z in (.55, 1.25, 1.95): o = lathe([(0, 0), (.13 * k, .01), (.15 * k, .03), (.08 * k, .05), (.03 * k, .09), (0, .10)], kit.BRASS, 24, sub=0); o.rotation_euler = (PI / 2, 0, s * 1.12); o.location = (s * .60 * k, y + .47, z * k)
    chandelier((0, y + 2.4, 2.35 * k), .42 * k, 2, 0); lamp("POINT", (0, y + 2.0, 2.0 * k), 90 if night else 170, "#ffb066" if night else "#ffe2b8", .3)

def front(y, k, white, wall, lit):
    """What makes a palace front rich: a balcony on brackets over the gate, niches with little arches, cornices that throw a shadow."""
    b = kit.BRASS; g = plain("shade" + str(y), "#4a2216", .8)
    for z in (3.02, 5.08): q = slab("cornice", [(-1.92 * k, z * k), (1.92 * k, z * k), (2.0 * k, (z + .07) * k), (2.0 * k, (z + .11) * k), (-2.0 * k, (z + .11) * k), (-2.0 * k, (z + .07) * k)], [], .8, white); q.location = (0, y - .04, 0)
    box(1.72 * k, .62 * k, .09 * k, white, (0, y - .48 * k, 3.18 * k))
    for i in range(5): o = lathe([(.02 * k, 0), (.06 * k, .06 * k), (.05 * k, .16 * k), (.10 * k, .28 * k)], white, 12, sub=0); o.location = (-.68 * k + .34 * k * i, y - .34 * k, 2.90 * k)
    for s in (-1, 1):
        for d in (0, 1): lathe([(.055 * k, 0), (.045 * k, .1 * k), (.035 * k, .75 * k), (.06 * k, .98 * k)], white, 16, sub=0).location = (s * .70 * k, y - (.70 - .44 * d) * k, 3.27 * k)
        for i in range(4): lathe([(.028 * k, 0), (.04 * k, .10 * k), (.022 * k, .22 * k), (.03 * k, .26 * k)], white, 10, sub=0).location = (s * (.12 + .18 * i) * k, y - .74 * k, 3.27 * k) if i < 3 else (s * .70 * k, y - .52 * k, 3.27 * k)
    box(1.56 * k, .05 * k, .05 * k, white, (0, y - .74 * k, 3.53 * k)); c = wall_arch(1.5 * k, 1.06 * k, 1.16 * k, .52 * k, .34 * k, white, .06, 7); c.location = (0, y - .70 * k, 3.27 * k); d = dome(.62 * k, white, b, 16, .72); [setattr(o, "location", (0, y - .48 * k, 4.42 * k)) for o in d]; box(1.66 * k, .74 * k, .08 * k, white, (0, y - .48 * k, 4.33 * k)); box(1.1 * k, .05, .95 * k, lit, (0, y - .30 * k, 3.27 * k))
    for s in (-1, 1):
        for z, h in ((3.30, 1.30), (.62, 1.35)):
            line = [(a + s * 1.36 * k, q + z * k) for a, q in arch_line(.50 * k, h * .52 * k, .26 * k, 5)]; n = slab("niche", line, [], .02, lit if z > 1 else g); n.location = (0, y - .275, 0); rim(line, white, .026 * k, y - .28); box(.66 * k, .16 * k, .05 * k, white, (s * 1.36 * k, y - .30, (z - .06) * k))

def palace(y, wallc, paint, trim, white, gold, lit=0., win="#ff9a3a", scale=1.):
    """A palace front across the back: a great gate, windows, balconies and domes."""
    st = stone("front" + str(y), wallc, None, .6, .3, 2.2); fr = painted("band" + str(y), wallc, trim, "frieze", "xz", (1.6 * scale, .4 * scale), gold=True, rough=.5); wh = stone("white" + str(y), white, None, .5); parts = []
    w = lattice("window", win, lit) if lit else plain("dark", "#3a1a12", .7); k = scale
    c = wall_arch(3.6 * k, 5.2 * k, 1.9 * k, 1.75 * k, 1.0 * k, st, .5); c.location = (0, y, 0); q = slab("top", [(-1.9 * k, 5.15 * k), (1.9 * k, 5.15 * k), (1.9 * k, 5.55 * k), (-1.9 * k, 5.55 * k)], [], .62, fr); q.location = (0, y, 0); rm = rim(arch_line(1.9 * k, 1.75 * k, 1.0 * k), B, .03 * k, y - .27); gate_of(y, k, bool(lit)); front(y, k, wh, st, w)
    for s in (-1, 1):
        for i in range(5 if WIDE else 3):
            x = s * (1.8 + 1.15 + i * 2.3) * k; o = wall_arch(2.3 * k, 2.5 * k, 1.1 * k, 1.05 * k, .6 * k, st, .4, 7); o.location = (x, y + .1, 0); rim([(a + x, b) for a, b in arch_line(1.1 * k, 1.05 * k, .6 * k, 7)], B, .02 * k, y - .12); box(1.3 * k, .1, 1.9 * k, w, (x, y + .45, 0)); z = slab("fr", [(x - 1.15 * k, 2.48 * k), (x + 1.15 * k, 2.48 * k), (x + 1.15 * k, 2.86 * k), (x - 1.15 * k, 2.86 * k)], [], .5, fr); z.location = (0, y + .1, 0)
            o = wall_arch(2.3 * k, 1.7 * k, .8 * k, .7 * k, .42 * k, st, .4, 7); o.location = (x, y + .1, 2.84 * k); box(.9 * k, .1, 1.2 * k, w, (x, y + .45, 2.86 * k)); box(2.36 * k, .8, .10 * k, wh, (x, y + .05, 4.54 * k))
            if i % 2 == 0: group(chhatri(.5 * k, wh, wh, B, 1.0 * k), (x, y + .5, 4.7 * k))
        group(chhatri(.42 * k, wh, wh, B, .9 * k), (s * 1.5 * k, y + .3, 5.65 * k))
    d = dome(1.25 * k, wh, B); [setattr(o, "location", (0, y + 1.6, 6.2 * k)) for o in d]; lathe([(1.3 * k, 5.2 * k), (1.36 * k, 6.1 * k), (1.3 * k, 6.22 * k)], wh, 48).location = (0, y + 1.6, 0)
    return st

def garlanded(line, kinds, d=.085, y=0., deep=2):
    """An arch line covered in flowers, several rows deep."""
    for i in range(deep): along([(x * (1 + .03 * i), y - .03 * i, z + .04 * i) for x, z in line], kinds, d * (1 + .12 * i), .52, d * .35, 5 if i == 0 else 0)

def phera():
    sky("#0b1030", "#3a1a3c", .9, "#241a4a"); palace(15, "#b5613a", "#f0c98a", "#e0a53c", "#e9c9a0", B, 2.4)
    fl = painted("floor", "#7a1a20", "#e3b45a", "floor", "xy", (1.3, 1.3), gold=True, rough=.30, bump=.25, coat=.5); box(16, 20, .02, fl, (0, 4, -.02), 0); box(3.5 if WIDE else 3.0, 3.3, .12, painted("step", "#8c1c24", "#efc26a", "frieze", "xz", (.6, .15), (0, .2), True), (0, 1.75, 0)); 
    # the mandap: four carved pillars in red and gold, roses and jasmine wound round them, a canopy of silk
    red = painted("pil", "#7d1420", "#efc068", "silk", "xz", (.30, .30), gold=True, rough=.42); a = 1.45 if WIDE else .97
    for sx in (-1, 1):
        for y in (.55, 2.9):
            for o in pillar(3.0, .115, red, B): o.location = (sx * a, y, 0)
            pts = [(sx * a + .165 * math.cos(t * .5), y + .165 * math.sin(t * .5), .55 + t * .0385) for t in range(60)]; along(pts, ["rose", "ivory", "rose", "blush"], .10, .5, .02, 6); bunch((sx * a, y - .1, 2.78), .26, ["rose", "blush", "ivory", "coral"], .13, 30, (0, -1, .1)); bunch((sx * a, y - .12, .30), .21, ["rose", "ivory", "blush"], .12, 22, (0, -1, .5))
    top = slab("canopy", [(-a - .3, 2.98), (a + .3, 2.98), (a + .3, 3.32), (-a - .3, 3.32)], [], .1, painted("can", "#8a1420", "#f2c46a", "frieze", "xz", (.9, .30), (0, .05), True)); top.location = (0, .45, 0); cream = silk("cream", "#f6dcb0", "silk", see=.35); deepred = silk("deepred", "#9c1526", "silk", see=.3)
    for i in range(3): swag((-a + 2 * a * i / 3, .42, 3.0), (-a + 2 * a * (i + 1) / 3, .42, 3.0), .20, deepred if i % 2 else cream, .30, 5, i)
    for sx in (-1, 1): o = curtain(.62, 2.95, cream, 7, .40, .40, sx, .05, sx + 3); o.location = (sx * (a - .30), .62, .04); o2 = curtain(.5, 2.95, deepred, 6, .40, .45, sx, .05, sx + 8); o2.location = (sx * (a - .20), 2.95, .04)
    garlanded([(-a + 2 * a * t / 20, 2.99 - .16 * math.sin(PI * t / 20 * 3) ** 2) for t in range(21)], ["rose", "ivory", "blush", "rose"], .105, .36, 3)
    for i in range(13): x = -a + .12 + (2 * a - .24) * i / 12; hang((x, .40, 2.90), .28 + .30 * abs(math.sin(i * 1.9)), ["ivory", "rose"] if i % 2 else ["white", "white", "gold"], .052)
    chandelier((0, 1.7, 2.35), .34, 2, 26)
    # light: diyas and tall lamps from below, lamps behind, one warm lamp from the front left, the blue of the evening above
    n = 12 if WIDE else 6
    for i in range(n): x = (-HALF + .15) + (2 * HALF - .3) * i / (n - 1); (diya((x, -.55 - .10 * (i % 2), .0), .055, 1.4) if abs(x) > .55 else None)
    for sx in (-1, 1):
        for k in range(5 if WIDE else 3): lantern((sx * (a + .18 + .40 * k), .10 + .35 * k, 0), .30 - .03 * (k % 2), 7)
        samai((sx * (a - .20), -.10, 0), .92, 6); thali_of_diyas((sx * (a + .10), -.34, 0), .13, 6, 2)
        for k in range(7): lantern((sx * (1.5 + .9 * (k % 2)), 3.8 + k * .8, 0), .42, 10)
        lights_on(swagline((sx * .9, 8.6, 5.0), (sx * 5.2, 7.6, 4.2), .5), .16, .022); lights_on(swagline((sx * .2, 6.5, 4.6), (sx * 4.6, 5.0, 3.9), .55), .15, .018)
    strewn(420 if WIDE else 260, (-HALF - .4, HALF + .4, -1.1, 3.2), ["rose", "blush", "ivory"]); lamp("AREA", (-2.6, -3.2, 3.6), 120, "#ffd0a0", 1.6, (0, .5, 1.0)); lamp("AREA", (2.4, 3.6, 3.2), 150, "#ff9d5a", 1.4, (0, .6, 1.2)); lamp("AREA", (0, 2.0, 5.5), 60, "#8a9cff", 4, (0, 1, 0)); lamp("AREA", (-3, 8, 9), 900, "#7f93ff", 7, (0, 15, 4)); lamp("AREA", (3.4, 6, .6), 160, "#ff9a4a", 3, (0, 15, 2))
    # close to the guest, out of focus
    for sx in (-1, 1): bunch((sx * (HALF * .60 + .05), -3.0, .62 if WIDE else .30), .20, ["rose", "blush", "ivory"], .12, 24, (0, -1, .5)); lantern((sx * (HALF * .60 - .22), -2.75, .30 if WIDE else .02), .26, 3)
    return NIGHT

def toran(a, y, z, kinds, leaf=True, d=.075, drop=.16, n=3):
    """A garland of flowers and mango leaves across a doorway."""
    for i in range(n):
        x0, x1 = -a + 2 * a * i / n, -a + 2 * a * (i + 1) / n; along(swagline((x0, y, z), (x1, y, z), drop), kinds, d, .56, d * .25, 4 if leaf else 0)
    for i in range(n + 1): hang((-a + 2 * a * i / n, y - .02, z + .02), .30, kinds[:2], d * .8)

def veranda(y, w, h, wallc, paint, trim, floorc, inlay, arch=1.9, coat=.45, beamc=None, gold=True):
    """A pillared hall front: three arches the couple stands before, and the floor under them."""
    st = painted("ver", wallc, paint, "plant", "xz", (.66, 1.32), (.5, 0), rough=.55); fr = painted("verb", beamc or wallc, trim, "frieze", "xz", (.9, .30), (0, .0), gold=gold, rough=.45); o = wall_arch(arch + .7, h, arch, h * .52, h * .30, st, .32); o.location = (0, y, 0); rim(arch_line(arch, h * .52, h * .30), kit.BRASS, .022, y - .17)
    for s in (-1, 1): q = wall_arch(1.6, h, 1.0, h * .48, h * .20, st, .32, 7); q.location = (s * (arch / 2 + .35 + .8), y, 0); rim([(a + s * (arch / 2 + 1.15), b) for a, b in arch_line(1.0, h * .48, h * .20, 7)], kit.BRASS, .018, y - .17); q = wall_arch(1.6, h, 1.0, h * .48, h * .20, st, .32, 7); q.location = (s * (arch / 2 + 2.75), y, 0)
    b = slab("beam", [(-w, h - .02), (w, h - .02), (w, h + .34), (-w, h + .34)], [], .46, fr); b.location = (0, y, 0); box(18, 22, .02, painted("vf", floorc, inlay, "floor", "xy", (1.15, 1.15), gold=False, rough=.24, bump=.1, coat=coat), (0, 5, -.02), 0); return st, fr

def lagan():
    """Early morning: ivory marble, pista and coral, the first sun through the arches."""
    sky("#a8cbe4", "#fff0d2", .95, "#efeee2"); palace(11, "#f0d9b8", "#c96a4a", "#d9a441", "#fffaf0", B)
    veranda(2.1, 6, 3.0, "#fbf0da", "#e2a48e", "#d6a03a", "#f6ead2", "#d99a80", 1.9 if WIDE else 1.75); pist = silk("pista", "#b9cf9c", "silk", see=.4); cor = silk("coral", "#f0967a", "silk", see=.4); a = .92 if not WIDE else 1.0
    for s in (-1, 1):
        o = curtain(.60, 2.75, pist, 7, .42, .42, s, .05, s + 2); o.location = (s * (a - .08), 1.80, .02); bunch((s * (a - .02), 1.70, 2.72), .24, ["coral", "ivory", "blush", "white"], .13, 30, (0, -1, .1)); bunch((s * (a + .02), 1.70, 1.16), .10, ["coral", "ivory"], .08, 12, (0, -1, 0), 4)
        kalash((s * (a - .10), .95, .34), .34); box(.46, .46, .34, painted("plinth", "#fbf0da", "#d6a03a", "frieze", "xz", (.46, .17), (0, 0), True), (s * (a - .10), .95, 0)); samai((s * (a - .02), .32, 0), .78, 2); bunch((s * (a + .16), .30, .10), .17, ["coral", "ivory", "white"], .11, 20, (0, -1, .7))
    swag((-a, 1.78, 2.86), (a, 1.78, 2.86), .26, cor, .42, 6); toran(a, 1.66, 2.80, ["genda", "ivory", "coral"], n=3 if not WIDE else 4); rangoli((0, .95, 0), .42, ["coral", "ivory", "genda", "white", "gold", "coral"]); strewn(180, (-HALF, HALF, -1, 2), ["coral", "ivory", "blush"])
    if WIDE:
        for s in (-1, 1): urli((s * 2.0, .7, 0), .34, ("coral", "ivory", "white"), 0); kalash((s * 2.45, 1.4, 0), .42)
    lamp("SUN", (-6, -5, 7), 4.6, "#ffe2b4", .03, (0, 1.5, .6)); lamp("AREA", (2.6, -3, 3), 70, "#ffe9d6", 2, (0, .4, 1)); lamp("AREA", (0, 4.5, 2.6), 90, "#fff0cf", 2, (0, 1, 1.2))
    for s in (-1, 1): bunch((s * (HALF * .60 + .06), -3.0, .62 if WIDE else .28), .19, ["coral", "ivory", "white"], .12, 22, (0, -1, .5))
    return DAY

def bhaat():
    """Afternoon under a striped tent: every colour at once, trunks of gifts, music about to start."""
    sky("#86bbdc", "#ffe6bc", .9, "#e6e6d6"); palace(12, "#e6a673", "#a8324a", "#e0a53c", "#fff3e0", B); box(18, 22, .02, painted("bf", "#d89a66", "#9c3a34", "floor", "xy", (1.3, 1.3), rough=.5), (0, 5, -.02), 0); a = 1.02 if not WIDE else 1.9
    cs = ["#d11a5b", "#f3a01c", "#12857f", "#f7e3b4", "#7a2f9c"]; ms = [silk("t%d" % i, c, "silk", see=.45) for i, c in enumerate(cs)]; n = 9 if not WIDE else 15; W = 2.7 if WIDE else 1.5
    for i in range(n):
        x0, x1 = -W + 2 * W * i / n, -W + 2 * W * (i + 1) / n
        def f(u, t, x0=x0, x1=x1): x = x0 + (x1 - x0) * u; y = .35 + 3.4 * t; return (x * (1 - .12 * t), y, 2.95 + .28 * math.sin(PI * t) * -1.2 + .10 * math.cos((x + W) / (2 * W) * PI * 2) - .02 * math.cos(u * TAU))
        cloth(f, 6, 40, ms[i % 5])
        def g(u, t, x0=x0, x1=x1): x = x0 + (x1 - x0) * u; return (x, .34 - .01 * t, 2.99 + .10 * math.cos((x + W) / (2 * W) * TAU) - t * (.17 + .13 * math.sin(PI * u)))
        cloth(g, 10, 4, ms[(i + 1) % 5]); o = put(["magenta", "gold", "violet"][i % 3], ((x0 + x1) / 2, .32, 2.67 + .10 * math.cos(((x0 + x1) / 2 + W) / (2 * W) * TAU)), .07)
    cp = painted("carpet", "#a81f42", "#f0c56a", "silk", "xy", (.6, .6), gold=True, rough=.8); box(1.7 if not WIDE else 2.6, 4, .012, cp, (0, 1.6, 0), 0)
    for s in (-1, 1):
        for y in (.42, 3.6): lathe([(.05, 0), (.05, 2.98)], painted("pole%d%d" % (s, y * 10), "#f3a01c", "#d11a5b", "silk", "xz", (.12, .12)), 24).location = (s * a, y, 0); along([(s * a + .075 * math.cos(t * .6), y + .075 * math.sin(t * .6), .3 + t * .045) for t in range(56)], ["magenta", "gold", "violet", "genda"], .075, .55, .01, 0)
        o = curtain(.42, 2.7, ms[0 if s < 0 else 2], 5, .42, .45, s, .05, s + 4); o.location = (s * (a - .06), .55, .05)
        bx = s * (.72 if not WIDE else 1.35); trunk((bx, 1.35, 0), .44, .30, .34, ms[1], .15 * s); trunk((bx + .03 * s, 1.35, .36), .34, .22, .26, ms[2], -.2 * s); trunk((bx - .02 * s, 1.33, .63), .24, .15, .19, ms[0], .3); trunk((bx - .30 * s, 1.05, 0), .28, .20, .24, ms[4], -.3 * s); dhol((s * (.80 if not WIDE else 1.7), .48, 0), .5 * s, .40); bunch((s * a, .30, 2.72), .22, ["magenta", "gold", "violet", "genda"], .12, 26, (0, -1, .1))
        for k in range(2 if not WIDE else 3): umbrella((s * (a + .55 + .8 * k), 4.6 + k, 0), .62, 2.0, ms[(k + (s > 0)) % 3], ms[3])
    for i in range(7 if not WIDE else 13): x = -a + 2 * a * i / (6 if not WIDE else 12); hang((x, .30, 2.62), .22 + .16 * (i % 3), ["magenta", "gold"] if i % 2 else ["violet", "genda", "ivory"], .058)
    lamp("SUN", (-5, -6, 7.5), 4.2, "#ffdcA6", .03, (0, 1.5, .8)); lamp("AREA", (2.4, -3, 2.6), 80, "#ffe3c4", 2, (0, .4, 1)); lamp("AREA", (0, 2.6, 2.4), 40, "#ffc89a", 2, (0, .8, 1)); strewn(260, (-HALF, HALF, -1, 3), ["magenta", "gold", "genda"])
    for s in (-1, 1): bunch((s * (HALF * .60 + .06), -3.0, .62 if WIDE else .28), .19, ["magenta", "gold", "violet"], .12, 22, (0, -1, .5))
    return DAY

def haldi():
    """Late morning, all sun: a wall of marigold strings, brass bowls full of flowers, yellow parasols."""
    sky("#a9cfe6", "#fff0c0", .95, "#f3efdc"); palace(12, "#f3d7a0", "#e08a1c", "#e0a53c", "#fffaf0", B); veranda(2.5, 6, 3.05, "#ffefc4", "#f3b548", "#d6a03a", "#fbe6b4", "#eab04a", 2.0 if WIDE else 1.8); a = .98 if not WIDE else 1.75; yel = silk("yel", "#ffd34a", "silk", see=.5); wht = silk("wh", "#fff7e2", None, see=.5)
    n = 15 if not WIDE else 27
    for i in range(n): x = -a + 2 * a * i / (n - 1); k = ["genda", "gold", "ivory", "gold"][i % 4]; hang((x, 1.95 + .04 * (i % 2), 2.72), 1.9 - .55 * math.cos(i / (n - 1) * PI * 2 - PI) - .15 * (i % 2), [k], .092, "leaf")
    along([(-a - .06 + (2 * a + .12) * t / 40, 1.88, 2.76) for t in range(41)], ["genda", "gold", "genda", "ivory"], .15, .5, .03, 3); along([(-a - .06 + (2 * a + .12) * t / 40, 1.92, 2.86) for t in range(41)], ["gold", "genda"], .14, .5, .03, 0)
    for s in (-1, 1):
        umbrella((s * (a + .02), 1.15, 0), .56, 2.0, yel, wht); urli((s * (.72 if not WIDE else 1.55), .62, 0), .30 if not WIDE else .42, ("genda", "gold", "ivory"), 0); bunch((s * a, 1.75, 2.74), .24, ["gold", "ivory", "genda", "white"], .14, 30, (0, -1, .1)); kalash((s * (a - .02), 1.55, 0), .36)
    for i, c in enumerate(["#e88a14", "#ffc21f", "#fff0c8", "#d9611a"]): bolster((-.60 + .40 * i, 1.62, .30), .36, .13, silk("b%d" % i, c, "silk", see=0))
    box(2.0 if not WIDE else 3.0, 1.1, .30, painted("dais", "#fff3d6", "#d6a03a", "frieze", "xz", (.8, .28), (0, .02), True), (0, 1.75, 0)); box(1.9 if not WIDE else 2.9, 1.0, .05, silk("mat", "#f7b51c", "silk", plane="xy", see=0), (0, 1.75, .30))
    strewn(420, (-HALF, HALF, -1, 2.6), ["genda", "gold", "ivory"]); lamp("SUN", (-4.5, -5, 8), 5.2, "#ffeabc", .025, (0, 1.2, .6)); lamp("AREA", (2.6, -3, 3), 70, "#fff0d0", 2, (0, .4, 1)); lamp("AREA", (0, 5, 3), 120, "#ffe39a", 2, (0, 1, 1.4))
    for s in (-1, 1): bunch((s * (HALF * .60 + .06), -3.0, .62 if WIDE else .28), .19, ["genda", "gold", "ivory"], .12, 22, (0, -1, .5))
    return DAY

def mehendi():
    """The garden at five o'clock: a swing under blossom, green silk, long light through leaves."""
    sky("#8fbcd0", "#ffe9b8", 1.0, "#dbe6cf"); palace(16, "#f0dcb8", "#7a9a5a", "#d6a03a", "#fffaf0", B, 0, scale=1.1); g = stone("lawn", "#6f9a3c", "#3f6b22", .9, .9, 6.); box(40, 40, .02, g, (0, 12, -.03), 0); path = painted("path", "#f3e6cc", "#7a9a5a", "floor", "xy", (.95, .95), rough=.4, coat=.2); box(2.6 if not WIDE else 4.2, 6, .02, path, (0, 1.6, -.01), 0)
    grass = [plain("gr%d" % i, c, .6) for i, c in enumerate(["#5f8f2f", "#8bb84a", "#47752a"])]
    for i in range(2600): x, y = R.uniform(-4.5, 4.5), R.uniform(3.2, 9); h = R.uniform(.05, .12); o = mesh("g", [(0, 0, 0), (.008, 0, 0), (.004 + R.uniform(-.03, .03), R.uniform(-.03, .03), h)], [(0, 1, 2)], grass[i % 3].m, False); o.location = (x, y, 0)
    a = .95 if not WIDE else 1.25; wood = painted("wood", "#f7ecd4", "#c99a3a", "silk", "xz", (.2, .2), gold=True, rough=.4); em = silk("em", "#0f6b4a", "silk", see=.3); pk = silk("pk", "#f3a9b6", "silk", see=.45); mint = silk("mint", "#bfe0c4", None, see=.5)
    for s in (-1, 1):
        for y in (1.1, 2.2): [setattr(o, "location", (s * a, y, 0)) for o in pillar(2.85, .075, wood, B)]
        o = curtain(.46, 2.7, em, 6, .42, .42, s, .05, s + 3); o.location = (s * (a - .12), 1.25, .03); o = curtain(.36, 2.7, pk, 5, .42, .45, s, .04, s + 5); o.location = (s * (a - .06), 2.0, .03); along([(s * a + .10 * math.cos(t * .55), 1.1 + .10 * math.sin(t * .55), .35 + t * .042) for t in range(56)], ["blush", "white", "ivory", "white"], .075, .55, .012, 4); bunch((s * a, .98, 2.72), .25, ["blush", "white", "ivory", "rose"], .13, 32, (0, -1, .1), 14); bunch((s * (a + .06), .92, .14), .19, ["blush", "white", "ivory"], .11, 22, (0, -1, .6), 12)
        tree((s * (2.5 if not WIDE else 3.7), 5.2, 0), 3.0, 1.35, blossom=["blush", "magenta"] if s < 0 else ["white", "blush"], n=2400); tree((s * (1.5 if not WIDE else 5.4), 8.4, 0), 3.8, 1.6, ("#3b7a2c", "#74a53c"), n=2000)
        lantern((s * (a - .28), .58, 0), .27, 1); urli((s * (a + .02 if not WIDE else 2.1), .36, 0), .22, ("white", "blush", "ivory"), 0)
    top = slab("ct", [(-a - .15, 2.78), (a + .15, 2.78), (a + .15, 3.02), (-a - .15, 3.02)], [], .1, painted("ctm", "#f7ecd4", "#c99a3a", "frieze", "xz", (.8, .22), (0, .1), True)); top.location = (0, 1.05, 0); swag((-a, 1.0, 2.82), (a, 1.0, 2.82), .24, mint, .34, 6); garlanded([(-a + 2 * a * t / 24, 2.83 - .10 * math.sin(PI * t / 24 * 3) ** 2) for t in range(25)], ["white", "blush", "ivory", "white"], .095, .92, 3)
    for i in range(11 if not WIDE else 15): x = -a + .1 + (2 * a - .2) * i / (10 if not WIDE else 14); hang((x, .95, 2.76), .22 + .26 * abs(math.cos(i * 1.3)), ["white"] if i % 2 else ["white", "white", "blush"], .048)
    seat = box(1.45, .62, .07, wood, (0, 1.75, .46)); box(1.38, .56, .10, silk("seat", "#0f6b4a", "silk", plane="xy", see=0), (0, 1.75, .53)); [bolster((s * .52, 1.80, .62), .30, .12, pk) for s in (-1, 1)]; [bolster((x, 1.92, .62), .34, .13, em) for x in (-.2, .2)]
    for s in (-1, 1): along([(s * .70, 1.75, .5 + t * .057) for t in range(41)], ["white", "ivory"], .05, .7, .004, 6)
    strewn(260, (-HALF, HALF, -1, 3), ["blush", "white"]); lamp("SUN", (5.5, 3.5, 4.2), 4.4, "#ffd493", .03, (0, .6, .7)); lamp("AREA", (-2.6, -3, 3), 110, "#fff1d8", 2, (0, .4, 1)); lamp("AREA", (2, -2.6, 2), 50, "#e9ffe0", 2, (0, .4, 1))
    for s in (-1, 1): bunch((s * (HALF * .60 + .06), -3.0, .62 if WIDE else .28), .19, ["blush", "white", "ivory"], .12, 22, (0, -1, .5), 14)
    return DAY

def baraat():
    """Night on the avenue: strings of bulbs, parasols, dhols, and the palace alight at the far end."""
    sky("#0a0d33", "#4a1c4a", .8, "#241552"); palace(12, "#b8683c", "#e9bd7c", "#e8b04a", "#ecd0ac", B, 2.6); fl = painted("bfl", "#5e2030", "#e0a94a", "floor", "xy", (1.4, 1.4), gold=True, rough=.32, coat=.4); box(18, 24, .02, fl, (0, 6, -.02), 0); box(1.8 if not WIDE else 2.8, 11, .012, painted("bc", "#a3142c", "#f0c15c", "silk", "xy", (.6, .6), gold=True, rough=.85), (0, 4.6, 0), 0); a = 1.0 if not WIDE else 1.9
    cols = [silk("u%d" % i, c, "silk", see=.4) for i, c in enumerate(["#d11a5b", "#f08a1a", "#7a1f6e", "#c9152c"])]; cr = silk("ucr", "#ffe6b0", None, see=.5)
    for s in (-1, 1):
        for k in range(5):
            y = 1.25 + k * 1.55; x = s * (a + (.16 if not WIDE else .2) * k * .55); lathe([(.10, 0), (.12, .04), (.045, .12), (.035, .3), (.03, 2.5), (.06, 2.54), (.03, 2.60)], B, 24).location = (x, y, 0); lantern((x, y, 2.58), .34, 12); along([(x + .055 * math.cos(t * .6), y + .055 * math.sin(t * .6), .3 + t * .045) for t in range(48)], ["genda", "rose", "gold"], .07, .55, .01, 5)
            if k < 4: x2 = s * (a + (.16 if not WIDE else .2) * (k + 1) * .55); lights_on(swagline((x, y, 2.5), (x2, y + 1.55, 2.5), .16), .11, .015); along(swagline((x, y, 2.42), (x2, y + 1.55, 2.42), .26), ["genda", "gold", "rose"], .085, .55, .01, 5)
            lights_on(swagline((x, y, 2.75), (-x if s < 0 else x, y, 2.75), .42), .10, .017) if s < 0 else None
        umbrella((s * (a - .10), .72, 0), .50, 1.86, cols[0 if s < 0 else 1], cr); umbrella((s * (a + .55), 2.1, 0), .62, 2.1, cols[2 if s < 0 else 3], cr); dhol((s * (a - .14 if not WIDE else a - .35), .22, 0), .55 * s, .42, "#8f1d2a" if s < 0 else "#b8431a"); bunch((s * (a + .08), .16, .12), .18, ["genda", "rose", "gold", "magenta"], .115, 22, (0, -1, .6))
        for k in range(6): diya((s * (.34 + .02 * k), -.55 + k * .75, 0), .05, .8)
    toran(a, 1.2, 2.44, ["genda", "rose", "gold"], n=3 if not WIDE else 5, d=.085, drop=.2); strewn(520, (-HALF, HALF, -1, 5), ["rose", "genda", "gold", "magenta"]); lamp("AREA", (-2.4, -3, 3.2), 120, "#ffd3a2", 1.6, (0, .4, 1)); lamp("AREA", (2.6, 3, 3.4), 150, "#ff9550", 1.6, (0, .5, 1.2)); lamp("AREA", (0, 3, 6), 70, "#8f94ff", 4, (0, 1, 0)); lamp("AREA", (-3, 5, .5), 210, "#ffb45e", 3, (-1, 11, 3)); lamp("AREA", (3, 5, .5), 210, "#ffb45e", 3, (1, 11, 3)); lamp("AREA", (0, 4, 10), 900, "#7f86ff", 8, (0, 11, 6))
    for s in (-1, 1): bunch((s * (HALF * .60 + .06), -3.0, .62 if WIDE else .28), .19, ["genda", "rose", "magenta"], .12, 22, (0, -1, .5))
    return NIGHT

def reception():
    """The ballroom: midnight blue and champagne, mirrors in the walls, three great chandeliers."""
    sky("#0a0c26", "#1a1638", .35); a = 1.05 if not WIDE else 2.0; wl = painted("rw", "#2b3678", "#e3c07c", "plant", "xz", (.72, 1.45), (.5, 0), gold=True, rough=.42); cr = painted("rc", "#36418a", "#eecb86", "frieze", "xz", (.9, .30), (0, 0), gold=True, rough=.4); marble = stone("rm", "#f4ead8", "#d8c6a8", .22, .1, 1.6, .5); mir = Mat("mirror").set(Base_Color=lin("#dfe6f2"), Metallic=1., Roughness=.05)
    box(18, 24, .02, painted("rf", "#1c2150", "#e6c684", "floor", "xy", (1.5, 1.5), gold=True, rough=.12, bump=.05, coat=.8), (0, 6, -.02), 0); box(18, 24, .1, painted("ceil", "#262c5e", "#e3c07c", "floor", "xy", (1.8, 1.8), gold=True, rough=.4), (0, 6, 4.9), 0)
    for k in range(5):
        y = 1.6 + k * 2.1
        for s in (-1, 1):
            for o in pillar(3.0, .13, marble, B): o.location = (s * (a + .12), y, 0)
            q = wall_arch(2.1, 4.9, 1.5, 2.2, .75, cr if k % 2 else wl, .2, 7); q.rotation_euler = (0, 0, PI / 2); q.location = (s * (a + 1.7), y + 1.05, 0); bunch((s * (a + .10), y - .13, 2.78), .22, ["blush", "ivory", "white"], .13, 26, (0, -1, .1)) if k < 3 else None
        o = wall_arch(2 * a + .5, 4.9, 2 * a - .02, 2.95, 1.15 if not WIDE else 1.35, cr, .24, 11 if WIDE else 9); o.location = (0, y, 0); rim(arch_line(2 * a - .02, 2.95, 1.15 if not WIDE else 1.35, 11 if WIDE else 9), B, .022, y - .13)
    for k, (y, r) in enumerate(((2.7, .46), (4.9, .5), (7.1, .5))): chandelier((0, y, 2.75 + .05 * k), r, 3, 60)
    back = slab("rb", [(-6, 0), (6, 0), (6, 4.9), (-6, 4.9)], [], .1, wl); back.location = (0, 12.2, 0); st = [(math.cos(PI * t / 30) * 1.25, 1.35 + math.sin(PI * t / 30) * 1.25) for t in range(31)]; along([(x, 11.6, z) for x, z in st], ["blush", "ivory", "rose"], .24, .5, .06, 3); lights_on([(x * .82, 11.5, 1.35 + (z - 1.35) * .82) for x, z in st], .10, .02); box(1.9 if not WIDE else 3.2, 11, .012, painted("rcpt", "#6b2338", "#e8c27a", "silk", "xy", (.6, .6), gold=True, rough=.85), (0, 5.4, 0), 0)
    ch = silk("champ", "#263078", "silk", see=.2); rs = silk("rs", "#e3c89c", "silk", see=.35)
    for s in (-1, 1):
        o = curtain(.58, 3.3, ch, 7, .40, .42, s, .05, s + 2); o.location = (s * (a - .22), 1.35, .02); o = curtain(.42, 3.3, rs, 5, .40, .46, s, .05, s + 6); o.location = (s * (a - .10), 1.75, .02); samai((s * (a - .30), .42, 0), 1.0, 5); bunch((s * (a - .02), .36, .22), .22, ["blush", "ivory", "white", "rose"], .13, 28, (0, -1, .5), 12); thali_of_diyas((s * (a - .42), -.20, 0), .12, 6, 1.5)
        for k in range(5): lantern((s * (a - .18), 2.4 + 1.5 * k, 0), .34, 6)
    strewn(260, (-HALF, HALF, -1, 4), ["blush", "ivory", "rose"]); lamp("AREA", (-2.4, -3, 3.2), 120, "#ffe0bc", 1.6, (0, .4, 1)); lamp("AREA", (2.4, 2.6, 3.4), 120, "#ffc58a", 1.6, (0, .5, 1.2)); lamp("AREA", (0, 5, 4.7), 110, "#ffe2b8", 3, (0, 5, 0)); lamp("AREA", (0, 9, 4.4), 160, "#8fa2ff", 3, (0, 12, 2))
    for s in (-1, 1): bunch((s * (HALF * .60 + .06), -3.0, .62 if WIDE else .28), .19, ["blush", "ivory", "white"], .12, 22, (0, -1, .5), 12)
    return NIGHT

def hall():
    """The welcome hall: a long row of marble arches, roses, and morning light falling in from one side."""
    sky("#bcd4e6", "#fff1d8", 1.0, "#f2ede0"); a = 1.08 if not WIDE else 2.0; m = stone("hm", "#fdf5e6", "#ecdcc2", .30, .08, 1.4, .35); w = painted("hw", "#fdf3e2", "#dcae9c", "plant", "xz", (.70, 1.4), (.5, 0), rough=.5); fr = painted("hf", "#fbf0da", "#d6a03a", "frieze", "xz", (.9, .30), gold=True, rough=.4)
    box(18, 26, .02, painted("hfl", "#fbf1df", "#cf9a86", "floor", "xy", (1.3, 1.3), rough=.16, bump=.04, coat=.7), (0, 7, -.02), 0); box(1.5 if not WIDE else 2.4, 13, .012, painted("hr", "#a3243c", "#f0c878", "silk", "xy", (.55, .55), gold=True, rough=.85), (0, 5.6, 0), 0)
    for k in range(6):
        y = 1.7 + k * 1.95
        for s in (-1, 1):
            [setattr(o, "location", (s * (a + .06), y, 0)) for o in pillar(2.75, .12, m, B)]; q = wall_arch(1.95, 4.4, 1.35, 2.0, .70, w, .2, 7); q.rotation_euler = (0, 0, PI / 2); q.location = (s * (a + 1.6), y + .97, 0)
            if k < 4: bunch((s * (a + .02), y - .12, 2.55), .19, ["blush", "ivory", "white", "coral"], .12, 24, (0, -1, .1))
        o = wall_arch(2 * a + 5, 4.4, 2 * a - .10, 2.75, 1.05 if not WIDE else 1.2, w if k % 2 else m, .22, 11 if WIDE else 9); o.location = (0, y, 0); rim(arch_line(2 * a - .10, 2.75, 1.05 if not WIDE else 1.2, 11 if WIDE else 9), B, .020, y - .12)
        if k < 5: lantern((0, y + .95, 3.05), .42, 2); lathe([(.006, 0), (.006, 1.2)], B, 8, sub=0).location = (0, y + .95, 3.05 + .60)
    garlanded([(x * .98, z * .985) for x, z in arch_line(2 * a - .10, 2.75, 1.05 if not WIDE else 1.2, 11 if WIDE else 9)[4:-4]], ["blush", "ivory", "coral", "white"], .10, 1.52, 2)
    palace(20, "#f0d9b8", "#dba68c", "#d9a441", "#fffaf0", B); [tree((s * 1.6, 16, 0), 2.6, 1.0, n=900) for s in (-1, 1)]
    for s in (-1, 1): bunch((s * (a - .16), 1.42, .16), .21, ["blush", "ivory", "coral", "white"], .13, 26, (0, -1, .6), 12); samai((s * (a - .22), .75, 0), .8, 2)
    strewn(240, (-HALF, HALF, -1, 5), ["blush", "ivory", "coral"]); lamp("SUN", (-7, 2.0, 6.5), 5.0, "#ffe6bf", .02, (0, 2.6, .4)); lamp("AREA", (2.4, -3, 3), 80, "#fff0dc", 2, (0, .4, 1)); lamp("AREA", (0, 7, 4), 160, "#ffeccc", 4, (0, 7, 0))
    return dict(look="Khronos PBR Neutral", exposure=-.45, contrast="None")

def court():
    """The courtyard in the morning: a marble fountain between beds of flowers, balconies all round."""
    sky("#9cc8e6", "#fff0d4", 1.0, "#e6eef0"); st = palace(13, "#f3dcb8", "#dc9f86", "#d9a441", "#fffaf0", B); m = stone("cm", "#fffaf0", "#e8dcc6", .28, .08, 1.6, .3); fl = painted("cf", "#f8ebd4", "#d8a488", "floor", "xy", (1.3, 1.3), rough=.32, bump=.06, coat=.25); box(20, 26, .02, fl, (0, 7, -.02), 0)
    for s in (-1, 1): # the wings of the palace on both sides
        for k in range(4):
            y = 2.6 + k * 2.4; x = s * (2.1 if not WIDE else 4.6); q = wall_arch(2.4, 3.0, 1.4, 1.35, .7, st, .3, 7); q.rotation_euler = (0, 0, PI / 2); q.location = (x, y, 0); q = wall_arch(2.4, 2.0, 1.0, .85, .5, st, .3, 7); q.rotation_euler = (0, 0, PI / 2); q.location = (x, y, 3.05); b = box(.7, 2.3, .09, m, (x - s * .2, y, 3.0)); along([(x - s * .28, y - 1.1 + 2.2 * t / 20, 2.98 - .20 * math.sin(PI * t / 20)) for t in range(21)], ["coral", "ivory", "genda"], .10, .58, .02, 5)
    bx, bw = (.86, .62) if not WIDE else (2.1, 1.9)
    for s in (-1, 1): # flower beds, planted flower by flower
        y0, y1 = .75, 5.4; box(bw + .12, y1 - y0 + .12, .16, m, (s * (bx + (.10 if not WIDE else .0)), (y0 + y1) / 2, 0)); n = int(330 * bw * (y1 - y0) / 2.6)
        for i in range(n): x = s * (bx + (.10 if not WIDE else 0)) + R.uniform(-.5, .5) * bw; y = y0 + (y1 - y0) * R.random() ** 1.15; k = ["blush", "coral", "ivory", "gold", "rose"][int((y - y0) * 1.7) % 5]; put(k, (x, y, .22 + R.uniform(0, .10)), .13 * R.uniform(.8, 1.25), (R.uniform(-.4, .4), -.8, 1)); (leafs((x, y, .18), .14, (0, -.4, 1), 1) if i % 2 else None)
    for r, z, h in ((.62, 0, .30), (.36, .62, .16), (.20, 1.02, .10)): # three basins, one above the other, and the water that falls between them
        lathe([(0, z + h * .3), (r * .5, z + h * .2), (r * .94, z + h * .7), (r, z + h), (r * 1.08, z + h * 1.06), (r * 1.08, z + h * .92), (r * .9, z + h * .3), (r * .35, z), (0, z)], m, 72, 16, .03).location = (0, 3.3, 0)
    lathe([(.16, 0), (.08, .3), (.10, .6), (.05, .9), (.07, 1.1), (.03, 1.32), (.05, 1.40), (0, 1.46)], m, 40).location = (0, 3.3, 0); wt = Mat("water").set(Base_Color=lin("#dff4ff"), Roughness=.03, Transmission_Weight=.95, IOR=1.33)
    for r, z in ((.58, .27), (.33, .765), (.18, 1.11)): lathe([(0, z), (r, z)], wt, 48, sub=0).location = (0, 3.3, 0)
    for r0, z0, z1 in ((.37, .79, .27), (.21, 1.13, .77)):
        for i in range(26): a = i / 26 * TAU; c = [(.0 + (r0 + .10 * t / 9) * math.cos(a), 3.3 + (r0 + .10 * t / 9) * math.sin(a), z0 - (z0 - z1) * (t / 9) ** 1.8) for t in range(10)]; q = bpy.data.curves.new("w", "CURVE"); q.dimensions = "3D"; q.bevel_depth = .005; sp = q.splines.new("POLY"); sp.points.add(9); [setattr(p, "co", (*k, 1)) for p, k in zip(sp.points, c)]; q.materials.append(wt.m); link(bpy.data.objects.new("w", q))
    a = 1.0 if not WIDE else 2.2
    for s in (-1, 1): kalash((s * (.62 if not WIDE else 1.0), .62, 0), .30); tree((s * (1.7 if not WIDE else 3.6), 8.5, 0), 2.9, 1.1, blossom=["magenta", "blush"], n=1600)
    strewn(160, (-HALF, HALF, -1, 3), ["blush", "coral", "ivory"]); lamp("SUN", (-5.5, -4, 7), 4.9, "#ffe6be", .025, (0, 2, .4)); lamp("AREA", (2.6, -3, 3), 70, "#fff0dc", 2, (0, .4, 1))
    for s in (-1, 1): bunch((s * (HALF * .60 + .06), -3.0, .62 if WIDE else .28), .19, ["blush", "coral", "ivory"], .12, 22, (0, -1, .5))
    return dict(look="Khronos PBR Neutral", exposure=-.5, contrast="None")

def lake():
    """The palace on the water after sunset: every window lit, lotuses and floating diyas."""
    sky("#141a4a", "#e88a6a", .75, "#5a3470"); palace(17, "#b8683c", "#e9bd7c", "#e8b04a", "#f0d6b8", B, 3.2, scale=.92); wt = Mat("lakew").set(Base_Color=lin("#0c1434"), Roughness=.05, Specular_IOR_Level=.9); g = wt.n("ShaderNodeNewGeometry"); mp = wt.n("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1.2, 4.5, 1); wt.l(g.outputs["Position"], mp.inputs[0]); n = wt.n("ShaderNodeTexNoise", Scale=1.5, Detail=4.); wt.l(mp.outputs[0], n.inputs["Vector"]); bp = wt.n("ShaderNodeBump", Strength=.22, Distance=.05); wt.l(n.outputs[0], bp.inputs["Height"]); wt.l(bp.outputs[0], wt.b.inputs["Normal"]); box(60, 40, .02, wt, (0, 14, -.32), 0)
    m = stone("lm", "#f0dcc0", "#d0b490", .35, .1, 1.6, .3); fr = painted("lf", "#f0dcc0", "#d6a03a", "frieze", "xz", (.8, .26), (0, .1), True); w = 5.4 if WIDE else 2.6; box(w, 3.4, .06, painted("lt", "#e8d0b0", "#b06a58", "floor", "xy", (1.2, 1.2), rough=.3, coat=.3), (0, -.2, -.06), 0); box(w, .2, .28, fr, (0, 1.52, -.33), 0); box(2.2, .6, .14, m, (0, 1.9, -.30)); box(1.8, .5, .10, m, (0, 2.4, -.32))
    a = 1.0 if not WIDE else 2.2
    for s in (-1, 1):
        for o in chhatri(.44, m, stone("lw", "#fff4e2", None, .5), B, 1.75): o.location = (o.location.x + s * (a + .06), o.location.y + 1.0, o.location.z)
        along([(s * (a + .06) + .42 * math.cos(-PI + PI * t / 12), 1.0 + .42 * math.sin(-PI + PI * t / 12), 1.72 - .10 * math.sin(PI * t / 12 * 3) ** 2) for t in range(13)], ["genda", "rose", "ivory"], .075, .55, .01, 4); bunch((s * (a - .34), .62, .12), .17, ["rose", "blush", "ivory"], .11, 20, (0, -1, .6)); samai((s * (a + .02), .70, 0), .86, 5)
        for k in range(4 if not WIDE else 9): lantern((s * (a - .20 + .34 * k), 1.38, 0), .26, 3)
    pad = plain("pad", "#2c5a34", .35, Coat_Weight=.4)
    for i in range(34 if not WIDE else 70):
        x, y = R.uniform(-3.6, 3.6) * (1.9 if WIDE else 1), R.uniform(3.2, 12); lathe([(0, 0), (.20, .004), (.24, .018), (.23, .012), (0, -.004)], pad, 24, sub=0).location = (x, y, -.30)
        if i % 3 == 0: put("blush" if i % 2 else "white", (x + .05, y, -.22), .26, (0, -.35, 1))
        elif i % 3 == 1: diya((x, y, -.295), .085, 2.2)
    lights_on(swagline((-5.5, 16.5, 4.2), (0, 16.4, 5.4), .5), .2, .03); lights_on(swagline((0, 16.4, 5.4), (5.5, 16.5, 4.2), .5), .2, .03); strewn(160, (-HALF, HALF, -1.2, 1.4), ["rose", "blush", "ivory"]); lamp("AREA", (-2.4, -3, 3.2), 95, "#ffd3a6", 1.6, (0, .4, 1)); lamp("AREA", (2.6, 3.4, 3.2), 120, "#ff9a60", 1.6, (0, .5, 1.2)); lamp("AREA", (-4, 11, 1), 420, "#ffb45e", 4, (-1, 17, 3)); lamp("AREA", (4, 11, 1), 420, "#ffb45e", 4, (1, 17, 3)); lamp("AREA", (0, 8, 12), 700, "#8f86ff", 9, (0, 14, 2))
    return NIGHT

ROOMS = dict(lagan=lagan, bhaat=bhaat, haldi=haldi, mehendi=mehendi, phera=phera, baraat=baraat, reception=reception, hall=hall, court=court, lake=lake)
if __name__ == "__main__": opt = ROOMS[ROOM](); shoot(f"{OUT}/{ROOM}-{SHAPE}.png", SHAPE, PX, SPP, **opt); print("ROOM_DONE", ROOM, SHAPE)
