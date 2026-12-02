"""3.8i (3.8h's loader, its cache moved to 38i/cache so 38h/ is only read): load a probe run's rows into merged frames per ride, cached as a pickle in 38i/cache (earlier rounds' rows, 38h's included, are only read).

ride key: 'big:s<seed>:w<wave>:<script>'. Each frame merges the f row (unprefixed), the o row (prefixed 'o.' where a name
clashes), the w row ('w.' where it clashes) and this round's b row ('b.' where it clashes), on tS. Frames are in time
order; the last frame of a fall is the first frame off. Labels: the run's rides.jsonl (the report's own cause rule).
"""
import json
import os
import pickle
from collections import defaultdict

S = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad'
CACHE = f'{S}/38i/cache/'


def load_file(path, seed, group='big'):
    cache = CACHE + os.path.realpath(path).replace('/', '_') + '.pkl'
    os.makedirs(CACHE, exist_ok=True)
    if os.path.exists(cache) and os.path.getmtime(cache) >= os.path.getmtime(path):
        with open(cache, 'rb') as fh:
            return pickle.load(fh)
    rides = defaultdict(dict)
    control = None
    summaries = {}
    for line in open(path):
        if not line.startswith('{"kind":"'):
            continue
        d = json.loads(line)
        kind = d['kind']
        if kind == 'control':
            control = d
            continue
        if kind == 'summary':
            summaries[f'{group}:s{seed}:w{d["wave"]}:{d["script"]}'] = d
            continue
        if kind not in ('f', 'o', 'w', 'b') or 'script' not in d:
            continue
        key = f'{group}:s{seed}:w{d["wave"]}:{d["script"]}'
        tS = d['tS']
        fr = rides[key].setdefault(tS, {'tS': tS})
        for a, v in d.items():
            if a in ('kind', 'script', 'wave', 'tS'):
                continue
            if kind == 'f':
                fr[a] = v
            else:
                fr[a if a not in fr else f'{kind}.{a}'] = v
    out = {k: [fr[t] for t in sorted(fr)] for k, fr in rides.items()}
    res = {'control': control, 'rides': out, 'summaries': summaries}
    with open(cache, 'wb') as fh:
        pickle.dump(res, fh)
    return res


def load_run(run_dir, seeds=(1, 2, 3), group='big'):
    """(rides, labels, controls): rides {key: [frames]}, labels {key: rides.jsonl row}, controls {seed: control row}."""
    rides, controls = {}, {}
    for s in seeds:
        p = os.path.join(run_dir, f'{group}_s{s}.jsonl')
        if not os.path.exists(p):
            continue
        r = load_file(p, s, group)
        rides.update(r['rides'])
        controls[s] = r['control']
    labels = {}
    lp = os.path.join(run_dir, 'rides.jsonl')
    if os.path.exists(lp):
        for line in open(lp):
            d = json.loads(line)
            labels[d['id']] = d
    return rides, labels, controls


def side_of(key):
    """+1 a left steer, -1 a right steer, 0 straight or other."""
    return 1 if key.endswith(':left') else -1 if key.endswith(':right') else 0


def stance_of(key):
    return key.split(':')[3]


def at(frames, t, tol=0.009):
    """The frame at tS t (within tol), standing, or None."""
    best = None
    for fr in frames:
        if abs(fr['tS'] - t) <= tol and fr.get('at') == 1:
            if best is None or abs(fr['tS'] - t) < abs(best['tS'] - t):
                best = fr
    return best


def standing(frames):
    return [fr for fr in frames if fr.get('at') == 1 and fr.get('ph') == 'standing' and 'roll' in fr]
