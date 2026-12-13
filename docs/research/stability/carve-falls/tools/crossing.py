"""3.9v amendment 2: what happens as the arm's picture changes in the middle of a turn.

python3 -I crossing.py <runs root> <today's arm> <arm> <speed>

The board speeds up during the turn, so the arm hands over from today's rail rows to the measured ones while the rider
leans. For every 2 s turn (left and right; the 1 s stick's ride is the same for its first second) whose speed, as the
balance reads it (`kSp`), first passes <speed> while the stick is on, the arm's ride and today's are the same ride up to
that step (control 1).
From it, at fixed times after the crossing, both rides' lean rate, ankle command and twist command are set side by side,
with the paired difference. Then the kick: the largest change of each command from one balance tick to the next
(1/60 s) in the 0.2 s after the crossing, in the arm and today, and the largest paired difference there.
The entry speeds are printed first: the speed at the last standing step before the stick, against the speed 1 s after it.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load import load
from common import med, q, standing

ROOT, BASE, ARM, SPEED = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4])
DEG = 180 / math.pi
OFFS = (0.0, 0.05, 0.1, 0.15, 0.2, 0.3, 0.4, 0.5)

turns = []
entry = []
# The 2 s stick only: the 1 s stick's ride is the same ride for the first second after the stick.
for variant, dur in (('T2', 2.0),):
    a_all = load(f'{ROOT}/{ARM}', variant)
    b_all = load(f'{ROOT}/{BASE}', variant)
    for key, rb in b_all.items():
        if key[3] not in ('hisway:left', 'hisway:right') or not rb['sum'] or rb['sum'].get('stand') is None or key not in a_all:
            continue
        sb, sa = standing(rb), standing(a_all[key])
        on = [s for s in sb if (s.get('st') or 0) != 0]
        if not on:
            continue
        sign = 1 if on[0]['st'] > 0 else -1
        before = [s for s in sb if s['tS'] < on[0]['tS']]
        at2 = next((s for s in sb if abs(s['tS'] - (on[0]['tS'] + 1.0)) < 0.009), None)
        fa = rb['sum'].get('fellAfterStand')
        if variant == 'T2' and before:
            v0f = None
            if fa is not None:
                bf = [s for s in sb if s['tS'] <= fa - 0.25 + 1e-9]
                v0f = bf[-1]['vW'] if bf else None
            infall = fa is not None and fa >= 2 and fa <= on[-1]['tS'] + 1 / 60 + 1.0 and v0f is not None and v0f >= 6
            entry.append((before[-1]['vW'], at2['vW'] if at2 else None, infall))
        cross = next((s for s in sb if s['tS'] >= on[0]['tS'] and s['tS'] <= on[0]['tS'] + dur and s.get('kSp') is not None and s['kSp'] >= SPEED), None)
        if cross is None or (before and before[-1].get('kSp') is not None and before[-1]['kSp'] >= SPEED):
            continue   # never passes it with the stick on, or was already past it at the stick
        ia = {s['n']: s for s in sa}
        ib = {s['n']: s for s in sb}
        turns.append({'key': key, 'sign': sign, 'n0': cross['n'], 'a': ia, 'b': ib, 't_c': cross['tS'], 'since': cross['tS'] - on[0]['tS']})

print(f'## Entry speed against the speed reached (today, the 2 s stick; {len(entry)} turns with a standing step before the stick)')
print()
print('| speed at the last step before the stick, m/s | turns | fall in the turn at speed | of those turns, at 11.5 m/s or more 1 s after the stick |')
print('|---|---|---|---|')
for lo, hi, lab in ((0, 9, 'under 9'), (9, 10, '9–10'), (10, 11, '10–11'), (11, 11.5, '11–11.5'), (11.5, 99, '11.5 and more')):
    g = [e for e in entry if lo <= e[0] < hi]
    print(f"| {lab} | {len(g)} | {sum(e[2] for e in g)} | {sum(1 for e in g if e[1] is not None and e[1] >= 11.5)} |")
fast = [e for e in entry if e[1] is not None and e[1] >= 11.5]
print()
print(f"The {len(fast)} turns at 11.5 m/s or more 1 s after the stick enter it at {min(e[0] for e in fast):.1f}–{max(e[0] for e in fast):.1f} m/s (p50 {med([e[0] for e in fast])})." if fast else '')

print()
print(f'## {ARM} against {BASE} through the crossing of {SPEED} m/s: {len(turns)} turns pass it with the stick on')
print(f"(the crossing comes {med([t['since'] for t in turns])} s after the stick, p50; q10 {q([t['since'] for t in turns], .1)}, q90 {q([t['since'] for t in turns], .9)})")
print()
print('Each cell: the arm\'s p50; today\'s p50; the p50 of the paired differences. Toward the stick is +.')
print()
print('| seconds after the crossing | turns standing in both | speed, m/s | lean rate, deg/s | body lean, deg | rail, deg | ankle command, deg | twist command, N m |')
print('|---|---|---|---|---|---|---|---|')


def val(s, sign, name):
    if name == 'rate':
        return sign * s['bankRate']
    if name == 'bank':
        return sign * s['bank']
    if name == 'rail':
        return sign * s['rail']
    if name == 'uA':
        return sign * s['aRaw'] * DEG   # the ankle's rest as the balance commands it, the rider's sign (`heldAnkleRaw`)
    if name == 'uT':
        return sign * s['tw']           # the twist torque as the balance commands it, the rider's sign (`heldTwist`)
    return s[name]


for off in OFFS:
    cells = {n: [] for n in ('vW', 'rate', 'bank', 'rail', 'uA', 'uT')}
    count = 0
    for t in turns:
        n = t['n0'] + round(off * 60)
        if n in t['a'] and n in t['b']:
            count += 1
            for name in cells:
                cells[name].append((val(t['a'][n], t['sign'], name), val(t['b'][n], t['sign'], name)))
    row = []
    for name, nd in (('vW', 2), ('rate', 1), ('bank', 1), ('rail', 1), ('uA', 2), ('uT', 1)):
        xs = cells[name]
        row.append(f"{med([a for a, b in xs], nd)}; {med([b for a, b in xs], nd)}; {med([a - b for a, b in xs], nd):+.{nd}f}" if xs else '–')
    print(f'| {off:.2f} | {count} | ' + ' | '.join(row) + ' |')

print()
print('### The kick: the largest change of a command from one tick to the next, in the 0.2 s after the crossing')
print()
print('| command | the arm (p50; q90; max) | today on the same turns (p50; q90; max) | largest paired difference in the command there (p50; q90; max) |')
print('|---|---|---|---|')
for name, lab, nd in (('uA', 'ankle command, deg', 2), ('uT', 'twist command, N m', 1), ('rate', 'lean rate, deg/s', 1)):
    ja, jb, dd = [], [], []
    for t in turns:
        ns = [t['n0'] + i for i in range(-1, 13)]
        if not all(n in t['a'] and n in t['b'] for n in ns):
            continue
        va = [val(t['a'][n], t['sign'], name) for n in ns]
        vb = [val(t['b'][n], t['sign'], name) for n in ns]
        ja.append(max(abs(va[i + 1] - va[i]) for i in range(len(ns) - 1)))
        jb.append(max(abs(vb[i + 1] - vb[i]) for i in range(len(ns) - 1)))
        dd.append(max(abs(x - y) for x, y in zip(va, vb)))
    if ja:
        print(f"| {lab} | {med(ja, nd)}; {q(ja, .9, nd)}; {max(ja):.{nd}f} | {med(jb, nd)}; {q(jb, .9, nd)}; {max(jb):.{nd}f} | {med(dd, nd)}; {q(dd, .9, nd)}; {max(dd):.{nd}f} | ({len(ja)} turns)")
