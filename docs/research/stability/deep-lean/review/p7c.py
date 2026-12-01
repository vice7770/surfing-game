"""Coordinator's own check of 3.8c's runs, per stance (tall 'none', Compress, Crouch) on the 36 Big full-stick turns:
balance falls (each run's own labels), inside/after the steer (fellAt < 2.0 or not), lasting rides, lasting rides lost
against today (3.6j's off labels) and against braced (3.8a fix-braced), paired H by tS 2.5 against today (3.6j off rows),
against braced, the median H of the rides up at 2.5, and the deep turn less tall's on the same seed, wave and side, both
the same run's tall and braced's tall. H: the o rows' hdg (world) from tS 1.0 to 2.5, toward the steer. Independent of
the builder's tools (adapted from my 3.8b reader p7.py)."""
import json, sys, collections, statistics as st
S = sys.argv[1]
wrap = lambda d: (d + 180) % 360 - 180
def labels(path): return {r['id']: r for r in map(json.loads, open(path))}
def orows(path):
    F = collections.defaultdict(list)
    for l in open(path):
        if l.startswith('{"kind":"o"'):
            o = json.loads(l)
            if 'rid' not in o: F[(o['wave'], o['script'])].append(o)
    return F
def at(rs, t, tol=0.009):
    if not rs: return None
    r = min(rs, key=lambda o: abs(o['tS'] - t)); return r if abs(r['tS'] - t) < tol else None
def side_of(rs):
    x = [o['ask'] for o in rs if 1.0 <= o['tS'] < 2.0 and o['ask'] != 0]; return (1 if st.mean(x) > 0 else -1) if x else 0
def H(rs):
    a0, a1 = at(rs, 1.0), at(rs, 2.5); return side_of(rs) * wrap(a1['hdg'] - a0['hdg']) if a0 and a1 else None
up = lambda r, t: r['stood'] and (not r['fell'] or r['fellAt'] > t) and not (r['cut'] and r.get('cutAt') is not None and r['cutAt'] <= t)
lasts = lambda r: r['stood'] and not r['fell'] and not r['cut']
T = labels(f'{S}/review36j/m/off/big/rides.jsonl')
TJ = {s: orows(f'{S}/36j/scr/off/big_s{s}.jsonl') for s in (1, 2, 3)}
C = f'{S}/38c/runs'
RUNS = {'braced': (f'{S}/38a/runs/fix-braced', None), 'ctl-braced': (f'{C}/ctl-braced', None),
        'cfA-body': (f'{C}/cfA-lever', None), 'cfB': (f'{C}/cfB-design0', None),
        'cfD': (f'{C}/cfD-dip', f'{C}/cfD-dip-tw/rides.jsonl'), 'on': (f'{C}/fix-on', None)}
LOADED = {}
def load(run):
    if run not in LOADED:
        d, lab = RUNS[run]
        LOADED[run] = (labels(lab or f'{d}/rides.jsonl'), {s: orows(f'{d}/big_s{s}.jsonl') for s in (1, 2, 3)})
    return LOADED[run]
def key(k):
    p = k.split(':'); return int(p[1][1:]), int(p[2][1:]), ':'.join(p[3:])
def ids_for(stance):
    return [k for k in T if k.startswith('big:') and len(k.split(':')) == 5 and k.split(':')[3] == stance and k.split(':')[4] in ('left', 'right') and T[k]['stood']]
def Hof(RJ, k):
    s_, w_, sc = key(k); return H(RJ[s_].get((w_, sc), []))
def paired(Ra, RJa, Rb, RJb, ids, ka=lambda k: k):
    d = []
    for k in ids:
        a_k = ka(k)
        if a_k in Ra and k in Rb and up(Ra[a_k], 2.5) and up(Rb[k], 2.5):
            a, b = Hof(RJa, a_k), Hof(RJb, k)
            if a is not None and b is not None: d.append(b - a)
    return d
fmt = lambda d: f'{st.median(d):+.2f} ({len(d)}; {sum(1 for x in d if x > 0)}/{sum(1 for x in d if x < 0)})' if d else '-'
RB, RJB = load('braced')
tall_of = lambda k: ':'.join(k.split(':')[:3] + ['none', k.split(':')[4]])
for run in sys.argv[2:]:
    R, RJ = load(run)
    print(f'== {run}')
    for stance in ('none', 'compress', 'crouch'):
        ids = ids_for(stance)
        miss = [k for k in ids if k not in R]
        falls = [k for k in ids if k in R and R[k]['stood'] and R[k]['fell'] and R[k]['cause'] == 'balance']
        inside = sum(1 for k in falls if R[k]['fellAt'] < 2.0)
        nl = sum(1 for k in ids if k in R and lasts(R[k]))
        lostT = [k for k in ids if lasts(T[k]) and k in R and not lasts(R[k])]
        lostB = [k for k in ids if k in RB and lasts(RB[k]) and k in R and not lasts(R[k])]
        dT = paired(T, TJ, R, RJ, ids); dB = paired(RB, RJB, R, RJ, ids)
        allup = [h for h in (Hof(RJ, k) for k in ids if k in R and up(R[k], 2.5)) if h is not None]
        vrun, vbr = [], []
        if stance != 'none':
            vrun = paired(R, RJ, R, RJ, ids, tall_of); vbr = paired(RB, RJB, R, RJ, ids, tall_of)
        print(f"  {stance:8s} n {len(ids)} miss {len(miss)} | bal {len(falls)} ({inside}/{len(falls)-inside}) | lasts {nl} | lost vs today {len(lostT)} vs braced {len(lostB)} | H vs today {fmt(dT)} | vs braced {fmt(dB)} | all-up {fmt(allup)} | vs tall run {fmt(vrun)} braced's tall {fmt(vbr)}")
        if lostT: print('     lost vs today:', lostT)
