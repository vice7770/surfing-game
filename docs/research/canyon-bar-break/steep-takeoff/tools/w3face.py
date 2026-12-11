"""W3 reader (wave track): W2c's reader (`w2face.py`, its columns unchanged) plus W3's measures.

Per arm (a folder holding big_s<seed>.jsonl):
  - W2c's: waves, windows, stands and each stand's speed through the water (the ride's first f row), the face under the
    board's middle (sM) over each window (opening to pop, or + 2 s), median and steepest, the angle to the face, the
    speed through the water, the windows opening on breaking water (brk >= 0.3);
  - L1 (3.9m's C1): at least 12 stands of 42 waves AND the median stand speed in 15-19 km/h (scaled to the waves counted);
  - |grad eta| under the board's middle from the q row's sl (atan, deg), median and steepest over each window;
  - the wave-only face (`wf` rows: the steepest 2 m chord 2-4 m ahead of the crest in the start's columns +-4 m, from the
    window's opening to 1 s after), each window's steepest, median over windows;
  - the breaks (`wo` rows) per column group: crests = breaks in the group grouped by phase (t less the travel time to z; a gap > 0.3 Tp starts a crest);
    each crest's most seaward break: its still depth, z, the cell's effective onset and end, the wave-only face there.
    The tip's group gives the take-off fit's 90 % break depth (canyon-beach-break's quantile: sorted[floor(0.9 n)]);
  - per window, where the steepest chord sits at its steepest moment against the board's middle (`wf` rows' dz, + shoreward
    / down the face; dx along shore; dh, + the chord's surface above the surface under the board);
  - L5: per stand, a fall within 2 s and within the 5 s hold (sx fell - stand), and the speed through the water at 2 s
    after the stand (the f row nearest tS 2).

usage: python3 -I w3face.py [--seeds 1,2,3] [--windows] [--breaks-only] <arm dir> [...]
"""
import json
import math
import os
import statistics as st
import sys


def q(xs, p):
    xs = sorted(xs)
    return xs[min(len(xs) - 1, max(0, round(p * (len(xs) - 1))))] if xs else None


def q_fit(xs, f):
    xs = sorted(x for x in xs if x is not None and math.isfinite(x))
    return xs[min(len(xs) - 1, int(math.floor(f * len(xs))))] if xs else None


TP, HS, KAPPA, G = 14.0, 2.4, 0.3, 9.81


def travel(z):
    """Seconds a crest takes from z -250 (the 5 m floor) in to z on the bar's 1:50 axis, at sqrt(g (h + 0.3 min(h, Hs)))
    over the still depth h (the size report's phase celerity, its kappa 0.3)."""
    t, zz, dz = 0.0, -250.0, 0.5
    while zz < z:
        h = max(0.2, min(5.0, -(zz + dz / 2) / 50))
        t += dz / math.sqrt(G * (h + KAPPA * min(h, HS)))
        zz += dz
    return t


def crests(wo):
    """Each crest's most seaward break: the breaks grouped by phase (t less the crest's travel time to z), a phase gap of
    more than 0.3 Tp starting a new crest (the size report's phase, its density peaks simplified to gaps)."""
    rows = sorted(({**r, 'ph': r['t'] - travel(r['z'])} for r in wo), key=lambda r: r['ph'])
    out, cur, last = [], [], None
    for r in rows:
        if last is not None and r['ph'] - last > 0.3 * TP:
            out.append(cur)
            cur = []
        cur.append(r)
        last = r['ph']
    if cur:
        out.append(cur)
    return [min(c, key=lambda r: r['z']) for c in out]


def load(path):
    qs, sx, f, wf, wo = {}, {}, {}, {}, {'tip': [], 'start': []}
    for line in open(path):
        r = json.loads(line)
        k = r.get('kind')
        if k == 'wo':
            wo[r['col']].append(r)
            continue
        if r.get('script') != 'none:straight':
            continue
        if k == 'q':
            qs.setdefault(r['wave'], []).append(r)
        elif k == 'sx':
            sx[r['wave']] = r
        elif k == 'f':
            f.setdefault(r['wave'], []).append(r)
        elif k == 'wf':
            wf.setdefault(r['wave'], []).append(r)
    return qs, sx, f, wf, wo


def read(d, seeds):
    o = {'waves': 0, 'win': 0, 'stands': [], 'sM': [], 'sMmax': [], 'a': [], 'vW': [], 'g': [], 'gmax': [], 'wf': [],
         'wfS': [], 'wfM': [], 'brk0': [], 'onBreak': 0, 'rows': [], 'fall2': 0, 'fall5': 0, 'v2': [], 'tip': [], 'start': [], 'place': [], 'placeS': [], 'placeM': []}
    for s in seeds:
        p = f'{d}/big_s{s}.jsonl'
        if not os.path.exists(p):
            continue
        qs, sx, f, wf, wo = load(p)
        for g in ('tip', 'start'):
            o[g] += [dict(c, seed=s) for c in crests(wo[g])]
        for w, x in sx.items():
            o['waves'] += 1
            fr = f.get(w, [])
            stood = x.get('stand') is not None
            if stood:
                o['stands'].append((s, w, (fr[0].get('vW') or 0) * 3.6 if fr else 0))
                if x.get('fell') is not None:
                    dt = x['fell'] - x['stand']
                    o['fall2'] += dt <= 2
                    o['fall5'] += dt <= 5
                near = [r for r in fr if r.get('tS') is not None and abs(r['tS'] - 2) <= 0.02]
                if near and x.get('fell') is None or (near and x['fell'] - x['stand'] > 2):
                    o['v2'].append(near[0]['vW'])
            if x.get('today') is None:
                continue
            o['win'] += 1
            lo = x['today']
            hi = x['pop'] if x.get('pop') is not None else lo + 2.0
            rows = [r for r in qs.get(w, []) if lo <= r['t'] <= hi and r.get('sM') is not None]
            wfrows = [r for r in wf.get(w, []) if r.get('wf') is not None and math.isfinite(r['wf'])]
            wfr = [r['wf'] for r in wfrows]
            wfmax = max(wfr) if wfr else None
            top = max(wfrows, key=lambda r: r['wf']) if wfrows else None
            place = (top.get('dz'), top.get('dx'), top.get('dh')) if top is not None and top.get('dz') is not None else None
            if place is not None:
                o['place'].append(place)
                (o['placeS'] if stood else o['placeM']).append(place)
            if wfmax is not None:
                o['wf'].append(wfmax)
                (o['wfS'] if stood else o['wfM']).append(wfmax)
            if rows:
                o['sM'].append(st.median(r['sM'] for r in rows))
                o['sMmax'].append(max(r['sM'] for r in rows))
                o['a'].append(st.median(r['pit'] + r['sM'] for r in rows))
                vw = [r['vW'] for r in rows if r.get('vW') is not None]
                if vw:
                    o['vW'].append(st.median(vw))
                gs = [math.degrees(math.atan(math.hypot(*r['sl']))) for r in rows if r.get('sl')]
                if gs:
                    o['g'].append(st.median(gs))
                    o['gmax'].append(max(gs))
                b0 = rows[0].get('brk') or 0
                o['brk0'].append(b0)
                o['onBreak'] += b0 >= 0.3
                o['rows'].append((s, w, lo, hi, st.median(r['sM'] for r in rows), max(r['sM'] for r in rows),
                                  max(gs) if gs else float('nan'), wfmax if wfmax is not None else float('nan'), b0, stood,
                                  (fr[0].get('vW') or 0) * 3.6 if stood and fr else 0, place))
    return o


def line(name, xs, unit, d=1):
    if xs:
        print(f'   {name} {st.median(xs):.{d}f} (q25-q75 {q(xs, .25):.{d}f}-{q(xs, .75):.{d}f}; n {len(xs)}) {unit}')


def breaks(o, group, name):
    c = o[group]
    if not c:
        return
    dep = [r['depth'] for r in c]
    on = [r['on'] for r in c if r.get('on') is not None]
    en = [r['end'] for r in c if r.get('end') is not None]
    fa = [r['face'] for r in c if r.get('face') is not None and math.isfinite(r['face'])]
    zs = [r['z'] for r in c]
    print(f"   {name}: {len(c)} crests; break depth median {st.median(dep):.2f} m, 90 % (the fit's) {q_fit(dep, 0.9):.2f} m; "
          f"z median {st.median(zs):.1f}, one in ten seaward of {q_fit(zs, 0.1):.1f}; effective onset median {st.median(on):.3f} "
          f"(q25-q75 {q(on, .25):.3f}-{q(on, .75):.3f}), end {st.median(en):.3f}; wave-only face at the break median {st.median(fa):.1f} deg "
          f"(q25-q75 {q(fa, .25):.1f}-{q(fa, .75):.1f})")


args = sys.argv[1:]
seeds = [1, 2, 3]
windows = only = False
while args and args[0].startswith('--'):
    a = args.pop(0)
    if a == '--seeds':
        seeds = [int(x) for x in args.pop(0).split(',')]
    elif a == '--windows':
        windows = True
    elif a == '--breaks-only':
        only = True
for d in args:
    o = read(d, seeds)
    if only:
        print(f'{d} (seeds {seeds}):')
        breaks(o, 'tip', "the tip's column (x -112 +-4 m)")
        breaks(o, 'start', "the start's column (+-4 m)")
        continue
    sp = [v for *_, v in o['stands']]
    n = len(sp)
    l1 = n >= 12 * o['waves'] / 42 and sp and 15 <= st.median(sp) <= 19
    print(f"{d}: waves {o['waves']}, windows {o['win']}, stands {n}"
          + (f"; stand km/h median {st.median(sp):.1f} (range {min(sp):.1f}-{max(sp):.1f}), {sum(15 <= v <= 19 for v in sp)} in 15-19" if sp else '')
          + f"; L1 {'MET' if l1 else 'not met'}")
    if sp:
        print('   stands: ' + ', '.join(f's{s} w{w} {v:.1f}' for s, w, v in o['stands']))
    line('face under the middle (sM)', o['sM'], 'deg, median over each window')
    line('steepest sM in the window', o['sMmax'], 'deg')
    line('|grad eta| under the middle, median', o['g'], 'deg')
    line('steepest |grad eta| in the window', o['gmax'], 'deg')
    line("wave-only face, each window's steepest (opening to +1 s)", o['wf'], 'deg')
    line('   ... on windows that stood', o['wfS'], 'deg')
    line('   ... on windows that missed', o['wfM'], 'deg')
    for key, label in (('place', 'all windows'), ('placeS', 'windows that stood'), ('placeM', 'windows that missed')):
        pl = o[key]
        if pl:
            print(f"   the steepest chord against the board's middle, {label} (n {len(pl)}): dz median {st.median(p[0] for p in pl):+.2f} m "
                  f"(q25-q75 {q([p[0] for p in pl], .25):+.2f} to {q([p[0] for p in pl], .75):+.2f}; + shoreward, down the face), dh median "
                  f"{st.median(p[2] for p in pl):+.2f} m (+ the chord higher up), |dx| median {st.median(abs(p[1]) for p in pl):.1f} m")
    line('angle to the face (pit + sM)', o['a'], 'deg')
    line('speed through the water (vW)', o['vW'], 'm/s', 2)
    if o['brk0']:
        print(f"   L3: {o['onBreak']} of {len(o['brk0'])} windows open on brk >= 0.3 (median brk {st.median(o['brk0']):.2f})")
    if n:
        print(f"   L5: falls within 2 s {o['fall2']} of {n}, within the 5 s hold {o['fall5']} of {n}; speed through the water at 2 s "
              + (f"median {st.median(o['v2']):.2f} m/s (n {len(o['v2'])})" if o['v2'] else 'none'))
    breaks(o, 'tip', "breaks, the tip's column")
    breaks(o, 'start', "breaks, the start's column")
    if windows:
        print('   seed wave  open    pop  sM_med sM_max gradmax  wf_max    dz     dh brk0 stood km/h')
        for s_, w, lo, hi, sm, smx, gm, wfm, b0, stood, kmh, pl in o['rows']:
            dz, dh = (f'{pl[0]:+5.2f}', f'{pl[2]:+5.2f}') if pl else ('    -', '    -')
            print(f'   s{s_} w{w:<3} {lo:6.2f} {hi:6.2f} {sm:6.1f} {smx:6.1f} {gm:7.1f} {wfm:7.1f} {dz} {dh} {b0:4.2f} {"yes" if stood else "no "}  {kmh:4.1f}')
