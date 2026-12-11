"""3.9q phase 6, part 2 (the coordinator's 19:20 UTC order): where the rides that F13 saved fall next. Read only: no run,
no game process.

usage: python3 -I nextfall.py <runs dir>      files <runs dir>/p5/{sl,hw}/{A0,F13}/big_s<seed>.jsonl (A0 = phase 2's rows)

The rides.
- 1a (`hisway:sline`, `hisway:sline1`, Big seeds 1-5): **saved** = A0's first up turn falls by the registered window (in
  the turn or within 0.5 s of its end, `upturn.turn_of` from tS 0.2, as `p2up.py`) and F13's holds, on the same script,
  seed and wave. Beside: A0's first up turn falls (the mechanism the rows act on) and **A0's later falls** = the falls of
  the rides whose first up turn A0 held.
- hw (`hisway:left|right|rev|revR`, `hisway`, Big seeds 1-3): **saved** = A0 falls before tS 2.5 and F13 still stands at
  tS 2.5. Beside: A0's falls before tS 2.5, and A0's falls after tS 2.5 on the rides it kept to tS 2.5.

Each fall, at the summary's `fellAfterStand` (tS, s), from the last `o` row at or before it:
- **what the ride was doing**: a stall when the speed through the water (`o.vS`) is under 6 m/s 0.25 s before the
  fall (the moment the forward run is read to; the last row's speed is printed beside); otherwise on 1a the `s` row's phase (`sline.py`'s names: up turn, down turn, held line, released, straight) and its
  ordinal (the second up turn, the first down turn, ...); on hw the stick (`o.want`): in the first steer, in the
  reversal (the stick the other way), within 1.0 s of the stick centring (the release), or later with the stick centred
  (straight);
- **the side**: the body's bank on the last row against the turn in progress or, stick centred, the last one asked
  (in > +10 deg, out < -10 deg, else level);
- **the speed** through the water (`o.vS`) 0.25 s before the fall, and the speed the balance designs at then (`b.kSp`);
  beside, the speed through the water at tS 3 and 4 s on the rides still standing then;
- **the lean rate toward the fall's side** (s_f `o.bankRate`, deg/s, s_f the sign of the last row's bank) 0.25 s before
  the fall, and its p50 over the 0.75-0.25 s before;
- **the forward run's miss** (`aheadrail.py`'s definition, toward the fall's side): the bank's rise over the next
  0.25 s (`o.bank` 15 ticks on minus now) less the rise the balance's forward run expected (`kB[3]` - `kP[1]`, the
  `b` row's tick read), p50 over the ticks 0.75-0.25 s before the fall (+: the lean came in further than expected).
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import upturn as U  # noqa: E402

root = sys.argv[1]
# 3.9q phase 22: the runs' folder and the arm read beside A0 may be named (env PHASE_DIR, default p5; ARM_B, default F13);
# the printed labels stay the tool's own. Unset, the tool is phase 6's.
PHASE_DIR = os.environ.get('PHASE_DIR', 'p5')
ARM_B = os.environ.get('ARM_B', 'F13')
PHASE = {-2: 'straight', -1: 'held line', 0: 'released', 1: 'up turn', 2: 'down turn'}
STALL = 6.0
q, fmt = U.q, U.fmt


def load(bench, arm, seed, script):
    path = os.path.join(root, PHASE_DIR, bench, arm, f'big_s{seed}.jsonl')
    return U.rides_of(path, script) if os.path.exists(path) else {}


def fall_read(rd, kind, sg=None):
    """The fall of one ride: what it was doing, its side, speed, lean rate and the forward run's miss; None if it stands."""
    sm = rd.get('sum', {})
    tf = sm.get('fellAfterStand')
    if tf is None:
        return None
    O, B, S = rd.get('o', {}), rd.get('b', {}), rd.get('s', {})
    kf = round(tf * 60)
    ko = [k for k in O if k <= kf]
    if not ko:
        return None
    last = O[max(ko)]
    sf = 1 if last['bank'] >= 0 else -1
    out = {'t': tf, 'cause': sm.get('cause'), 'v_last': last['vS']}
    for ts in (3, 4):
        o = O.get(ts * 60)
        out[f'v{ts}'] = o['vS'] if o and ts * 60 <= kf else None
    pre = O.get(max(ko) - 15)
    out['v'] = pre['vS'] if pre else None
    bp = B.get(max(ko) - 15)
    out['kSp'] = bp.get('kSp') if bp else None
    out['rate'] = sf * pre['bankRate'] if pre and pre.get('bankRate') is not None else None
    rates = [sf * O[k]['bankRate'] for k in range(max(ko) - 45, max(ko) - 14) if k in O and O[k].get('bankRate') is not None]
    out['rateP50'] = q(rates, .5)
    miss = []
    for k in range(max(ko) - 45, max(ko) - 14):
        o, o2, b = O.get(k), O.get(k + 15), B.get(k)
        if o is None or o2 is None or b is None or 'kB' not in b:
            continue
        miss.append(sf * (o2['bank'] - o['bank']) - sf * (b['kB'][3] - b['kP'][1]))
    out['miss'] = q(miss, .5)
    # what it was doing, and the turn the side is read against (+1: the bank's sign toward it)
    if kind == '1a':
        ks = sorted(k for k in S if k <= kf)
        ph = S[ks[-1]]['ph'] if ks else None
        n = {1: 0, 2: 0}
        prev = None
        for k in ks:
            p = S[k]['ph']
            if p in (1, 2) and p != prev:
                n[p] += 1
            prev = p
        lastturn = next((S[k]['ph'] for k in reversed(ks) if S[k]['ph'] in (1, 2)), None)
        toward = None if lastturn is None or sg is None else (sg if lastturn == 1 else -sg)
        name = PHASE.get(ph, '?')
        if ph in (1, 2):
            name = f"{('first', 'second', 'third', 'fourth', 'fifth')[min(n[ph], 5) - 1]} {name}"
        out['doing'] = name
    else:
        want = [(k, O[k].get('want', 0)) for k in sorted(O) if k <= kf]
        w_now = want[-1][1] if want else 0
        change = None
        for k, w in want:
            if change is None or w != change[1]:
                change = (k, w)
        first = next((w for _, w in want if w), 0)
        if w_now and first and (w_now > 0) == (first > 0):
            name, toward = 'the steer', (1 if w_now > 0 else -1)
        elif w_now:
            name, toward = 'the reversal', (1 if w_now > 0 else -1)
        else:
            lastw = next((w for _, w in reversed(want) if w), 0)
            toward = (1 if lastw > 0 else -1) if lastw else None
            name = 'no stick' if not first else ('the release (< 1 s)' if (kf - change[0]) / 60 < 1.0 else 'straight, stick centred')
        out['doing'] = name
        # the stick's sign against the bank's: o.want and o.bank share a sign when the body leans the asked way
    out['phase'] = out['doing']
    if out['v'] is not None and out['v'] < STALL:
        out['doing'] = 'stall (< 6 m/s)'
    b = last['bank'] * toward if toward else None
    out['side'] = '-' if b is None else ('in' if b > 10 else 'out' if b < -10 else 'level')
    return out


def table(name, rows):
    if not rows:
        print(f'\n#### {name}: none')
        return
    print(f'\n#### {name}: {len(rows)} falls\n')
    doing, side = {}, {}
    for r in rows:
        doing[r['doing']] = doing.get(r['doing'], 0) + 1
        side[r['side']] = side.get(r['side'], 0) + 1
    print('- doing: ' + ', '.join(f'{k} {v}' for k, v in sorted(doing.items(), key=lambda x: -x[1])))
    print('- side: ' + ', '.join(f'{k} {v}' for k, v in sorted(side.items())))
    ph = {}
    for r in rows:
        if r['doing'].startswith('stall'):
            ph[r['phase']] = ph.get(r['phase'], 0) + 1
    if ph:
        print('- the stalls by what the stick or the script was doing: ' + ', '.join(f'{k} {v}' for k, v in sorted(ph.items(), key=lambda x: -x[1])))
    for key, label, n in (('t', 'the fall, tS s', 2), ('v', 'speed through the water 0.25 s before, m/s', 2), ('kSp', 'the speed the balance designs at then (kSp), m/s', 2), ('v3', 'speed through the water at tS 3 (standing then), m/s', 2), ('v4', 'speed through the water at tS 4 (standing then), m/s', 2), ('rate', 'lean rate toward the fall 0.25 s before, deg/s', 0),
                          ('rateP50', 'lean rate p50 over 0.75-0.25 s before, deg/s', 0), ('miss', 'forward-run miss p50 over 0.75-0.25 s before, deg', 1)):
        xs = [r[key] for r in rows if r[key] is not None]
        print(f'- {label}: p50 {fmt(q(xs, .5), n)} (p25 {fmt(q(xs, .25), n)} .. p75 {fmt(q(xs, .75), n)}), n {len(xs)}')
    fast = [r for r in rows if r['v'] is not None and r['v'] >= 11]
    print(f"- at >= 11 m/s 0.25 s before: {len(fast)}; positive miss: {sum(1 for r in rows if (r['miss'] or 0) > 0)} of {sum(1 for r in rows if r['miss'] is not None)}")


def line(tag, r):
    return (f"{tag}: {r['doing']}{'' if r['doing'] == r['phase'] else ' in ' + r['phase']}, {r['side']}, tS {r['t']:.2f}, {fmt(r['v'], 2)} m/s (at the fall {fmt(r['v_last'], 2)}; kSp {fmt(r['kSp'], 2)}), lean rate {fmt(r['rate'], 0)} (p50 {fmt(r['rateP50'], 0)}), "
            f"miss {fmt(r['miss'], 1)}, {r['cause']}")


# ---- 1a
print(f'# 3.9q phase 6, part 2: where the rides {ARM_B} saved fall next (read only; `tools/nextfall.py`)')
SL = ('hisway:sline', 'hisway:sline1')
rides = {}
for arm in ('A0', ARM_B):
    for script in SL:
        for seed in (1, 2, 3, 4, 5):
            for wave, rd in load('sl', arm, seed, script).items():
                rides[(arm, script, seed, wave)] = rd
c1, c2 = U.roll_sign([rd for k, rd in rides.items() if k[0] == 'A0'])
s_q = 1 if c1 * c2 >= 0 else -1
turns = {k: U.turn_of(rd, s_q, 0.2) for k, rd in rides.items()}
saved = sorted(k[1:] for k, t in turns.items() if k[0] == 'A0' and t and t['falls'] and turns.get((ARM_B,) + k[1:]) and not turns[(ARM_B,) + k[1:]]['falls'])
print(f'\n## 1a (Big seeds 1-5, `sline` and `sline1`): roll ledger sign {s_q:+d}; {len(saved)} rides whose first up turn A0 lost and {ARM_B} held\n')
F_saved, A_first_saved = [], []
for k in saved:
    a = fall_read(rides[('A0',) + k], '1a', turns[('A0',) + k]['sg'])
    f = fall_read(rides[(ARM_B,) + k], '1a', turns[(ARM_B,) + k]['sg'])
    tag = f"{k[0].split(':')[1]} s{k[1]} w{k[2]}"
    print(f'- {tag}')
    print('  - ' + (line('A0', a) if a else 'A0: stands 8 s'))
    print('  - ' + (line(ARM_B, f) if f else f'{ARM_B}: stands 8 s') + (f"; {f['t'] - a['t']:+.2f} s later" if a and f else ''))
    if f:
        F_saved.append(f)
    if a:
        A_first_saved.append(a)
held_8 = sum(1 for k in saved if rides[(ARM_B,) + k].get('sum', {}).get('fellAfterStand') is None)
print(f'\n{ARM_B} stands the 8 s on {held_8} of {len(saved)}.')
table(f"{ARM_B}'s falls on the saved rides", F_saved)
table("A0's first-up-turn falls on the same rides (the mechanism the rows act on)", A_first_saved)
A_first_all = [fall_read(rides[k], '1a', t['sg']) for k, t in turns.items() if k[0] == 'A0' and t and t['falls']]
table("A0's first-up-turn falls, every ride", [r for r in A_first_all if r])
A_later = [fall_read(rides[k], '1a', t['sg']) for k, t in turns.items() if k[0] == 'A0' and t and not t['falls']]
table("A0's later falls (rides whose first up turn A0 held)", [r for r in A_later if r])
F_later = [fall_read(rides[k], '1a', t['sg']) for k, t in turns.items() if k[0] == ARM_B and t and not t['falls'] and k[1:] not in saved]
table(f"{ARM_B}'s later falls on the rides both held (beside)", [r for r in F_later if r])

# ---- hw
HW = ('hisway:left', 'hisway:right', 'hisway:rev', 'hisway:revR', 'hisway')
hw = {}
for arm in ('A0', ARM_B):
    for script in HW:
        for seed in (1, 2, 3):
            for wave, rd in load('hw', arm, seed, script).items():
                if rd.get('sum', {}).get('stand') is not None:
                    hw[(arm, script, seed, wave)] = rd


def fell_at(rd):
    return rd.get('sum', {}).get('fellAfterStand')


keys = sorted(k[1:] for k in hw if k[0] == 'A0' and (ARM_B,) + k[1:] in hw)
h_saved = [k for k in keys if (fell_at(hw[('A0',) + k]) or 99) < 2.5 and (fell_at(hw[(ARM_B,) + k]) or 99) >= 2.5]
h_lost = [k for k in keys if (fell_at(hw[('A0',) + k]) or 99) >= 2.5 and (fell_at(hw[(ARM_B,) + k]) or 99) < 2.5]
print(f'\n## hw (his way, Big seeds 1-3): {len(keys)} rides standing in both; {len(h_saved)} that A0 lost before tS 2.5 and {ARM_B} kept; '
      f'{len(h_lost)} the other way\n')
HF, HA = [], []
for k in h_saved:
    a, f = fall_read(hw[('A0',) + k], 'hw'), fall_read(hw[(ARM_B,) + k], 'hw')
    tag = f"{k[0].split(':')[1] if ':' in k[0] else 'no stick'} s{k[1]} w{k[2]}"
    print(f'- {tag}')
    print('  - ' + (line('A0', a) if a else 'A0: stands 8 s'))
    print('  - ' + (line(ARM_B, f) if f else f'{ARM_B}: stands 8 s') + (f"; {f['t'] - a['t']:+.2f} s later" if a and f else ''))
    if f:
        HF.append(f)
    if a:
        HA.append(a)
for k in h_lost:
    f = fall_read(hw[(ARM_B,) + k], 'hw')
    print(f"- the other way, {k[0]} s{k[1]} w{k[2]}: " + (line(ARM_B, f) if f else '-'))
table(f"{ARM_B}'s falls on the hw rides it kept past tS 2.5", HF)
table("A0's falls before tS 2.5 on the same rides", HA)
early = [fall_read(hw[('A0',) + k], 'hw') for k in keys if (fell_at(hw[('A0',) + k]) or 99) < 2.5]
table("A0's falls before tS 2.5, every ride", [r for r in early if r])
later = [fall_read(hw[('A0',) + k], 'hw') for k in keys if (fell_at(hw[('A0',) + k]) or 99) >= 2.5]
table("A0's falls after tS 2.5 (rides A0 kept to tS 2.5)", [r for r in later if r])
