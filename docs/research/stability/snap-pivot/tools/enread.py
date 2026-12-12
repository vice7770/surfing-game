#!/usr/bin/env python3
"""3.9s phase 2: the windows by the law's own `en` rows, on any bench (flat water, the face, the first climbs). Read only.

  python3 -I enread.py <arm>=<file.jsonl>[,<file.jsonl> ...] ...

A ride is the rows sharing `script` and `wave` (flat water, the first climbs) or `id` (the face). Per arm: the rides
with an `en` row, the windows opened, how they shut (1 the top reached, 2 the 1.2 s, 3 the press's end), the window's
length, the bank at its opening and at its last tick against the top, the largest rail and bank rate inside it, the
share of open ticks at each clamp (1 the rail's bounds, 2 the soles, 4 the rest's range or room, 8 the nose's bounds,
16 the twist's bound on the total), the drift's ticks and its twist at the bound (32), and C3: the worst excess over a
bound in an open tick (the rest sent over 0.25 rad: rad; the ankle's spring over the soles' moment or the twist sent
over its bound: N m over 100). Medians over windows; angles in degrees, + the press's way.
"""
import json
import statistics
import sys

STEP = 1 / 60


def med(xs):
    xs = [x for x in xs if x is not None]
    return statistics.median(xs) if xs else None


def f(x, n=1):
    return '—' if x is None else f'{x:.{n}f}'


def main():
    head = ['arm', 'rides armed', 'windows', 'shut: top / time / press end / ride end', 'window s', 'bank at the opening °', 'bank at the last tick °', 'top °', 'rail most °', 'bank rate most °/s',
            'ticks at: rail bound', 'soles', 'rest range', 'nose bound', 'twist bound', 'drift ticks', 'drift twist at bound', 'C3 worst']
    print('| ' + ' | '.join(head) + ' |')
    print('| ' + ' | '.join('---' for _ in head) + ' |')
    for pair in sys.argv[1:]:
        arm, paths = pair.split('=', 1)
        rides = {}
        for path in paths.split(','):
            for line in open(path):
                if '"kind":"en"' not in line[:14]:
                    continue
                r = json.loads(line)
                key = (path, r.get('id')) if r.get('id') is not None else (path, r.get('script'), r.get('wave'))
                rides.setdefault(key, []).append(r)
        wins, c3 = [], 0.0
        drift = dbound = 0
        for rows in rides.values():
            cur = None
            for r in rows:
                if r.get('tH') is not None:
                    drift += 1
                    dbound += 1 if int(r.get('cl') or 0) & 32 else 0
                    c3 = max(c3, (abs(r['tH']) - r['tLim']) / 100)
                if r.get('op'):
                    if cur is None or cur['wn'] != r['wn'] or cur['rows'][-1]['tS'] < r['tS'] - 1.5 * STEP:
                        cur = {'wn': r['wn'], 'rows': [], 'how': None}
                        wins.append(cur)
                    cur['rows'].append(r)
                    if r.get('rsS') is not None:
                        c3 = max(c3, abs(r['rsS']) - 0.25, (abs(800 * (r['ang'] - r['rsS']) + (r.get('aD') or 0)) - r['sole']) / 100)
                    if r.get('tSent') is not None and r.get('tLim') is not None:
                        c3 = max(c3, (abs(r['tSent']) - r['tLim']) / 100)
                elif cur is not None and cur['how'] is None and r.get('how'):
                    cur['how'] = r['how']
        hows = [w['how'] for w in wins]
        share = lambda bit: f(med([sum(1 for r in w['rows'] if int(r.get('cl') or 0) & bit) / len(w['rows']) for w in wins]), 2)
        print('| ' + ' | '.join([arm, str(len(rides)), str(len(wins)), ' / '.join(str(hows.count(k)) for k in (1, 2, 3, None)), f(med([len(w['rows']) * STEP for w in wins]), 2),
                                 f(med([w['rows'][0]['b'] for w in wins])), f(med([w['rows'][-1]['b'] for w in wins])), f(med([w['rows'][0]['top'] for w in wins])),
                                 f(max((r['rho'] for w in wins for r in w['rows']), default=None)), f(max((r['bR'] for w in wins for r in w['rows']), default=None), 0),
                                 share(1), share(2), share(4), share(8), share(16), str(drift), str(dbound), f(c3, 4)]) + ' |')


main()
