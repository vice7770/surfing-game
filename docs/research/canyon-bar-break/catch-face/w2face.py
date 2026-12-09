"""W2c reader (wave track): the catch on one arm, as the surfer track's k0face.py reads it, plus three checks.

Per arm (a folder holding big_s1..3.jsonl):
  - waves, take-off windows, stands and each stand's speed through the water (the ride's first f row), as k0face.py;
  - over each window (its opening 'today' to its pop, or + 2 s without a pop), medians over the windows (q25-q75) of the face
    under the board's middle (sM, deg), the angle to the face (pit + sM, deg) and the speed through the water (vW, m/s);
  - also the steepest sM in each window (median over the windows), the breaking under the board (brk) at each window's
    opening, and how many windows open on breaking water (brk >= 0.3);
  - the start check: startOut in the control row's seaSearch, and each wave's arrival time (sx 'arr') against a reference arm
    on the same rule at today's start (the same waves, so a start further in arrives later).

usage: python3 -I w2face.py [--windows] [--ref <arm dir>] <arm dir> [...]  (--windows: one line per window)
"""
import json
import os
import re
import statistics as st
import sys


def q(xs, p):
    xs = sorted(xs)
    return xs[min(len(xs) - 1, max(0, round(p * (len(xs) - 1))))] if xs else None


def load(path):
    qs, sx, f1, control = {}, {}, {}, None
    for line in open(path):
        r = json.loads(line)
        k = r.get('kind')
        if k == 'control' and control is None:
            control = r
        if r.get('script') != 'none:straight':
            continue
        if k == 'q':
            qs.setdefault(r['wave'], []).append(r)
        elif k == 'sx':
            sx[r['wave']] = r
        elif k == 'f' and r['wave'] not in f1:
            f1[r['wave']] = r.get('vW')
    return qs, sx, f1, control


def read(d):
    out = {'waves': 0, 'win': 0, 'stands': [], 'sM': [], 'a': [], 'vW': [], 'sMmax': [], 'brk0': [], 'onBreak': 0,
           'startOut': set(), 'arr': {}, 'rows': []}
    for s in (1, 2, 3):
        p = f'{d}/big_s{s}.jsonl'
        if not os.path.exists(p):
            continue
        qs, sx, f1, control = load(p)
        if control is not None:
            m = re.search(r'[?&]startOut=([^&]*)', control.get('seaSearch', ''))
            out['startOut'].add(m.group(1) if m else 'absent')
        for w, x in sx.items():
            out['waves'] += 1
            out['arr'][(s, w)] = x.get('arr')
            if x.get('stand') is not None:
                out['stands'].append((s, w, (f1.get(w) or 0) * 3.6))
            if x.get('today') is None:
                continue
            out['win'] += 1
            lo = x['today']
            hi = x['pop'] if x.get('pop') is not None else lo + 2.0
            rows = [r for r in qs.get(w, []) if lo <= r['t'] <= hi and r.get('sM') is not None]
            if rows:
                out['sM'].append(st.median(r['sM'] for r in rows))
                out['a'].append(st.median(r['pit'] + r['sM'] for r in rows))
                vw = [r['vW'] for r in rows if r.get('vW') is not None]
                if vw:
                    out['vW'].append(st.median(vw))
                out['sMmax'].append(max(r['sM'] for r in rows))
                b0 = rows[0].get('brk') or 0
                out['brk0'].append(b0)
                out['onBreak'] += b0 >= 0.3
                out['rows'].append((s, w, lo, hi, st.median(r['sM'] for r in rows), max(r['sM'] for r in rows), b0,
                                    x.get('stand') is not None, (f1.get(w) or 0) * 3.6))
    return out


def line(name, xs, unit):
    if xs:
        print(f'   {name} {st.median(xs):.1f} (q25-q75 {q(xs, .25):.1f}-{q(xs, .75):.1f}; n {len(xs)}) {unit}')


args = sys.argv[1:]
ref = None
windows = args[:1] == ['--windows']
if windows:
    args = args[1:]
if args[:1] == ['--ref']:
    ref = read(args[1])
    args = args[2:]
for d in args:
    o = read(d)
    sp = [v for *_, v in o['stands']]
    print(f"{d}: startOut {sorted(o['startOut'])}; waves {o['waves']}, windows {o['win']}, stands {len(sp)}: "
          + ', '.join(f's{s} w{w} {v:.1f}' for s, w, v in o['stands'])
          + (f"; km/h median {st.median(sp):.1f}, {sum(15 <= v <= 19 for v in sp)} in 15-19" if sp else ''))
    line('face under the middle (sM)', o['sM'], 'deg, median over each window')
    line('steepest sM in the window', o['sMmax'], 'deg')
    line('angle to the face (pit + sM)', o['a'], 'deg')
    line('speed through the water (vW)', o['vW'], 'm/s')
    if o['brk0']:
        print(f"   breaking under the board at the window's opening: median {st.median(o['brk0']):.2f}; "
              f"{o['onBreak']} of {len(o['brk0'])} windows open on brk >= 0.3")
    if ref is not None:
        shifts = [o['arr'][k] - ref['arr'][k] for k in o['arr']
                  if k in ref['arr'] and o['arr'][k] is not None and ref['arr'][k] is not None]
        if shifts:
            print(f'   arrival against the reference: median {st.median(shifts):+.2f} s '
                  f'(range {min(shifts):+.2f} to {max(shifts):+.2f}; n {len(shifts)})')
    if windows:
        print('   seed wave  open    pop  sM_med sM_max brk0 stood km/h')
        for s_, w, lo, hi, sm, smx, b0, stood, kmh in o['rows']:
            print(f'   s{s_} w{w:<3} {lo:6.2f} {hi:6.2f} {sm:6.1f} {smx:6.1f} {b0:4.2f} {"yes" if stood else "no "}  {kmh:4.1f}')
