"""3.9q phase 2: 3.9l's copy (`docs/research/stability/hip-lead/tools/`), unchanged.
3.8o (3.8p's, with 3.8r's `o.rv`): the rides of one variant folder, read once, and the report's own fall labels (REGISTRATION.md §3).

`load(folder, group='big', seeds=(1, 2, 3), keep=None)` returns {ride id: Ride}, the id the report's
(`big:s<seed>:w<wave>:<script>`). A Ride holds `frames`, {tick: {field: value}}, the f, o, w, b and r rows of one
standing frame merged by tick (tick = round(tS * 60)); `summary`, the ride's summary row; `label`, the report's labels; and
`control`, the folder's control row. Fields keep their row's names; where two rows share a name the later kind wins, so
the shared names are taken with a prefix: the w row's `twA` and `twAct` become `w.twA`, `w.twAct`; the r row's `st` becomes
`r.st` (the f row's `st` is the stick); the b row's `at` stays `b.at`... (only names the readers use are listed in RENAME).

`keep(script)`: which scripts to keep (all by default).

The labels are `scripts/stability-report.ts`'s `measure`, line for line: the standing frames are the f rows with a
numeric `res`; a fall's escape is the onset of the last run of frames with m1, m2, m3 or mf (gaps <= BRIDGE bridged)
that ends within BRIDGE of the last standing frame, else the fall's time; the froth minimum is min(0, fr) over the
standing frames with 0 <= tS <= escape; the twin's speed is the twin's `tw` row of the same wave at the stand + 0.7 s
(within half a step); the cause is `wave` when the twin's speed is missing or under 3.6 m/s, else `whitewater` when the
froth minimum is <= -0.1, else `balance`. Checked against 3.8k's own report labels (`test_readers.py`).
"""
import json
import os

STEP = 1 / 60
BRIDGE = 0.05
TWIN_AT = 0.7
TWIN_LINE = 3.6
FROTH_LINE = -0.1
KINDS = ('f', 'o', 'w', 'b', 'r')
RENAME = {('w', 'twA'): 'w.twA', ('w', 'twAct'): 'w.twAct', ('w', 'sw'): 'w.sw', ('w', 'yd'): 'w.yd', ('w', 'kn'): 'w.kn',
          ('w', 'aRest'): 'w.aRest', ('r', 'st'): 'r.st', ('b', 'at'): 'b.at', ('o', 'yRails'): 'o.yRails',
          ('o', 'bf'): 'o.bf',  # 3.8p: the o row's board-first read-out (a `bf` vector exists in another row)
          ('o', 'rv'): 'o.rv'}  # 3.8r: the o row's reverse-dip read-out
SKIP = {'kind', 'script', 'wave', 'tS'}


class Ride:
    __slots__ = ('id', 'seed', 'wave', 'script', 'frames', 'summary', 'label', 'control', 'fall_rows')

    def __init__(self, rid, seed, wave, script):
        self.id, self.seed, self.wave, self.script = rid, seed, wave, script
        self.frames = {}
        self.summary = None
        self.label = None
        self.control = None
        self.fall_rows = []


def last_run(frames, hit):
    """`lastRun` of the report: frames are f rows in order (dicts with tS)."""
    if not frames:
        return None
    end = frames[-1]['tS']
    last = -1
    for i in range(len(frames) - 1, -1, -1):
        if hit(frames[i]):
            last = i
            break
    if last < 0 or end - frames[last]['tS'] > BRIDGE + 1e-9:
        return None
    onset = frames[last]['tS']
    prev = onset
    for i in range(last - 1, -1, -1):
        if not hit(frames[i]):
            continue
        if prev - frames[i]['tS'] > BRIDGE + STEP + 1e-9:
            break
        onset = frames[i]['tS']
        prev = onset
    return onset


def label(summary, f_rows, twin_rows):
    """The report's `measure` labels for one organic ride: {stood, fell, fellAt, cause, lasts}."""
    stood = summary.get('stand') is not None
    if not stood:
        return {'stood': False, 'fell': False, 'fellAt': None, 'cause': None, 'lasts': False}
    fell_at = summary.get('fellAfterStand')
    fell = fell_at is not None
    standing = [f for f in f_rows if isinstance(f.get('res'), (int, float)) and not isinstance(f.get('res'), bool)]
    cause = None
    twin = None
    for w in twin_rows:
        if abs(w['t'] - (summary['stand'] + TWIN_AT)) <= STEP / 2 + 1e-6:
            twin = w['vW']
            break
    if fell:
        escape = last_run(standing, lambda f: f.get('m1') or f.get('m2') or f.get('m3') or f.get('mf'))
        escape = fell_at if escape is None else escape
        froth = min([0] + [f['fr'] for f in standing if 0 <= f['tS'] <= escape + 1e-9])
        wave = twin is None or twin < TWIN_LINE
        cause = 'wave' if wave else 'whitewater' if froth <= FROTH_LINE else 'balance'
    hold = None
    return {'stood': True, 'fell': fell, 'fellAt': fell_at, 'cause': cause, 'twinVW': twin, 'lasts': None, 'hold': hold,
            'last': standing[-1]['tS'] if standing else 0}


def load(folder, group='big', seeds=(1, 2, 3), keep=None):
    rides = {}
    for seed in seeds:
        path = f'{folder}/{group}_s{seed}.jsonl'
        if not os.path.exists(path):
            continue
        control = None
        twins = {}
        f_rows = {}
        for line in open(path):
            kind = line[9:10] if line.startswith('{"kind":"') else ''
            if line.startswith('{"kind":"tw"'):
                d = json.loads(line)
                twins.setdefault(d['wave'], []).append(d)
                continue
            if line.startswith('{"kind":"control"'):
                control = json.loads(line)
                continue
            if line.startswith('{"kind":"summary"'):
                d = json.loads(line)
                if d['script'] == 'twin' or (keep and not keep(d['script'])):
                    continue
                rid = f'{group}:s{seed}:w{d["wave"]}:{d["script"]}'
                ride = rides.setdefault(rid, Ride(rid, seed, d['wave'], d['script']))
                ride.summary = d
                continue
            if kind not in KINDS or line[10:11] != '"':
                continue
            d = json.loads(line)
            if 'script' not in d or (keep and not keep(d['script'])):
                continue
            rid = f'{group}:s{seed}:w{d["wave"]}:{d["script"]}'
            ride = rides.setdefault(rid, Ride(rid, seed, d['wave'], d['script']))
            if kind == 'f':
                f_rows.setdefault(rid, []).append(d)
            k = round(d['tS'] * 60)
            fr = ride.frames.setdefault(k, {'tS': d['tS']})
            for key, val in d.items():
                if key in SKIP:
                    continue
                fr[RENAME.get((kind, key), key)] = val
        for rid, ride in rides.items():
            if ride.seed != seed:
                continue
            ride.control = control
            if ride.summary is not None:
                ride.label = label(ride.summary, f_rows.get(rid, []), twins.get(ride.wave, []))
                hold = control['hold'] if control else 5
                lab = ride.label
                if lab['stood']:
                    lab['hold'] = hold
                    lab['lasts'] = (not lab['fell']) and lab['last'] >= hold - 1e-6
    return rides
