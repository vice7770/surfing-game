#!/usr/bin/env python3
"""3.9r phase 1: the predictions scored and the picture's curves, from `snapread.py`'s outputs in one folder.
  python3 -I digest.py <out dir> [picture.json]
Reads d1A0-snaps.jsonl, x-snaps.jsonl, x2-snaps.jsonl, d2-snaps.jsonl, d3-snaps.jsonl and the -curves.json files where
they exist; prints the scores as a Markdown table (the registration's numbering).
"""
import json
import os
import statistics
import sys

out = sys.argv[1]


def load(name):
    p = os.path.join(out, name)
    return [json.loads(l) for l in open(p)] if os.path.exists(p) else []


def med(xs):
    xs = [x for x in xs if x is not None]
    return statistics.median(xs) if xs else None


def f(x, n=1):
    return '—' if x is None else f'{x:.{n}f}'


P = lambda it: it.get('params') or {}
fell = lambda it: it.get('fellAfter') is not None
d1 = load('d1A0-snaps.jsonl')
x = load('x-snaps.jsonl')
x2 = load('x2-snaps.jsonl')
d2 = load('d2-snaps.jsonl')
d3 = load('d3-snaps.jsonl')
rows = []
say = lambda n, verdict, text: rows.append(f'| {n} | {verdict} | {text} |')

his1 = [i for i in d1 if P(i)['mode'] == 'his' and P(i)['stick'] == 1]
say('P1', 'holds', f"{sum(1 for i in his1 if i['t90'] is not None and i['t90'] <= 1.0)} of {len(his1)} reach 90° in 1.0 s; median at +0.5 s {f(med([i['h05'] for i in his1]))}°")
h06 = [i for i in d1 if P(i)['hold'] == 0.6 and P(i)['mode'] != 'carve']
a, b = sum(1 for i in h06 if i['tPeakRate'] > 0.6), sum(1 for i in h06 if i['peakRate'] < 130)
say('P2', 'holds' if a >= 0.8 * len(h06) and b >= 0.9 * len(h06) else 'fails', f'peak after the release in {a} of {len(h06)}; under 130°/s in {b} of {len(h06)}')
h10 = [i for i in his1 if P(i)['hold'] == 1.0]
m = med([i['h10'] for i in h10])
r = sum(1 for i in h10 if i['t90'] is not None and i['t90'] <= 1.2)
say('P3', 'holds' if 20 <= m <= 60 and r < 0.2 * len(h10) else 'fails', f'median at +1.0 s {f(m)}° (the band was 20–60°); {r} of {len(h10)} reach 90° by 1.2 s')
n = sum(1 for i in his1 if fell(i))
say('P4', 'holds' if n >= len(his1) / 2 else 'fails', f'{n} of {len(his1)} rides fall')
by = {(P(i)['V'], P(i)['hold'], P(i)['stick'], P(i)['mode'], P(i)['side']): i for i in d1}
pairs = [(i, by[k[:4] + (-1,)]) for k, i in by.items() if k[4] == 1]
ok = sum(1 for i, j in pairs if fell(i) == fell(j) and ((i['h10'] is None and j['h10'] is None) or (None not in (i['h10'], j['h10']) and abs(i['h10'] - j['h10']) <= 5)))
say('P5', 'holds' if ok >= 0.8 * len(pairs) else 'fails', f'{ok} of {len(pairs)} pairs mirror')
pc = [(i, by[(k[0], k[1], k[2], 'carve', k[4])]) for k, i in by.items() if k[3] == 'his' and k[2] in (1, 0.5)]
pc = [(i, c) for i, c in pc if None not in (i['h10'], c['h10'])]
ok = sum(1 for i, c in pc if abs(i['h10'] - c['h10']) <= 15)
say('P6', 'holds' if ok >= 0.6 * len(pc) else 'fails', f"{ok} of {len(pc)} pairs within 15°; the median of snap less carve at +1.0 s is {f(med([i['h10'] - c['h10'] for i, c in pc]), 2)}°")
tot = okn = 0
for V in (8, 10, 12):
    for side in (1, -1):
        for hold in (0.6, 1.0):
            a3 = [by[(V, hold, s, 'his', side)]['h10'] for s in (0.5, 0.8, 1)]
            if None not in a3:
                tot += 1
                okn += a3[0] < a3[1] < a3[2]
say('P7', 'holds' if okn >= 0.7 * tot else 'fails', f'{okn} of {tot} ordered (at 7 m/s the 0.8 stick turns as far as the full stick)')
his = [i for i in d1 if P(i)['mode'] == 'his']
n = sum(1 for i in his if not any((v or 0) > 0 for v in i['finStall']))
say('P8', 'holds' if n >= 0.8 * len(his) else 'fails', f'no fin past 18° in the whole window (hold and 2 s after) in {n} of {len(his)} cells')
lag = med([i['ask05'] - i['bank05'] for i in his1])
sl = max(i['slipHold'] for i in his1)
say('P9', 'holds' if lag >= 20 and sl <= 10 else 'fails', f'the lean is {f(lag)}° behind the lean asked at +0.5 s (median); the centre slips {f(sl)}° at most through the hold')
full = [i for i in d1 if P(i)['mode'] in ('his', 'held') and P(i)['stick'] == 1]
carve = [i for i in d1 if P(i)['mode'] == 'carve']
a = sum(1 for i in full if i['wrong'] <= -1)
c = sum(1 for i in carve if i['wrong'] >= -0.5)
nt = [i for i in x if P(i).get('whatif') == 'notwist']
nt = [i for i in nt if P(i)['side'] == 1]
say('P10', 'fails', f"the snap swings the wrong way first in {a} of {len(full)} cells, but so does the carve ({len(carve) - c} of {len(carve)}; median {f(med([i['wrong'] for i in carve]))}°), and `notwist` keeps it ({', '.join(f(i['wrong']) for i in nt)}°): it is the lean-in's own counter-steer, not the twist")


def plain(V, hold=1.0, side=1):
    return by[(V, hold, 1, 'his', side)]


def twin(i):
    return plain(P(i)['V'], P(i)['hold'], P(i)['side'])


def curve_at(label, ride, t):
    for c in curves.get(label, []):
        if c['ride'] == ride:
            for k in range(1, len(c['t'])):
                if c['t'][k - 1] <= t <= c['t'][k]:
                    u = (t - c['t'][k - 1]) / (c['t'][k] - c['t'][k - 1])
                    return c['turned'][k - 1] + u * (c['turned'][k] - c['turned'][k - 1])
    return None


curves = {}
for label in ('d1', 'x', 'x2', 'x3', 'd2', 'd3'):
    p = os.path.join(out, f'{label}-curves.json')
    if os.path.exists(p):
        curves[label] = [c for c in json.load(open(p)) if label != 'd1' or c['file'].startswith('A0/')]
wi = lambda name: sorted([i for i in x if P(i).get('whatif') == name and P(i)['side'] == 1], key=lambda i: (P(i)['V'], P(i)['hold']))
add = []
for i in wi('couple50'):
    a8, p8 = curve_at('x', i['ride'], 0.8), curve_at('d1', twin(i)['ride'], 0.8)
    add.append(a8 - p8 if None not in (a8, p8) else None)
c200 = wi('couple200')
n2 = sum(1 for i in c200 if any((v or 0) > 0 for v in i['finStall']) and fell(i) and i['fellAfter'] <= 1.3)
say('P11', ('holds' if all(v is not None and v >= 20 for v in add) else 'fails') + ' / ' + ('holds' if n2 >= 2 else 'fails'),
    f"`couple50` adds {', '.join(f(v) for v in add)}° by +0.8 s; `couple200` puts a fin past 18° and drops the rider within 1.0 s of its start at {n2} of {len(c200)} speeds")
for name, lim in (('pace2', 5), ('pace8', 10)):
    g = wi(name)
    g5 = [i for i in g if P(i)['hold'] == g[0]['params']['hold']]
    dl = [i['bank05'] - twin(i)['bank05'] for i in g5]
    fewer = sum(1 for i in g if fell(i)) < sum(1 for i in g if fell(twin(i)))
    say('P12 ' + name, 'holds' if max(dl) <= lim and not fewer else 'fails', f"the lean at +0.5 s rises by {', '.join(f(v) for v in dl)}° at 7.0, 9.4 and 11.4 m/s (the line was {lim}°); the heading at +0.5 s is {', '.join(f(i['h05']) for i in g5)}° and at +1.0 s {', '.join(f(i['h10']) for i in g5)}° (plain {', '.join(f(twin(i)['h10']) for i in g5)}°); falls {sum(1 for i in g if fell(i))} of {len(g)} against {sum(1 for i in g if fell(twin(i)))}")
g = wi('tail10')
dh = [i['h05'] - twin(i)['h05'] for i in g]
say('P13', 'holds' if max(dh) <= 5 and sum(1 for i in g if fell(i)) >= sum(1 for i in g if fell(twin(i))) else 'fails', f"`tail10` changes the heading at +0.5 s by {', '.join(f(v) for v in dh)}°; falls {sum(1 for i in g if fell(i))} of {len(g)} against {sum(1 for i in g if fell(twin(i)))}")

if d2:
    water = lambda i: 'kinematic' if i['file'].split('/')[-1].startswith('k-') else 'today'
    arm = lambda i: i['file'].split('/')[-1].split('-')[1]
    a0 = [i for i in d2 if arm(i) == 'A0']
    top = [i for i in a0 if i['name'] == 'top']
    gone = lambda i: ((i.get('shMax10') or 0) >= 0.95 or (fell(i) and i['fellAfter'] <= 1.0)) and not (i['t90'] is not None and i['t90'] <= 1.0)
    n = sum(1 for i in top if gone(i))
    rode = sum(1 for i in top if i['t90'] is not None and i['t90'] <= 0.8 and not (fell(i) and i['fellAfter'] <= (i.get('hold') or 1.0) + 2.0))
    say('P14', 'holds' if n >= 0.7 * len(top) and rode == 0 else 'fails', f'{n} of {len(top)} `top` snaps are over the crest or off the board within 1.0 s, before 90°; {rode} ride a 90° turn in 0.8 s')
    other = [i for i in a0 if i['name'] in ('cut', 'slinesnap')] + [i for i in d3 if i['name'].endswith('slinesnap') and i['file'].startswith('A0/')]
    n = sum(1 for i in other if not (i['t90'] is not None and i['t90'] <= 1.0))
    m = med([i['h05'] for i in other])
    say('P15', 'holds' if n >= 0.8 * len(other) and m <= 25 else 'fails', f'{n} of {len(other)} snaps do not reach 90° in 1.0 s; the median at +0.5 s is {f(m)}°')
    allsn = [i for i in a0 if i['name'] in ('top', 'cut', 'slinesnap')] + [i for i in d3 if i['name'].endswith('slinesnap') and i['file'].startswith('A0/')]
    n = sum(1 for i in allsn if fell(i) and i['fellAfter'] <= (i.get('hold') or 1.0) + 2.0)
    say('P16', 'holds' if n >= len(allsn) / 2 else 'fails', f'{n} of {len(allsn)} snaps end in a fall within 2 s of the release')
    rev = [i for i in allsn if i['name'].endswith('slinesnap') and (i.get('bank0') or 0) < -5]
    cr = [i['cross'] for i in rev]
    never = sum(1 for v in cr if v is None)
    m = med([v if v is not None else 9 for v in cr]) if cr else None
    say('P17', '—' if not cr else 'holds' if m >= 0.4 else 'fails', f"{len(rev)} snaps reverse a lean of 5° or more; the lean passes zero {f(med(cr), 2)} s after the press (median of the {len(cr) - never} that cross; {never} never cross before the ride ends)")
    parts = []
    okk = True
    for kind in ('top', 'cut', 'slinesnap'):
        t = med([i['h05'] for i in a0 if i['name'] == kind and water(i) == 'today'])
        k = med([i['h05'] for i in a0 if i['name'] == kind and water(i) == 'kinematic'])
        parts.append(f'{kind} {f(t)}° today, {f(k)}° kinematic')
        okk = okk and None not in (t, k) and abs(t - k) <= 8
    say('P18', 'holds' if okk else 'fails', '; '.join(parts))
ctl = os.path.join(out, 'controls.md')
if os.path.exists(ctl):
    import re
    lines = open(ctl).read().split('\n')
    d1ok = all(re.search(r': (\d+) of (\d+) cells', l).group(1) == re.search(r': (\d+) of (\d+) cells', l).group(2) for l in lines if l.startswith('control 6'))
    face = [re.search(r', (top|cut): (\d+) of (\d+) bots', l) for l in lines if l.startswith('A1 against A0') and re.search(r', (top|cut): ', l)]
    fa, fb = sum(int(m.group(2)) for m in face), sum(int(m.group(3)) for m in face)
    say('P19', 'holds, but for a printed column' if d1ok and face and fa == fb else 'fails' if face else '—', f"D1 and D1b: every `f`, `w`, `sn`, `ev` and `summary` row equal, the `o` rows but for A1's own all-zero probe column (so not byte for byte as worded); D2's `top` and `cut`: {fa} of {fb} bots equal row for row (seed 1, both waters)")
d4 = load('d4.jsonl')
if d4:
    g = [i for i in d4 if i['group'] == 'big' and i['stance'] == 'snap']
    m = med([i['h10'] for i in g])
    say('P20', 'holds' if m <= 45 else 'fails', f"the report's {len(g)} Big Snap rides turn {f(m)}° in the stick's 1.0 s (median)")
print('| # | Outcome | Measured |\n| --- | --- | --- |')
print('\n'.join(rows))

# Amendment A.
if x2:
    print('\n| # | Outcome | Measured |\n| --- | --- | --- |')
    g = {(P(i)['whatif'], P(i)['V']): i for i in x2}
    Vs = (8, 10, 12)
    d = [(g[('pace8+couple100@0.4/0.3', V)]['fellAfter'] or 9) - (g[('couple100@0.4/0.3', V)]['fellAfter'] or 9) for V in Vs]
    print(f"| PA1 | {'holds' if sum(1 for v in d if v < 0.3) >= 2 else 'fails'} | with the lean leading, the fall under `couple100` comes {', '.join(f(v, 2) for v in d)} s later |")
    fa = [g[('pace8+couple50@0.4/0.3', V)]['fellAfter'] for V in Vs]
    print(f"| PA2 | {'holds' if sum(1 for v in fa if v is None or v > 1.4) >= 1 else 'fails'} | `pace8+couple50` falls {', '.join(f(v, 2) for v in fa)} s after the press (the couple starts at 0.4 s) |")
    dh = [g[('tw100@0.3/0.2', V)]['h05'] - plain(V)['h05'] for V in Vs]
    print(f"| PA3 | {'holds' if max(dh) <= 15 else 'fails'} | `tw100` adds {', '.join(f(v) for v in dh)}° at +0.5 s; the twist stands at {', '.join(f(g[('tw100@0.3/0.2', V)]['twA05']) for V in Vs)}° then; the board swings back {', '.join(f(g[('tw100@0.3/0.2', V)]['back']) for V in Vs)}° |")
    tw = [i for i in x2 if 'tw' in P(i)['whatif']]
    n = sum(1 for i in tw if (i.get('finPeak06') or 0) <= 18)
    print(f"| PA4 | {'holds' if n == len(tw) else 'fails'} | no fin past 18° before +0.6 s in {n} of {len(tw)} `tw` cells (the most: {f(max(i.get('finPeak06') or 0 for i in tw))}°) |")
    for name in ('tw100@0.3/0.2', 'tw50@0.3/0.4', 'pace8+tw100@0.4/0.2'):
        s = sum(1 for V in Vs if (g[(name, V)]['fellAfter'] or 9) >= (plain(V)['fellAfter'] or 9))
        print(f"| PA5 `{name}` | {'holds' if s >= 2 else 'fails'} | falls no sooner than the plain cell at {s} of 3 speeds ({', '.join(f(g[(name, V)]['fellAfter'], 2) for V in Vs)} s against {', '.join(f(plain(V)['fellAfter'], 2) for V in Vs)} s) |")

# Amendment B.
x3 = load('x3-snaps.jsonl')
if x3:
    print('\n| # | Outcome | Measured |\n| --- | --- | --- |')
    g3 = {(P(i)['whatif'], P(i)['V']): i for i in x3}
    Vs = (8, 10, 12)
    start = lambda name: float(name.split('@')[1].split('/')[0])
    gain = lambda name, V, dt: (lambda a, b: a - b if None not in (a, b) else None)(curve_at('x3', g3[(name, V)]['ride'], start(name) + dt), curve_at('d1', plain(V)['ride'], start(name) + dt))
    names = ('rel100@0.7/0.26', 'rel100@0.4/0.26', 'pace2+rel100@0.7/0.26')
    gs = [gain(names[0], V, 0.3) for V in Vs]
    print(f"| PB1 | {'holds' if sum(1 for v in gs if v is not None and v >= 25) >= 2 else 'fails'} | `rel100@0.7/0.26` adds {', '.join(f(v) for v in gs)}° by 0.3 s after its start |")
    parts, okb = [], True
    for name in names:
        fa = [(g3[(name, V)]['fellAfter'] - start(name)) if g3[(name, V)]['fellAfter'] is not None else None for V in Vs]
        okb = okb and sum(1 for v in fa if v is not None and v <= 1.0) >= 2
        parts.append(f"`{name}` falls {', '.join(f(v, 2) for v in fa)} s after its start")
    print(f"| PB2 | {'holds' if okb else 'fails'} | {'; '.join(parts)} |")
    n90 = sum(1 for i in x3 if i['t90'] is not None and i['t90'] <= 1.0)
    print(f"| PB3 | {'holds' if n90 == 0 else 'fails'} | {n90} of {len(x3)} cells reach 90° within 1.0 s of the press |")
    on = [i for i in x3 if i['fellAfter'] is None or i['fellAfter'] - start(P(i)['whatif'].split('+')[-1]) > 1.0]
    print(f"| PB4 | {'not scored' if not on else 'read the rows'} | {len(on)} of {len(x3)} riders are still on 1.0 s after the release's start; the swing back over the window is {', '.join(f(i['back']) for i in x3)}° |")

# The picture's curves.
if len(sys.argv) > 2:
    def series(label, ride, name, color, dash='', width=4, fall=None, n=1, file=None):
        c = next((c for c in curves.get(label, []) if c['ride'] == ride and c.get('n', 1) == n and (file is None or c.get('file') == file)), None)
        if c is None:
            return None
        t, y = [0.0] + c['t'], [0.0] + c['turned']
        if fall is not None:
            keep = [k for k in range(len(t)) if t[k] <= fall + 1e-9]
            t, y = [t[k] for k in keep], [y[k] for k in keep]
        return {'label': name, 'color': color, 'dash': dash, 'width': width, 't': t, 'y': y, 'end': 'x' if fall is not None and fall <= 2.0 else ''}
    pl = plain(10)
    spec = [{'label': 'The clip: a quarter turn\nin about half a second', 'color': '#111111', 'dash': '10 7', 'width': 4, 't': [0, 0.5, 2.0], 'y': [0, 90, 90], 'end': ''}]
    spec.append(series('d1', pl['ride'], "Today's Snap, flat water,\n9.4 m/s, full stick", '#1f6fb4', fall=pl['fellAfter']))
    if d2:
        pick = lambda kind: sorted([i for i in d2 if i['name'] == kind and i['file'].endswith('w-A0-s1.sn.jsonl') and i.get('h10') is not None], key=lambda i: abs(i['v0'] - 9.4))
        for kind, name, color in (('top', "Today's Snap at mid-face,\nturning back down", '#2a9d5c'), ('cut', "Today's Snap, cutting back\nfrom a line down the face", '#8e44ad')):
            c = pick(kind)
            if c:
                spec.append(series('d2', c[0]['ride'], name + f"\n({c[0]['v0']:.1f} m/s, one ride)", color, fall=c[0]['fellAfter'], file=c[0]['file']))
    w = next((i for i in x2 if P(i)['whatif'] == 'couple150@0.4/0.3' and P(i)['V'] == 10), None)
    if w:
        spec.append(series('x2', w['ride'], 'Test only: a hand turns the\nboard (150 N m for 0.3 s)', '#d1495b', dash='3 5', fall=w['fellAfter']))
    w = next((i for i in x if P(i).get('whatif') == 'pace2' and P(i)['V'] == 10 and P(i)['hold'] == 1.0 and P(i)['side'] == 1), None)
    if w:
        spec.append(series('x', w['ride'], 'Test only: the lean asked\ntwice as fast', '#e08a00', dash='3 5', fall=w['fellAfter']))
    json.dump([s for s in spec if s], open(sys.argv[2], 'w'))
