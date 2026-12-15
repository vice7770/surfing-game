"""Round B, probe P1 (REGISTRATION.md amendment A4): the stick let go at the sign, each `:lg` ride beside its plain twin of
the same process and wave.

usage: DT1=<round scratch> python3 -I letgo.py [--sets L:3-5,P:1-2,PT:1-5]
Prints the zero dose (b), the let-gos, the readings 1 and 2 and the four expectations.
"""
import collections, json, os, statistics as st, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import load as ld
import episodes as ep

spec = sys.argv[sys.argv.index('--sets') + 1] if '--sets' in sys.argv else 'L:3-5,P:1-2,PT:1-5'
med = lambda v: st.median(v) if v else float('nan')


def r1(e):
    c, t = ep.fall_class(e)
    if c != 'balance': return False
    o = e['o']; last = max(o); sd = 1 if o[last]['bank'] > 0 else -1
    return last - 30 in o and sd * o[last - 30]['bank'] >= 35


def text_rows(path, script, wave):
    out = []
    key = f'"script":"{script}","wave":{wave},'
    for line in open(path):
        if key in line: out.append(line)
    return out


pairs = []; zero = [0, 0, []]
for item in spec.split(','):
    name, rng = item.split(':'); a, b = rng.split('-'); seeds = tuple(range(int(a), int(b) + 1))
    for seed in seeds:
        path = f'{ld.root("new")}/{ld.SETS[name]}/big_s{seed}.jsonl'
        if not os.path.exists(path): print(f'  (no file yet: {name} seed {seed})'); continue
        R = ld.load('new', name, (seed,), lg=True)
        for key, e in sorted(R.items()):
            if not key[2].endswith(':lg'): continue
            plain = R.get((key[0], key[1], key[2][:-3], key[3]))
            if plain is None: print('  no plain twin stood:', key); continue
            events = sorted(e.get('lg', {}).items())
            if not any(r.get('on') == 1 for k, r in events):
                # zero dose (b): the same rows as the plain twin, the name apart
                x = [l.replace(f'"script":"{key[2]}"', f'"script":"{key[2][:-3]}"') for l in text_rows(path, key[2], key[3])]
                y = text_rows(path, key[2][:-3], key[3])
                zero[0] += 1
                if x == y: zero[1] += 1
                else: zero[2].append(key)
                continue
            pairs.append((key, e, plain, events))
print(f'zero dose (b): {zero[1]} of {zero[0]} :lg rides with no let-go equal their plain twin row for row' + (f'; NOT EQUAL: {zero[2]}' if zero[2] else ''))

rows = []
for key, e, plain, events in pairs:
    for k, r in events:
        if r.get('on') != 1: continue
        z = k - 4; sg = None
        # the plain twin's deep lean at this crossing, if it has one
        dl = next((d for d in ep.deep_leans(plain) if d['z'] == z), None)
        sg = dl['sg'] if dl else (1 if e['o'][k]['bank'] > 0 else -1)
        kind = (dl['out'] if dl else 'none')
        if dl is None:
            # a lean of 45 deg the episode rule leaves out, or a shallow crossing
            o = plain['o']; kind = 'shallow'
            for q in sorted(o):
                if q < z: continue
                if sg * o[q]['roll'] < 30: break
                if sg * o[q]['bank'] >= 45: kind = 'left out'; break
        back = next((q for q, rr in events if q > k and rr.get('on') == 0), None)
        hd = lambda ee, q: sg * ((ee['o'][q]['hdg'] - ee['o'][z]['hdg'] + 180) % 360 - 180) if q in ee['o'] and z in ee['o'] else None
        pk = lambda ee: max((sg * ee['f'][q]['yaw'] for q in ee['o'] if z <= q <= z + 60), default=None) if z + 60 in ee['o'] else None
        rows.append({'key': key, 'z': z, 'rate': r['rate'], 'v': r['v'], 'plain': kind, 'plain_class': ep.fall_class(plain)[0], 'plain_end': plain['s_']['fellAfterStand'],
                     'back': back is not None, 'back_after': None if back is None else (back - z) / 60, 'class': ep.fall_class(e)[0], 'end': e['s_']['fellAfterStand'],
                     'h05': (hd(e, z + 30), hd(plain, z + 30)), 'h10': (hd(e, z + 60), hd(plain, z + 60)), 'yaw': (pk(e), pk(plain)),
                     'v10': (e['f'][z + 60]['vW'] if z + 60 in e['o'] else None, plain['f'][z + 60]['vW'] if z + 60 in plain['o'] else None),
                     'pklean': max(sg * e['o'][q]['bank'] for q in e['o'] if z <= q <= z + 90), 'plain_r1': r1(plain), 'r1': r1(e)})
print(f'\nlet-gos: {len(rows)} on {len(pairs)} rides')
print('  ride | z tS | rate, speed | the plain twin\'s lean, class, end | :lg: back under 30 deg (after s), peak lean, class, end')
for r in rows:
    k = r['key']
    print(f"  {k[0]:2s} s{k[1]} {k[2]:17s} w{k[3]:<2d} | {r['z'] / 60:5.2f} | {r['rate']:5.1f} {r['v']:5.2f} | {r['plain']:8s} {r['plain_class']:8s} {r['plain_end']} | {'yes' if r['back'] else 'NO '} ({r['back_after'] if r['back_after'] is None else round(r['back_after'], 2)}) {r['pklean']:5.1f} {r['class']:8s} {r['end']}")
first = {}
for r in rows: first.setdefault(r['key'], r)
F = list(first.values())
c = collections.Counter((r['plain'], 'back' if r['back'] else 'not back') for r in F)
print('\nreading 1, the first let-go of each ride, the plain twin\'s lean against the :lg ride\'s:', dict(c))
fell = [r for r in F if r['plain'] == 'fell']
print(f"  expectation 1: of the plain twins' leans that fell first, {sum(r['back'] for r in fell)} of {len(fell)} come back on the :lg ride (at least two thirds expected)")
# classes and run-aways, plain against :lg, per set of drives, over ALL twin pairs (with or without a let-go)
print('\n  falls by class and run-aways (R1), every twin pair that stood in both:')
for item in spec.split(','):
    name, rng = item.split(':'); a, b = rng.split('-'); seeds = tuple(range(int(a), int(b) + 1))
    R = {}
    for seed in seeds:
        if os.path.exists(f'{ld.root("new")}/{ld.SETS[name]}/big_s{seed}.jsonl'): R.update(ld.load('new', name, (seed,), lg=True))
    A = collections.Counter(); B = collections.Counter(); ra = rb = 0; moves = collections.Counter(); sooner = []; n = 0
    for key, e in R.items():
        if not key[2].endswith(':lg'): continue
        p = R.get((key[0], key[1], key[2][:-3], key[3]))
        if p is None: continue
        n += 1; ca, cb = ep.fall_class(p)[0], ep.fall_class(e)[0]
        A[ca] += 1; B[cb] += 1; ra += r1(p); rb += r1(e)
        if ca != cb: moves[(ca, cb)] += 1
        ta, tb = p['s_']['fellAfterStand'], e['s_']['fellAfterStand']
        if ta is None: ta = 99
        if tb is None: tb = 99
        if tb <= ta - 0.25: sooner.append((key[1], key[2], key[3], p['s_']['fellAfterStand'], e['s_']['fellAfterStand']))
    print(f'  {name} seeds {seeds[0]}-{seeds[-1]}: {n} pairs | plain {dict(sorted(A.items()))} R1 {ra} | :lg {dict(sorted(B.items()))} R1 {rb} | class moves {dict(moves)} | :lg ends 0.25 s or more sooner: {len(sooner)} {sooner}')
print('\nreading 2, the turn kept on the rides with a let-go (the :lg ride; its plain twin; median of the paired differences; pairs standing in both):')
for mark, name in (('h05', 'heading gained by z + 0.5 s, deg'), ('h10', 'heading gained by z + 1.0 s, deg'), ('yaw', 'peak yaw rate z to z + 1.0 s, deg/s'), ('v10', 'speed at z + 1.0 s, m/s')):
    pa = [r[mark] for r in F if r[mark][0] is not None and r[mark][1] is not None]
    d = [x - y for x, y in pa]
    print(f'  {name:36s} {med([x for x, y in pa]):7.2f}; {med([y for x, y in pa]):7.2f}; {med(d):+7.2f}; {len(pa)}')
    alone = [r[mark][0] for r in F if r[mark][0] is not None]
    print(f'  {"   the :lg rides alone":36s} {med(alone):7.2f} (n {len(alone)})')
