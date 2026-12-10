"""3.9p Part 1: shared helpers for the readers of round 3.9o's rows (read only)."""
import pickle, math, os
# The pickles `load.py` wrote: PK=<scratch>/39p/ana/pk (one per arm and seed, e.g. P_s1.pk from <scratch>/39o/runs/P/on/big_s1.jsonl).
D = os.environ.get('PK', os.path.dirname(os.path.abspath(__file__)) + '/pk')
BW = 73 * 9.81
PRESS = [1.0 + 0.5 * k for k in range(6)]
_c = {}
def arm(name, seed):
    k = (name, seed)
    if k not in _c: _c[k] = pickle.load(open(f'{D}/{name}_s{seed}.pk', 'rb'))
    return _c[k]
def hold_arm(name):
    return 'P' if name in ('L', 'D') else name
def fell(s): return s['fellAfterStand'] is not None and s['fellAfterStand'] <= 5.0
def pairs(name, stance):
    """(seed, wave, pump ride, hold ride) for holds that lasted; hold from the arm's own file (P for L and D)."""
    out = []
    for seed in (1, 2, 3):
        a, h = arm(name, seed), arm(hold_arm(name), seed)
        for (script, wave), hr in h.items():
            if script != f'hold:{stance}' or hr['summary'] is None or hr['summary'].get('stand') is None: continue
            pr = a.get((f'pump:{stance}', wave))
            if not pr or pr['summary'] is None or pr['summary'].get('standSea') != hr['summary'].get('standSea'): continue
            if fell(hr['summary']): continue
            out.append((seed, wave, pr, hr))
    return out
def idx(rows):
    return {round(r['tS'] * 60): r for r in rows}
def pitch(b):  # deg, nose up +
    return math.degrees(math.asin(max(-1, min(1, b['bf'][1]))))
def rollv(b):  # board roll from its up vector about its forward axis, deg (right rail down +)
    f, u = b['bf'], b['bu']
    # right = f x up_world ... use the world-up component of the board's right axis: right = u x f
    rx = u[1]*f[2]-u[2]*f[1]; ry = u[2]*f[0]-u[0]*f[2]; rz = u[0]*f[1]-u[1]*f[0]
    return math.degrees(math.asin(max(-1, min(1, ry))))
def phase(t):
    """(pump k, s into it) for tS t, presses at 1.0 + 0.5k."""
    if t < 1.0: return (-1, t - 1.0)
    k = min(5, int((t - 1.0) / 0.5 + 1e-9))
    return (k, t - PRESS[k])
