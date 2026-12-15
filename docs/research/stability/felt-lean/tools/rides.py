"""The felt-lean round: the loader of this round's own runs (REGISTRATION.md section 6), and the measures every line uses.

One ride = (seed, script, wave) of one arm and one set of drives ('T1', 'T2', 'C'). A step is 1/60 s, step k = round(tS * 60),
tS the time since the stand. The columns are by step, NaN where a row is missing. Angles are the rider's, degrees, + toward
the board's left; `hdg` grows turning left; the stick is + to the left. A left ride is read as it is, a right ride with its
sign turned (`side`).

Folders from the environment: FL1 (this round's scratch folder; rows in FL1/runs/<set>/<arm>/<T1|T2|C>/big_s<seed>.jsonl).
"""
import json, math, os, pickle
from array import array

FL1 = os.environ.get('FL1', '').rstrip('/')
SETS = ('T1', 'T2', 'C')
DRIVES = [('T1', 'left'), ('T1', 'right'), ('T1', 'rev'), ('T1', 'revR'), ('T2', 'left'), ('T2', 'right'), ('C', 'climb'), ('C', 'climb1')]
COLUMNS = {
    'f': ('vW', 'st', 'yaw'),
    'o': ('roll', 'rail', 'bank', 'hdg', 'ask', 'vS', 'dep'),
    'c': ('lb', 'th', 'm'),
}
NAN = float('nan')
VERSION = 2


class Ride:
    """One ride that stood: `fell` (s after the stand, None when it lasts), `cause`, `last` (its last `o` step), and the
    columns by name; `lq` the balance's own rows by step (dicts), where the rider wrote them; `pc` the late pace running."""
    __slots__ = ('key', 'fell', 'cause', 'last', 'col', 'lq', 'pc')

    def __init__(self, key, summary):
        self.key, self.fell, self.cause = key, summary['fellAfterStand'], summary['cause']
        self.last, self.col, self.lq, self.pc = -1, {}, {}, {}

    @property
    def end(self):
        """The step of the ride's end: the fall, or the 8 s."""
        return 480 if self.fell is None else round(self.fell * 60)

    def at(self, name, k):
        c = self.col.get(name)
        return c[k] if c is not None and 0 <= k < len(c) else NAN

    def has(self, k):
        """Standing and attached after step k: its own `o` row is there."""
        return 0 <= k <= self.last and not math.isnan(self.at('bank', k))

    def press(self):
        """The first step with the stick over."""
        return next((k for k, v in enumerate(self.col['st']) if v == v and v != 0), None)

    def turn_of_stick(self):
        """The first step after the press with the stick past the middle to the other side (a reversal)."""
        k0 = self.press()
        if k0 is None:
            return None
        s = self.at('st', k0)
        return next((k for k in range(k0, len(self.col['st'])) if self.at('st', k) * s < 0), None)

    def release(self):
        """The first step after the press with the stick back in the middle."""
        k0 = self.press()
        return None if k0 is None else next((k for k in range(k0, len(self.col['st'])) if self.at('st', k) == 0), None)

    def heading(self, k, since):
        """Degrees turned between two steps, + to the left."""
        return (self.at('hdg', k) - self.at('hdg', since) + 180) % 360 - 180


def parse(path, with_lq):
    rows, ends = {}, {}
    with open(path) as fh:
        for line in fh:
            kind = line[9:line.find('"', 9)]
            if kind != 'summary' and kind not in COLUMNS and not (kind == 'lq' and with_lq):
                continue
            row = json.loads(line)
            key = (row.get('script'), row.get('wave'))
            if kind == 'summary':
                ends[key] = row
            elif 'tS' in row:
                rows.setdefault(key, []).append((kind, round(row['tS'] * 60), row))
    out = {}
    for key, end in ends.items():
        if end.get('stand') is None or key not in rows:
            continue
        ride = Ride(key, end)
        size = 1 + max(k for kind, k, row in rows[key])
        for kind, k, row in rows[key]:
            if kind == 'lq':
                ride.lq[k] = {f: row[f] for f in ('xh', 'rx', 'ru', 'k0', 'b0', 'raw', 'sent', 'lo', 'hi', 'fl') if f in row}
                continue
            if kind == 'o':
                ride.last = max(ride.last, k)
                if 'ep' in row:
                    ride.pc[k] = row['ep']['pc']
            for f in COLUMNS[kind]:
                v = row.get(f)
                if v is not None:
                    ride.col.setdefault(f, array('d', [NAN]) * size)[k] = v
        out[key] = ride
    return out


def load(arm, kind, seeds, folder=os.environ.get('SET', 'A'), with_lq=False):
    """{(seed, script, wave): Ride} of the rides that stood. `script` without its 'hisway:'."""
    out = {}
    for s in seeds:
        path = f'{FL1}/runs/{folder}/{arm}/{kind}/big_s{s}.jsonl'
        cache = f'{FL1}/cache/rides-{folder}-{arm}-{kind}-s{s}{"-lq" if with_lq else ""}.pkl'
        got = None
        if os.path.exists(cache) and os.path.getmtime(cache) > os.path.getmtime(path):
            with open(cache, 'rb') as fh:
                version, got = pickle.load(fh)
            if version != VERSION:
                got = None
        if got is None:
            with open(path, 'rb') as fh:
                fh.seek(max(0, os.path.getsize(path) - 400))
                assert b'"kind":"done"' in fh.read(), f'{path} is not finished'
            got = parse(path, with_lq)
            os.makedirs(os.path.dirname(cache), exist_ok=True)
            with open(cache + '.tmp', 'wb') as fh:
                pickle.dump((VERSION, got), fh, protocol=4)
            os.replace(cache + '.tmp', cache)
        for (script, wave), ride in got.items():
            if script.count(':') != 1:          # saved rows also hold the drive without a turn, and round B's let-go twins
                continue
            ride.key = (s, script.split(':')[1], wave)
            out[ride.key] = ride
    return out


def fall_class(r):
    """3.9z's classes at 8 s."""
    if r.fell is None or r.fell >= 8:
        return 'lasting'
    if r.fell < 2.0:
        return 'take-off'
    # the 19 steps from 0.6 to 0.3 s before the fall, both ends in (the fall's time is rounded to 0.1 ms, so count in steps)
    if median(r.at('vW', k) for k in range(r.end - 36, r.end - 17)) < 6:
        return 'stall'
    return 'balance' if r.cause == 'balance' else 'other'


CLASSES = ('lasting', 'take-off', 'stall', 'balance', 'other')


def deep_leans(r):
    """Round B's rule (`../deep-turn/REGISTRATION.md` section 2): starts on the first step with the body's lean at 45 deg or
    more, 0.4 s or more before the ride's end and more than 0.5 s after the last such step; a new one only after the lean has
    been under 30. It comes back if the lean is under 30 on a later step more than 0.2 s before the end, else it fell first.
    z: the first step with the deck at 30 or more toward the lean after its last step under 30 before the lean reaches 45."""
    out, inside, last, end = [], False, -10 ** 6, r.end
    for k in range(r.last + 1):
        b = r.at('bank', k)
        if b != b:
            continue
        if abs(b) >= 45 and k < end - 24:
            if not inside and k - last > 30:
                inside, side = True, (1 if b > 0 else -1)
                back = next((q for q in range(k + 1, min(end - 12, r.last + 1)) if abs(r.at('bank', q)) < 30), None)
                under = [q for q in range(k) if side * r.at('roll', q) < 30]
                z = next((q for q in range(under[-1] + 1, r.last + 1) if side * r.at('roll', q) >= 30), None) if under else None
                out.append({'k45': k, 'side': side, 'z': z, 'back': back, 'fell': back is None})
            last = k
        elif abs(b) < 30:
            inside = False
    return out


def run_away(r):
    """Round B's R1 with this round's speed: a balance fall whose lean, toward its side on the last standing step, is 35 deg
    or more 30 steps before that step. Returns None, or (side, the deck's last crossing of 30 toward that side, the speed
    through the water there). Only a speed of 8 m/s or more counts for line 1."""
    if fall_class(r) != 'balance':
        return None
    last = r.last
    side = 1 if r.at('bank', last) > 0 else -1
    if not side * r.at('bank', last - 30) >= 35:
        return None
    z = next((k for k in range(last, 0, -1) if side * r.at('roll', k) >= 30 and side * r.at('roll', k - 1) < 30), None)
    return side, z, (r.at('vW', z) if z is not None else NAN)


def median(v):
    v = sorted(x for x in v if x == x)
    return NAN if not v else v[len(v) // 2] if len(v) % 2 else (v[len(v) // 2 - 1] + v[len(v) // 2]) / 2
