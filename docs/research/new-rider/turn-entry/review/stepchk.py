"""Coordinator's own read of 3.8c's step on 3.9j b1/A0 (Big vb, dry legs, seeds 1-3): every standing frame tS 1.0-2.5 of the
left/right turns with vW 8.5-10.5 m/s; median rail toward the steer per 20 N.m bin of M = -side*o.rRider; per stance."""
import json, os, sys, statistics as st, collections
runs = sys.argv[1]; B = collections.defaultdict(list)
for s in (1, 2, 3):
    F = {}
    rows = [json.loads(l) for l in open(os.path.join(runs, 'b1', 'A0', f'big_s{s}.jsonl'))]
    for r in rows:
        if r.get('kind') == 'f' and 'wave' in r: F[(r['wave'], r['script'], round(r['tS'] * 60))] = r
    for r in rows:
        if r.get('kind') != 'o' or 'wave' not in r: continue
        sc = r['script']
        if not (sc.endswith(':left') or sc.endswith(':right')) or not (1.0 <= r['tS'] <= 2.5): continue
        f = F.get((r['wave'], sc, round(r['tS'] * 60)))
        if f is None or f['ph'] != 'standing' or not (8.5 <= f['vW'] <= 10.5): continue
        sg = 1 if sc.endswith('left') else -1
        M = -sg * r['rRider']; B[(sc.split(':')[0], int(M // 20) * 20)].append(sg * r['rail'])
for stc in ('none', 'compress', 'crouch'):
    print(stc, '  '.join(f"{b}-{b+20}: {st.median(B[(stc, b)]):.1f} (n {len(B[(stc, b)])})" for b in (0, 20, 40, 60, 80) if B[(stc, b)]))
