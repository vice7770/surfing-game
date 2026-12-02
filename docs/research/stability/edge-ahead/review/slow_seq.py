"""Coordinator's check: for the deep turns' balance falls after the release REL, the board's speed through the water (vS)
and roll toward the steer at the fall less 1.0, 0.5 and 0.25 s, and when vS first drops below 4 and 3 m/s after REL,
against the fall time."""
import json, sys, collections, os, statistics as st
REL = float(os.environ.get('REL', 3.0))
for d in sys.argv[1:]:
    L = {r['id']: r for r in map(json.loads, open(f'{d}/rides.jsonl'))}
    O = collections.defaultdict(list)
    for s in (1, 2, 3):
        for l in open(f'{d}/big_s{s}.jsonl'):
            if not l.startswith('{"kind":"o"'): continue
            x = json.loads(l)
            if 'rid' in x: continue
            p = x['script'].split(':')
            if len(p) != 2 or p[0] not in ('compress', 'crouch') or p[1] not in ('left', 'right'): continue
            O[f'big:s{s}:w{x["wave"]}:{x["script"]}'].append((x['tS'], x['vS'], x['roll']))
    rows = []
    for k, o in O.items():
        r = L.get(k)
        if not r or not r['stood'] or not r['fell'] or r['cause'] != 'balance' or r['fellAt'] <= REL or ':s1:w9:' in k: continue
        g = 1 if k.endswith(':left') else -1; tf = r['fellAt']
        at = lambda t: min(o, key=lambda z: abs(z[0] - t))
        v = [at(tf - dt)[1] for dt in (1.0, 0.5, 0.25)]; rl = [g * at(tf - dt)[2] for dt in (1.0, 0.5, 0.25)]
        t4 = next((z[0] for z in o if z[0] > REL and z[1] < 4), None); t3 = next((z[0] for z in o if z[0] > REL and z[1] < 3), None)
        rows.append((tf - REL, v, rl, None if t4 is None else tf - t4, None if t3 is None else tf - t3))
    if not rows: continue
    med = lambda xs: st.median(xs) if xs else float('nan')
    print(f'{d.rsplit("/",1)[-1]:15s} REL {REL}: {len(rows)} balance falls after the release, at REL + {med([r[0] for r in rows]):.2f} s (median)')
    print(f'   vS at fall -1.0 / -0.5 / -0.25 s: {med([r[1][0] for r in rows]):.2f} / {med([r[1][1] for r in rows]):.2f} / {med([r[1][2] for r in rows]):.2f} m/s')
    print(f'   roll toward the steer at fall -1.0 / -0.5 / -0.25 s: {med([r[2][0] for r in rows]):+.1f} / {med([r[2][1] for r in rows]):+.1f} / {med([r[2][2] for r in rows]):+.1f} deg')
    a4 = [r[3] for r in rows if r[3] is not None]; a3 = [r[4] for r in rows if r[4] is not None]
    print(f'   vS < 4 m/s before the fall: {len(a4)} of {len(rows)}, lead median {med(a4):.2f} s | vS < 3 m/s: {len(a3)} of {len(rows)}, lead median {med(a3):.2f} s')
