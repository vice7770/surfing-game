"""turns.py <rides' folder> <tapes' folder> <sea,sea> : both floors side by side, from runs named <floor>-<sea>-<wave>-low and -hand (floor: today, trial). Low turns: who catches the wave from the reef, who meets the wall in the first low turn (the stick held on), when, and how fast it comes square to the wall. Hands: both orders of the shoulders, the button 0.3 and 0.4 s before that foot, the same places and hands on both floors; a ride that is another one to the last step (the button, the throw, the way) counts once, as in the reference count."""
import sys, glob, os, json, re, collections
import numpy as np
from meet import rides, foot, square, turn
R, T, SEAS = sys.argv[1], sys.argv[2], sys.argv[3].split(','); md = lambda v, f='%.1f': '-' if not np.isfinite(np.array(v, float)).any() else f % np.nanmedian(np.array(v, float)); LOW = collections.defaultdict(list); LOST = collections.Counter(); HAND = collections.defaultdict(list); AGAIN = collections.Counter()
for side in ('today', 'trial'):
    for s in SEAS:
        for p in sorted(glob.glob(f'{R}/{side}-{s}-*-low.jsonl')):
            w = int(p.split('-')[-2]); LOST[side, s, w] = sum('"kind":"lost"' in l for l in open(p))
            for j, x, c in rides(p[:-6]):
                o = foot(j, x, c) or dict(foot=None, fell=j['fell'], end=0); b = float(j['name'].split('|')[0][1:]); o.update(b=b, st=j['name'].split('|')[1], out=bool(j.get('out')), arm=j['arm'])
                if o['foot'] is not None: i = o['i']; o.update(square(f'{T}/{side}-{s}', j, x, c, i)); o['ground'] = np.hypot(x[i, c['vx']], x[i, c['vz']]); o['through'] = x[i, c['through']]
                LOW[side, s, w].append(o)
        for p in sorted(glob.glob(f'{R}/{side}-{s}-*-hand.jsonl')):
            w = int(p.split('-')[-2])
            seen = set()
            for j, x, c in rides(p[:-6]):
                o = turn(f'{T}/{side}-{s}', j, x, c); o.update(form=j['name'].split('|')[3], q=j['name'].split('|')[4])
                if o['gone'] or o['key'] not in seen: HAND[side, s, w].append(o)
                else: AGAIN[side] += 1
                seen.add(o.get('key'))
def five(V):
    K = [o for o in V if o['fell'] is not None or o['end'] >= 5]; return f"UP 5 s AFTER THE STAND {sum(o['fell'] is None or o['fell'] > 5 for o in K)} of {len(K)} ({100 * np.mean([o['fell'] is None or o['fell'] > 5 for o in K] or [np.nan]):.0f})"
def low(lab, V, lost):
    W = [o for o in V if o['foot'] is not None]; f = lambda k, q='%.1f': md([o[k] for o in W], q); early = sum(o['fell'] is not None and o['foot'] is None for o in V)
    print(f"  {lab:20} low turns {len(V):4d} (places without a wave {lost:2d}) | fall before the wall {100 * early / max(1, len(V)):3.0f} of 100 | meet it {len(W):4d} ({100 * len(W) / max(1, len(V)):.0f}) at {f('foot', '%.2f')} s, {md([o['foot'] - o['b'] for o in W], '%.2f')} s after the stick | share of the wall then {f('share', '%.2f')} | SQUARE {f('sq')} m/s (crest {f('crest')}, own way in {f('own')}) under 6: {sum(o['sq'] < 6 for o in W)} | over the ground {f('ground')}, through the water {f('through')} | up 0.5 s later {sum(o['fell'] is None or o['fell'] > o['foot'] + .5 for o in W)}, 1 s {sum(o['fell'] is None or o['fell'] > o['foot'] + 1 for o in W)} | {five(V)}")
def hands(lab, V):
    H = [o for o in V if not o['gone']]; F = [o for o in H if 'sq' in o]; U = [o for o in H if o['nose'] is not None and o['nose'] >= 20]
    print(f"  {lab:20} hands {len(V):4d}, press before the fall {len(H):4d}, meet the water of 20 degrees {len(F):4d} | square at the foot {md([o['sq'] for o in F])} | nose 20 up {len(U):4d} (highest, middle {md([o['nose'] for o in H if o['nose'] is not None], '%.0f')}), there {md([o['ground'] for o in U])} over the ground, {md([o['through'] for o in U])} through the water | up to the end {sum(o['fell'] is None for o in H):4d} | level again {sum(o['level'] for o in H):3d} | whole from above {sum(o['above'] for o in H):3d} | WHOLE IN BOTH {sum(o['both'] for o in H):3d}")
SIDES = ('today', 'trial'); keys = sorted({k[1:] for k in LOW}); print('LOW TURNS, the stick held on')
for s, w in keys:
    for side in SIDES: low(f'{s} wave {w} {side}', LOW[side, s, w], LOST[side, s, w])
for side in SIDES: low(f'all, {side}', [o for k, v in LOW.items() if k[0] == side for o in v], sum(v for k, v in LOST.items() if k[0] == side))
D = {side: {(s, w, o['arm'], o['b'], o['st']): o for (sd, s, w), v in LOW.items() if sd == side for o in v} for side in SIDES}; J = sorted(set(D['today']) & set(D['trial'])); q = collections.Counter((D['today'][k]['foot'] is not None, D['trial'][k]['foot'] is not None) for k in J); M = [k for k in J if D['today'][k]['foot'] is not None and D['trial'][k]['foot'] is not None]
print(f"  the same low turn on both floors {len(J)}: meets the wall on both {q[True, True]}, only today {q[True, False]}, only on the trial {q[False, True]}, on neither {q[False, False]} | those on both: square, the trial less today, middle {md([D['trial'][k]['sq'] - D['today'][k]['sq'] for k in M], '%+.2f')} m/s, slower on the trial in {sum(D['trial'][k]['sq'] < D['today'][k]['sq'] for k in M)}")
print('  by the begin of the stick, all waves: meet the wall / square, middle / under 6 m/s')
for b in sorted({o['b'] for v in LOW.values() for o in v}): print(f'    {b:.1f} s ' + ' || '.join((lambda W: f"{side} {len(W):3d} / {md([o['sq'] for o in W])} / {sum(o['sq'] < 6 for o in W):3d}")([o for k, v in LOW.items() if k[0] == side for o in v if o['b'] == b and o['foot'] is not None]) for side in SIDES))
if HAND:
    print('HANDS')
    for s, w in keys:
        for side in SIDES: hands(f'{s} wave {w} {side}', HAND[side, s, w])
    for form in ('T', 'L1'):
        for q in ('btn 0.30', 'btn 0.40'):
            for side in SIDES: hands(f'{form} {q[4:]} {side}', [o for k, v in HAND.items() if k[0] == side for o in v if o['form'] == form and o['q'] == q])
    for side in SIDES: hands(f'all, {side}', [o for k, v in HAND.items() if k[0] == side for o in v])
    print('  the same ride again, counted once:', dict(AGAIN)); BIN = ((-99, 5), (5, 6), (6, 7), (7, 8), (8, 99)); E = {side: [o for k, v in HAND.items() if k[0] == side for o in v if not o['gone'] and np.isfinite(o.get('sq', np.nan))] for side in SIDES}
    for form in ('T', 'L1', 'both orders'):
        print(f'  {form}, by the speed square to the wall, m/s: presses / nose 20 up / whole from above / WHOLE IN BOTH / up to the end'); P = {side: [o for o in E[side] if form in ('both orders', o['form'])] for side in SIDES}; show = lambda V: f"{len(V):4d} / {sum(o['nose'] is not None and o['nose'] >= 20 for o in V):4d} / {sum(o['above'] for o in V):3d} / {sum(o['both'] for o in V):3d} / {sum(o['fell'] is None for o in V):4d}"; cut = lambda V, lo, hi: [o for o in V if lo <= o['sq'] < hi]
        for lo, hi in BIN: print(f"    {'under 5' if lo < 0 else 'over 8' if hi > 50 else f'{lo} to {hi}':>8}  " + ' || '.join(f'{side} {show(cut(P[side], lo, hi))}' for side in SIDES) + f" || together {show(cut(P['today'] + P['trial'], lo, hi))}")
        for k in ('above', 'both'):  # the same mix of speeds on both sides
            r = []; W = [len(cut(P['today'] + P['trial'], lo, hi)) if all(cut(P[s], lo, hi) for s in SIDES) else 0 for lo, hi in BIN]
            for s in SIDES: r.append(100 * sum(w * np.mean([o[k] for o in cut(P[s], lo, hi)]) for w, (lo, hi) in zip(W, BIN) if w) / max(1, sum(W)))
            print(f"    {'whole from above' if k == 'above' else 'whole in both'}, of 100 presses: as they came today {100 * np.mean([o[k] for o in P['today']] or [np.nan]):.1f}, trial {100 * np.mean([o[k] for o in P['trial']] or [np.nan]):.1f}; with the same mix of speeds today {r[0]:.1f}, trial {r[1]:.1f}")
