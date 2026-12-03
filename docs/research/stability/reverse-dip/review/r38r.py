"""Coordinator's own reading of 3.8r (the reverse turn through the body). Compress reversal rides (compress:rev, :revR), Canyon Big
seeds 1-3, b1 and b2. Each arm against its base on the same seed and wave: braced arms against 3.8o's braced rows, dry arms against
3.8o's dry rows. Balance falls over the hold, two ways: the probe's own summary cause, and the report's labels (rides.jsonl) where an
arm has them. Lasting rides; those lost and gained against the base. The new-way heading at +0.5 s and +1.0 s after the reversal,
paired (o rows end at the fall; heading wrapped; new way = away from the first turn)."""
import json, os, statistics as st
S = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad'
wrap = lambda d: (d + 180) % 360 - 180
SC = {'compress:rev', 'compress:revR'}
def load(folder):
    rides = {}
    for s in (1, 2, 3):
        p = f'{folder}/big_s{s}.jsonl'
        if not os.path.exists(p): continue
        rel = hold = None
        for line in open(p):
            k = line[9:11]
            if k == 'co':
                d = json.loads(line); rel = d['turnAt'] + d['turnFor']; hold = d['hold']
            elif k == 'su':
                d = json.loads(line)
                if d['script'] in SC and d.get('stand') is not None: rides.setdefault((s, d['script'], d['wave']), {})['sum'] = (d['fellAfterStand'], d['cause'], hold, rel)
            elif k == 'o"':
                d = json.loads(line)
                if 'rid' not in d and d['script'] in SC: rides.setdefault((s, d['script'], d['wave']), {}).setdefault('o', []).append(d)
    lab = {}
    if os.path.exists(f'{folder}/rides.jsonl'):
        for r in map(json.loads, open(f'{folder}/rides.jsonl')):
            lab[r['id']] = r
    return rides, lab
def H(r, t):
    o = r.get('o', []); rel = r['sum'][3]
    a = min(o, key=lambda x: abs(x['tS'] - rel)) if o else None; b = min(o, key=lambda x: abs(x['tS'] - t)) if o else None
    if not a or not b or abs(a['tS'] - rel) > 0.02 or abs(b['tS'] - t) > 0.02: return None
    return wrap(b['hdg'] - a['hdg'])
for bench in ('b1', 'b2'):
    bases = {'braced': load(f'{S}/38o/runs/{bench}/braced'), 'dry': load(f'{S}/38o/runs/{bench}/dry')}
    for arm in ('braced', 'sink', 'sink-pace', 'up-pace', 'dry', 'dry-w1', 'dry-sink', 'dry-sink-pace', 'dry-up-pace'):
        base, blab = bases['dry' if arm.startswith('dry') else 'braced']
        if arm in ('braced', 'dry'): A, lab = base, blab
        else: A, lab = load(f'{S}/38r/runs/{bench}/{arm}')
        bal = lambda r: 'sum' in r and r['sum'][0] is not None and r['sum'][1] == 'balance' and r['sum'][0] <= r['sum'][2]
        lasting = lambda r: 'sum' in r and r['sum'][0] is None
        falls = sum(1 for r in A.values() if bal(r)); last = sum(1 for r in A.values() if lasting(r))
        lab_falls = sum(1 for k, r in lab.items() if r.get('stood') and r.get('fell') and r.get('cause') == 'balance' and (k.split(':')[3] if len(k.split(':')) > 3 else '') == 'compress' and k.split(':')[-1] in ('rev', 'revR')) if lab else None
        line = f'{bench} {arm:14s}: rides {len(A)}, balance falls {falls}' + (f' (labels {lab_falls})' if lab_falls is not None else '') + f', lasting {last}'
        if arm not in ('braced', 'dry'):
            lost = [k for k in base if lasting(base[k]) and k in A and not lasting(A[k])]
            gained = [k for k in base if k in A and not lasting(base[k]) and lasting(A[k])]
            line += f', lost {len(lost)}, gained {len(gained)}'
            for dt in (0.5, 1.0):
                d = []
                for k, r in A.items():
                    b = base.get(k)
                    if not b or 'sum' not in r or 'sum' not in b: continue
                    sgn = -1 if k[1] == 'compress:rev' else 1
                    t = r['sum'][3] + dt
                    x, y = H(r, t), H(b, t)
                    if x is not None and y is not None: d.append(sgn * (x - y))
                line += f' | new way +{dt}: {st.median(d):+.1f} ({len(d)}; {sum(1 for q in d if q > 0)} up)' if d else f' | +{dt}: none'
        print(line)
