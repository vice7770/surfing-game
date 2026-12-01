"""3.8a: trace one or more rides frame by frame around the fall (signed toward the steer).

usage: trace.py <run dir> <seed> <wave> <side> [stances] [from] [to] [step]
"""
import math
import sys

sys.path.insert(0, __file__.rsplit('/', 1)[0])
from load import load_run

D = 180 / math.pi
run, seed, wave, side = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
stances = (sys.argv[5] if len(sys.argv) > 5 else 'none,compress,crouch').split(',')
t0 = float(sys.argv[6]) if len(sys.argv) > 6 else 0.9
t1 = float(sys.argv[7]) if len(sys.argv) > 7 else 5.0
stp = int(sys.argv[8]) if len(sys.argv) > 8 else 3
r = load_run(f'{run}/big_s{seed}.jsonl', seed)
sign = 1 if side == 'left' else -1
for s in stances:
    fr = r['rides'].get((seed, f'{s}:{side}', wave))
    if not fr:
        print(s, 'none')
        continue
    h0 = None
    print(f'\n## s{seed} w{wave} {s}:{side}')
    print('   tS   bank  roll  rail feltW    e     ed     xi    mg  reach  cH   w0   ankA   aT    swT   sw   twT  yawR  hdg   vW  load knres kstr  ft')
    k = 0
    for x in fr:
        if x['tS'] < t0 - 1e-9 or x['tS'] > t1:
            continue
        if x.get('at') == 1 and h0 is None:
            h0 = x.get('hdg', 0)
        k += 1
        last = x.get('at') == 0
        if not last and (k - 1) % stp:
            continue
        if last:
            print(f"{x['tS']:6.3f} OFF ft={x.get('ft')} st={x.get('st')}")
            break
        cH = x.get('cH') or 0.5
        roll = sign * x.get('roll', 0)
        felt = sign * D * math.asin(max(-1, min(1, x.get('cFA') or 0)))
        print(f"{x['tS']:6.3f} {sign*x.get('bank',0):5.1f} {roll:5.1f} {sign*x.get('rail',0):5.1f} {roll+felt:5.1f} "
              f"{sign*D*(x.get('cPA') or 0)/cH:5.1f} {sign*D*(x.get('cSA') or 0)/cH:6.1f} {sign*(x.get('cA') or 0):6.3f} {x.get('mg',0):5.2f} {x.get('cR') or 0:5.2f} "
              f"{cH:4.2f} {x.get('cW') or 0:4.1f} {-sign*(x.get('tR') or 0):5.1f} {sign*(x.get('aT') or 0):6.1f} {sign*(x.get('swT') or 0):6.1f} {sign*D*(x.get('w.sw', x.get('sw')) or 0):5.1f} "
              f"{sign*(x.get('twT') or 0):5.1f} {sign*D*(x.get('om') or 0):5.0f} {sign*(((x.get('hdg',0)-h0)+180)%360-180):5.1f} {x.get('vW',0):5.2f} "
              f"{(x.get('lL') or 0)/716.1:4.2f} {x.get('kn',0):5.2f} {x.get('w.kn') or 0:4.2f} st={x.get('st')}")
