"""turns.py <rides' folder> <tapes' folder> <sea,sea> : both floors side by side, from runs named <floor>-<sea>-<wave>-low and -hand (floor: today, trial). Low turns: who catches the wave from the reef, who meets the wall in the first low turn (the stick held on), when, and how fast it comes square to the wall. Hands: both orders of the shoulders, the button 0.3 and 0.4 s before that foot."""
import sys, glob, os, json, re, collections
import numpy as np
from meet import rides, foot, square, turn
R, T, SEAS = sys.argv[1], sys.argv[2], sys.argv[3].split(','); md = lambda v, f='%.1f': '-' if not np.isfinite(np.array(v, float)).any() else f % np.nanmedian(np.array(v, float)); LOW = collections.defaultdict(list); LOST = collections.Counter(); HAND = collections.defaultdict(list)
for side in ('today', 'trial'):
    for s in SEAS:
        for p in sorted(glob.glob(f'{R}/{side}-{s}-*-low.jsonl')):
            w = int(p.split('-')[-2]); LOST[side, s, w] = sum('"kind":"lost"' in l for l in open(p))
            for j, x, c in rides(p[:-6]):
                o = foot(j, x, c) or dict(foot=None, fell=j['fell'], end=0); b = float(j['name'].split('|')[0][1:]); o.update(b=b, st=j['name'].split('|')[1], out=bool(j.get('out')))
                if o['foot'] is not None: i = o['i']; o.update(square(f'{T}/{side}-{s}', j, x, c, i)); o['ground'] = np.hypot(x[i, c['vx']], x[i, c['vz']]); o['through'] = x[i, c['through']]
                LOW[side, s, w].append(o)
        for p in sorted(glob.glob(f'{R}/{side}-{s}-*-hand.jsonl')):
            w = int(p.split('-')[-2])
            for j, x, c in rides(p[:-6]): o = turn(f'{T}/{side}-{s}', j, x, c); o.update(form=j['name'].split('|')[3], q=j['name'].split('|')[4]); HAND[side, s, w].append(o)
def low(lab, V, lost):
    W = [o for o in V if o['foot'] is not None]; f = lambda k, q='%.1f': md([o[k] for o in W], q); early = sum(o['fell'] is not None and o['foot'] is None for o in V)
    print(f"  {lab:20} low turns {len(V):4d} (places without a wave {lost:2d}) | fall before the wall {100 * early / max(1, len(V)):3.0f} of 100 | meet it {len(W):4d} ({100 * len(W) / max(1, len(V)):.0f}) at {f('foot', '%.2f')} s, {md([o['foot'] - o['b'] for o in W], '%.2f')} s after the stick | share of the wall then {f('share', '%.2f')} | SQUARE {f('sq')} m/s (crest {f('crest')}, own way in {f('own')}) under 6: {sum(o['sq'] < 6 for o in W)} | over the ground {f('ground')}, through the water {f('through')} | up 0.5 s later {sum(o['fell'] is None or o['fell'] > o['foot'] + .5 for o in W)}, 1 s {sum(o['fell'] is None or o['fell'] > o['foot'] + 1 for o in W)}")
def hands(lab, V):
    H = [o for o in V if not o['gone']]; F = [o for o in H if 'sq' in o]; U = [o for o in H if o['nose'] is not None and o['nose'] >= 20]
    print(f"  {lab:20} hands {len(V):4d}, press before the fall {len(H):4d}, meet the water of 20 degrees {len(F):4d} | square at the foot {md([o['sq'] for o in F])} | nose 20 up {len(U):4d} (highest, middle {md([o['nose'] for o in H if o['nose'] is not None], '%.0f')}), there {md([o['ground'] for o in U])} over the ground, {md([o['through'] for o in U])} through the water | level again {sum(o['level'] for o in H):3d} | whole from above {sum(o['above'] for o in H):3d} | WHOLE IN BOTH {sum(o['both'] for o in H):3d}")
SIDES = ('today', 'trial'); keys = sorted({k[1:] for k in LOW}); print('LOW TURNS, the stick held on')
for s, w in keys:
    for side in SIDES: low(f'{s} wave {w} {side}', LOW[side, s, w], LOST[side, s, w])
for side in SIDES: low(f'all, {side}', [o for k, v in LOW.items() if k[0] == side for o in v], sum(v for k, v in LOST.items() if k[0] == side))
print('  by the begin of the stick, all waves: meet the wall / square, middle / under 6 m/s')
for b in (.1, .4, .7, 1.0, 1.3): print(f'    {b:.1f} s ' + ' || '.join((lambda W: f"{side} {len(W):3d} / {md([o['sq'] for o in W])} / {sum(o['sq'] < 6 for o in W):3d}")([o for k, v in LOW.items() if k[0] == side for o in v if o['b'] == b and o['foot'] is not None]) for side in SIDES))
if HAND:
    print('HANDS')
    for s, w in keys:
        for side in SIDES: hands(f'{s} wave {w} {side}', HAND[side, s, w])
    for form in ('T', 'L1'):
        for q in ('btn 0.30', 'btn 0.40'):
            for side in SIDES: hands(f'{form} {q[4:]} {side}', [o for k, v in HAND.items() if k[0] == side for o in v if o['form'] == form and o['q'] == q])
    for side in SIDES: hands(f'all, {side}', [o for k, v in HAND.items() if k[0] == side for o in v])
    print('  by the speed square to the wall, nose 20 up: throws / whole from above / whole in both')
    for lo, hi in ((-9, 4), (4, 6), (6, 7), (7, 30)): print(f'    {lo} to {hi}: ' + ' || '.join((lambda V: f"{side} {len(V):4d} / {sum(o['above'] for o in V):3d} / {sum(o['both'] for o in V):3d}")([o for k, v in HAND.items() if k[0] == side for o in v if o['nose'] is not None and o['nose'] >= 20 and lo <= o.get('sq', np.nan) < hi]) for side in SIDES))
