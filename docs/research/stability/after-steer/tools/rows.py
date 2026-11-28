#!/usr/bin/env python3
"""3.6p: load a probe run's frame rows (f, o, w) per ride, merged by tS, with the report's ride line.

    from rows import load
    rides, frames = load(big_dir, tw_dir=None, scripts=None)

`big_dir` holds big_s1..3.jsonl and the report's rides.jsonl (stability-report --reuse); `tw_dir` the test wave's
tw-*.jsonl and its rides.jsonl. frames[id] is a list of dicts sorted by tS: the f row's fields, the o row's under 'o_'
where they clash (none of the read fields clash except 'yd', 'aRest', 'twA', 'twAct', 'sw', 'swT', 'aRaw', 'tw'), the w
row's under 'w_' where they clash. Read only; a cache (pickle) is kept beside the run in <cache>.
"""
import glob, json, os, pickle, hashlib

CACHE = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad/36p/cache'


def _merge(acc, kind, o):
    t = round(o['tS'], 4)
    d = acc.setdefault(t, {'tS': t})
    for k, v in o.items():
        if k in ('kind', 'script', 'wave', 'tS'):
            continue
        if k in d and kind != 'f':
            d[f'{kind}_{k}'] = v
        else:
            d[k] = v


def _read(path, rid_of, want):
    per = {}
    for line in open(path):
        if not line.startswith('{"kind":"'):
            continue
        k = line[9:10]
        if k not in 'fow' or line[10] != '"':
            continue
        o = json.loads(line)
        rid = rid_of(o)
        if rid not in want:
            continue
        _merge(per.setdefault(rid, {}), k, o)
    return {rid: [acc[t] for t in sorted(acc)] for rid, acc in per.items()}


def load(big_dir, tw_dir=None, scripts=None):
    key = hashlib.sha1(json.dumps([os.path.realpath(big_dir), tw_dir and os.path.realpath(tw_dir), scripts]).encode()).hexdigest()[:16]
    cp = os.path.join(CACHE, key + '.pkl')
    if os.path.exists(cp):
        return pickle.load(open(cp, 'rb'))
    rides = {}
    for d in [x for x in (big_dir, tw_dir) if x]:
        for line in open(os.path.join(d, 'rides.jsonl')):
            r = json.loads(line)
            if scripts is None or r['script'] in scripts:
                if r['group'] in ('big', 'tw-catch', 'tw-ride', 'med'):
                    rides[r['id']] = r
    frames = {}
    for p in sorted(glob.glob(os.path.join(big_dir, 'big_s*.jsonl'))):
        seed = os.path.basename(p)[5:-6]
        frames.update(_read(p, lambda o, s=seed: f"big:s{s}:w{o['wave']}:{o['script']}", rides))
    if tw_dir:
        for p in sorted(glob.glob(os.path.join(tw_dir, 'tw-*.jsonl'))):
            base = os.path.basename(p)[:-6]
            g, rest = base.split('_', 1)
            rid = f"{g}:{rest.replace('_', ':')}"
            if rid in rides:
                frames.update(_read(p, lambda o, r=rid: r, {rid}))
    os.makedirs(CACHE, exist_ok=True)
    pickle.dump((rides, frames), open(cp, 'wb'))
    return rides, frames
