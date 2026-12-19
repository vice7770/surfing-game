"""Measure the ridden outer shoulder on a paired set of crest-line.ts recordings."""
from collections import defaultdict
import argparse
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
                yield cfg['seed'], cfg['spreading'], zone, (tilt, worst, max(zs)-min(zs), height, crest[xs.index(-145)][1], zs)
        raise ValueError(f'Truncated sea {path}')


def draw(rows, target):
    """Plan view at equal scales with the near end aligned across all observations."""
    svg = ['<svg xmlns="http://www.w3.org/2000/svg" width="1160" height="866" viewBox="0 0 1160 866">',
           '<title>Canyon B crest lines across the breaking shoulder</title>',
           '<rect width="100%" height="100%" fill="#f7fafb"/>',
           '<g font-family="Helvetica, Arial, sans-serif">']
    def label(x, y, value, size=17, color='#415763', weight=400, anchor='start'):
        svg.append(f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-weight="{weight}" font-size="{size}" fill="{color}">{value}</text>')

    label(32, 45, 'Canyon B   /   How the waves line up with the beach', 29, '#123244', 700)
    label(32, 76, 'Viewed from above. The beach lies toward the top. Each dashed line runs parallel to it.', 19)
    for col, (spread, heading, color) in enumerate([(150, 'Before', '#985020'), (600, 'Current', '#006f77')]):
        x = 132 + 517*col
        for k, seed in enumerate((4, 6, 11)):
            y = 247 + k*230
            curves = rows[seed, 'break', spread]
            angle = median(r[0] for r in curves)
            label(x, y-124, heading, 21, color, 700)
            label(x+480, y-124, f'{angle:.2f}° median tilt', 18, color, 600, 'end')
            if col == 0:
                label(30, y+5, f'Seed {seed}', 20, '#123244', 700)
            svg.append(f'<rect x="{x}" y="{y-105}" width="480" height="180" fill="#ffffff"/>')
            for offset in (-80, -40, 40):
                svg.append(f'<path d="M{x} {y+offset}h480" stroke="#e0e9ed"/>')
            for row in curves:
                zs = row[-1]
                points = ' '.join(f'{x+40*i},{y-round(8*(z-zs[-1]))}' for i,z in enumerate(zs))
                svg.append(f'<polyline points="{points}" fill="none" stroke="{color}" stroke-width="2" opacity="{10/len(curves):.3f}"/>')
            svg.append(f'<path d="M{x} {y}h480" stroke="#173345" stroke-width="1.5" stroke-dasharray="6 6"/>')
    label(32, 820, 'Each trace spans 60 m, from x = −175 to −115 m. The right ends are aligned. Both axes use the same scale.')
    label(32, 846, 'Darker areas show repeated crest positions. The horizontal guides are 5 m apart.')
    target.write_text('\n'.join([*svg, '</g></svg>', '']))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('paths', nargs='+')
    parser.add_argument('--plot', type=Path, help='Draw all break observations from the three-seed sweep as SVG')
    args = parser.parse_args()
    groups = defaultdict(list)
    for path in args.paths:
        for seed, spread, zone, row in readings(path):
            groups[seed, zone, spread].append(row)
            groups[0, zone, spread].append(row)
    if args.plot:
        draw(groups, args.plot)
    report = csv.writer(sys.stdout, lineterminator='\n')
    report.writerow(['seed','zone','spreading','observations','tiltDeg','worst15mDeg','spanZ','heightTip','heightArm'])
    for (seed, zone, spread), rows in sorted(groups.items()):
        report.writerow([seed or 'all', zone, spread, len(rows), *(round(median(v), 2) for v in zip(*(row[:-1] for row in rows)))])


if __name__ == '__main__':
    main()
