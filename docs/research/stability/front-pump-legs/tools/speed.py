"""Net vW (pump - hold) at tS 2,3,4,5 for each arm/stance on pairs both standing; also on pairs where the pump lasted."""
import sys, statistics as stt; sys.path.insert(0, __import__('os').path.dirname(__file__))
from common import *
for a in sys.argv[1].split(','):
    for st in sys.argv[2].split(','):
        out = []
        for t in (1.5, 2.0, 3.0, 4.0, 5.0):
            v = []
            for seed, wave, pr, hr in pairs(a, st):
                F, H = idx(pr['f']), idx(hr['f'])
                f, h = F.get(round(t * 60)), H.get(round(t * 60))
                if f and h and f.get('at') == 1 and h.get('at') == 1: v.append(f['vW'] - h['vW'])
            out.append(f'@{t}: {stt.median(v):+.3f} (n{len(v)})' if v else f'@{t}: n/a')
        print(f'{a:4s} {st:9s} ' + '  '.join(out))
