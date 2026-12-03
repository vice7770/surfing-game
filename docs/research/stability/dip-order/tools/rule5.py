"""3.8q: rule 5 on his way steered (m8): per arm, the steered balance falls that come 0.25 s or more sooner than braced's on the
same ride (or on a ride lasting with braced), with the speed through the water (o.vS) 0.25 s before the arm's fall and braced's.
usage: python3 -I rule5.py <m8 dir> [arm ...]"""
import json, sys
d, arms = sys.argv[1], sys.argv[2:] or ['D1', 'D2', 'E1', 'E2', 'E3']
def load(a):
    lab = {json.loads(l)['id']: json.loads(l) for l in open(f'{d}/{a}/rides.jsonl')}
    vs = {}
    for s in (1, 2, 3):
        for line in open(f'{d}/{a}/med_s{s}.jsonl'):
            if line.startswith('{"kind":"o"'):
                r = json.loads(line); vs.setdefault(f'med:s{s}:w{r["wave"]}:{r["script"]}', {})[round(r['tS'] * 60)] = r['vS']
    return lab, vs
def v(vs, k, t):
    rows = vs.get(k, {}); n = round(t * 60)
    m = max([x for x in rows if x <= n], default=None)
    return None if m is None else rows[m]
bl, bv = load('braced')
for a in arms:
    lab, av = load(a)
    out = []
    for k in sorted(bl):
        if ':hisway:' not in k or k.endswith(':hisway') or not bl[k]['stood']:
            continue
        r = lab[k]
        if not (r['fell'] and r['cause'] == 'balance'):
            continue
        base = bl[k]['fellAt'] if bl[k]['fell'] else 99
        if r['fellAt'] <= base - 0.25:
            out.append(f'{k.replace("med:", "")} {bl[k]["cause"] if bl[k]["fell"] else "lasts"} {base:.2f} (vS {v(bv, k, base - 0.25)}) -> {r["fellAt"]:.2f} (vS {v(av, k, r["fellAt"] - 0.25)})')
    slow = sum(1 for x in out if float(x.rsplit('vS ', 1)[1].rstrip(')')) < 4)
    print(f'{a}: {len(out)} balance falls 0.25 s or more sooner than braced, {slow} of them below 4 m/s 0.25 s before' + ''.join(f'\n  {x}' for x in out))
