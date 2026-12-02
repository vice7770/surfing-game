"""3.8e exploration: per deep turn, the time series tS 0.8-3.5 of the board's roll, the balance's predicted roll and bank,
the rider's moment M = -g qRid, the ankle torque aT, the lean sent mS (all toward the steer), and the label."""
import json, sys, collections, pickle, os
def load(d, stances=('compress', 'crouch'), sides=('left', 'right'), t0=0.8, t1=3.6):
    cache = f'/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38e/explore/cache_{d.strip("/").replace("/", "_")[-60:]}_{"-".join(stances)}.pkl'
    if os.path.exists(cache): return pickle.load(open(cache, 'rb'))
    L = {r['id']: r for r in map(json.loads, open(f'{d}/rides.jsonl'))}
    T = collections.defaultdict(dict)
    for s in (1, 2, 3):
        for l in open(f'{d}/big_s{s}.jsonl'):
            if not (l.startswith('{"kind":"o"') or l.startswith('{"kind":"w"')): continue
            x = json.loads(l)
            if 'script' not in x: continue
            if x['tS'] < t0 - 1e-6 or x['tS'] > t1: continue
            p = x['script'].split(':')
            if len(p) != 2 or p[0] not in stances or p[1] not in sides: continue
            k = f'big:s{s}:w{x["wave"]}:{x["script"]}'
            g = 1 if p[1] == 'left' else -1
            row = T[k].setdefault(round(x['tS'] * 60), {})
            if x['kind'] == 'o':
                row.update(roll=g * x['roll'], pRoll=g * (x['pRoll'] or 0), pBank=g * (x['pBank'] or 0), bank=g * x['bank'], mS=g * (x.get('mS') or 0), ask=g * x['ask'], hdg=g * x['hdg'], aRest=g * x['aRest'] * 57.2958, vS=x['vS'])
            else:
                row.update(M=-g * x['qRid'], aT=g * x['aT'])
    out = (L, dict(T))
    pickle.dump(out, open(cache, 'wb'))
    return out
