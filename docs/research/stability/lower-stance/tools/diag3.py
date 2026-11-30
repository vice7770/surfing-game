"""3.8a Q2, third pass: per turn, the swing, the knee drop and the escape's make-up, by stance, same waves.

  swing   : the board's yaw rate (world, deg/s) less its 0.25 s centred moving average, std over tS 1.0-min(2.0, escape)
  rswing  : the same for the deck's roll rate p (deg/s)
  drop    : the achieved depth's rise over the steer, max(yd over 1.0-2.0) - yd(1.0), m
  kmax    : the balance's knee strategy (w.kn, 0-1) max over the steer
  esc     : for falls, the first 'beyond' frame (w.bey) and the split of the capture point there into offset (cPA) and
            speed (cSA/cW) terms, m, signed toward the turn
  load    : the feet's load (lL / (73 g)) at the fall's last frame
"""
import math
import statistics as st
import sys
from collections import defaultdict

sys.path.insert(0, __file__.rsplit('/', 1)[0])
from load import load_set, load_labels

S = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad'
RUN = sys.argv[1] if len(sys.argv) > 1 else f'{S}/36z/big-three'
LAB = sys.argv[2] if len(sys.argv) > 2 else f'{S}/review36j/m/off/big/rides.jsonl'
rides, summ, ctl = load_set(RUN)
lab = load_labels(LAB)
D = 180 / math.pi
W = 73 * 9.81
STANCES = ('none', 'compress', 'crouch')


def sfr(fr):
    return [x for x in fr if x.get('at') == 1 and x.get('ph') == 'standing']


def hp_std(ts, vs, t0, t1, half=0.125):
    out = []
    for i, t in enumerate(ts):
        if t < t0 - 1e-9 or t > t1 + 1e-9:
            continue
        w = [vs[j] for j in range(len(ts)) if abs(ts[j] - t) <= half + 1e-9]
        out.append(vs[i] - sum(w) / len(w))
    return st.pstdev(out) if len(out) > 3 else None


per = defaultdict(dict)
for (seed, script, wave), fr in rides.items():
    stance, _, way = script.partition(':')
    if stance not in STANCES or way not in ('left', 'right'):
        continue
    L = lab.get((seed, script, wave))
    if not L or not L['stood'] or L['cause'] == 'wave':
        continue
    sign = 1 if way == 'left' else -1
    s = sfr(fr)
    ts = [x['tS'] for x in s]
    fell = L['fell'] and L['cause'] == 'balance'
    end = min(2.0, L['fellAt'] - 0.05) if L['fell'] else 2.0
    yaw = [x.get('yaw', 0) for x in s]
    p = [D * (x.get('p') or 0) for x in s]
    d = dict(fell=fell, fellAt=L['fellAt'] if L['fell'] else None, cause=L['cause'] if L['fell'] else 'lasted',
             swing=hp_std(ts, yaw, 1.0, end), rswing=hp_std(ts, p, 1.0, end), pre=hp_std(ts, yaw, 0.4, 1.0))
    yd = [(x['tS'], x.get('yd') or 0) for x in s if 1.0 - 1e-9 <= x['tS'] <= 2.0]
    if yd:
        d['drop'] = max(v for _, v in yd) - yd[0][1]
    d['kmax'] = max([x.get('w.kn') or 0 for x in s if 1.0 <= x['tS'] <= 2.0] or [0])
    if L['fell']:
        bey = [x for x in s if x.get('bey') == 1]
        if bey:
            x = bey[0]
            d['esc'] = (x['tS'], sign * (x.get('cPA') or 0), sign * (x.get('cSA') or 0) / (x.get('cW') or 1))
        d['loadEnd'] = (s[-1].get('lL') or 0) / W
        d['minLoad'] = min((x.get('lL') or 0) / W for x in s if x['tS'] >= L['fellAt'] - 0.3)
    per[stance][(seed, wave, way)] = d

for stance in STANCES:
    rs = per[stance]
    def med(k, sel=lambda d: True):
        v = [d[k] for d in rs.values() if d.get(k) is not None and sel(d)]
        return (round(st.median(v), 3), len(v)) if v else (None, 0)
    print(f'## {stance} ({len(rs)} turns, wave falls out)')
    print('  yaw swing over the steer (deg/s, std of the high-passed rate): all', med('swing'), ' falls', med('swing', lambda d: d['fell']), ' lasting/after', med('swing', lambda d: not d['fell'] or d['fellAt'] > 2.0))
    print('  roll-rate swing: all', med('rswing'), '; before the steer (yaw, tS 0.4-1.0):', med('pre'))
    print('  achieved depth rise over the steer (m):', med('drop'), ' knee strategy max:', med('kmax'))
    esc = [d['esc'] for d in rs.values() if 'esc' in d and d['fell']]
    if esc:
        print(f'  first beyond frame (balance falls, n {len(esc)}): tS median {st.median(e[0] for e in esc):.3f}; offset term {st.median(e[1] for e in esc):.3f} m, speed term {st.median(e[2] for e in esc):.3f} m')
    ld = [d['minLoad'] for d in rs.values() if d.get('fell') and 'minLoad' in d]
    if ld:
        print(f'  least feet load over the last 0.3 s before a balance fall (body weights): median {st.median(ld):.2f}; under 0.2 on {sum(1 for v in ld if v < 0.2)} of {len(ld)}')
    print()

print('## Same waves: swing (deg/s) tall / Compress / Crouch, and outcome')
keys = sorted(set(per['none']) & set(per['compress']) & set(per['crouch']))
ratio_c, ratio_k = [], []
for k in keys:
    a, b, c = per['none'][k], per['compress'][k], per['crouch'][k]
    def o(d):
        return 'B' + (f"{d['fellAt']:.2f}" if d['fellAt'] else '') if d['fell'] else ('.' if d['cause'] == 'lasted' else d['cause'][0])
    print(f"  s{k[0]} w{k[1]:>2} {k[2]:<5}  {a['swing'] or 0:5.1f} {o(a):<6} | {b['swing'] or 0:5.1f} {o(b):<6} | {c['swing'] or 0:5.1f} {o(c):<6}  drop tall {a.get('drop', 0):.2f}")
    if a['swing'] and b['swing']:
        ratio_c.append(b['swing'] / a['swing'])
    if a['swing'] and c['swing']:
        ratio_k.append(c['swing'] / a['swing'])
print(f'\n  paired swing ratio to tall: Compress median {st.median(ratio_c):.2f} (larger on {sum(1 for r in ratio_c if r > 1)} of {len(ratio_c)}), Crouch {st.median(ratio_k):.2f} (larger on {sum(1 for r in ratio_k if r > 1)} of {len(ratio_k)})')
