"""Coordinator's checks of 3.8h, part 3: (c) the entry table with the builder's reading (the fate while still below 4 m/s:
a fall in that stretch by its cause; back above 4 m/s or the hold's end counts as up; other causes out of the denominator);
and the S rides whose entry is already inside the roll-over (|bank| >= 60 at the entry, or the fall within 0.1 s);
(d) the picture's roll error 0.25 s ahead: b row kR[3] (15 ticks) against the o row's roll 15 ticks later, at the frame
offsets -1, 0, +1, both signs; bands below 4 m/s after the release and 6-9 m/s; bl's turns."""
import json, collections, statistics as st
R = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38h/runs'
med = lambda xs: st.median(xs) if xs else float('nan')
up = lambda r, t: r['stood'] and not (r['fell'] and r['fellAt'] <= t) and not (r.get('cut') and r.get('cutAt') is not None and r['cutAt'] <= t)
turn = lambda k: k.split(':')[3] in ('none', 'compress', 'crouch') and k.split(':')[4] in ('left', 'right')
def load(run, kinds):
    L = {r['id']: r for r in map(json.loads, open(f'{R}/{run}/rides.jsonl'))}
    K = {k: collections.defaultdict(list) for k in kinds}
    for s in (1, 2, 3):
        for l in open(f'{R}/{run}/big_s{s}.jsonl'):
            for kd in kinds:
                if l.startswith('{"kind":"%s"' % kd):
                    x = json.loads(l)
                    if 'rid' not in x: K[kd][f'big:s{s}:w{x["wave"]}:{x["script"]}'].append(x)
    for kd in kinds:
        for k in K[kd]: K[kd][k].sort(key=lambda x: x['tS'])
    return L, K
bins = [(0, 5), (5, 10), (10, 20), (20, 999)]; T = collections.defaultdict(lambda: [0, 0, 0, 0])
inside = []
for run, rel, hold in (('bl', 3.0, 6.0), ('b1', 2.0, 5.0)):
    L, K = load(run, ('o',)); O = K['o']
    for k, rs in O.items():
        r = L.get(k)
        if not r or not up(r, rel): continue
        e = next((x for x in rs if x['tS'] > rel + 1e-9 and (not r['fell'] or x['tS'] < r['fellAt']) and x['vS'] < 4), None)
        if not e or e['tS'] > hold - 1.0: continue
        # the slow stretch: from the entry while vS < 4
        stretch_end = next((x['tS'] for x in rs if x['tS'] > e['tS'] and x['vS'] >= 4), None)
        fell_in = r['fell'] and r['fellAt'] > e['tS'] and (stretch_end is None or r['fellAt'] <= stretch_end + 1e-9)
        b = next(i for i, (lo, hi) in enumerate(bins) if lo <= abs(e['bank']) < hi)
        c = T[(run, b)]; c[0] += 1
        if fell_in: c[1 if r['cause'] == 'balance' else 2] += 1
        else: c[3] += 1
        if run == 'bl' and turn(k) and r['fell'] and r['cause'] == 'balance' and r['fellAt'] > e['tS']:
            inside.append((k, round(abs(e['bank']), 1), round(r['fellAt'] - e['tS'], 2)))
print('(c) the entry table, the builder\'s reading: balance falls / (balance + up) [other causes]:')
for i, (lo, hi) in enumerate(bins):
    a, b = T[('bl', i)], T[('b1', i)]
    f = lambda c: f'{c[1]}/{c[1] + c[3]} [{c[2]}]'
    print(f'   {lo}-{hi if hi < 999 else ""}: bl {f(a)} | b1 {f(b)} | both {a[1] + b[1]}/{a[1] + a[3] + b[1] + b[3]}')
print('   bl S-type rides (balance fall after the entry): |bank| at the entry, entry -> fall (s):', sorted(inside, key=lambda x: -x[1]))
print(f'   of them already past 60 deg at the entry: {sum(1 for x in inside if x[1] >= 60)}; the fall within 0.1 s: {sum(1 for x in inside if x[2] <= 0.1)}')
# (d)
L, K = load('bl', ('o', 'b')); O, B = K['o'], K['b']
res = collections.defaultdict(list)
for k, bs in B.items():
    r = L.get(k)
    if not r or not turn(k) or k not in O: continue
    os_ = O[k]; idx = {round(x['tS'] * 60): x for x in os_}
    for x in bs:
        if 'kR' not in x or not x.get('kAt'): continue
        t = round(x['tS'] * 60)
        o_now = idx.get(t)
        if not o_now or x['tS'] <= 3.0 or (r['fell'] and x['tS'] >= r['fellAt']): continue
        band = 'slow' if o_now['vS'] < 4 else ('speed' if 6 <= o_now['vS'] <= 9 else None)
        if not band: continue
        for off in (-1, 0, 1):
            o_f = idx.get(t + 15 + off)
            if not o_f or (r['fell'] and o_f['tS'] >= r['fellAt']): continue
            for sg in (1, -1):
                res[(band, off, sg)].append(abs(sg * x['kR'][3] - o_f['roll']))
        o_p = idx.get(t - 1)
        if o_p:
            for sg in (1, -1): res[(band, 'kP', sg)].append(abs(sg * x['kP'][0] - o_p['roll']))
print('(d) median |roll error|, bl turns after the release (band, offset in frames, sign): n, median')
for key in sorted(res, key=str):
    print('   ', key, len(res[key]), f'{med(res[key]):.2f}')
