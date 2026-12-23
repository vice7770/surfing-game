"""Coordinator's own paired read: A2 - A0 heading change toward the steer at +0.3/+0.5/+0.75/+1.0 s after the stick
(tS 1.0 -> frame 60), Compress left/right turns on b1, seeds 1-3; a turn counts only if attached (f.ph standing) on every
frame from the stick to the sample in BOTH arms. Heading is o.hdg in degrees, wrapped; left = +, right negated."""
import json, os, sys, statistics as st, collections
runs = sys.argv[1]
def load(v):
    O = collections.defaultdict(dict); F = collections.defaultdict(dict)
    for s in (1, 2, 3):
        for l in open(os.path.join(runs, 'b1', v, f'big_s{s}.jsonl')):
            if '"compress:left"' not in l and '"compress:right"' not in l: continue
            r = json.loads(l)
            if r.get('kind') not in ('o', 'f') or 'wave' not in r or 'tS' not in r: continue
            k = (s, r['wave'], r['script']); i = round(r['tS'] * 60)
            if r['kind'] == 'o': O[k][i] = r
            elif r['kind'] == 'f': F[k][i] = r
    return O, F
A0, A2 = load('A0'), load('A2')
for dt in (18, 30, 45, 60):
    d = []
    for k in A0[0]:
        if k not in A2[0]: continue
        sg = 1 if k[2].endswith('left') else -1
        ok = True; h = []
        for (O, F) in (A0, A2):
            fr = [F[k].get(i) for i in range(60, 61 + dt)]
            if any(x is None or x['ph'] != 'standing' for x in fr) or O[k].get(60) is None or O[k].get(60 + dt) is None: ok = False; break
            h.append(sg * (((O[k][60 + dt]['hdg'] - O[k][60]['hdg']) + 180) % 360 - 180))
        if ok: d.append(h[1] - h[0])
    up = sum(1 for x in d if x > 0)
    print(f"+{dt/60:.2f} s: paired A2-A0 heading {st.median(d):+.2f} deg, {up}/{len(d)} up")
