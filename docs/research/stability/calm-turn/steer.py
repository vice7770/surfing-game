#!/usr/bin/env python3
"""3.6u's reported quantities in the steer (README §0.6), deciding nothing; written before any game run of this round.

    python3 -I steer.py NAME=DIR[:rad] ...   (each DIR: a probe's big_s1..3.jsonl and the report's rides.jsonl, Big 1-3;
                                              `:rad` when the DIR's `beta` is in rad, as 3.6s's probe logs it)

Per configuration and drive (standing tall, Compress and Crouch `left|right`; `release0:left|right` and
`hisway:left|right` beside), from the `o` rows while attached. "Toward the steer": the sign of the lean asked at that frame
(`ask`, the rider's sign); the board's and the aim's slip, in the model's sign, as 3.6t's `steer.py` turns them (-x times
that sign).
  - the slip in the steer, 3.6q §0.9's reader (3.6t's `steer.py`): per ride the mean over tS [1.25, 2.0] (at least 30
    frames with a lean asked) of the board's slip (`beta`), the aim's (`rSlip`) and the estimate's (`pSlip`), deg; the
    median over rides [5-95 %] for the board's, the medians for the aim's and the estimate's;
  - the over-lean check: per ride with at least 50 frames in tS [1.0, 2.0], the peak of the body's bank toward the steer
    (`bank`) and the peak lean asked (`ask`) there, and the body's bank at tS 2.0; medians over rides, and the rides whose
    peak bank exceeds their peak ask by more than 2 deg;
  - the limits over the steer's frames tS [1.0, 2.0): the ankle at its range or the rail's bite (`aSat`), the twist's raw
    command past 100 N.m (|`uRawT`|), the feet's torque over the soles' moment (`fTq` > 1), and the largest `fTq`
    (median over rides);
  - the falls (the benchmark's cause rule, balance): during [1.0, 2.0) and after (>= 2.0), and for each fall after the
    steer whether the design rail (`sRail`, the schedule's rail) was still at the 12 deg cap (>= 11.9 deg) on the last
    frame attached, with the median time from the rail's drop (its first frame below 11.9 deg after tS 2.0) to the fall
    for those that came after it.
Rows without a field print '-' there.
"""
import collections, json, os, statistics as st, sys

DRIVES = {'tall': ('none:left', 'none:right'), 'Compress': ('compress:left', 'compress:right'), 'Crouch': ('crouch:left', 'crouch:right'),
          'release0': ('release0:left', 'release0:right'), 'hisway': ('hisway:left', 'hisway:right')}
OF = {s: k for k, v in DRIVES.items() for s in v}
D = 180 / 3.141592653589793
CAP = 11.9


def q(xs, p):
    xs = sorted(xs)
    if not xs: return float('nan')
    i = (len(xs) - 1) * p
    lo = int(i)
    return xs[lo] + (xs[min(len(xs) - 1, lo + 1)] - xs[lo]) * (i - lo)


med = lambda xs: f'{st.median(xs):+.2f}°' if xs else '-'
print('| configuration | drive | board slip, median [5-95 %] (rides) | aim slip | estimate slip | peak bank / peak ask / bank at tS 2.0, medians (rides); over the ask by > 2° | ankle at range | twist raw > 100 N·m | feet over the bound | largest feet / bound | falls during / after; after with the rail still at the cap; median drop -> fall (s) |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for spec in sys.argv[1:]:
    name, _, rest = spec.partition('=')
    d, _, unit = rest.partition(':')
    bscale = D if unit == 'rad' else 1.0
    rides = collections.defaultdict(list)
    for seed in (1, 2, 3):
        for line in open(os.path.join(d, f'big_s{seed}.jsonl')):
            if not line.startswith('{"kind":"o"'): continue
            o = json.loads(line)
            if o['script'] in OF: rides[f"big:s{seed}:w{o['wave']}:{o['script']}"].append(o)
    R = {}
    for line in open(os.path.join(d, 'rides.jsonl')):
        r = json.loads(line)
        if r['group'] == 'big': R[r['id']] = r
    for drive in DRIVES:
        bs, rs, ps, pk, pa, b2, over = [], [], [], [], [], [], 0
        fr = sat = tw = ft = 0
        ftmax = []
        has = collections.Counter()
        during = after = atcap = 0
        gaps = []
        for key, rows in rides.items():
            if OF[key.split(':', 3)[3]] != drive: continue
            rows.sort(key=lambda o: o['tS'])
            for fld in ('beta', 'rSlip', 'pSlip', 'fTq', 'uRawT'):
                if fld in rows[0]: has[fld] += 1
            win = [o for o in rows if 1.25 - 1e-9 <= o['tS'] <= 2.0 + 1e-9 and o.get('ask')]
            sg = lambda o: 1 if o['ask'] > 0 else -1
            if len(win) >= 30:
                if 'beta' in rows[0]: bs.append(st.mean(-(o['beta'] * bscale) * sg(o) for o in win))
                if 'rSlip' in rows[0]: rs.append(st.mean(-(o['rSlip'] * D) * sg(o) for o in win))
                if 'pSlip' in rows[0]: ps.append(st.mean(-(o['pSlip'] * D) * sg(o) for o in win))
            steer = [o for o in rows if 1.0 - 1e-9 <= o['tS'] < 2.0 - 1e-9]
            if len(steer) >= 50:
                lean = [o for o in steer if o.get('ask')]
                if lean:
                    s0 = sg(lean[len(lean) // 2])
                    pk.append(max(o['bank'] * s0 for o in steer)); pa.append(max(o['ask'] * s0 for o in steer))
                    if pk[-1] > pa[-1] + 2: over += 1
                    t2 = min(rows, key=lambda o: abs(o['tS'] - 2.0))
                    if abs(t2['tS'] - 2.0) < 0.02: b2.append(t2['bank'] * s0)
            fr += len(steer)
            sat += sum(1 for o in steer if o.get('aSat'))
            tw += sum(1 for o in steer if o.get('uRawT') is not None and abs(o['uRawT']) > 100)
            ft += sum(1 for o in steer if o.get('fTq') is not None and o['fTq'] > 1)
            m = [o['fTq'] for o in steer if o.get('fTq') is not None]
            if m: ftmax.append(max(m))
            r = R.get(key)
            if r and r['stood'] and r['fell'] and r['cause'] == 'balance':
                if 1.0 <= r['fellAt'] < 2.0: during += 1
                elif r['fellAt'] >= 2.0:
                    after += 1
                    last = [o for o in rows if o['tS'] <= r['fellAt'] + 1e-9]
                    if last and last[-1].get('sRail') is not None and last[-1]['sRail'] >= CAP: atcap += 1
                    else:
                        drop = next((o['tS'] for o in rows if o['tS'] >= 2.0 and o.get('sRail') is not None and o['sRail'] < CAP), None)
                        if drop is not None: gaps.append(r['fellAt'] - drop)
        pct = lambda n: f'{100 * n / fr:.1f} %' if fr else '-'
        board = f'{st.median(bs):+.2f}° [{q(bs, 0.05):+.2f}, {q(bs, 0.95):+.2f}] ({len(bs)})' if bs else '-'
        lean = f"{st.median(pk):.1f}° / {st.median(pa):.1f}° / {st.median(b2):.1f}° ({len(pk)}); {over}" if pk and b2 else '-'
        gap = f'{st.median(gaps):.2f}' if gaps else '-'
        print(f"| {name} | {drive} | {board} | {med(rs)} | {med(ps)} | {lean} | {pct(sat)} | {pct(tw) if has['uRawT'] else '-'} | {pct(ft) if has['fTq'] else '-'} | {(f'{st.median(ftmax):.2f} ({len(ftmax)})' if ftmax else '-')} | {during} / {after}; {atcap}; {gap} |")
