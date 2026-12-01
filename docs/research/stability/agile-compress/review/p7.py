"""Coordinator's own check of 3.8b's runs, per stance (tall 'none', Compress, Crouch) on the 36 Big full-stick turns:
balance falls (the report's labels, by the run's own rides.jsonl), inside/after the steer (fellAt < 2.0 or not, tS),
lasting rides, lasting rides lost against today (3.6j), paired H by tS 2.5 against today and against braced (3.8a
fix-braced), median H of the rides up at 2.5, and deep-minus-tall on the same seed, wave and side (same design).
H: the o rows' hdg (world frame) from tS 1.0 to 2.5, toward the steer. Written independently of the builder's tools."""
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
RUNS = {'braced': f'{S}/38a/runs/fix-braced', 'ctl-braced': f'{S}/38b/runs/ctl-braced'}
for r in ('pic', 'pic-l05', 'pic-l1', 'half-est', 'half-gains'): RUNS[r] = f'{S}/38b/runs/{r}'
LOADED = {}
def load(run):
    if run not in LOADED:
        LOADED[run] = (labels(f'{RUNS[run]}/rides.jsonl'), {s: orows(f'{RUNS[run]}/big_s{s}.jsonl') for s in (1, 2, 3)})
    return LOADED[run]
def key(k):
    p = k.split(':'); return int(p[1][1:]), int(p[2][1:]), ':'.join(p[3:])
def ids_for(stance):
    return [k for k in T if k.startswith('big:') and len(k.split(':')) == 5 and k.split(':')[3] == stance and k.split(':')[4] in ('left', 'right') and T[k]['stood']]
def paired(Ra, RJa, Rb, RJb, ids):
    d = []
    for k in ids:
        s_, w_, sc = key(k)
        if k in Ra and k in Rb and up(Ra[k], 2.5) and up(Rb[k], 2.5):
            a, b = H(RJa[s_][(w_, sc)]), H(RJb[s_][(w_, sc)])
            if a is not None and b is not None: d.append(b - a)
    return d
fmt = lambda d: f'{st.median(d):+.2f} ({len(d)})' if d else '-'
RB, RJB = load('braced')
for run in ['braced', 'pic', 'pic-l05', 'pic-l1', 'half-est', 'half-gains']:
    R, RJ = load(run)
    print(f'== {run}')
    tallH = {}
    for stance in ('none', 'compress', 'crouch'):
        ids = ids_for(stance)
        falls = [k for k in ids if k in R and R[k]['stood'] and R[k]['fell'] and R[k]['cause'] == 'balance']
        inside = sum(1 for k in falls if R[k]['fellAt'] < 2.0)
        nl = sum(1 for k in ids if k in R and lasts(R[k]))
        lost = [k for k in ids if lasts(T[k]) and k in R and not lasts(R[k])]
        dT = paired(T, TJ, R, RJ, ids); dB = paired(RB, RJB, R, RJ, ids)
        allup = []
        for k in ids:
            s_, w_, sc = key(k)
            if k in R and up(R[k], 2.5):
                h = H(RJ[s_][(w_, sc)])
                if h is not None: allup.append(h)
        vs_tall = []
        for k in ids:
            s_, w_, sc = key(k); kt = f'big:s{s_}:w{w_}:none:{k.split(":")[4]}'
            if stance != 'none' and k in R and kt in R and up(R[k], 2.5) and up(R[kt], 2.5):
                a, b = H(RJ[s_][(w_, sc)]), H(RJ[s_][(w_, 'none:' + k.split(':')[4])])
                if a is not None and b is not None: vs_tall.append(a - b)
        print(f"  {stance:8s} n {len(ids)} | bal {len(falls)} ({inside}/{len(falls)-inside}) | lasts {nl} | lost {len(lost)} {lost} | H vs today {fmt(dT)} | vs braced {fmt(dB)} | all-up {fmt(allup)} | vs tall {fmt(vs_tall)}")
