"""The board's roll at the release (tS 2.0) against what follows, every deep turn (Compress and Crouch, Big s1-3, the
1 s stick) up at 2.0: per roll bin, the rides that fall by balance after the release before tS 3.5 / all rides in the bin.
Also the waves' s1 w9 rides apart (roll near 0 at the release in every arm), and the attached flag 'at' at 2.0."""
import json, sys, collections
def load(d):
    L = {r['id']: r for r in map(json.loads, open(f'{d}/rides.jsonl'))}
    A = {}
    for s in (1, 2, 3):
        for l in open(f'{d}/big_s{s}.jsonl'):
            if not (l.startswith('{"kind":"o"') or l.startswith('{"kind":"f"')): continue
            x = json.loads(l)
            if 'rid' in x or abs(x['tS'] - 2.0) > 0.009: continue
            p = x['script'].split(':')
            if len(p) != 2 or p[0] not in STANCES or p[1] not in ('left', 'right'): continue
            A.setdefault(f'big:s{s}:w{x["wave"]}:{x["script"]}', {}).update({('roll' if x['kind'] == 'o' else 'at'): (x['roll'] if x['kind'] == 'o' else x['at']), **({'froth': x.get('fr')} if x['kind'] == 'f' else {})})
    return L, A
import os
STANCES = tuple(os.environ.get('STANCES', 'compress,crouch').split(','))
BINS = [(-90, 15), (15, 20), (20, 25), (25, 30), (30, 90)]
for d in sys.argv[1:]:
    L, A = load(d)
    cnt = collections.defaultdict(lambda: [0, 0]); w9 = []
    for k, a in A.items():
        r = L.get(k)
        if not r or not r['stood'] or (r['fell'] and r['fellAt'] <= 2.0) or 'roll' not in a: continue
        g = 1 if k.endswith(':left') else -1; roll = g * a['roll']
        after = r['fell'] and r['cause'] == 'balance' and r['fellAt'] < 3.5
        if ':s1:w9:' in k: w9.append((k, round(roll, 1), a.get('at'), a.get('froth'), r['fellAt'] if r['fell'] else None)); continue
        b = next(i for i, (lo, hi) in enumerate(BINS) if lo <= roll < hi)
        cnt[b][1] += 1; cnt[b][0] += after
    print(f'{d.rsplit("/",1)[-1]:10s}', ' | '.join(f'{BINS[i][0] if BINS[i][0] > -90 else "<"}-{BINS[i][1] if BINS[i][1] < 90 else ""}: {cnt[i][0]}/{cnt[i][1]}' for i in range(len(BINS))), '| s1 w9:', w9[:1], f'(n {len(w9)})')
