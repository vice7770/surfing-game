"""3.9h phase 1: the first up turns by when the stick began (a cut of `climbread.py`'s records; read only).

usage: python3 -I bystart.py <out dir>/turns.jsonl [ARMS=A0,P2]

`hisway:sline` and `hisway:climb` give the stick from tS 0.5; `hisway:sline1` and `hisway:climb1` from tS 1.0. The
stick's full lock is the time ledger's t0 (`o.want` at 49 deg or more), the label is the first step under 0.2 of the
face. This sets the two starts side by side: where the turn's stick began, where the board is at the label, and what
the climb then does. Added after the reader's check on seed 1 (about 19:37 UTC), before seeds 2-5 were read; it
groups measures the registration already names and adds none. The column `tS at tk` (the label's tS plus tk) was added
for amendment D after its seeds 1-3 were read (about 21:20 UTC), before seeds 4-5 were read.
"""
import json
import statistics as stt
import sys


def med(xs):
    xs = [x for x in xs if x is not None]
    return stt.median(xs) if xs else None


def fmt(x, n=2):
    return '—' if x is None else f'{x:.{n}f}'


def at_tk(r, col):
    """The series' value (4 the metres ahead of the crest, 2 vW) at the frame nearest tk."""
    if r.get('tk') is None or not r.get('ser'):
        return None
    row = min(r['ser'], key=lambda x: abs(x[0] - r['tk']))
    return row[col] if abs(row[0] - r['tk']) < 0.05 else None


def main():
    recs = [json.loads(line) for line in open(sys.argv[1])]
    arms = (sys.argv[2] if len(sys.argv) > 2 else 'A0,P2').split(',')
    print('## The first up turns by when the stick began\n')
    head = ['arm', 'drive', 'first up turns', 'tS at the stick\'s full lock p50', 'tS at the label p50', 'm ahead of the crest at the label', 'vW at the label', 'θ at the label °', 'body\'s bank at the label °',
            'fell before tk', 'reach tk', 'tk s (from the label)', 'tS at tk', 'm ahead at tk', 'vW at tk', 'the farthest point m', 'back to the band', 'vW at the band', 'climbs reached', 'heading by 1.2 s or the last standing frame °']
    print('| ' + ' | '.join(head) + ' |')
    print('|' + '|'.join(' --- ' for _ in head) + '|')
    for arm in arms:
        for script in ('hisway:sline0', 'hisway:sline', 'hisway:sline1', 'hisway:climb0', 'hisway:climb', 'hisway:climb1'):
            mine = [r for r in recs if r['arm'] == arm and r['script'] == script and r['ord'] == 1]
            if not mine:
                continue
            row = [arm, script, len(mine),
                   fmt(med([r['tS0'] + r['t0'] for r in mine if r.get('t0') is not None])), fmt(med([r['tS0'] for r in mine])),
                   fmt(med([r.get('aoc0') for r in mine]), 1), fmt(med([r['vW0'] for r in mine])), fmt(med([r.get('th0') for r in mine]), 1), fmt(med([r.get('bank0') for r in mine]), 1),
                   sum(1 for r in mine if r['end'] == 'fell before tk' or (r['end'] == 'fell in the up turn' and r.get('tk') is None)),
                   sum(1 for r in mine if r.get('tk') is not None), fmt(med([r.get('tk') for r in mine])),
                   fmt(med([r['tS0'] + r['tk'] for r in mine if r.get('tk') is not None])),
                   fmt(med([at_tk(r, 4) for r in mine]), 1), fmt(med([at_tk(r, 2) for r in mine])),
                   fmt(med([r['far']['aoc'] if r.get('far') else None for r in mine]), 1),
                   sum(1 for r in mine if r.get('tband') is not None), fmt(med([r['band']['vW'] if r.get('band') else None for r in mine])),
                   sum(1 for r in mine if r.get('reached') is not None), fmt(med([r.get('dh_last12') for r in mine]), 1)]
            print('| ' + ' | '.join(str(x) for x in row) + ' |')


if __name__ == '__main__':
    main()
