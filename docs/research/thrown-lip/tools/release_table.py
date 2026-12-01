"""T6 phase 1: the thrown lip's release table, from the Basilisk pool cases (no game code).

The water-physics advisor's consult (docs/research/water-physics/thrown-lip-consult.md, sections 1 and 3) and the
owner's rulings of 2026-12-01 (the hybrid; the cases' own rows count as measured):
- Water that has left the crest's root falls at g. Water still in the root is held by the crest's own pressure. So the
  hold is modelled by WHEN each row leaves the root, not by a force on flying points.
- The root is the case pipeline's own: the vertical through the throat (`tools/basilisk/analysis/interface.py`,
  `jet_polygon`: "the water above the void where the surface is multi-valued in x, bounded behind by the vertical
  through the throat"). Water beyond it has air on both faces.

What it lists, per case, frame by frame from the face going vertical (tau = 0) to touchdown (the last open frame):
- the water added to the jet beyond its root: the increase of the jet polygon's area (m^2 per metre of crest), taken
  as a running maximum so a landmark's jitter never releases water twice;
- the root's place: the middle of the root section (the outer surface above the throat, and the throat), relative to
  the crest at the throw;
- the water's velocity there: the mean of the velocity file's samples at both ends of the root section, all five depths
  (1.5 cells, 0.01, 0.02, 0.05, 0.1 h0), in the fixed frame.
The hold: an overhang whose underside is shorter than its root section is a bulge of the crest, not a sheet, and the
crest's pressure still carries it. Its water waits and leaves as the first row once the overhang is a sheet (underside
at least as long as the root is thick), from the overhang's centroid at the mean velocity of its surface samples.

Froude scaling: everything is stored in the case's own units (lengths in h0, times in sqrt(h0/g), speeds in
sqrt(g h0), water in h0^2), so a station of scale h0' multiplies lengths by h0', times by sqrt(h0'/g), speeds by
sqrt(g h0') and water by h0'^2. This is the measured rule (ruling 3).

Surface tension: the cases run at Bond number 1000 (sigma about 200 N/m at h0 4.5 m). Its Taylor-Culick pull-back
on a 4-9 cm tip is 2.1-3.2 m/s; sea water's is about 0.04 m/s (consult section 1). The force is NOT added to the
flight. The yardstick is corrected instead: the check below reports the re-flown landing against the Bo 1000 case's
touchdown, and the Bo 4000 level-14 rerun of `big` (which has no velocity file, so no table of its own) is the
yardstick for place (bar "lip path").

The check: each row is re-flown at g = 9.81 from its release, against the case's own frames:
- its landing: the first frame where it is below the case's lower face (throat to front) and descending;
- the first row's landing time against the case's touchdown (the consult's 0.0-0.22 s);
- the flying rows against the case's sheet: each flying row's distance outside the case's jet polygon, every frame.

usage (from the repository root; standard library only):
  python3 docs/research/thrown-lip/tools/release_table.py [--json OUT.json] [--ts OUT.ts]
"""
import json
import math
import sys

sys.path.insert(0, "docs/research/pool-lip-and-flow-2026-11-13/tools")
import lip_lib  # noqa: E402

G = 9.81
# A landmark jump, h0: the throat moving further than this in one frame (0.025 sqrt(h0/g)) is not water.
JUMP = 0.1
# The jet touches the face when its tip is within this many of the run's cells of the lower face (plunge_measure.py's
# "the jet >= 3 cells off the face" for the last frame before touchdown).
CONTACT_CELLS = 3
# A root row's speed along the ray: 'flux', the mean speed through the root that carries its water (default), or
# 'samples', the velocity file's mean at the root section's two ends (--speed=samples).
SPEED = "flux"
CREST, LIP, THROAT, TOE, P = 32, 64, 88, 112, 128

# Each case's one straight-line wave speed over the 2 tau before the throw, m/s (pool-tube-flow/README.md, the second
# look and the level-14 table), used only to state the rows' speeds as shares of C.
CASES = [
    ("big", "pool_straight_big", 13, "pool-tube-runs", 8.10),
    ("small", "pool_straight_small", 13, "pool-tube-runs", 6.25),
    ("knee", "pool_knee_big", 14, "pool-tube-runs-2", 6.06),
    ("kneeface", "pool_kneeface_big", 14, "pool-tube-runs-2", 5.38),
]


def poly_area(pts):
    a = 0.0
    for i in range(len(pts)):
        j = (i + 1) % len(pts)
        a += pts[i][0] * pts[j][1] - pts[j][0] * pts[i][1]
    return abs(a) / 2


def centroid(pts):
    a = cx = cy = 0.0
    for i in range(len(pts)):
        j = (i + 1) % len(pts)
        cr = pts[i][0] * pts[j][1] - pts[j][0] * pts[i][1]
        a += cr
        cx += (pts[i][0] + pts[j][0]) * cr
        cy += (pts[i][1] + pts[j][1]) * cr
    if abs(a) < 1e-12:
        return sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)
    return cx / (3 * a), cy / (3 * a)


def jet_polygon(p, overturned):
    """interface.py's jet_polygon on the 128-point profile: the overhang beyond the vertical through the throat.
    Returns (polygon, index of the outer point before the root's top, the root's top point) or None."""
    if not overturned:
        return None
    xth = p[THROAT][0]
    j0 = None
    for i in range(0, LIP):
        if (p[i][0] - xth) * (p[i + 1][0] - xth) <= 0:
            j0 = i
    if j0 is None:
        return None
    dx = p[j0 + 1][0] - p[j0][0]
    t = (xth - p[j0][0]) / dx if dx != 0 else 0.0
    top = (p[j0][0] + t * dx, p[j0][1] + t * (p[j0 + 1][1] - p[j0][1]))
    poly = [top] + [tuple(q) for q in p[j0 + 1:THROAT + 1]]
    if len(poly) < 3:
        return None
    return poly, j0, t, top


def vel_at(g, k, t=None):
    """mean (u, v) over the depths available at profile point k (or between k and k+1 at share t), sqrt(g h0) units."""
    def one(i):
        U, V = g["u"][i], g["v"][i]
        if U is None or V is None:
            return []
        return [(a, b) for a, b in zip(U, V) if a is not None and b is not None]
    s = one(k)
    if t is not None and k + 1 < P:
        s2 = one(k + 1)
        if s and s2 and len(s) == len(s2):
            s = [(a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])) for a, b in zip(s, s2)]
        elif s2 and not s:
            s = s2
    if not s:
        return None
    return sum(a for a, _ in s) / len(s), sum(b for _, b in s) / len(s)


def lower_face_y(p, x):
    """the case's lower face (throat to front) at x, h0; None outside it (where it is single-valued: first crossing)."""
    for k in range(THROAT, P - 1):
        a, b = p[k], p[k + 1]
        if (a[0] - x) * (b[0] - x) <= 0 and a[0] != b[0]:
            s = (x - a[0]) / (b[0] - a[0])
            return a[1] + s * (b[1] - a[1])
    return None


def tip_gap(p):
    """the lip tip's distance to the lower face (throat to front), h0."""
    tx, ty = p[LIP]
    best = float("inf")
    for k in range(THROAT, P - 1):
        ax, ay = p[k]
        bx, by = p[k + 1]
        dx, dy = bx - ax, by - ay
        l2 = dx * dx + dy * dy
        t = ((tx - ax) * dx + (ty - ay) * dy) / l2 if l2 > 0 else 0.0
        t = max(0.0, min(1.0, t))
        best = min(best, math.hypot(tx - ax - t * dx, ty - ay - t * dy))
    return best


def inside(poly, x, y):
    c = False
    n = len(poly)
    for i in range(n):
        x1, y1 = poly[i]
        x2, y2 = poly[(i + 1) % n]
        if (y1 > y) != (y2 > y):
            xi = x1 + (y - y1) * (x2 - x1) / (y2 - y1)
            if x < xi:
                c = not c
    return c


def dist_out(poly, x, y):
    if inside(poly, x, y):
        return 0.0
    best = float("inf")
    n = len(poly)
    for i in range(n):
        ax, ay = poly[i]
        bx, by = poly[(i + 1) % n]
        dx, dy = bx - ax, by - ay
        l2 = dx * dx + dy * dy
        t = ((x - ax) * dx + (y - ay) * dy) / l2 if l2 > 0 else 0.0
        t = max(0.0, min(1.0, t))
        best = min(best, math.hypot(x - ax - t * dx, y - ay - t * dy))
    return best


def build(tag, name, level, folder, C):
    lib = lip_lib.load(f"docs/research/{folder}/data/periodic_{name}_L{level}_library.json")
    vel = json.load(open(f"docs/research/pool-tube-flow/data/periodic_{name}_L{level}_velocity.json"))
    h0 = lib["h0_m"]
    T0 = math.sqrt(h0 / G)
    U0 = math.sqrt(G * h0)
    tv, ti = lib["t_vertical"], lib["t_impact"]
    F, V = lib["frames"], vel["frames"]
    assert len(F) == len(V)
    opened = [i for i, f in enumerate(F) if f["t"] >= tv - 1e-9 and f["t"] < ti - 1e-9]
    i0 = opened[0]
    x0 = F[i0]["crest"][0]  # the crest at the throw, h0: the table's origin along the ray
    # Pass 1: the overhang beyond the root, its root section and the water's velocity there, frame by frame. A frame
    # whose throat moved more than JUMP h0 since the last (a landmark jump, not water: at touchdown the throat drops to
    # the trough in one frame) ends the table.
    seen = []
    prev_thr = None
    contact = None
    DT = F[1]["t"] - F[0]["t"]
    for i in opened:
        f, g = F[i], V[i]
        p = f["profile"]
        thr = p[THROAT]
        if prev_thr is not None and f["overturned"] and math.hypot(thr[0] - prev_thr[0], thr[1] - prev_thr[1]) > JUMP:
            break
        if f["overturned"] and tip_gap(p) < CONTACT_CELLS * lib["dx_h0"]:
            # The jet's first contact with the face (the pipeline's own 3-cell rule, plunge_measure.py): the table ends.
            contact = f["tau"]
            break
        prev_thr = thr if f["overturned"] else None
        jp = jet_polygon(p, f["overturned"])
        if jp is None:
            seen.append((i, 0.0, None))
            continue
        poly, j0, t, top = jp
        area = poly_area(poly)
        if seen and seen[-1][2] is not None:
            # An overhang that changes faster than water can cross its root is a landmark artefact: at most the root
            # section's height times the water's speed there, per frame. The table ends before it.
            ptop, pthr = seen[-1][2][3], F[seen[-1][0]]["profile"][THROAT]
            vt = vel_at(g, j0, t) or (0.0, 0.0)
            reach = (ptop[1] - pthr[1]) * (abs(vt[0]) + abs(vt[1])) * DT
            if abs(area - seen[-1][1]) > reach:
                break
        seen.append((i, area, (poly, j0, t, top)))
    # Pass 2: water counts as released at a frame only if the overhang never holds less afterwards (no reabsorption):
    # the released water is the lower envelope from the future, min over later frames of the overhang.
    env = [0.0] * len(seen)
    low = float("inf")
    for n in range(len(seen) - 1, -1, -1):
        low = min(low, seen[n][1])
        env[n] = low
    rows = []
    most = 0.0
    jet_by_frame = {}
    for n, (i, area, jp) in enumerate(seen):
        if jp is None:
            continue
        f, g = F[i], V[i]
        p = f["profile"]
        poly, j0, t, top = jp
        jet_by_frame[i] = poly
        thr = p[THROAT]
        root = ((top[0] + thr[0]) / 2, (top[1] + thr[1]) / 2)
        vt = vel_at(g, j0, t)
        vb = vel_at(g, THROAT)
        ends = [e for e in (vt, vb) if e is not None]
        if not ends:
            continue
        u = sum(e[0] for e in ends) / len(ends)
        w = sum(e[1] for e in ends) / len(ends)
        add = env[n] - most
        if add <= 0:
            continue
        if not rows and lip_lib.arc(p, LIP, THROAT) < math.hypot(top[0] - thr[0], top[1] - thr[1]):
            # The hold: an overhang shorter than its root is thick is a bulge of the crest, not a sheet, and the crest's
            # pressure still carries it (consult section 1). Its water waits in the root and leaves as the first row,
            # once the overhang is a sheet: its underside at least as long as its root section.
            continue
        if not rows:
            # The first row: the overhang as it first stays, from its centroid at its surface samples' mean velocity.
            cx, cy = centroid(poly)
            samp = [vel_at(g, k) for k in range(j0 + 1, THROAT + 1)]
            samp = [s for s in samp if s is not None]
            if samp:
                u = sum(s[0] for s in samp) / len(samp)
                w = sum(s[1] for s in samp) / len(samp)
            px, py = cx, cy
        else:
            px, py = root
        most = env[n]
        uflux = float("nan")
        usamp = u
        if n > 0 and seen[n - 1][2] is not None:
            # The mean speed through the root that carries the overhang's growth: the root's own speed plus the growth
            # over the root section's height (Reynolds transport through the vertical at the throat).
            pth = F[seen[n - 1][0]]["profile"][THROAT]
            dtf = f["t"] - F[seen[n - 1][0]]["t"]
            uflux = (thr[0] - pth[0]) / dtf + (area - seen[n - 1][1]) / dtf / max(1e-9, top[1] - thr[1])
            if SPEED == "flux" and len(rows) > 0:
                u = uflux
        rows.append(dict(tau=f["tau"], x=px - x0, y=py, u=u, w=w, water=add, uflux=uflux, usamp=usamp,
                         rootTop=top[1], rootBottom=thr[1], frame=i))
    last_frame = seen[-1][0]
    jet_last = seen[-1][1]
    # The check: re-fly every row at g against the case's frames.
    dt = (F[1]["t"] - F[0]["t"])  # tau units
    t_touch = ti - tv
    land = []
    outs = []
    for r in rows:
        x, y, u, w = r["x"] + x0, r["y"], r["u"], r["w"]
        i = r["frame"]
        landed = None
        while i + 1 < len(F):
            i += 1
            w -= dt  # g = 1 in these units
            x += u * dt
            y += w * dt
            fy = lower_face_y(F[i]["profile"], x)
            if F[i]["t"] - tv < t_touch - 1e-9 and i in jet_by_frame:
                outs.append(dist_out(jet_by_frame[i], x, y))
            if fy is not None and y <= fy and w < 0:
                landed = (F[i]["t"] - tv, x - x0, y)
                break
            if F[i]["t"] - tv > t_touch + 3:
                break
        r["land"] = landed
        land.append(landed)
    # The first row (the tip) against the case's own tip at the table's last frame.
    tipcmp = None
    if rows:
        r = rows[0]
        tt = (F[last_frame]["t"] - F[r["frame"]]["t"])
        xr = r["x"] + x0 + r["u"] * tt
        yr = r["y"] + r["w"] * tt - 0.5 * tt * tt
        tip = F[last_frame]["profile"][LIP]
        tipcmp = (F[last_frame]["tau"], xr - x0, yr, tip[0] - x0, tip[1])
    return dict(tag=tag, name=name, level=level, h0=h0, T0=T0, U0=U0, C=C, open=(ti - tv) * T0, rows=rows, tipcmp=tipcmp,
                touch=t_touch, x0=x0, F=F, tv=tv, outs=outs, final_jet=most,
                table_end=F[last_frame]["tau"], jet_last=jet_last, contact=contact)


def q(v, p):
    s = sorted(v)
    return s[min(len(s) - 1, int(p * len(s)))] if s else float("nan")


def report(c):
    h0, T0, U0, C = c["h0"], c["T0"], c["U0"], c["C"]
    rows = c["rows"]
    print(f"\n## {c['tag']} ({c['name']} L{c['level']}): h0 {h0} m, open {c['open']:.3f} s, C {C} m/s, rows {len(rows)}, "
          f"jet water released {c['final_jet'] * h0 * h0:.3f} m^2/m; table ends at {c['table_end'] * T0:.3f} s "
          f"(overhang there {c['jet_last'] * h0 * h0:.3f} m^2/m)")
    print("   tau_s   x_m    y_m   u m/s  u/C   w m/s  water m^2/m  root top/bottom m  u other way   lands at s  lands x m  (rel. crest at throw)")
    for r in rows:
        L = r["land"]
        print(f"   {r['tau'] * T0:5.3f} {r['x'] * h0:+6.2f} {r['y'] * h0:5.2f}  {r['u'] * U0:5.2f} {r['u'] * U0 / C:4.2f} "
              f"{r['w'] * U0:+5.2f}  {r['water'] * h0 * h0:7.4f}     {r['rootTop'] * h0:4.2f}/{r['rootBottom'] * h0:4.2f}      {(r['usamp'] if SPEED == 'flux' else r['uflux']) * U0:5.2f}"
              + (f"      {L[0] * T0:5.3f}   {L[1] * h0:+6.2f}" if L else "      no landing"))
    first = rows[0]["land"] if rows else None
    if c["contact"] is not None:
        print(f"   the jet's first contact with the face (tip within {CONTACT_CELLS} cells): {c['contact'] * T0:.3f} s")
    if first:
        print(f"   first row lands {first[0] * T0:.3f} s, case touchdown {c['touch'] * T0:.3f} s: "
              f"{(c['touch'] - first[0]) * T0:+.3f} s early"
              + (f", first contact {(c['contact'] - first[0]) * T0:+.3f} s early" if c["contact"] is not None else "")
              + f"; at x {first[1] * h0:+.2f} m (rel. crest at throw)")
    if c["tipcmp"]:
        tc = c["tipcmp"]
        print(f"   at the table's last frame ({tc[0] * T0:.3f} s) the first row flies at x {tc[1] * h0:+.2f} m, y {tc[2] * h0:.2f} m; "
              f"the case's tip is at x {tc[3] * h0:+.2f} m, y {tc[4] * h0:.2f} m (behind by {(tc[3] - tc[1]) * h0:+.2f} m)")
    lands = [r["land"][0] * T0 for r in rows if r["land"]] or [float("nan")]
    print(f"   all rows land {min(lands):.3f}-{max(lands):.3f} s; {sum(1 for r in rows if not r['land'])} never met the face")
    o = c["outs"]
    print(f"   flying rows outside the case's jet polygon, m: median {q(o, 0.5) * h0:.3f}, p90 {q(o, 0.9) * h0:.3f}, "
          f"max {q(o, 1.0) * h0:.3f}; inside {100 * sum(1 for v in o if v == 0) / max(1, len(o)):.0f} % of {len(o)} samples")
    if not rows:
        print("   no row: the overhang never became a sheet before the table ends (the root held throughout)")
        return
    us = [r["u"] * U0 / C for r in rows]
    ws = [r["water"] for r in rows]
    tot = sum(ws)
    med = sum(u * w for u, w in zip(us, ws)) / tot if tot else float("nan")
    print(f"   row speed u/C: {min(us):.2f}-{max(us):.2f}, water-weighted mean {med:.2f}")


def to_json(c):
    return dict(case=c["name"], level=c["level"], h0_m=c["h0"],
                units="x along the ray from the crest at the throw and y above still water, in h0; tau in sqrt(h0/g); "
                      "u (along the ray) and w (up) in sqrt(g h0), the fixed frame; water in h0^2 per unit crest",
                touchdown_tau=c["touch"],
                rows=[dict(tau=round(r["tau"], 5), x=round(r["x"], 5), y=round(r["y"], 5), u=round(r["u"], 5),
                           w=round(r["w"], 5), water=round(r["water"], 7),
                           land_tau=round(r["land"][0], 5) if r["land"] else None,
                           land_x=round(r["land"][1], 5) if r["land"] else None) for r in c["rows"]])


def main():
    global SPEED
    opts = dict(a[2:].split("=", 1) if "=" in a else (a[2:], "") for a in sys.argv[1:] if a.startswith("--"))
    SPEED = opts.get("speed", SPEED)
    built = [build(*k) for k in CASES]
    for c in built:
        report(c)
    if "json" in opts:
        json.dump({c["tag"]: to_json(c) for c in built}, open(opts["json"], "w"), indent=1)
    if "ts" in opts:
        big = next(c for c in built if c["tag"] == "big")
        cols = ["tau", "x", "y", "u", "w", "water"]
        flat = ", ".join(f"{r[k]:.6g}" for r in big["rows"] for k in cols)
        with open(opts["ts"], "w") as out:
            out.write(
                "/**\n * The thrown lip's release table for the reference pool's tube case `big` (`pool_straight_big`, level 13),\n"
                " * generated by `docs/research/thrown-lip/tools/release_table.py --ts` (T6 phase 1). Do not edit by hand.\n"
                " * Each row, in the case's own units (Froude-scaled at a station by its h0): tau, sqrt(h0/g) from the throw;\n"
                " * x along the ray from the crest at the throw and y above still water, h0; u along the ray and w up,\n"
                " * sqrt(g h0); the water it carries, h0^2 per metre of crest.\n */\n"
                f"export const RELEASE_COLUMNS = {len(cols)};\n"
                f"export const RELEASE_TOUCHDOWN_TAU = {big['touch']:.6g};\n"
                f"export const RELEASE_BIG: readonly number[] = [{flat}];\n")


if __name__ == "__main__":
    main()
