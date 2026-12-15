"""The felt-lean round: the same falling leans, left alone, with the stick let go (round B's probe P1) and with F1. Not registered;
decides nothing.

Round B's let-go saved 6 of 7 falling leans on the climbs of seeds 3 to 5, and its review read the saving as a small early press of
the ankle. F1 presses too. So, on those seven leans: the ankle's and the twist's sent commands, the lean, its rate and the deck,
at the same times after the plain ride's crossing of 30 deg (z), the three rides side by side. Each treated ride equals the plain
one up to its own first action, so what differs is what the treatment did.

Signs: the ankle + stands the body up (mrad, 250 at most); the twist + turns the upper body toward the lean's side, and the board and
legs away from it (N m, 100 at most); angles + toward the lean's side.

usage: FL1=<session scratch>/fl1 DT1=<session scratch>/dt1 python3 tools/dose.py      (DT1: round B's rows, read only)
"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rides import FL1, Ride, deep_leans, fall_class, load, median
import rides as loader

D = 180 / math.pi
DT1 = os.environ['DT1'].rstrip('/')
SEEDS = (3, 4, 5)
TIMES = (-6, 0, 6, 12, 18, 24, 30)


def read(path, want):
    """The rides of `want` (script, wave) -> Ride with the twist's side of the balance's row and the let-go's step."""
    rows, ends, gone = {}, {}, {}
    with open(path) as fh:
        for line in fh:
            kind = line[9:line.find('"', 9)]
            if kind not in ('summary', 'lg', 'lq', 'o', 'f', 'c'):
                continue
            r = json.loads(line)
            key = (r.get('script'), r.get('wave'))
            if not want(key[0]):
                continue
            if kind == 'summary':
                ends[key] = r
            elif kind == 'lg':
                gone.setdefault(key, r)
            elif 'tS' in r:
                rows.setdefault(key, []).append((kind, round(r['tS'] * 60), r))
    out = {}
    for key, end in ends.items():
        if end.get('stand') is None or key not in rows:
            continue
        ride = Ride(key, end)
        size = 1 + max(k for _, k, _ in rows[key])
        for kind, k, r in rows[key]:
            if kind == 'lq':
                ride.lq[k] = {f: r[f] for f in ('sent', 'sent1', 'rx', 'xh', 'fl') if f in r}
                continue
            if kind == 'o':
                ride.last = max(ride.last, k)
            for f in loader.COLUMNS[kind]:
                if r.get(f) is not None:
                    ride.col.setdefault(f, [float('nan')] * size)[k] = r[f]
        out[key] = ride
    return out, gone


groups = {'plain': [], 'let go': [], 'F1': []}
names = []
for s in SEEDS:
    old, gone = read(f'{DT1}/runs/L/on/big_s{s}.jsonl', lambda x: x and x.startswith('hisway:climb'))
    new, _ = read(f'{FL1}/runs/A/F1/C/big_s{s}.jsonl', lambda x: x and x.startswith('hisway:climb'))
    for key in sorted(gone):
        plain = old[key[0][:-3], key[1]]
        g = gone[key]
        near = [l for l in deep_leans(plain) if l['z'] is not None and abs(l['z'] - round(g['tS'] * 60)) <= 12]
        if not near or not near[0]['fell']:
            continue
        l = near[0]
        rides = {'plain': plain, 'let go': old[key], 'F1': new[key[0][:-3], key[1]]}
        def end(r):
            """What became of this lean: the ride's deep lean on the same side whose crossing is within 0.5 s of the plain one's."""
            m = [x for x in deep_leans(r) if x['z'] is not None and x['side'] == l['side'] and abs(x['z'] - l['z']) <= 30]
            return 'no deep lean' if not m else 'fell first' if m[0]['fell'] else 'came back'
        names.append(f"s{s} {key[0].split(':')[1]} wave {key[1]}: " + '; '.join(f'{n}: {end(r)}, the ride ends in a {fall_class(r)} fall at {r.fell:.2f} s' for n, r in rides.items()))
        for n, r in rides.items():
            groups[n].append((r, l['z'], l['side']))

print('\n'.join(names))
print(f'\nMedians over the {len(names)} leans, at the plain ride\'s z + t; (n) still riding then')
print('| t, s | ride | ankle sent, mrad | twist sent, N m | the lean asked, deg | lean, deg | its rate, deg/s | deck, deg |')
print('| --- | --- | --- | --- | --- | --- | --- | --- |')
for off in TIMES:
    for n, units in groups.items():
        v = []
        for r, z, side in units:
            q = r.lq.get(z + off + 1)
            if q is None or z + off > r.end - 6:
                continue
            k = z + off
            v.append((side * 1000 * q['sent'], -side * q['sent1'], -side * D * q['rx'][2], side * r.at('bank', k), side * (r.at('bank', k + 1) - r.at('bank', k - 1)) * 30, side * r.at('roll', k)))
        if v:
            m = [median(c) for c in zip(*v)]
            print(f'| {off / 60:+.1f} | {n} ({len(v)}) | {m[0]:+.0f} | {m[1]:+.0f} | {m[2]:.0f} | {m[3]:.0f} | {m[4]:+.0f} | {m[5]:.0f} |')

print('\nThe treated ride less the plain one, the same lean, medians of the pairs')
print('| t, s | ride | ankle, mrad | twist, N m | lean, deg | its rate, deg/s | deck, deg |')
print('| --- | --- | --- | --- | --- | --- | --- |')
for off in TIMES:
    for n in ('let go', 'F1'):
        v = []
        for (p, z, side), (r, _, _) in zip(groups['plain'], groups[n]):
            k = z + off
            a, b = p.lq.get(k + 1), r.lq.get(k + 1)
            if a is None or b is None or k > min(p.end, r.end) - 6:
                continue
            rate = lambda x: side * (x.at('bank', k + 1) - x.at('bank', k - 1)) * 30
            v.append((side * 1000 * (b['sent'] - a['sent']), -side * (b['sent1'] - a['sent1']), side * (r.at('bank', k) - p.at('bank', k)), rate(r) - rate(p), side * (r.at('roll', k) - p.at('roll', k))))
        if v:
            m = [median(c) for c in zip(*v)]
            print(f'| {off / 60:+.1f} | {n} ({len(v)}) | {m[0]:+.0f} | {m[1]:+.0f} | {m[2]:+.1f} | {m[3]:+.0f} | {m[4]:+.1f} |')
