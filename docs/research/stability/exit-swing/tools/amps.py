"""3.8w, not registered (README §4): the swing's size and the return's, every pair up at REL, and the ask's identity after REL.
Per pair (arm - base): the least toward-steer rail and yaw rate within 1.0 s of REL (the swing), the state at REL, and the
greatest toward-steer roll from the swing's least rail to 2.0 s after it (the return), cut at each ride's fall - 0.25.
"""
import os, sys, statistics
sys.path.insert(0, os.path.dirname(__file__))
from rows import fall
from sets import get
from swing import REL, select
from phases import val, t_out, yaw_min

def ride(rd, F):
    to, rmin = t_out(rd, F)
    ty, ymin = yaw_min(rd, F)
    if to is None:
        return None
    rmax = None
    for n in range(to, min(to + 120, F)):
        r = val(rd, n, 'roll')
        if r is not None and (rmax is None or r > rmax):
            rmax = r
    s = {k: val(rd, REL, k) for k in ('roll', 'rail', 'bank', 'ask', 'pM', 'tw')}
    s['yaw'] = val(rd, REL, 'yaw', 'f'); s['vS'] = rd.fr.get(REL, {}).get('o', {}).get('vS')
    return {'rmin': rmin, 'to': (to - REL) / 60, 'ymin': ymin, 'rmax': rmax, **s}

for name in sys.argv[1:]:
    bn, base, an, armr, legs = get(name)
    prim, comp = select(base, armr)
    print(f'\n=== {name} ({legs}) {an} - {bn}')
    agg = {'prim': [], 'comp': []}
    for rid in prim + comp:
        b, a = base[rid], armr[rid]
        fa, fb = fall(a), fall(b)
        ends = [x for x in (fa, fb) if x is not None]
        F = round((min(ends) - 0.25) * 60) if ends else 10 ** 6
        rb, ra = ride(b, F), ride(a, F)
        if not rb or not ra:
            continue
        dask = max((abs((val(a, n, 'ask') or 0) - (val(b, n, 'ask') or 0)) for n in range(REL, min(F, REL + 120)) if n in a.fr and n in b.fr and 'o' in a.fr[n] and 'o' in b.fr[n]), default=None)
        d = {k: (ra[k] - rb[k]) if ra[k] is not None and rb[k] is not None else None for k in ra}
        d['dask'] = dask
        tag = 'prim' if rid in prim else 'comp'
        agg[tag].append(d)
        print(f' {"P" if tag == "prim" else "c"} {rid:28s} swing: rail {rb["rmin"]:+6.1f}->{ra["rmin"]:+6.1f} at +{rb["to"]:.2f}/+{ra["to"]:.2f} s, yaw {rb["ymin"]:+5.0f}->{ra["ymin"]:+5.0f} | return roll {rb["rmax"] if rb["rmax"] is None else round(rb["rmax"],1)}->{ra["rmax"] if ra["rmax"] is None else round(ra["rmax"],1)} | REL: yaw {rb["yaw"]:+4.0f}->{ra["yaw"]:+4.0f} rail {rb["rail"]:+5.1f}->{ra["rail"]:+5.1f} bank {rb["bank"]:+5.1f}->{ra["bank"]:+5.1f} ask {rb["ask"]:+5.1f}->{ra["ask"]:+5.1f} hips {rb["tw"]:+4.0f}->{ra["tw"]:+4.0f} vS {rb["vS"]:.2f}->{ra["vS"]:.2f} | max |ask diff| after REL {dask:.2f}')
    for tag, ds in agg.items():
        if not ds:
            continue
        med = lambda k: statistics.median([d[k] for d in ds if d[k] is not None])
        cnt = lambda k: f'{sum(1 for d in ds if d[k] is not None and d[k] < 0)}/{sum(1 for d in ds if d[k] is not None)}'
        print(f' {tag} ({len(ds)}): median diff: least rail {med("rmin"):+.1f} ({cnt("rmin")} lower), its time {med("to"):+.2f} s ({cnt("to")} sooner), least yaw {med("ymin"):+.0f} ({cnt("ymin")} lower), return roll {med("rmax"):+.1f}; at REL: yaw {med("yaw"):+.1f} ({cnt("yaw")} lower) rail {med("rail"):+.1f} ({cnt("rail")} lower) bank {med("bank"):+.1f} hips {med("tw"):+.1f} ({cnt("tw")} lower) vS {med("vS"):+.2f} ({cnt("vS")} lower); max |ask diff| after REL: median {med("dask"):.2f}, max {max(d["dask"] for d in ds):.2f}')
