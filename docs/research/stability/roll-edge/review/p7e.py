"""Coordinator's own check of 3.8d's runs (adapted from my 3.8c reader p7c.py; independent of the builder's tools).
Per stance on the 36 Big full-stick turns: balance falls (each run's own labels), inside/after the steer (fellAt < END,
and the <= END reading), lasting rides, lasting rides lost against today (3.6j's off labels) and against the reference
(3.8a's fix-braced, or REF), paired H by HEND against today, against the reference, the median H of the rides up at HEND,
and the deep turn less the reference's tall on the same seed, wave and side: over the rides up in both (arm deep, ref
tall), and over the rides up in all three (arm deep, ref deep, ref tall) beside the reference's own deep less tall.
H: the o rows' hdg (world) from tS 1.0 to HEND, toward the steer."""
import json, sys, os, collections, statistics as st
S = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad'
N = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38d/runs'
END = float(os.environ.get('END', 2.0)); HEND = float(os.environ.get('HEND', 2.5))
REF = os.environ.get('REF', f'{S}/38a/runs/fix-braced')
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
    a0, a1 = at(rs, 1.0), at(rs, HEND); return side_of(rs) * wrap(a1['hdg'] - a0['hdg']) if a0 and a1 else None
up = lambda r, t: r['stood'] and (not r['fell'] or r['fellAt'] > t) and not (r['cut'] and r.get('cutAt') is not None and r['cutAt'] <= t)
lasts = lambda r: r['stood'] and not r['fell'] and not r['cut']
T = labels(f'{S}/review36j/m/off/big/rides.jsonl')
TJ = {s: orows(os.environ.get('TODAY_ROWS', f'{S}/36z/big-three') + f'/big_s{s}.jsonl') for s in (1, 2, 3)}
LOADED = {}
def load(d):
    if d not in LOADED:
        LOADED[d] = (labels(f'{d}/rides.jsonl'), {s: orows(f'{d}/big_s{s}.jsonl') for s in (1, 2, 3)})
    return LOADED[d]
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
        if a_k in Ra and k in Rb and up(Ra[a_k], HEND) and up(Rb[k], HEND):
            a, b = Hof(RJa, a_k), Hof(RJb, k)
            if a is not None and b is not None: d.append(b - a)
    return d
fmt = lambda d: f'{st.median(d):+.2f} ({len(d)}; {sum(1 for x in d if x > 0)}/{sum(1 for x in d if x < 0)})' if d else '-'
RB, RJB = load(REF)
tall_of = lambda k: ':'.join(k.split(':')[:3] + ['none', k.split(':')[4]])
for run in sys.argv[1:]:
    R, RJ = load(run if run.startswith('/') else f'{N}/{run}')
    print(f'== {run}  (END {END}, HEND {HEND}, REF {os.path.basename(REF)})')
    for stance in ('none', 'compress', 'crouch'):
        ids = ids_for(stance)
        if not any(k in R for k in ids): continue
        miss = [k for k in ids if k not in R]
        falls = [k for k in ids if k in R and R[k]['stood'] and R[k]['fell'] and R[k]['cause'] == 'balance']
        inside = sum(1 for k in falls if R[k]['fellAt'] < END); inside_le = sum(1 for k in falls if R[k]['fellAt'] <= END + 1e-9)
        nl = sum(1 for k in ids if k in R and lasts(R[k]))
        lostT = [k for k in ids if lasts(T[k]) and k in R and not lasts(R[k])]
        lostB = [k for k in ids if k in RB and lasts(RB[k]) and k in R and not lasts(R[k])]
        dT = paired(T, TJ, R, RJ, ids); dB = paired(RB, RJB, R, RJ, ids)
        allup = [h for h in (Hof(RJ, k) for k in ids if k in R and up(R[k], HEND)) if h is not None]
        line = f"  {stance:8s} n {len(ids)} miss {len(miss)} | bal {len(falls)} (<END {inside}/{len(falls)-inside}; <=END {inside_le}) | lasts {nl} | lost vs today {len(lostT)} vs ref {len(lostB)} | H vs today {fmt(dT)} | vs ref {fmt(dB)} | all-up {fmt(allup)}"
        if stance != 'none':
            v2 = paired(RB, RJB, R, RJ, ids, tall_of)
            a3, b3 = [], []
            for k in ids:
                tk = tall_of(k)
                if k in R and k in RB and tk in RB and up(R[k], HEND) and up(RB[k], HEND) and up(RB[tk], HEND):
                    ha, hb, ht = Hof(RJ, k), Hof(RJB, k), Hof(RJB, tk)
                    if None not in (ha, hb, ht): a3.append(ha - ht); b3.append(hb - ht)
            line += f" | vs ref tall (2-way) {fmt(v2)} | same rides arm {fmt(a3)} ref {fmt(b3)}"
        print(line)
        if lostT: print('     lost vs today:', lostT)
