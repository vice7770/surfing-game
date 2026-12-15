import json, sys
sys.argv = sys.argv[:2]
exec(open('rc.py').read().split("C = [f'")[0])
S = sys.argv[1]
def load2(path):
    rides = {}
    for line in open(path):
        if not line.startswith(('{"kind":"f"', '{"kind":"summary"', '{"kind":"w"', '{"kind":"r"')): continue
        o = json.loads(line); key = (o.get('script'), o.get('wave'))
        R = rides.setdefault(key, {'f': {}, 'w': {}, 'r': {}, 'sum': None})
        if o['kind'] == 'summary': R['sum'] = o
        else: R[o['kind']][round(o['tS'], 4)] = o
    return rides
out = []
sets = [(f'{S}/39w/runs/on/big_s{i}.jsonl', ('hisway:climb', 'hisway:climb1')) for i in range(1, 6)] + \
       [(f'{S}/39v/runs/p2/on/{T}/big_s{i}.jsonl', ('hisway:left', 'hisway:right', 'hisway:rev', 'hisway:revR')) for T in ('T1', 'T2') for i in range(1, 6)]
for path, drives in sets:
    for (sc, wv), R in load2(path).items():
        if sc not in drives or R['sum'] is None or R['sum'].get('stand') is None: continue
        k, t = klass(R)
        if k != 'iii': continue
        ts = sorted(x for x, f in R['f'].items() if f.get('ph') == 'standing' and t - 1.0 <= x < t and x in R['r'] and x in R['w'])
        sg = 1 if R['w'][ts[-1]]['cA'] >= 0 else -1
        I = {}
        for a, b in zip(ts[:-1], ts[1:]):
            for src, v in R['r'][b]['own'].items(): I[src] = I.get(src, 0) + sg * v * (b - a)
        water = I.get('riderWater', 0) + I.get('hand', 0)
        pos = sum(v for v in I.values() if v > 0)
        out.append((path.split('/runs/')[1], sc, wv, round(water, 3), round(water / pos if pos else 0, 4)))
print('class (iii) falls:', len(out), '; water integral (rad/s) max', max(o[3] for o in out), 'min', min(o[3] for o in out))
print('largest water shares of the positive source integrals (per source, not grouped):', sorted((o[4] for o in out), reverse=True)[:4])
