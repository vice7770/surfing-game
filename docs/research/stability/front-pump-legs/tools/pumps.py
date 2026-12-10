"""Every pump of every pair (lost and lasted): the body's rise at the press, the leg force's low in the down half, its
peak in the up half, and whether the ride ended in that pump. Plus the limit at each ride's lowest reserve."""
import sys, statistics as stt, collections; sys.path.insert(0, __import__('os').path.dirname(__file__))
from common import *
from anat import pump_metrics
for a in sys.argv[1].split(','):
    for st in sys.argv[2].split(','):
        rows = []; limc = collections.Counter(); limh = collections.Counter()
        for seed, wave, pr, hr in pairs(a, st):
            s = pr['summary']; t1 = s['fellAfterStand'] if fell(s) else None
            kf = phase(t1)[0] if t1 else 99
            F = idx(pr['f']); W = idx(pr['w'])
            for k in range(6):
                if k > kf: break
                m = pump_metrics(pr, hr, k, t1 if k == kf else None)
                if not m: continue
                n0 = round(PRESS[k] * 60); w0 = W.get(n0)
                rows.append((w0['lv'], m['lfMinDown'], m['lfMax'], k == kf, k, m['drop'], m['rrMax']))
            fr = [f for f in pr['f'] if f.get('res') is not None and 1.0 <= f['tS'] <= 5.0]
            if fr: limc[min(fr, key=lambda f: f['res'])['lim']] += 1
            hf = [f for f in hr['f'] if f.get('res') is not None and 1.0 <= f['tS'] <= 5.0]
            if hf: limh[min(hf, key=lambda f: f['res'])['lim']] += 1
        n = len(rows); fallp = [r for r in rows if r[3]]
        lo = [r for r in rows if r[1] < 0.2]
        print(f'{a} {st}: pumps {n}, ending pumps {len(fallp)}; leg force low in the down half < 0.2 BW in {len(lo)} pumps, of which {sum(r[3] for r in lo)} ended the ride; '
              f'ending pumps with it {sum(r[1] < 0.2 for r in fallp)}/{len(fallp)}')
        for lab, sel in (('ending', fallp), ('others', [r for r in rows if not r[3]])):
            if sel:
                print(f'   {lab}: body rise at the press med {stt.median(r[0] for r in sel):+.2f} m/s [{min(r[0] for r in sel):+.2f},{max(r[0] for r in sel):+.2f}]; '
                      f'leg-force low med {stt.median(r[1] for r in sel):+.2f} BW')
        # bins of body rise at press
        for lo_, hi_ in ((-9, 0.2), (0.2, 0.4), (0.4, 0.55), (0.55, 9)):
            b = [r for r in rows if lo_ <= r[0] < hi_]
            if b: print(f'   rise at press [{lo_},{hi_}): {len(b)} pumps, ended {sum(r[3] for r in b)}, leg-force low <0.2 BW in {sum(r[1] < 0.2 for r in b)}')
        print(f'   limit at the lowest reserve (tS 1-5): pump {dict(limc)}  hold {dict(limh)}')
