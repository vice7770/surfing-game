"""Round B (the deep turn): the loader. One ride = one (set, seed, script, wave); its rows by kind and by step
(step = round(tS * 60), tS the time since the stand, s). A pickle per source file is kept in <round scratch>/cache.

The round's scratch folder comes from the environment: DT1 (this round's, <session scratch>/dt1). The saved control rows
of 3.9z phase 2 are read from DT1/../39z/p2/runs (never written). Sets:
  'C'  the two climb drives (hisway:climb, hisway:climb1), 8 s
  'T1' full stick from tS 1.0 for 1 s (hisway:left, right, rev, revR), 8 s
  'T2' full stick from tS 1.0 for 2 s (hisway:left, right), 8 s
Source 'old' = 3.9z phase 2's rows (seeds 1 to 5); 'new' = this round's rows (LQTAP=on added; seeds 1 to 10).
"""
import glob, json, os, pickle, sys

DT1 = os.environ.get('DT1', '').rstrip('/')
KINDS = ('f', 'o', 'w', 'p', 'r', 'b', 'bd', 'lc', 'cp', 's', 'c', 'lq', 'kv', 'lg')
SETS = {'C': 'C/on', 'T1': 'T/on/T1', 'T2': 'T/on/T2',
        # this round's own (source 'new' only): the climbs with the `lq` row (seeds 3 to 5 also carry the :lg drives),
        # the climbs of seeds 1 and 2 with the :lg drives, and T2's two drives with their :lg twins.
        'L': 'L/on', 'P': 'P/on', 'PT': 'PT/on/T2'}


def root(source):
    if not DT1:
        raise SystemExit('set DT1 to the round scratch folder')
    return f'{DT1}/../39z/p2/runs' if source == 'old' else f'{DT1}/runs'


def parse(path, kinds):
    rides = {}
    with open(path) as fh:
        for line in fh:
            if not line.startswith('{"kind":"'):
                continue
            k = line[9:line.find('"', 9)]
            if k != 'summary' and k not in kinds:
                continue
            if '"script"' not in line:
                continue
            r = json.loads(line)
            if 'script' not in r or 'wave' not in r:
                continue
            e = rides.setdefault((r['script'], r['wave']), {'s_': None})
            if k == 'summary':
                e['s_'] = r
            else:
                if 'tS' not in r:
                    continue
                e.setdefault(k, {})[round(r['tS'] * 60)] = r
    return rides


def load(source, name, seeds=(1, 2, 3, 4, 5), kinds=KINDS, stood=True, lg=False):
    """{(name, seed, script, wave): {'s_': summary, 'f': {step: row}, ...}} for the rides that stood.
    The :lg rides (probe P1) are left out unless `lg` is true."""
    out = {}
    for seed in seeds:
        path = f'{root(source)}/{SETS[name]}/big_s{seed}.jsonl'
        if not os.path.exists(path):
            continue
        cache = f'{DT1}/cache/{source}-{name}-s{seed}.pkl'
        rides = None
        if os.path.exists(cache) and os.path.getmtime(cache) > os.path.getmtime(path):
            with open(cache, 'rb') as fh:
                kept, rides = pickle.load(fh)
            if not set(kinds) <= set(kept):
                rides = None
        if rides is None:
            rides = parse(path, KINDS)
            os.makedirs(f'{DT1}/cache', exist_ok=True)
            with open(cache + '.tmp', 'wb') as fh:
                pickle.dump((KINDS, rides), fh, protocol=pickle.HIGHEST_PROTOCOL)
            os.replace(cache + '.tmp', cache)
        for (script, wave), e in rides.items():
            if e['s_'] is None:
                continue
            if stood and e['s_'].get('stand') is None:
                continue
            if script.endswith(':lg') and not lg:
                continue
            out[(name, seed, script, wave)] = e
    return out


if __name__ == '__main__':
    for name in SETS:
        R = load(sys.argv[1] if len(sys.argv) > 1 else 'old', name)
        print(name, len(R), 'rides that stood')
