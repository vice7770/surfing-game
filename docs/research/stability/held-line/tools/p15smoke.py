"""3.9q phase 15, W.3: the push's smoke test pass lines. After the ramp (the row's scale 1), on every step the push
covered whole (span 1): rail40's |qH| and nose40's mH within 40 +- 0.5 N m; the board's largest |w|; non-finite fields.
usage: python3 -I p15smoke.py <the run's big_s4.jsonl>"""
import json, math, sys
off = []; wmax = 0.0; nulls = 0; rows = 0; rides = set()
def bad(v):
    if v is None: return 1
    if isinstance(v, list): return sum(bad(x) for x in v)
    return 0
for line in open(sys.argv[1]):
    r = json.loads(line)
    k = r['kind']
    if r.get('script') not in ('hisway:rail40', 'hisway:nose40') or k not in ('b', 'bp', 'sh'): continue
    rows += 1
    if k == 'b': nulls += sum(bad(r.get(x)) for x in ('vb', 'vr', 'bu', 'bf'))
    if k == 'sh':
        nulls += bad(r.get('wbA'))
        if r.get('wbA'): wmax = max(wmax, math.sqrt(sum(c * c for c in r['wbA'])))
    if k == 'bp':
        rides.add((r['script'], r['wave']))
        if r.get('first'): continue
        nulls += sum(bad(r.get(x)) for x in ('beta', 'qH', 'mH', 'wE'))
        for x in ('w0', 'wE'):
            if r.get(x): wmax = max(wmax, math.sqrt(sum(c * c for c in r[x])))
        if r['scale'] == 1 and r['span'] == 1:
            v = abs(r['qH']) if r['axis'] == 'rail' else r['mH']
            off.append((abs(v - 40), r['script']))
off.sort()
print(f'rides {len(rides)}; full-push steps {len(off)}; largest |push - 40| {off[-1][0] if off else None} N m; max |w| {wmax:.2f} rad/s; rows {rows}; non-finite fields {nulls}')
