"""3.8q (3.8n's, copied unchanged): 3.8n: m8 (his way steered, Medium, held to 8 s): each arm's balance falls with the speed through the water 0.25 s before
the fall (o.vS) and the fall time, against braced; and the falls below 4 m/s (rule 5's slow end).
usage: python3 -I m8_falls.py <m8 dir> [arm ...]"""
import json, os, sys
d, arms = sys.argv[1], ['braced'] + (sys.argv[2:] or ['D1', 'D2', 'D3'])
def load(a):
    lab = {json.loads(l)['id']: json.loads(l) for l in open(f'{d}/{a}/rides.jsonl')}
    vs = {}
    for s in (1, 2, 3):
        for line in open(f'{d}/{a}/med_s{s}.jsonl'):
            if line.startswith('{"kind":"o"'):
                r = json.loads(line)
                vs.setdefault(f'med:s{s}:w{r["wave"]}:{r["script"]}', {})[round(r['tS'] * 60)] = r['vS']
    return lab, vs
data = {a: load(a) for a in arms}
for a in arms:
    lab, vs = data[a]
    falls = []
    for k, r in sorted(lab.items()):
        if ':hisway:' not in k or not r['stood'] or not r['fell'] or r['cause'] != 'balance':
            continue
        rows = vs.get(k, {})
        n = round((r['fellAt'] - 0.25) * 60)
        v = rows.get(n, rows.get(max([m for m in rows if m <= n], default=-1)))
        falls.append((k, r['fellAt'], v))
    slow = [f for f in falls if f[2] is not None and f[2] < 4]
    print(f'{a:7s}: steered balance falls {len(falls)}, of them below 4 m/s 0.25 s before: {len(slow)}; '
          + ', '.join(f'{k.replace("med:", "")} {t:.2f} s {v:.1f}' for k, t, v in falls))
bl = data['braced'][0]
for a in arms[1:]:
    lab = data[a][0]
    diff = [k for k in bl if ':hisway:' in k and bl[k]['stood'] and (bl[k]['fell'], bl[k].get('cause'), bl[k].get('fellAt')) != (lab[k]['fell'], lab[k].get('cause'), lab[k].get('fellAt'))]
    print(f'{a} against braced, steered rides whose fate differs ({len(diff)}): ' + '; '.join(
        f'{k.replace("med:", "")} {bl[k]["cause"]} {bl[k]["fellAt"]:.2f} -> {lab[k]["cause"]} {lab[k]["fellAt"]:.2f}' for k in diff))
