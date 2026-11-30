"""3.8a Q2, first pass: per Big turn (none/compress/crouch x left/right, seeds 1-3), the fall, its test, and the state
around the stick and the fall, from 3.6z's switch-on rows (physics identical to 3.6j's off rows) with 3.6j's labels.

Frames are 1/60 s; tS s after the stand. Quantities (rider's/board frame, as the probe writes them):
  res, mg, gr, kn(f) : the bar and its margins (capture, grip, knees left); ps, fl the posture and flight margins
  cH  : the CoM's height over the feet along the felt vertical, m;  cW: omega0, 1/s
  cPA : CoM across the felt vertical from the feet's middle (board +x), m; cSA its speed, m/s; cA the capture point, m
  cFA : the felt vertical's across component (unit), cOA the CoM's across offset from the feet (m)
  hd/yd : held / achieved depth, m;  lL: leg load N;  bank/roll/rail deg (o row)
Sign: a fall 'in' = the capture point toward the side the stick turns (left = +x for steer +1).
"""
import math
import statistics as st
import sys
from collections import Counter, defaultdict

sys.path.insert(0, __file__.rsplit('/', 1)[0])
from load import load_set, load_labels

S = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad'
rides, summ, ctl = load_set(f'{S}/36z/big-three')
lab = load_labels(f'{S}/review36j/m/off/big/rides.jsonl')

STANCES = ('none', 'compress', 'crouch')


def standing(fr):
    return [x for x in fr if x.get('at') == 1 and x.get('ph') == 'standing']


def at(fr, t):
    best = None
    for x in fr:
        if x['tS'] <= t + 1e-9:
            best = x
    return best


rows = []
for (seed, script, wave), fr in rides.items():
    stance, _, way = script.partition(':')
    if stance not in STANCES or way not in ('left', 'right'):
        continue
    L = lab.get((seed, script, wave))
    if not L or not L['stood']:
        continue
    sfr = standing(fr)
    off = [x for x in fr if x.get('at') == 0]
    sign = 1 if way == 'left' else -1
    last = sfr[-1]
    cause = L['cause'] if L['fell'] else 'lasted'
    r = dict(seed=seed, stance=stance, way=way, wave=wave, cause=cause, fellAt=L.get('fellAt'), sep=L.get('separation'),
             ft=off[0].get('ft') if off else None)
    # fall direction: the capture point's side at the last standing frame
    if off:
        r['dirIn'] = (last.get('cA', 0) or 0) * sign > 0
        r['lastBank'] = last.get('bank')
        r['lastRoll'] = last.get('roll')
        r['lastMg'] = last.get('mg')
    # state at the stick (tS 1.0) and at +0.5, +1.0
    for tag, t in (('s0', 1.0), ('s5', 1.5), ('s10', 2.0)):
        x = at(sfr, t)
        if x is None or x['tS'] < t - 0.02:
            continue
        r[tag] = dict(cH=x.get('cH'), yd=x.get('yd'), hd=x.get('hd'), kn=x.get('kn'), mg=x.get('mg'), bank=x.get('bank'), roll=x.get('roll'), rail=x.get('rail'),
                      cPA=x.get('cPA'), cSA=x.get('cSA'), vW=x.get('vW'), lL=x.get('lL'), cW=x.get('cW'))
    # minima over the steer
    win = [x for x in sfr if 1.0 <= x['tS'] <= 2.0]
    if win:
        r['minKn'] = min(x.get('kn', 1) for x in win)
        r['minMg'] = min(x.get('mg', 1) for x in win)
        r['maxLoad'] = max((x.get('lL') or 0) for x in win)
    rows.append(r)

by = defaultdict(list)
for r in rows:
    by[r['stance']].append(r)

print('# 3.8a diag1: the 36 Big turns per stance (3.6z rows = today)\n')
for s in STANCES:
    rs = by[s]
    c = Counter(r['cause'] for r in rs)
    bal = [r for r in rs if r['cause'] == 'balance']
    print(f'## {s}: {len(rs)} turns; {dict(c)}')
    print('  balance falls: test', dict(Counter(r['ft'] for r in bal)), '; sep', dict(Counter(r['sep'] for r in bal)),
          '; into the turn', sum(1 for r in bal if r.get('dirIn')), 'of', len(bal))
    fa = sorted(r['fellAt'] for r in bal)
    print('  fell at tS: median', st.median(fa) if fa else None, ' before 2.0 (during the steer):', sum(1 for t in fa if t <= 2.0), ' after:', sum(1 for t in fa if t > 2.0))
    for tag in ('s0', 's5', 's10'):
        vals = [r[tag] for r in rs if tag in r]
        if not vals:
            continue
        def med(k):
            v = [x[k] for x in vals if x.get(k) is not None]
            return round(st.median(v), 3) if v else None
        print(f'  at {tag} (n {len(vals)}): cH {med("cH")} yd {med("yd")} hd {med("hd")} kneeRes {med("kn")} mg {med("mg")} bank {med("bank")} roll {med("roll")} rail {med("rail")} vW {med("vW")} load {med("lL")} w0 {med("cW")}')
    print('  min over the steer (median): knees', round(st.median([r['minKn'] for r in rs if 'minKn' in r]), 3), ' margin', round(st.median([r['minMg'] for r in rs if 'minMg' in r]), 3),
          ' max load N', round(st.median([r['maxLoad'] for r in rs if 'maxLoad' in r]), 1))
    print()

# same waves: outcomes per (seed, wave, way) across stances
print('## Same waves: outcome per stance (B balance, W wave, w whitewater, . lasted), fall time')
keyed = defaultdict(dict)
for r in rows:
    keyed[(r['seed'], r['wave'], r['way'])][r['stance']] = r
code = {'balance': 'B', 'wave': 'W', 'whitewater': 'w', 'lasted': '.'}
pat = Counter()
for k in sorted(keyed):
    d = keyed[k]
    p = ''.join(code[d[s]['cause']] if s in d else '?' for s in STANCES)
    pat[p] += 1
    print(f'  s{k[0]} w{k[1]:>2} {k[2]:<5}: ' + '  '.join(f"{s[:4]} {code[d[s]['cause']]} {d[s]['fellAt'] if d[s]['fellAt'] is not None else '':<7}" for s in STANCES if s in d))
print('\n patterns (tall, Compress, Crouch):', dict(pat))
