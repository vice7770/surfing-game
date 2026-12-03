"""Coordinator's own reading of 3.8q's held-out check (Note 1): b1 (the 1 s turn, REL 2.0) on Canyon Big seeds 4-5, arms braced,
D1, E3. From the probe's own summary rows (fellAfterStand, cause) and o rows: balance falls within the hold by stance, lasting
rides lost against braced (any script), and Compress's H by tS 2.5 paired with braced (heading wrapped; o rows end at the fall)."""
import json, os, statistics as st
R = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38q/runs/h1'
wrap = lambda d: (d + 180) % 360 - 180
def load(arm):
    rides = {}
    for s in (4, 5):
        p = f'{R}/{arm}/big_s{s}.jsonl'
        if not os.path.exists(p): continue
        hold = None
        for line in open(p):
            k = line[9:11]
            if k == 'co': hold = json.loads(line)['hold']
            elif k == 'su':
                d = json.loads(line)
                if d.get('stand') is not None: rides.setdefault((s, d['script'], d['wave']), {})['sum'] = (d['fellAfterStand'], d['cause'], hold)
            elif k == 'o"':
                d = json.loads(line)
                if 'rid' not in d: rides.setdefault((s, d['script'], d['wave']), {}).setdefault('o', []).append(d)
    return rides
def H(r, t):
    o = r.get('o', [])
    a = min(o, key=lambda x: abs(x['tS'] - 1.0)) if o else None; b = min(o, key=lambda x: abs(x['tS'] - t)) if o else None
    if not a or not b or abs(a['tS'] - 1.0) > 0.02 or abs(b['tS'] - t) > 0.02: return None
    return wrap(b['hdg'] - a['hdg'])
B = load('braced')
lasts = lambda r: 'sum' in r and r['sum'][0] is None
for arm in ('braced', 'D1', 'E3'):
    A = B if arm == 'braced' else load(arm)
    falls = {st_: sum(1 for (s, sc, w), r in A.items() if sc.split(':')[0] == st_ and sc.split(':')[-1] in ('left', 'right') and 'sum' in r and r['sum'][0] is not None and r['sum'][1] == 'balance' and r['sum'][0] <= r['sum'][2]) for st_ in ('none', 'compress', 'crouch')}
    turns = sum(1 for (s, sc, w), r in A.items() if sc.startswith('compress:') and sc.split(':')[-1] in ('left', 'right'))
    line = f'{arm:6s}: stood {len(A)}; Compress turns {turns}; balance falls on turns tall/Compress/Crouch {falls["none"]}/{falls["compress"]}/{falls["crouch"]}'
    if arm != 'braced':
        lost = [k for k in B if lasts(B[k]) and k in A and not lasts(A[k])]
        d = []
        for k, r in A.items():
            if not k[1].startswith('compress:') or k[1].split(':')[-1] not in ('left', 'right'): continue
            b = B.get(k)
            if not b: continue
            sgn = 1 if k[1].endswith('left') else -1
            x, y = H(r, 2.5), H(b, 2.5)
            if x is not None and y is not None: d.append(sgn * (x - y))
        line += f' | lost {len(lost)} {lost} | Compress H by 2.5 {st.median(d):+.2f} ({len(d)} pairs; {sum(1 for q in d if q > 0)} up, {sum(1 for q in d if q < 0)} down)' if d else ' | no pairs'
    print(line)
