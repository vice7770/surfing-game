"""Coordinator's own reading of 3.8q (adapted from its 3.8k reader; arms braced, D1, D2, E1 sink-rail, E2 sink-half, E3 D1 speed-gated). Original note: reading of 3.8k (independent of the builder's tools). Canyon Big seeds 1-3, his address with the braced
legs; arms braced, hr (?hipsRelease=on), hrdry (+ deckHollow=dry), dry (deckHollow=dry alone), hr02/hr04 (KNOBS
releaseFor=0.2/0.4, sensitivity) on the same water. b1 = the 1 s turn (stick tS 1-2, release REL 2.0), b2 = the 2 s turn
(REL 3.0). o rows: vS (m/s through the water), hdg (world, deg), toward the steer from tS 1.0. Labels: each arm's
rides.jsonl (the report's cause rule).
1. b1: balance falls by stance; rule 9 line 1 (Compress balance falls); line 2 three ways on the Compress turns, paired
   with braced (median; pairs; up/down): as written (H by tS 2.5), at the release (H by 2.0), the run-on (H 2.5 - H 2.0);
   Crouch the same; line 3 on the bench (braced's lasting rides of any script lost); vS at 2.5 paired.
2. b2: balance falls after the release (rides up at 3.0), deep and tall; deep H by 3.0 and run-on (H 3.5 - H 3.0) paired;
   vS at REL+0.5 and REL+1.5 paired over every turn up in both.
3. m8: balance falls per arm and the lasting rides lost against braced."""
import json, collections, statistics as st, os, sys
R = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38q/runs'
wrap = lambda d: (d + 180) % 360 - 180
med = lambda xs: st.median(xs) if xs else float('nan')
up = lambda r, t: r['stood'] and not (r['fell'] and r['fellAt'] <= t) and not (r.get('cut') and r.get('cutAt') is not None and r['cutAt'] <= t)
bal = lambda r: r['stood'] and r['fell'] and r['cause'] == 'balance'
lasts = lambda r: r['stood'] and not r['fell'] and not r['cut']
parts = lambda k: k.split(':')
turn = lambda k: len(parts(k)) == 5 and parts(k)[3] in ('none', 'compress', 'crouch') and parts(k)[4] in ('left', 'right')
deep = lambda k: parts(k)[3] in ('compress', 'crouch')
side = lambda k: 1 if k.endswith(':left') else -1
SEEDS = (1, 2, 3)
def load(bench, arm, sea='big'):
    d = f'{R}/{bench}/{arm}'
    if not os.path.exists(f'{d}/rides.jsonl'): return None, None
    L = {r['id']: r for r in map(json.loads, open(f'{d}/rides.jsonl'))}
    O = collections.defaultdict(list)
    for s in SEEDS:
        p = f'{d}/{sea}_s{s}.jsonl'
        if not os.path.exists(p): continue
        for l in open(p):
            if l.startswith('{"kind":"o"'):
                x = json.loads(l)
                if 'rid' not in x: O[f'{sea}:s{s}:w{x["wave"]}:{x["script"]}'].append(x)
    for k in O: O[k].sort(key=lambda x: x['tS'])
    return L, O
def at(rs, t):
    if not rs: return None
    r = min(rs, key=lambda x: abs(x['tS'] - t)); return r if abs(r['tS'] - t) < 0.009 else None
def H(rs, k, t):
    a, b = at(rs, 1.0), at(rs, t); return side(k) * wrap(b['hdg'] - a['hdg']) if a and b else None
fmt = lambda d: f'{med(d):+.2f} ({len(d)}; {sum(1 for x in d if x > 0)}/{sum(1 for x in d if x < 0)})' if d else '-'
def paired(LB, OB, L, O, ids, f, t):
    out = []
    for k in ids:
        if k in L and up(L[k], t) and up(LB[k], t):
            a, b = f(OB.get(k, []), k), f(O.get(k, []), k)
            if a is not None and b is not None: out.append(b - a)
    return out
ARMS = ('braced', 'D1', 'D2', 'E1', 'E2', 'E3')
print('== 1. the 1 s turn (b1), REL 2.0')
LB, OB = load('b1', 'braced')
seeds_b = sorted({r['seed'] for r in LB.values()})
print(f'  braced seeds in labels: {seeds_b}; rides {len(LB)}')
for arm in ARMS:
    L, O = load('b1', arm)
    if L is None: print(f'  {arm}: no labels'); continue
    byst = {s: sum(1 for k in L if turn(k) and parts(k)[3] == s and bal(L[k])) for s in ('none', 'compress', 'crouch')}
    seeds = sorted({r['seed'] for r in L.values()})
    line = f'  {arm:6s} seeds {seeds} rides {len(L)} | balance falls tall/Compress/Crouch {byst["none"]}/{byst["compress"]}/{byst["crouch"]}'
    lost = [k for k in LB if lasts(LB[k]) and k in L and not lasts(L[k])]
    line += f' | line 3 (braced lasting, any script, lost): {len(lost)} {lost}'
    if arm != 'braced':
        for st_ in ('compress', 'crouch'):
            ids = [k for k in LB if turn(k) and parts(k)[3] == st_ and LB[k]['stood']]
            h25 = paired(LB, OB, L, O, ids, lambda rs, k: H(rs, k, 2.5), 2.5)
            h20 = paired(LB, OB, L, O, ids, lambda rs, k: H(rs, k, 2.0), 2.0)
            ro = paired(LB, OB, L, O, ids, lambda rs, k: (H(rs, k, 2.5) - H(rs, k, 2.0)) if H(rs, k, 2.5) is not None and H(rs, k, 2.0) is not None else None, 2.5)
            v25 = paired(LB, OB, L, O, ids, lambda rs, k: at(rs, 2.5)['vS'] if at(rs, 2.5) else None, 2.5)
            line += f'\n         {st_:8s} H by 2.5 {fmt(h25)} | H by 2.0 {fmt(h20)} | run-on {fmt(ro)} | vS at 2.5 {fmt(v25)}'
    print(line)
print('== 2. the 2 s turn (b2), REL 3.0')
LB, OB = load('b2', 'braced')
rel = 3.0
for arm in ARMS:
    L, O = load('b2', arm)
    if L is None: print(f'  {arm}: no labels'); continue
    seeds = sorted({r['seed'] for r in L.values()})
    deepf = sum(1 for k in L if turn(k) and deep(k) and up(L[k], rel) and bal(L[k]))
    tallf = sum(1 for k in L if turn(k) and not deep(k) and up(L[k], rel) and bal(L[k]))
    line = f'  {arm:6s} seeds {seeds} | balance falls after the release (rides up at 3.0): deep {deepf}, tall {tallf}'
    if arm != 'braced':
        ids = [k for k in LB if turn(k) and deep(k) and LB[k]['stood']]
        h30 = paired(LB, OB, L, O, ids, lambda rs, k: H(rs, k, rel), rel)
        ro = paired(LB, OB, L, O, ids, lambda rs, k: (H(rs, k, rel + 0.5) - H(rs, k, rel)) if H(rs, k, rel + 0.5) is not None and H(rs, k, rel) is not None else None, rel + 0.5)
        allt = [k for k in LB if turn(k) and LB[k]['stood']]
        v5 = paired(LB, OB, L, O, allt, lambda rs, k: at(rs, rel + 0.5)['vS'] if at(rs, rel + 0.5) else None, rel + 0.5)
        v15 = paired(LB, OB, L, O, allt, lambda rs, k: at(rs, rel + 1.5)['vS'] if at(rs, rel + 1.5) else None, rel + 1.5)
        line += f'\n         deep H by 3.0 {fmt(h30)} | deep run-on {fmt(ro)} | vS every turn REL+0.5 {fmt(v5)} REL+1.5 {fmt(v15)}'
    print(line)
print('== 3. Medium his way held to 8 s (m8)')
LB, _ = load('m8', 'braced', 'med')
for arm in ARMS:
    L, _ = load('m8', arm, 'med')
    if L is None: print(f'  {arm}: no labels'); continue
    f = sum(1 for r in L.values() if bal(r))
    lost = [k for k in LB if lasts(LB[k]) and k in L and not lasts(L[k])]
    print(f'  {arm:6s} rides {len(L)} balance falls {f} | braced lasting lost {len(lost)} {lost}')
