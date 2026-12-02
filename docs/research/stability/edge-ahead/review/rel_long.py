"""Coordinator's check: the release table on the long turn (2 s of stick, the release at tS REL = 3.0). Deep turns, s1 w9
apart, up at REL; the board's roll (o) and M = -side qRid (w) at REL, toward the steer; balance falls after the release
in REL..REL+1.5 and at any time after; and the same on the 1 s bench at REL = 2.0 for comparison."""
import json, sys, collections, os
REL = float(os.environ.get('REL', 3.0))
def load(d):
    L = {r['id']: r for r in map(json.loads, open(f'{d}/rides.jsonl'))}
    A = collections.defaultdict(dict)
    for s in (1, 2, 3):
        for l in open(f'{d}/big_s{s}.jsonl'):
            if not (l.startswith('{"kind":"o"') or l.startswith('{"kind":"w"')): continue
            x = json.loads(l)
            if 'rid' in x or abs(x['tS'] - REL) > 0.009: continue
            p = x['script'].split(':')
            if len(p) != 2 or p[0] not in ('compress', 'crouch') or p[1] not in ('left', 'right'): continue
            k = f'big:s{s}:w{x["wave"]}:{x["script"]}'
            if x['kind'] == 'o': A[k]['roll'] = x['roll']
            else: A[k]['q'] = x['qRid']
    return L, A
for d in sys.argv[1:]:
    L, A = load(d); c = collections.defaultdict(lambda: [0, 0, 0])
    for k, a in A.items():
        r = L.get(k)
        if not r or not r['stood'] or (r['fell'] and r['fellAt'] <= REL) or 'q' not in a or 'roll' not in a or ':s1:w9:' in k: continue
        g = 1 if k.endswith(':left') else -1; M = -g * a['q']; roll = g * a['roll']
        key = ('M>=70' if M >= 70 else 'M<70') + (' roll>=25' if roll >= 25 else ' roll<25')
        c[key][2] += 1; c[key][0] += (r['fell'] and r['cause'] == 'balance' and r['fellAt'] < REL + 1.5); c[key][1] += (r['fell'] and r['cause'] == 'balance')
    print(f'{d.rsplit("/",1)[-1]:15s} REL {REL}:', ' | '.join(f'{k}: {v[0]}/{v[2]} (any {v[1]})' for k, v in sorted(c.items())))
