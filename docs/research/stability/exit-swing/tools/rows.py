"""3.8w: load the saved probe rows of one arm folder (read only).

load(folder, group, seeds, keep) -> {ride id: Ride}; ride id = '<group>:s<seed>:w<wave>:<script>' (the report's).
Ride.fr[n] = {'f': row, 'o': row, 'w': row, 'r': row} for each standing frame, n = round(tS * 60).
Ride.label = the folder's rides.jsonl row (fell, cause, fellAt, stood). `keep(script)` filters scripts.
"""
import json
import os
import pickle

S = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad'
CACHE = f'{S}/38w/cache'


class Ride:
    def __init__(self, rid):
        self.id = rid
        self.fr = {}
        self.label = None
        self.ctl = None

    @property
    def sd(self):
        return 1 if self.id.endswith(':left') else -1


def _key(group, seed, r):
    return f'{group}:s{seed}:w{r["wave"]}:{r["script"]}'


def load(folder, group, seeds, keep=lambda s: True, tag=None, want=None):
    """`want`: substrings; a row line is parsed only if it holds one of them (speed; `keep` still decides)."""
    os.makedirs(CACHE, exist_ok=True)
    if tag:
        p = f'{CACHE}/{tag}.pkl'
        if os.path.exists(p):
            return pickle.load(open(p, 'rb'))
    labels = {}
    rp = f'{folder}/rides.jsonl'
    if os.path.exists(rp):
        for line in open(rp):
            x = json.loads(line)
            labels[x['id']] = x
    rides = {}
    for s in seeds:
        fn = f'{folder}/{group}_s{s}.jsonl'
        if not os.path.exists(fn):
            continue
        ctl = None
        for line in open(fn):
            if not line.startswith('{"kind":"'):
                continue
            k = line[9]
            if line[10] != '"':
                if line.startswith('{"kind":"control"'):
                    ctl = json.loads(line)
                continue
            if k not in 'fowr':
                continue
            if want is not None and not any(w in line for w in want):
                continue
            x = json.loads(line)
            if 'script' not in x or not keep(x['script']):
                continue
            if k == 'f' and x.get('ph') != 'standing':
                continue
            rid = _key(group, s, x)
            rd = rides.get(rid)
            if rd is None:
                rd = rides[rid] = Ride(rid)
                rd.ctl = ctl
            n = round(x['tS'] * 60)
            rd.fr.setdefault(n, {})[k] = x
    for rid, rd in rides.items():
        rd.label = labels.get(rid)
    if tag:
        pickle.dump(rides, open(f'{CACHE}/{tag}.pkl', 'wb'))
    return rides


def fall(rd):
    L = rd.label
    if L is None:
        return None
    return L['fellAt'] if L.get('fell') else None


def balance_fall(rd):
    L = rd.label
    return L is not None and L.get('fell') and L.get('cause') == 'balance'
