"""Coordinator's first sort of the falls on his ride (3.9u's rows: his address, Canyon, Big on vb, his way).

For every ride that stood and fell, from the raw rows (f, o, b, summary):
  t      fellAfterStand (s); cause (summary); ft (the fall test at detachment)
  v0     speed through the water 0.25 s before the fall; vmax the ride's top speed before it
  red    the last time the reserve went from >= 0.3 to < 0.3 before the fall: t_red, and the speed then
  lim    the binding limit over the last 0.25 s (mode); flags m1 m2 m3 mf at the last standing step
  turn   'stick' if the stick is on at the fall, 'after' if it was on within 1.0 s before, else 'none'
  rail   |rail| at the last standing step (o row); ahead of crest and face fraction (b row)
Classes: early (t < 2), turn (stick or after, t >= 2), slow (v0 < 4), mid (4 <= v0 < 6), fast (v0 >= 6) for the rest.
"""
import json, os, sys, statistics as st
from collections import defaultdict, Counter

R = sys.argv[1]
SEEDS = (1, 2, 3, 4, 5)
SCRIPTS = {'T1': ['hisway', 'hisway:left', 'hisway:right', 'hisway:rev', 'hisway:revR', 'hisway:sline', 'hisway:climb'],
           'T2': ['hisway:left', 'hisway:right']}


def load(variant, scripts):
    rides = {}
    for s in SEEDS:
        p = f'{R}/{variant}/big_s{s}.jsonl'
        if not os.path.exists(p):
            continue
        with open(p) as fh:
            for line in fh:
                if not line.startswith('{"kind":"'):
                    continue
                k = line[9:line.index('"', 9)]
                if k not in ('f', 'o', 'b', 'summary'):
                    continue
                d = json.loads(line)
                sc = d.get('script')
                if sc not in scripts:
                    continue
                rd = rides.setdefault((s, d.get('wave'), sc), {'steps': defaultdict(dict), 'sum': None})
                if k == 'summary':
                    rd['sum'] = d
                elif d.get('tS') is not None:
                    rd['steps'][round(d['tS'] * 60)][k] = d
    return rides


out = []
for variant, scripts in SCRIPTS.items():
    rides = load(variant, set(scripts))
    for (s, wv, sc), rd in rides.items():
        sm = rd['sum']
        if not sm or sm.get('stand') is None:
            continue
        fa = sm.get('fellAfterStand')
        if fa is None:
            out.append({'v': variant, 'sc': sc, 'fell': False})
            continue
        steps = rd['steps']
        ns = sorted(steps)
        stand = [n for n in ns if steps[n].get('f', {}).get('ph') == 'standing' and steps[n]['f'].get('at') == 1]
        if not stand:
            continue
        last = stand[-1]
        f_last = steps[last]['f']
        nf = round(fa * 60)

        def vw_at(t):
            n = round(t * 60)
            cand = [m for m in stand if m <= n]
            return steps[cand[-1]]['f']['vW'] if cand else None
        v0 = vw_at(fa - 0.25)
        vmax = max(steps[m]['f']['vW'] for m in stand)
        t_red = v_red = None
        prev = None
        for m in stand:
            r = steps[m]['f'].get('res')
            if r is None:
                continue
            if prev is not None and prev >= 0.3 and r < 0.3:
                t_red, v_red = m / 60, steps[m]['f']['vW']
            prev = r
        lims = Counter(steps[m]['f'].get('lim') for m in stand if m >= last - 15)
        stick_on = [m for m in stand if (steps[m]['f'].get('st') or 0) != 0]
        if (f_last.get('st') or 0) != 0:
            turn = 'stick'
        elif stick_on and last - stick_on[-1] <= 60:
            turn = 'after'
        else:
            turn = 'none'
        o = steps[last].get('o') or {}
        b = steps[last].get('b') or {}
        ft = None
        for m in ns:
            if m >= last and steps[m].get('f', {}).get('ft'):
                ft = steps[m]['f']['ft']
                break
        out.append({'v': variant, 'sc': sc, 'fell': True, 't': fa, 'cause': sm.get('cause'), 'ft': ft, 'v0': v0, 'vmax': vmax,
                    't_red': t_red, 'v_red': v_red, 'lim': lims.most_common(1)[0][0] if lims else None,
                    'm': ''.join(k for k in ('m1', 'm2', 'm3', 'mf') if f_last.get(k)), 'turn': turn,
                    'rail': abs(o.get('rail') or 0), 'aoc': b.get('aoc'), 'ff': b.get('ff')})


def cls(x):
    if x['t'] < 2:
        return 'early'
    if x['turn'] in ('stick', 'after'):
        return 'turn'
    if x['v0'] is not None and x['v0'] < 4:
        return 'slow'
    if x['v0'] is not None and x['v0'] < 6:
        return 'mid'
    return 'fast'


def med(xs):
    xs = [x for x in xs if x is not None]
    return round(st.median(xs), 2) if xs else None


print('| drive | stood | fell | early (<2 s) | turn (stick on or released within 1 s) | slow (v<4) | mid (4-6) | fast (>=6) |')
print('|---|---|---|---|---|---|---|---|')
groups = defaultdict(list)
for x in out:
    groups[(x['v'], x['sc'])].append(x)
for key in sorted(groups):
    xs = groups[key]
    fl = [x for x in xs if x['fell']]
    c = Counter(cls(x) for x in fl)
    print(f"| {key[0]} {key[1]} | {len(xs)} | {len(fl)} | {c['early']} | {c['turn']} | {c['slow']} | {c['mid']} | {c['fast']} |")

print()
print('By class, all drives: n; fall time p50; speed 0.25 s before (p50); speed when the reserve went red (p50); top speed (p50);'
      ' rail at the fall (p50); ahead of crest (p50); face fraction (p50); cause; fall test; binding limit; flags')
allf = [x for x in out if x['fell']]
for c in ('early', 'turn', 'slow', 'mid', 'fast'):
    xs = [x for x in allf if cls(x) == c]
    if not xs:
        continue
    print(f"- {c}: n {len(xs)}; t {med([x['t'] for x in xs])}; v0 {med([x['v0'] for x in xs])}; v_red {med([x['v_red'] for x in xs])}; "
          f"vmax {med([x['vmax'] for x in xs])}; rail {med([x['rail'] for x in xs])}; aoc {med([x['aoc'] for x in xs])}; ff {med([x['ff'] for x in xs])}; "
          f"cause {dict(Counter(x['cause'] for x in xs))}; ft {dict(Counter(x['ft'] for x in xs))}; lim {dict(Counter(x['lim'] for x in xs))}; "
          f"flags {dict(Counter(x['m'] for x in xs).most_common(4))}")
print()
print('Early falls: speed at the stand is the first standing step; red time and speed')
for x in sorted([x for x in allf if cls(x) == 'early'], key=lambda x: x['t'])[:12]:
    print(f"  {x['v']} {x['sc']}: t {x['t']}, v0 {x['v0']}, red at {x['t_red']} ({x['v_red']}), rail {round(x['rail'], 1)}, aoc {x['aoc']}, ff {x['ff']}, lim {x['lim']}, ft {x['ft']}")
