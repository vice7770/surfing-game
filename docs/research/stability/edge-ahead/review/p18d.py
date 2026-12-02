"""As p15d, but the rider's moment M = -g qRid (N m) at tS 2.0 instead of the board's roll; and the two together."""
import json, sys, collections, os
STANCES = tuple(os.environ.get('STANCES', 'compress,crouch').split(','))
def load(d):
    L = {r['id']: r for r in map(json.loads, open(f'{d}/rides.jsonl'))}
    A = collections.defaultdict(dict)
    for s in (1, 2, 3):
        for l in open(f'{d}/big_s{s}.jsonl'):
            if not (l.startswith('{"kind":"o"') or l.startswith('{"kind":"w"')): continue
            x = json.loads(l)
            if 'rid' in x or abs(x['tS'] - 2.0) > 0.009: continue
            p = x['script'].split(':')
            if len(p) != 2 or p[0] not in STANCES or p[1] not in ('left', 'right'): continue
            k = f'big:s{s}:w{x["wave"]}:{x["script"]}'
            if x['kind'] == 'o': A[k]['roll'] = x['roll']
            else: A[k]['q'] = x['qRid']
    return L, A
BINS = [(-999, 50), (50, 60), (60, 70), (70, 80), (80, 999)]
for d in sys.argv[1:]:
    L, A = load(d)
    cnt = collections.defaultdict(lambda: [0, 0]); both = collections.defaultdict(lambda: [0, 0])
    for k, a in A.items():
        r = L.get(k)
        if not r or not r['stood'] or (r['fell'] and r['fellAt'] <= 2.0) or 'q' not in a or ':s1:w9:' in k: continue
        g = 1 if k.endswith(':left') else -1; M = -g * a['q']; roll = g * a['roll']
        after = r['fell'] and r['cause'] == 'balance' and r['fellAt'] < 3.5
        b = next(i for i, (lo, hi) in enumerate(BINS) if lo <= M < hi); cnt[b][1] += 1; cnt[b][0] += after
        key = ('M>=70' if M >= 70 else 'M<70') + (' roll>=25' if roll >= 25 else ' roll<25'); both[key][1] += 1; both[key][0] += after
    print(f'{d.rsplit("/",1)[-1]:10s}', ' | '.join(f'{BINS[i][0] if BINS[i][0] > -999 else "<"}-{BINS[i][1] if BINS[i][1] < 999 else ""}: {cnt[i][0]}/{cnt[i][1]}' for i in range(len(BINS))), '||', ' '.join(f'{k}: {v[0]}/{v[1]}' for k, v in sorted(both.items())))
