"""3.8a: load a flow-probe run (f, o, w rows) into merged frames per ride, cached as a pickle in 3.8d's own scratch (`38d/cache/`), so earlier rounds' rows are only read.

ride key: (seed, script, wave). Each frame: the f row's fields, the o row's (prefixed 'o.' where they clash) and the w
row's (prefixed 'w.' where they clash), merged on tS. Frames are in time order; the last frame of a fall is the first
frame off (at 0).
"""
import json
import os
import pickle
from collections import defaultdict

KEEP_F = None  # keep all


def load_run(path, seed):
    cache = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38g/cache/' + os.path.realpath(path).replace('/', '_') + '.pkl'
    os.makedirs(os.path.dirname(cache), exist_ok=True)
    if os.path.exists(cache) and os.path.getmtime(cache) >= os.path.getmtime(path):
        with open(cache, 'rb') as fh:
            return pickle.load(fh)
    rides = defaultdict(dict)
    control = None
    summaries = {}
    for line in open(path):
        if not line.startswith('{"kind":"'):
            continue
        k = line[9:10]
        d = json.loads(line)
        kind = d['kind']
        if kind == 'control':
            control = d
            continue
        if kind == 'summary':
            summaries[(seed, d['script'], d['wave'])] = d
            continue
        if kind not in ('f', 'o', 'w') or 'script' not in d:
            continue
        key = (seed, d['script'], d['wave'])
        tS = d['tS']
        fr = rides[key].setdefault(tS, {'tS': tS})
        for a, v in d.items():
            if a in ('kind', 'script', 'wave', 'tS'):
                continue
            if kind == 'f':
                fr[a] = v
            else:
                name = a if a not in fr else f'{kind}.{a}'
                fr[name] = v
    out = {}
    for key, frames in rides.items():
        out[key] = [frames[t] for t in sorted(frames)]
    res = {'control': control, 'rides': out, 'summaries': summaries}
    with open(cache, 'wb') as fh:
        pickle.dump(res, fh)
    return res


def load_labels(path):
    lab = {}
    for line in open(path):
        d = json.loads(line)
        lab[(d['seed'], d['script'], d['wave'])] = d
    return lab


def load_set(run_dir, pattern='big_s{seed}.jsonl', seeds=(1, 2, 3)):
    rides = {}
    summaries = {}
    controls = {}
    for seed in seeds:
        p = os.path.join(run_dir, pattern.format(seed=seed))
        if not os.path.exists(p):
            continue
        r = load_run(p, seed)
        rides.update(r['rides'])
        summaries.update(r['summaries'])
        controls[seed] = r['control']
    return rides, summaries, controls
