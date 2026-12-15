"""Round T: the controls of REGISTRATION.md §6, from the raw rows.
usage: python3 -I controls.py <ts1 runs root> <3.9z phase 2 runs root> <seeds a-b> <cache dir>
- R0: the control's rows on Z, P, L, V and LR against 3.9z phase 2's T/on/T1 rows, script by script, as text
  (LT's against this round's S rows of the same seed).
- Z: each zero-dose variant's rows without `ts` against the control's of the same job, as text (seed 1).
- The pairs are pairs: every arm's rows before the stick against the control's, as text (without `ts`).
- The hand's sign and size: from the `ts` row and one field at +0.1 s (arm less control, toward the stick)."""
import glob
import json
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load import at, load  # noqa: E402

ROOT, OLD, SPAN, CACHE = sys.argv[1:5]
a, b = SPAN.split('-')
SEEDS = range(int(a), int(b) + 1)


def lines(path, script, skip=('ts',), before=None, summ=False):
    """The rows of one script as text, in file order, without the skipped kinds; `before`: only rows with tS < it."""
    out = []
    for line in open(path):
        if f'"script":"{script}"' not in line:
            continue
        k = line[9:line.find('"', 9)]
        if k in skip or (k == 'summary' and not summ):
            continue
        if before is not None:
            i = line.find('"tS":')
            if i < 0:
                continue
            j = i + 5
            e = j
            while line[e] not in ',}':
                e += 1
            if float(line[j:e]) >= before - 1e-9:
                continue
        out.append(line)
    return out


def same(x, y):
    return len(x) == len(y) and all(p == q for p, q in zip(x, y))


def done(path):
    """A finished file: it exists and its last line is the probe's `done` row."""
    if not os.path.exists(path):
        return False
    with open(path, 'rb') as f:
        f.seek(0, 2)
        f.seek(max(0, f.tell() - 400))
        tail = f.read().decode('utf8', 'replace').strip().splitlines()
    return bool(tail) and tail[-1].startswith('{"kind":"done"')


print('## R0: the control against 3.9z phase 2\'s rows, as text\n')
PRESS, REV = ('hisway:left', 'hisway:right'), ('hisway:rev', 'hisway:revR')
TALL = ('none:left', 'none:right')
JOBS = (('Z', PRESS), ('P', PRESS), ('L', PRESS), ('LT', TALL), ('V', REV), ('LR', REV))
for job, scripts in JOBS:
    for s in SEEDS:
        # Standing tall has no row of 3.9z's: its control is read against this round's own S rows of the same seed.
        new, old = f'{ROOT}/{job}/on/big_s{s}.jsonl', f'{ROOT}/S/on/big_s{s}.jsonl' if job == 'LT' else f'{OLD}/T/on/T1/big_s{s}.jsonl'
        if not done(new) or not done(old):
            continue
        res = []
        for sc in scripts:
            x, y = lines(old, sc, skip=(), summ=True), lines(new, sc, skip=(), summ=True)
            res.append(f'{sc} {len(y)} rows {"EQUAL" if same(x, y) else "NOT EQUAL"}')
        print(f'- {job} seed {s}: ' + '; '.join(res))

print('\n## Z and the pairs: each variant against its job\'s control, as text (without `ts`)\n')
for job, scripts in JOBS:
    for s in SEEDS:
        con = f'{ROOT}/{job}/on/big_s{s}.jsonl'
        if not done(con):
            continue
        for path in sorted(glob.glob(f'{ROOT}/{job}/*/big_s{s}.jsonl')):
            arm = path.split('/')[-2]
            if arm == 'on' or not done(path):
                continue
            whole = all(same(lines(con, sc), lines(path, sc)) for sc in scripts)
            # Before the stick (tS 1.0), or before the reversal (tS 2.0) for a hand on the reversal's clock.
            hand = json.loads(open(path).readline()).get('tsHand', {})
            cut = (2.0 if hand.get('on') == 'rev' else 1.0) + hand.get('t0', 0.0)
            early = all(same(lines(con, sc, before=cut), lines(path, sc, before=cut)) for sc in scripts)
            nts = sum(1 for line in open(path) if line.startswith('{"kind":"ts"'))
            print(f'- {job} seed {s} {arm}: whole ride {"EQUAL" if whole else "differs"}; before tS {cut:.2f} {"EQUAL" if early else "NOT EQUAL"}; {nts} ts rows')

print("\n## The hand's sign and size (arm less control 0.1 s into the hand's window, toward the stick; medians over rides)\n")
FIELD = {'roll': ('o.roll', '°'), 'body': ('o.bank', '°'), 'yaw': ('f.yaw', '°/s'), 'twist': ('b.kLimT', 'N·m (the arm\'s own clamp)'), 'pace': ('o.ask', '°')}
for job in ('P', 'L', 'LT', 'V', 'LR'):
    arms = sorted({p.split('/')[-2] for p in glob.glob(f'{ROOT}/{job}/*/big_s*.jsonl')} - {'on'})
    for arm in arms:
        d, hand, clamp = [], [], []
        ev = 'R' if arm.startswith('r-') else 'P'
        for s in SEEDS:
            pc, pa = f'{ROOT}/{job}/on/big_s{s}.jsonl', f'{ROOT}/{job}/{arm}/big_s{s}.jsonl'
            if not (done(pc) and done(pa)):
                continue
            C, A = load(pc, CACHE), load(pa, CACHE)
            for key, ra in A.items():
                rc = C.get(key)
                if rc is None or ra[ev] is None or rc[ev] is None:
                    continue
                t0 = json.loads(open(pa).readline()).get('tsHand', {}).get('t0', 0.0)
                xa, xc = at(ra, ra[ev] + t0 + 0.1), at(rc, rc[ev] + t0 + 0.1)
                if xa is None or xc is None or 'ts.n' not in xa:
                    continue
                k = ra['k'] * (-1 if ev == 'R' else 1)
                name = xa['ts.n']
                fld = FIELD[name][0]
                if name == 'twist':
                    clamp.append(xa[fld])
                    d.append(xa[fld] - xc[fld])
                else:
                    d.append(k * (xa[fld] - xc[fld]))
                hand.append((xa['ts.k'] * k, xa['ts.g'], -k * xa['ts.qH'], k * xa['ts.yH'], k * xa['ts.fH'], xa['ts.d']))
        if not d:
            continue
        m = lambda i: st.median(h[i] for h in hand)
        print(f'- {job} {arm}: {len(d)} rides; {FIELD[name][0]} {st.median(d):+.2f} {FIELD[name][1]}, {sum(x > 0 for x in d)} of {len(d)} up; '
              f'ts then: side × stick {m(0):+.0f}, gain {m(1):.2f}, roll moment toward {m(2):+.1f} N·m, yaw moment toward {m(3):+.1f} N·m, force toward {m(4):+.1f} N (dose {m(5):g})'
              + (f'; clamp in the window {st.median(clamp):.1f} N·m' if clamp else ''))
