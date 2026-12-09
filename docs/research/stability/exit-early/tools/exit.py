"""3.9e (3.9d's, with EASE): with EASE=<s> the rail and bank are read from the ease's start (REL - EASE/2) to its end
(REL + EASE/2) + 1.0 s, at REL - EASE/2, REL, REL + EASE/2, and the end + 0.25, + 0.5, + 1.0 s; the falls within 0.25 s of
the stick's centring (CEN = REL + EASE/2; REL on a step) and during the ease are listed; the act's time from REL (median).
3.9d: the exit's own read (REGISTRATION.md §7), written before any row. Each arm against its base on the same water (or,
for R1 against 3.9b's F10, on 3.9b's same water: control C3 proves it), the Compress steer rides only, paired.

usage: [SEEDS=1,2,3] [GROUP=big|med] [REL=2.0] python3 -I exit.py <base folder> <arm folder> [<label>]
  (each folder labelled: rides.jsonl, the report's own cause rule; GROUP=med reads the steered his-way rides)

Per ride (standing frames; `f`, `o`, `p` rows keyed by round(tS * 60)); the steer's side +1 `:left`, -1 `:right`:
- the rail (`o.rail`) and the body's bank (`o.bank`) toward the steer at REL + 0.25, + 0.5, + 1.0 s;
- his place `p.Cz` - 0.889 at REL, + 0.1, + 0.2, + 0.3, + 0.5, + 1.0 s, and the feet's pressure `p.Nz` - `p.Sz` there;
- the roll-overs at the release: balance falls with fellAt in [REL, REL + 1.5] and the bank toward the old steer >= 10 deg at
  the fall - 0.25 s (the frame nearest);
- the act (the arm's `o.cr`): releases acted on (`n` at the ride's end), the release phase's length (frames with ph 2) and
  how it ended (the rail under 10 deg: `flat`, else `time` at 1.0 s, else `cut` by a fall or a new steer), the push frames.
Paired: arm - base, median (pairs; up/down). Counts per arm.
"""
import json
import os
import statistics as st
import sys

SEEDS = [int(s) for s in os.environ.get('SEEDS', '1,2,3').split(',')]
GROUP = os.environ.get('GROUP', 'big')
REL = float(os.environ.get('REL', 2.0))
HALF = 0.889
EASE = float(os.environ.get('EASE', 0))
AFTER = (-EASE / 2, 0.0, EASE / 2, EASE / 2 + 0.25, EASE / 2 + 0.5, EASE / 2 + 1.0) if EASE > 0 else (0.25, 0.5, 1.0)
CEN = REL + EASE / 2
PLACE = (0.0, 0.1, 0.2, 0.3, 0.5, 1.0)
STEERS = ('compress:left', 'compress:right') if GROUP == 'big' else ('hisway:left', 'hisway:right')


def load(folder):
    labels = {}
    if os.path.exists(f'{folder}/rides.jsonl'):
        for line in open(f'{folder}/rides.jsonl'):
            r = json.loads(line)
            labels[r['id']] = r
    rides = {}
    for seed in SEEDS:
        p = f'{folder}/{GROUP}_s{seed}.jsonl'
        if not os.path.exists(p):
            continue
        for line in open(p):
            if line[9:11] not in ('f"', 'o"', 'p"'):
                continue
            d = json.loads(line)
            if d.get('script') not in STEERS:
                continue
            if d['kind'] == 'f' and d.get('ph') != 'standing':
                continue
            rid = f'{GROUP}:s{seed}:w{d["wave"]}:{d["script"]}'
            rides.setdefault(rid, {}).setdefault(round(d['tS'] * 60), {'tS': d['tS']})[d['kind']] = d
    return labels, rides


def side(rid):
    return 1 if rid.endswith(':left') else -1


def get(fr, t, kind, field):
    r = fr.get(round(t * 60), {}).get(kind)
    return None if r is None or r.get(field) is None else r[field]


def per_ride(rid, fr, lab):
    s = side(rid)
    rec = {}
    for dt in AFTER:
        rl, bk = get(fr, REL + dt, 'o', 'rail'), get(fr, REL + dt, 'o', 'bank')
        rec[f'rail+{dt}'] = None if rl is None else s * rl
        rec[f'bank+{dt}'] = None if bk is None else s * bk
    for dt in PLACE:
        cz, nz, sz = get(fr, REL + dt, 'p', 'Cz'), get(fr, REL + dt, 'p', 'Nz'), get(fr, REL + dt, 'p', 'Sz')
        rec[f'Cz+{dt}'] = None if cz is None else cz - HALF
        rec[f'N+{dt}'] = None if nz is None or sz is None else nz - sz
    rec['fall'] = None
    if lab and lab.get('fell') and lab.get('cause') == 'balance' and lab.get('fellAt') is not None:
        rec['fall'] = lab['fellAt']
    rec['rollover'] = False
    if rec['fall'] is not None and REL - 1e-9 <= rec['fall'] <= REL + 1.5:
        k = round((rec['fall'] - 0.25) * 60)
        ks = sorted(fr)
        near = min(ks, key=lambda x: abs(x - k)) if ks else None
        bk = None if near is None else fr[near].get('o', {}).get('bank')
        rec['rollover'] = bk is not None and s * bk >= 10
    # The act's read-out.
    crs = [(k, fr[k]['o']['cr']) for k in sorted(fr) if 'o' in fr[k] and 'cr' in fr[k]['o']]
    rec['acts'] = crs[-1][1]['n'] if crs else 0
    rel = [k for k, c in crs if c['ph'] == 2]
    rec['actAt'] = rel[0] / 60 - REL if rel else None
    rec['relFrames'] = len(rel)
    rec['push'] = sum(1 for _, c in crs if c['pu'] != 0)
    rec['end'] = None
    if rel:
        last = rel[-1]
        after = [c for k, c in crs if k > last]
        if not after:
            rec['end'] = 'cut'
        elif after[0]['ph'] == 3:
            rec['end'] = 'time' if len(rel) >= 59 else 'flat'
        else:
            rec['end'] = 'cut'
    return rec


def med(xs):
    xs = [x for x in xs if x is not None]
    return st.median(xs) if xs else None


def fmt(x, n=3):
    return '-' if x is None else f'{x:+.{n}f}'


def main():
    base, arm = sys.argv[1], sys.argv[2]
    name = sys.argv[3] if len(sys.argv) > 3 else os.path.basename(arm.rstrip('/'))
    lb, rb = load(base)
    la, ra = load(arm)
    B = {rid: per_ride(rid, fr, lb.get(rid)) for rid, fr in rb.items()}
    A = {rid: per_ride(rid, fr, la.get(rid)) for rid, fr in ra.items()}
    print(f'## {name} against {os.path.basename(base.rstrip("/"))} (REL {REL}; {GROUP}; {len(A)} / {len(B)} steer rides)')
    print('| quantity | base median | arm median | paired (pairs; up/down) |')
    print('| --- | --- | --- | --- |')
    keys = [f'rail+{dt}' for dt in AFTER] + [f'bank+{dt}' for dt in AFTER] + [f'Cz+{dt}' for dt in PLACE] + [f'N+{dt}' for dt in PLACE]
    for key in keys:
        pairs = [(A[r][key], B[r][key]) for r in A if r in B and A[r][key] is not None and B[r][key] is not None]
        d = [a - b for a, b in pairs]
        up = sum(1 for x in d if x > 1e-9)
        down = sum(1 for x in d if x < -1e-9)
        n = 2 if key.startswith(('rail', 'bank')) else 3
        print(f'| {key} | {fmt(med([B[r][key] for r in B]), n)} | {fmt(med([A[r][key] for r in A]), n)} | {fmt(med(d), n)} ({len(d)}; {up}/{down}) |')
    # The place's move from REL, paired.
    for dt in PLACE[1:]:
        d = []
        for r in A:
            if r not in B:
                continue
            a0, a1, b0, b1 = A[r]['Cz+0.0'], A[r][f'Cz+{dt}'], B[r]['Cz+0.0'], B[r][f'Cz+{dt}']
            if None not in (a0, a1, b0, b1):
                d.append((a1 - a0) - (b1 - b0))
        print(f'| place moved REL -> +{dt} (arm - base) | | | {fmt(med(d))} ({len(d)}; {sum(1 for x in d if x > 0)}/{sum(1 for x in d if x < 0)}) |')
    rb_ = sum(1 for r in B.values() if r['rollover'])
    ra_ = sum(1 for r in A.values() if r['rollover'])
    fb = sum(1 for r in B.values() if r['fall'] is not None and r['fall'] >= REL - 1e-9)
    fa = sum(1 for r in A.values() if r['fall'] is not None and r['fall'] >= REL - 1e-9)
    print(f'\nroll-overs at the release (balance falls REL..REL+1.5 still banked toward the old steer >= 10 deg): base {rb_}, arm {ra_}')
    print(f'balance falls after the release: base {fb}, arm {fa}')
    def window(R, lo, hi):
        return sorted((round(r['fall'], 2), rid.split(':', 1)[1]) for rid, r in R.items() if r['fall'] is not None and lo - 1e-9 <= r['fall'] < hi - 1e-9)
    if EASE > 0:
        print(f'balance falls during the ease (tS {REL - EASE / 2:.2f}..{CEN:.2f}): base {len(window(B, REL - EASE / 2, CEN))}, arm {len(window(A, REL - EASE / 2, CEN))}')
    wb, wa = window(B, CEN, CEN + 0.25), window(A, CEN, CEN + 0.25)
    print(f'balance falls within 0.25 s of the centring (tS {CEN:.2f}..{CEN + 0.25:.2f}): base {len(wb)} {wb}; arm {len(wa)} {wa}')
    print(f'the act\'s time from REL (median of rides with an act): {fmt(med([r["actAt"] for r in A.values()]))} s')
    acts = [r['acts'] for r in A.values()]
    ends = {}
    for r in A.values():
        ends[r['end']] = ends.get(r['end'], 0) + 1
    print(f'the act: rides with a release acted on {sum(1 for x in acts if x > 0)} of {len(acts)}; ends {ends}; '
          f'release phase median {med([r["relFrames"] / 60 for r in A.values() if r["relFrames"]])} s; push frames median {med([r["push"] for r in A.values()])}')


main()
