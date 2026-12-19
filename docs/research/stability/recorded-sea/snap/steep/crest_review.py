"""Measure the ridden outer shoulder on a paired set of crest-line.ts recordings."""
from collections import defaultdict
import csv
import json
import math
from pathlib import Path
from statistics import median
import sys

# Use the same crest follow as the straight-wave design's look.py.
sys.path.insert(0, str(Path(__file__).resolve().parents[4]/'canyon-straight-2026-12-15'))
from look import lines

def readings(path):
    with open(path) as f:
        cfg = json.loads(next(f))
        assert cfg['bedKind'] == 'b' and cfg['middle'] == 'shifted' and cfg['pocket'] == 'on'
        assert (cfg['dir'], cfg['components'], cfg['hs'], cfg['tp']) == (0, 64, 2.4, 14)
        assert cfg['hold'] == 5
        xs = cfg['xs']
        tip = xs.index(-110)
        segment = [i for i, x in enumerate(xs) if -175 <= x <= -115]
        assert len(segment) == 13
        for line in f:
            row = json.loads(line)
            if row['kind'] == 'done':
                return
            for crest in lines(cfg, row):
                z, height, _ = crest[tip]
                if not -190 <= z < -50 or height < .7 or not all(i in crest for i in segment):
                    continue
                zs = [crest[i][0] for i in segment]
                # Centred fit. The still shoreline runs along the x axis.
                slope = sum((xs[i]+145)*crest[i][0] for i in segment)/sum((xs[i]+145)**2 for i in segment)
                tilt = abs(math.degrees(math.atan(slope)))
                worst = math.degrees(math.atan(max(abs(a-b) for a,b in zip(zs, zs[3:]))/15))
                zone = 'outer' if z < -130 else 'break' if z < -70 else 'inside'
                yield cfg['seed'], cfg['spreading'], zone, (tilt, worst, max(zs)-min(zs), height, crest[xs.index(-145)][1])
        raise ValueError(f'Truncated sea {path}')


def main():
    groups = defaultdict(list)
    for path in sys.argv[1:]:
        for seed, spread, zone, row in readings(path):
            groups[seed, zone, spread].append(row)
            groups[0, zone, spread].append(row)
    report = csv.writer(sys.stdout, lineterminator='\n')
    report.writerow(['seed','zone','spreading','observations','tiltDeg','worst15mDeg','spanZ','heightTip','heightArm'])
    for (seed, zone, spread), rows in sorted(groups.items()):
        report.writerow([seed or 'all', zone, spread, len(rows), *(round(median(v), 2) for v in zip(*rows))])


if __name__ == '__main__':
    main()
