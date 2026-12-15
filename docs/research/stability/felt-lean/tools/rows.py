"""The felt lean: the loader of this round (no code shared with round B's or the coordinator's readers).

One ride = (source, seed, script, wave). A step is 1/60 s; step k = round(tS * 60), tS the time since the stand.
Folders come from the environment: FL1 (this round's scratch folder). Saved rows are read from its neighbours
(<scratch>/dt1 round B's, <scratch>/39z 3.9z phase 2's) and never written.

Frames: the `o` row's angles are the rider's (+ toward the board's +x), degrees, the state AFTER the step. The `lq` row's
state and commands are the balance's own (the other sign), rad: what its tick of that step had. The tick runs on the
step's first substep, so its "now" is the state after the step before: lq[k] speaks of o[k - 1].
"""
import json, os, pickle

FL1 = os.environ.get('FL1', '').rstrip('/')
KEEP = {
    'f': ('vW', 'vG', 'st', 'sc', 'yaw', 'crs', 'res'),
    'o': ('roll', 'bank', 'rail', 'hdg', 'ask', 'dep', 'aRest', 'aRaw', 'tw', 'pRoll', 'pBank', 'pYaw', 'sRail', 'aSat', 'aBite', 'mS'),
    'lq': ('tk', 'xh', 'rx', 'ru', 'k0', 'b0', 'raw', 'sent', 'lo', 'hi', 'k1', 'b1', 'raw1', 'sent1', 'tl', 'fl'),
    'b': ('aoc', 'ff', 'kRail', 'kSp', 'kDep', 'kLean', 'kTw'),
    'c': ('m', 'n'),
}
VERSION = 3


def parse(path):
    rides = {}
    with open(path) as fh:
        for line in fh:
            kind = line[9:line.find('"', 9)]
            if kind != 'summary' and kind not in KEEP:
                continue
            row = json.loads(line)
            if 'script' not in row:
                continue
            ride = rides.setdefault((row['script'], row['wave']), {})
            if kind == 'summary':
                ride['end'] = row
                continue
            if 'tS' not in row:
                continue
            got = ride.setdefault(kind, {})
            got[round(row['tS'] * 60)] = {k: row[k] for k in KEEP[kind] if k in row}
    return rides


def load(path, tag, let_go=False):
    """{(script, wave): {'end': summary, 'f': {step: row}, ...}} of the rides that stood."""
    cache = f'{FL1}/cache/{tag}.pkl'
    rides = None
    if os.path.exists(cache) and os.path.getmtime(cache) > os.path.getmtime(path):
        with open(cache, 'rb') as fh:
            version, rides = pickle.load(fh)
        if version != VERSION:
            rides = None
    if rides is None:
        rides = parse(path)
        os.makedirs(f'{FL1}/cache', exist_ok=True)
        with open(cache + '.tmp', 'wb') as fh:
            pickle.dump((VERSION, rides), fh, protocol=4)
        os.replace(cache + '.tmp', cache)
    return {key: r for key, r in rides.items()
            if 'end' in r and r['end'].get('stand') is not None and 'o' in r and (let_go or not key[0].endswith(':lg'))}


def climbs_with_lq(seeds=(1, 2, 3, 4, 5)):
    """Round B's climbs with the balance's row: {(seed, script, wave): ride}."""
    out = {}
    for s in seeds:
        for (script, wave), r in load(f'{FL1}/../dt1/runs/L/on/big_s{s}.jsonl', f'dt1-L-s{s}').items():
            out[(s, script, wave)] = r
    return out


def saved(kind, seeds=(1, 2, 3, 4, 5)):
    """3.9z phase 2's control rows: kind 'T1', 'T2' or 'C'."""
    folder = {'T1': 'T/on/T1', 'T2': 'T/on/T2', 'C': 'C/on'}[kind]
    out = {}
    for s in seeds:
        for (script, wave), r in load(f'{FL1}/../39z/p2/runs/{folder}/big_s{s}.jsonl', f'39z-{kind}-s{s}').items():
            out[(s, script, wave)] = r
    return out


def end_step(r):
    t = r['end']['fellAfterStand']
    return round((8 if t is None else t) * 60)


def deep_leans(r):
    """Round B's registered rule, written again from its words (deep-turn/REGISTRATION.md section 2). A deep lean starts on
    the first step with the body's lean at 45 deg or more that is 0.4 s or more before the ride's end and more than 0.5 s
    after the last such step; a new one only after the lean has been under 30 deg. It comes back if the lean is under 30
    deg on a later step more than 0.2 s before the end, else it fell first. z: the first step with the deck at 30 deg or
    more toward the lean after its last step under 30 deg before the lean reaches 45."""
    o = r['o']
    steps = sorted(o)
    end = end_step(r)
    leans, inside, last = [], False, -10 ** 6
    for k in steps:
        size = abs(o[k]['bank'])
        if size >= 45 and k < end - 24:
            if not inside and k - last > 30:
                inside = True
                side = 1 if o[k]['bank'] > 0 else -1
                back = next((q for q in steps if k < q < end - 12 and abs(o[q]['bank']) < 30), None)
                below = [q for q in steps if q < k and side * o[q]['roll'] < 30]
                z = next((q for q in steps if q > below[-1]), None) if below else None
                leans.append({'k45': k, 'side': side, 'z': z, 'back': back, 'group': 'back' if back is not None else 'fell', 'end': end})
            last = k
        elif size < 30:
            inside = False
    return leans
