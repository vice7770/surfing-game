"""Recount the Canyon push and separation diagnostics from the committed rows only."""
import csv
import math
from collections import Counter
from statistics import mean, median
from readers import here, read, write

HZ = 60
G = 9.81
SCAN = {"std": "seek", "in": "forward", "adj": "aligned", "lip34": "lip34"}
AT = (*range(0, 61, 6), 72, 90, 120, 150)


def table(name):
    with (here / name).open() as stream:
        return list(csv.DictReader(stream))


def identity(row):
    return int(row["seed"]), int(row["wave"]), row["lineup"], row["drive"]


def tag(key, site):
    seed, wave, lineup, drive = key
    return dict(seed=seed, wave=wave, lineup=lineup, tick=int(site["tick"]), drive=drive)


def degrees_between(x, y):
    return math.remainder(y - x, 360)


def geometry(r, j, row):
    """Bound the missing X slope with both signs. All selected turns have side +1."""
    assert r["side"] == 1
    nose, course = map(math.radians, r["trace"][j][:2])
    whole, descent = map(math.radians, r["exposure"][j][:2])
    sx2 = math.tan(whole)**2 - math.tan(descent)**2
    assert sx2 >= -1e-10
    ax, sz = math.sqrt(max(0, sx2)), -math.tan(descent)

    def across(angle):
        # Horizontal component of (-slopeX, 1, -slopeZ) along the signed turn direction.
        center, half = sz * math.sin(angle), ax * abs(math.cos(angle))
        return center - half, center + half

    rail = [row[5] - math.degrees(math.atan(t)) for t in across(nose)]
    normal = [t * math.cos(whole) for t in across(course)]
    return dict(railLo=min(rail), railHi=max(rail), waterLo=min(normal), waterHi=max(normal))


def sample(r, j, y):
    x, e = r["trace"][j], r["exposure"][j]
    nose, course = r["trace"][0][:2]
    return dict(frame=j, slope=e[0], ground=y[14], through=y[3], pitch=y[15],
                noseChange=degrees_between(nose, x[0]), courseChange=degrees_between(course, x[1]),
                roll=y[5], bank=y[4], aim=y[16], plan=y[17], **geometry(r, j, y),
                pressureSide=x[14], hullSide=x[16], patchAbs=x[37], centerWet=x[21],
                load=y[12], lateral=e[2], q=x[3], margin=x[4], grip=x[5], knee=x[6],
                posture=x[7], flight=x[8])


def approach(key, start, other, drive, group, control):
    # The search continued without a reversal. lip34 already gave one, so has no such control.
    for field in ("tick", "age", "x", "z", "slope", "speed", "q", "heading", "ground"):
        assert start[field] == drive[field], (key, field)
    assert start["sea_s"] == drive["time"] == other["sea_s"] and start["tick"] == other["tick"]
    no_cut = drive["event"] == "hit"
    if no_cut:
        assert drive["order"] == "False" and drive["mode"] == "3" and drive["fall"]
    else:
        assert key[2] == "lip34" and drive["order"] == "True"
    neutral = round(HZ * (float(drive["fall"]) - float(drive["age"]))) if no_cut else None
    r = group["S"] if group else None
    assert bool(r) == (start["fork"] == "True")
    trace = r["trace"] if r else []
    t = len(trace)
    # A fall at tick t ends the trace at t-1. Compare plain over precisely those same standing ticks.
    if r:
        assert round(HZ * r["fell"]) == t and len(r["exposure"]) == t
    eligible = float(start["q"]) >= .25
    if eligible:
        assert trace[0][3] >= .25 and control["trace"][0][3] >= .25
        assert len(control["trace"]) >= t and float(other["q"]) >= .25
    plain = control["trace"][:t]
    zero = [i for i, x in enumerate(trace) if x[37] == 0]
    # The last run of identical *rounded* capture margins is an observation, not a frozen flag.
    last_change = max((i for i in range(1, t) if trace[i][4] != trace[i-1][4]), default=0)
    fall = r["fall"] if r else {}

    def first_light(copy):
        return next((j for j, y in zip(AT, copy["rows"]) if j < t and y[12] < .1), None)

    def delta(f):
        return float(start[f]) - float(other[f])

    return dict(**tag(key, start), eligible=eligible, previousMode=drive["prevMode"],
                distance=math.hypot(delta("x"), delta("z")), dSpeed=delta("speed"), dReserve=delta("q"),
                dNose=math.remainder(delta("heading"), 360), dCourse=math.remainder(delta("ground"), 360),
                neutralTicks=neutral, neutralCause=drive["cause"] if no_cut else None,
                stickTicks=t if r else None, plainFall=control["fell"], test=fall.get("test"),
                toward=fall.get("toward"), past=fall.get("past"), fallGrip=fall.get("grip"),
                firstZeroMargin=next((i for i, x in enumerate(trace) if x[4] == 0), None),
                firstCenterBelowFull=next((i for i, x in enumerate(trace) if x[21] < 1), None),
                firstZeroPatch=zero[0] if zero else None, zeroPatchTicks=len(zero) if r else None,
                slopeAtZero=r["exposure"][zero[0]][0] if zero else None,
                plainZeroTicks=sum(x[37] == 0 for x in plain) if r else None,
                firstLight=first_light(r) if r else None, plainFirstLight=first_light(control),
                lastMargin=trace[-1][4] if r else None, equalMarginTicks=t-last_change if r else None)


def window(r, j):
    """200 ms centred on j. Velocities and y[12] are saved only at the AT samples."""
    y = r["rows"][j // 6]
    before, after = r["rows"][j // 6 - 1][14], r["rows"][j // 6 + 1][14]
    course = [math.radians(x[1]) for x in r["trace"][j-6:j+7]]
    change = math.remainder(course[-1]-course[0], 2 * math.pi)
    # Exact endpoint vector difference on the normal to the midpoint course.
    dv = after * math.sin(course[-1]-course[6]) - before * math.sin(course[0]-course[6])
    e = r["exposure"][j-5:j+7]
    assert len(e) == 12 and y[12] > 0
    return dict(**sample(r, j, y), fraction=e[5][2]/y[12], speedGain=after-before,
                path=y[14]*change/(.2*G), vector=dv/(.2*G), meanLateral=mean(z[2] for z in e))


def main():
    data = read()
    pocket, plain = data["pocket"], data["plain"]
    sites = {(identity(d), d["side"]): d for d in table("starts.csv")}
    scans = {(int(d["seed"]), int(d["wave"]), d["scan"], d["script"]): d for d in table("drives.csv")}
    cases, samples, forces, splits = [], [], [], []
    selected = []
    for key in sorted(plain):
        seed, wave, lineup, name = key
        site = sites[key, "pocket"]
        d = scans[seed, wave, SCAN[lineup], name]
        case = approach(key, site, sites[key, "plain"], d, pocket.get(key), plain[key]["S"])
        cases.append(case)
        if not case["eligible"] and case["tick"] != 681:
            continue
        for side in data:
            group = data[side][key]
            arms = ["S"]
            if side == "pocket" and case["tick"] == 926:
                arms.extend(("15", "30", "Pz"))
            for arm in arms:
                r = group[arm]
                assert r["trace"][0] == group["S"]["trace"][0]
                for j, y in zip(AT, r["rows"]):
                    if j <= 120:
                        samples.append(dict(**tag(key, site), side=side, arm=arm, **sample(r, j, y)))
        if not case["eligible"]:
            continue
        selected.append(key)
        a, b = pocket[key]["S"], plain[key]["S"]
        for j in range(30, 55, 6):
            if min(len(x["trace"]) for x in (a, b)) <= j+6:
                continue
            if not all(z[0] >= 35 and z[1] > 0 for z in a["exposure"][j-5:j+7]):
                continue
            x, y = window(a, j), window(b, j)
            for side, w in (("pocket", x), ("plain", y)):
                forces.append(dict(**tag(key, site), side=side, **w))
            # Symmetric product identity on same-frame force, never on a window average.
            mag = (x["load"]-y["load"]) * (x["fraction"]+y["fraction"]) / 2
            direction = (x["fraction"]-y["fraction"]) * (x["load"]+y["load"]) / 2
            assert math.isclose(mag+direction, x["lateral"]-y["lateral"], abs_tol=1e-10)
            assert x["path"] < y["path"] and x["vector"] < y["vector"]
            assert x["waterLo"] > y["waterHi"] and x["railHi"] < y["railLo"]
            splits.append((mag, direction))

    qualified = [c for c in cases if c["eligible"]]
    neutral = [c for c in qualified if c["neutralTicks"] is not None]
    assert (len(cases), len(qualified), len(neutral), len(splits)) == (23, 12, 11, 7)
    assert all(c["dSpeed"] < 0 and c["dReserve"] < 0 for c in qualified)
    assert all(0 <= c["neutralTicks"] < 120 for c in neutral)
    assert sum(c["neutralTicks"] is not None for c in cases) == 20
    assert all(c["firstLight"] is not None for c in qualified if c["zeroPatchTicks"])
    assert sum(c["zeroPatchTicks"] > 0 for c in qualified) == 10
    assert all(c["lastMargin"] > 0 for c in qualified if c["test"] == "capture")
    assert all(pocket[k]["S"]["trace"][:25] == pocket[k]["SZ"]["trace"][:25] for k in selected)
    assert all(pocket[k]["S"]["exposure"][:25] == pocket[k]["SZ"]["exposure"][:25] for k in selected)
    assert all(c["plainFirstLight"] is None and not c["plainZeroTicks"] for c in qualified)
    assert all(pocket[k]["S"]["fall"]["across"] for k in selected)
    print("Pre-order median differences (speed, reserve), median distance:",
          *(median(c[f] for c in qualified) for f in ("dSpeed", "dReserve", "distance")))
    print("Neutral / S median seconds on matched searches:",
          *(median(c[f] for c in neutral)/HZ for f in ("neutralTicks", "stickTicks")))
    print("Neutral minus S, ticks:", [c["neutralTicks"]-c["stickTicks"] for c in neutral])
    print("S fall counts (test, zero patch and light feet, final margin unchanged >=6 samples):",
          Counter((c["test"], c["zeroPatchTicks"] > 0 and c["firstLight"] is not None,
                   c["equalMarginTicks"] >= 6) for c in qualified))
    print("S mean midpoint difference by magnitude / direction:", *(mean(v) for v in zip(*splits)))
    for j in (0, 6, 12, 18, 24):
        keys = [k for k in selected if len(pocket[k]["S"]["trace"]) > j]
        print("Frame", j, "n", len(keys), "median (ground speed, through speed, load, bank, lateral, rail bounds)")
        both = []
        for side in ("pocket", "plain"):
            rides = [data[side][k]["S"] for k in keys]
            rows = [sample(r, j, r["rows"][j//6]) for r in rides]
            both.append(rows)
            print(side, *(round(median(v[f] for v in rows), 4) for f in
                          ("ground", "through", "load", "bank", "lateral", "railLo", "railHi")))
        print("Smaller relative rail / smaller bank / zero magnitude on pocket:",
              sum(x["railHi"] < y["railLo"] for x, y in zip(*both)),
              sum(x["bank"] < y["bank"] for x, y in zip(*both)),
              sum(x["load"] == 0 for x in both[0]))
    for arm in ("S", "Sh", "Sz", "SH", "SZ", "15", "30", "Pz"):
        print(arm, "standing at 2 s:", sum(len(pocket[k][arm]["trace"]) > 120 for k in selected))
    full = [w for w in table("windows.csv") if int(w["pocket_steepTicks"]) == 12]
    assert len([w for w in full if w["arm"] == "S"]) == len(splits)
    print("All arms, lower pull / sustained pairs / unique starts:",
          sum(float(w["difference"]) < 0 for w in full), len(full), len({identity(w) for w in full}))
    write("approaches.csv", cases)
    write("support.csv", samples)
    write("projection.csv", forces)


if __name__ == "__main__":
    main()
