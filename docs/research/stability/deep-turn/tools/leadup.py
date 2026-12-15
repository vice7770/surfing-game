"""Round B: the six tenths of a second before the deck's 30 deg crossing (z), the falls beside the come-backs. Not
registered: it came out of the ledger. Medians over the leans at each offset, toward the turn.

usage: DT1=<round scratch> python3 -I leadup.py [held|all|C] [old|new] [seeds a-b]
  held: the leans whose stick is still at 0.95 of full or more 0.3 s after z (amendment A2's set); all: every deep lean;
  C: the climbs alone.
"""
import math, os, statistics as st, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import load as ld
import episodes as ep

sel = sys.argv[1] if len(sys.argv) > 1 else 'held'
src = sys.argv[2] if len(sys.argv) > 2 else 'old'
a, b = (sys.argv[3] if len(sys.argv) > 3 else '1-5').split('-'); seeds = tuple(range(int(a), int(b) + 1))
med = lambda v: st.median(v) if v else float('nan')
OFFS = (-36, -30, -24, -18, -12, -6, 0, 6, 12, 18, 24)
G = {'fell': {}, 'back': {}}; n = {'fell': 0, 'back': 0}
SW = {'fell': [], 'back': []}
for name in (('C',) if sel == 'C' else ('T2', 'C')):
    R = ld.load(src, name, seeds, kinds=('f', 'o', 'w', 'p', 'b'))
    for key, e in sorted(R.items()):
        o = e['o']; ks = sorted(o); end = ep.end_step(e)
        for d in ep.deep_leans(e):
            z, sg = d['z'], d['sg']
            if z is None: continue
            ease = next((q for q in ks if q >= z and abs(e['f'][q]['st']) < 0.95), None)
            if sel == 'held' and not (sg * e['f'][z]['st'] >= 0.95 and (ease is None or ease - z >= 18)): continue
            n[d['out']] += 1
            # each lean's own swing in the 0.8 s before z: the feet's load (body weights) and the yaw rate (deg/s)
            win = [k for k in range(z - 48, z + 1) if k in e['p'] and k in e['f']]
            if len(win) >= 40:
                N = [e['p'][k]['N'] / (73 * 9.81) for k in win]; Y = [sg * e['f'][k]['yaw'] for k in win]
                SW[d['out']].append((max(N) - min(N), max(N), min(N), (win[N.index(min(N))] - z) / 60, (win[N.index(max(N))] - z) / 60, max(Y) - min(Y), min(Y)))
            for off in OFFS:
                k = z + off
                b_, p, r, f, w = e['b'].get(k), e['p'].get(k), o.get(k), e['f'].get(k), e['w'].get(k)
                if not (b_ and p and r and f and w) or k >= end - 6 or k - 3 not in o or k + 3 not in o: continue
                f0, f1 = e['f'].get(k - 3), e['f'].get(k + 3)
                cr = sg * ((f1['crs'] - f0['crs'] + 180) % 360 - 180) * 10 if f0 and f1 else float('nan')
                bf = b_['bf']
                G[d['out']].setdefault(off, []).append({
                    'speed through the water, m/s': f['vW'], 'feet load, bw': p['N'] / (73 * 9.81), 'water lift, bw': (p['L'] + p['B']) / (73 * 9.81),
                    'lean, deg': sg * r['bank'], 'deck, deg': sg * r['roll'], 'lean rate, deg/s': sg * (o[k + 3]['bank'] - o[k - 3]['bank']) * 10,
                    'deck rate, deg/s': sg * (o[k + 3]['roll'] - o[k - 3]['roll']) * 10, 'yaw rate, deg/s': sg * f['yaw'], 'course rate, deg/s': cr,
                    'push lever, m': -sg * w['qRid'] / p['N'] if p['N'] > 50 else float('nan'), 'rest, rad': sg * r['aRest'], 'twist angle, deg': sg * math.degrees(r['twA']),
                    'height on the face (0 foot, 1 crest)': b_['ff'], 'metres ahead of the crest': b_['aoc'],
                    'water slope along the board, deg': math.degrees(math.atan(b_['sl'][0] * bf[0] + b_['sl'][1] * bf[2])), 'knee reserve': f.get('kn', float('nan'))})
print(f'{sel}, {src}, seeds {seeds[0]} to {seeds[-1]}: {n["fell"]} that fell first, {n["back"]} that came back')
for lab in ('fell', 'back'):
    print(f'\n  {"that fell first" if lab == "fell" else "that came back"}')
    print('    ' + ' ' * 38 + ''.join(f'{o / 60:+7.1f}' for o in OFFS))
    print('    ' + f'{"n":38s}' + ''.join(f'{len(G[lab].get(o, [])):7d}' for o in OFFS))
    for k in next(iter(G[lab].values()))[0]:
        vals = [med([x[k] for x in G[lab].get(o, []) if x[k] == x[k]]) for o in OFFS]
        fmt = '{:7.3f}' if max(abs(v) for v in vals if v == v) < 3 else '{:7.1f}'
        print('    ' + f'{k:38s}' + ''.join(fmt.format(v) for v in vals))

print('\neach lean\'s own swing in the 0.8 s before z (medians over the leans):')
for lab in ('fell', 'back'):
    v = SW[lab]
    if not v: continue
    print(f"  {'that fell first' if lab == 'fell' else 'that came back'} ({len(v)}): the feet's load swings by {med([x[0] for x in v]):.2f} bw (highest {med([x[1] for x in v]):.2f}, lowest {med([x[2] for x in v]):.2f}); its lowest comes {med([x[3] for x in v]):+.2f} s from z, its highest {med([x[4] for x in v]):+.2f} s; the yaw rate swings by {med([x[5] for x in v]):.0f} deg/s (lowest {med([x[6] for x in v]):.1f})")
