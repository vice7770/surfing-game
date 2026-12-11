"""3.9q phase 14, V.3: the smoke test's pass lines (bank20's beta over tS 0.5-2 s, the largest |w|, non-finite fields).
usage: python3 -I p14smoke.py <the run's big_s4.jsonl>"""
import json, math, sys
fn = sys.argv[1]
betas = []; wmax = 0; nulls = 0; rows = 0; rides = set(); sat = []; qh = []
def scan(v):
    if v is None: return 1
    if isinstance(v, list): return sum(scan(x) for x in v)
    return 0
for line in open(fn):
    r = json.loads(line)
    if r.get('script') not in ('hisway:bank20', 'hisway:slip0'): continue
    k = r['kind']
    if k in ('b', 'bk', 'sh'):
        rows += 1
        keys = ('vb', 'vr', 'bu', 'bf') if k == 'b' else (('beta', 'qHb', 'wE') if not r.get('first') else ()) if k == 'bk' else ('wbA',)
        nulls += sum(scan(r.get(x)) for x in keys)
    if k == 'bk' and r['script'] == 'hisway:bank20':
        rides.add(r['wave'])
        if 0.5 <= r['tS'] <= 2: betas.append(r['beta']); sat.append(r['sat']); qh.append(abs(r['qHb']))
        for x in ('w0', 'wE'):
            if r.get(x): wmax = max(wmax, math.sqrt(sum(c * c for c in r[x])))
    if k == 'sh' and r.get('wbA'):
        wmax = max(wmax, math.sqrt(sum(c * c for c in r['wbA'])))
betas.sort(); qh.sort()
print(f'bank20 rides {len(rides)}; beta tS 0.5-2 p50 {betas[len(betas)//2] if betas else None} (n {len(betas)}, p10 {betas[len(betas)//10] if betas else None}, p90 {betas[9*len(betas)//10] if betas else None}); sat mean {sum(sat)/len(sat) if sat else None}; |qH| p50 {qh[len(qh)//2] if qh else None}')
print(f'max |w| {wmax:.2f} rad/s; rows {rows}, null fields {nulls}')
