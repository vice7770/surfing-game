"""Coordinator's per-stance check of 3.8k's b2 (the 2 s turn, REL 3.0) and its untouched-ride identity: falls after the
release by stance, the run-on (H 3.5 - H 3.0) and vS at REL+0.5 paired with braced, per stance; then row identity (o and b
rows, every field but hT) of the tall turns on b1 and of m8, hr against braced and hrdry against dry."""
import json, collections, statistics as st, os
exec(open('r38k.py').read().split("ARMS = ")[0])
rel = 3.0
LB, OB = load('b2', 'braced')
for arm in ('hr', 'hrdry', 'dry'):
    L, O = load('b2', arm)
    for s in ('compress', 'crouch'):
        fb = sum(1 for k in LB if turn(k) and parts(k)[3] == s and up(LB[k], rel) and bal(LB[k]))
        fa = sum(1 for k in L if turn(k) and parts(k)[3] == s and up(L[k], rel) and bal(L[k]))
        ids = [k for k in LB if turn(k) and parts(k)[3] == s and LB[k]['stood']]
        ro = paired(LB, OB, L, O, ids, lambda rs, k: (H(rs, k, rel + 0.5) - H(rs, k, rel)) if H(rs, k, rel + 0.5) is not None and H(rs, k, rel) is not None else None, rel + 0.5)
        v5 = paired(LB, OB, L, O, ids, lambda rs, k: at(rs, rel + 0.5)['vS'] if at(rs, rel + 0.5) else None, rel + 0.5)
        print(f'b2 {arm:5s} {s:8s} falls after REL {fb} -> {fa} | run-on {fmt(ro)} | vS REL+0.5 {fmt(v5)}')
def rows(bench, arm, sea):
    d = f'{R}/{bench}/{arm}'; out = collections.defaultdict(list)
    for s in SEEDS:
        p = f'{d}/{sea}_s{s}.jsonl'
        if not os.path.exists(p): continue
        for l in open(p):
            if l.startswith('{"kind":"o"') or l.startswith('{"kind":"b"'):
                x = json.loads(l); x.pop('hT', None)
                if 'rid' in x: continue
                out[(s, x.get('wave'), x.get('script'))].append(x)
    return out
for bench, a, b, sea, pick in (('b1', 'hr', 'braced', 'big', lambda sc: sc.startswith('none')), ('m8', 'hr', 'braced', 'med', lambda sc: True), ('m8', 'hrdry', 'dry', 'med', lambda sc: True), ('b1', 'hrdry', 'dry', 'big', lambda sc: sc.startswith('none'))):
    A, B = rows(bench, a, sea), rows(bench, b, sea)
    ks = [k for k in B if k[2] and pick(k[2])]
    same = sum(1 for k in ks if A.get(k) == B[k]); n = sum(len(B[k]) for k in ks)
    print(f'{bench} {a} vs {b} ({sea}): {same}/{len(ks)} scripts row-identical ({n} rows), hT left out')
