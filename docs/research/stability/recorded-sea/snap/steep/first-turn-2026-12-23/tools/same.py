"""Does today's game ride the same in separate runs of one sea? Every ride with the same surfer and the same whole plan, compared in every column both runs wrote.
python3 -I same.py files…"""
import json, sys, collections, re
def rides(f):
    out = {}
    for l in open(f):
        r = json.loads(l)
        if r['kind'] != 'approach' or not r['plan'] or r['end'] == 'cut off' or r['face'] != 'now': continue
        out[(r['wave'], r['x'], json.dumps({k: v for k, v in r['plan'].items() if v is not None}, sort_keys=True))] = r
    return out
D = collections.defaultdict(dict); t = collections.Counter(); bad = []
for f in sys.argv[1:]: D[re.search(r'(\d+)\.jsonl', f).group(1)][f] = rides(f)
for sea, runs in D.items():
    L = list(runs)
    for i, a in enumerate(L):
        for b in L[i + 1:]:
            for k in set(runs[a]) & set(runs[b]):
                x, y = runs[a][k], runs[b][k]
                n = min(len(x['climb']), len(y['climb'])); m = min(len(x['climb'][0]), len(y['climb'][0]))
                ok = len(x['climb']) == len(y['climb']) and all(x['climb'][j][:m] == y['climb'][j][:m] for j in range(n)) and x['end'] == y['end'] and x['up'] == y['up']
                t['pairs'] += 1; t['same'] += ok; t[f'{m} columns'] += 1
                if not ok: bad.append((a, b, k, x['end'], x['up'], y['end'], y['up']))
print(dict(t))
for x in bad[:6]: print(x)
