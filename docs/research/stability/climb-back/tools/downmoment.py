"""3.9h phase 1: the moment the climb drive asks for the turn down (read only; added after the rows were read, about
20:58 UTC on 2026-12-11, when the held start showed most climbs "falling in the turn down" a fraction of a second
after its trigger; not part of the registration's rule).

usage: python3 -I downmoment.py <turns.jsonl of climbread.py> <runs dir>/held [SEEDS=1,2,3]

The question it answers: is a fall just after the turn down's trigger a fall of the turn back, or the up turn's own
end? Per group, medians at the step the trigger fires (T1, T2 or T3):
- from his catch (the reader's records): the seconds from the trigger to the fall, the body's bank at the trigger (toward
  the up turn), the speed through the water there and at the fall, by how the ride ends; and the rail's largest value
  in the up turn (the label to the trigger, or to the last standing row), with the first climbs whose rail passes 50 deg
  (the stick's full lean is 50 deg, and the rail runs about 7 deg under the body's lean);
- on the held start (the probe's samples and its tap): the seconds after the label, the speed, the metres ahead of the
  crest, the heading from the wave's travel, the board's yaw rate (the tap's `om`, about the world's up, deg/s, + the up
  turn's way), the lean asked, the body's bank and the rail on the water (deg, + into the up turn; the bank is capped
  at 70 deg in the game), then the falls within 0.5 s of the trigger and the rail on the last standing step.
"""
import json
import math
import os
import statistics as stt
import sys


def med(xs):
    xs = [x for x in xs if x is not None]
    return stt.median(xs) if xs else None


def f(x, n=2):
    return '—' if x is None else f'{x:.{n}f}'


def table(head, rows):
    out = ['| ' + ' | '.join(head) + ' |', '| ' + ' | '.join('---' for _ in head) + ' |']
    out += ['| ' + ' | '.join(str(c) for c in r) + ' |' for r in rows]
    return '\n'.join(out)


def catch(path):
    recs = [json.loads(line) for line in open(path)]
    rows = []
    for arm in ('A0', 'P2'):
        mine = [r for r in recs if r['arm'] == arm and 'climb' in r['script'] and r['ord'] == 1 and r.get('down')]
        if not mine:
            continue
        for end in ('fell in the turn down', 'fell on the line', 'fell in a later climb', 'stood 8 s'):
            g = [r for r in mine if r['end'] == end]
            if not g:
                continue
            rows.append([arm, len(mine), end, len(g), f(med([r['t_fall'] - r['down']['t'] for r in g if r.get('t_fall') is not None])),
                         f(med([r['down']['bank'] for r in g]), 1), sum(1 for r in g if abs(r['down']['bank']) >= 50),
                         f(med([r['down']['vW'] for r in g])), f(med([r.get('v_last') for r in g]))])
    print('## From his catch: the first climbs that reach the turn down\n')
    print(table(['arm', 'reach the turn down', 'how it ends', 'n', 's from the trigger to the fall p50', 'body\'s bank at the trigger ° p50',
                 'of them at 50° or more', 'vW at the trigger', 'vW on the last standing row'], rows))
    print()
    rows = []
    for arm in ('A0', 'P2'):
        mine = [r for r in recs if r['arm'] == arm and 'climb' in r['script'] and r['ord'] == 1]
        top = {}
        for r in mine:
            rails = [row[3] for row in r['ser'] if row[3] is not None and row[0] <= (r['down']['t'] if r.get('down') else 99)]
            top[id(r)] = max(rails) if rails else None
        ends = []
        for r in mine:
            if r['end'] not in ends:
                ends.append(r['end'])
        for end in sorted(ends):
            g = [r for r in mine if r['end'] == end]
            rows.append([arm, len(mine), end, len(g), f(med([top[id(r)] for r in g]), 1), sum(1 for r in g if top[id(r)] is not None and top[id(r)] >= 50)])
        rows.append([arm, len(mine), '**all**', len(mine), f(med(list(top.values())), 1), sum(1 for v in top.values() if v is not None and v >= 50)])
    print('## From his catch: the rail\'s largest value in the up turn, by how the first climb ends\n')
    print(table(['arm', 'first climbs', 'how it ends', 'n', 'the largest rail ° p50', 'of them 50° or more'], rows))
    print()


def held(root, seeds):
    rows = []
    for water in ('today', 'kin'):
        for arm in ('A0', 'P2'):
            got = []
            for seed in seeds:
                path = f'{root}/{water}_s{seed}/run.climbs.jsonl'
                if not os.path.exists(path):
                    continue
                for raw in open(path):
                    line = json.loads(raw)
                    if line['arm'] != arm or line['drive'] != 'climb':
                        continue
                    S, T = line['samples'], line['tap']
                    riding = [i for i in range(len(S)) if S[i]['riding']]
                    k0 = next((i for i in range(len(S)) if S[i]['lb'] is not None), None)
                    if not riding or k0 is None:
                        continue
                    last = riding[-1]
                    k0 = next(i for i in range(len(S)) if S[i]['t'] >= S[k0]['lb'] - 1e-9)
                    down = next((i for i in riding if i >= k0 and S[i]['T']), None)
                    if down is None or down >= len(T):
                        continue
                    e = min(last, len(T) - 1)
                    got.append({'t': (down - k0) / 60, 'dt': (last - down) / 60, 'fell': not line['end'].startswith('held'),
                                'v': S[down]['through'], 'aoc': S[down]['aoc'], 'th': S[down]['th'],
                                'om': math.degrees(T[down]['om'][1]), 'ask': T[down].get('ask'), 'bank': T[down].get('bank'),
                                'rail': T[down].get('rail'), 'rail_last': T[e].get('rail'), 'v_last': S[last]['through']})
            if not got:
                continue
            m = lambda k, g=got: med([r[k] for r in g])
            quick = [r for r in got if r['fell'] and r['dt'] <= 0.5]
            rows.append([water, arm, len(got), f(m('t')), f(m('v')), f(m('aoc'), 1), f(m('th'), 1), f(m('om'), 0), f(m('ask'), 1), f(m('bank'), 1),
                         f(m('rail'), 1), f'{len(quick)} ({f(med([r["dt"] for r in quick]))} s after it)', f(med([r['rail_last'] for r in quick]), 1),
                         f(med([r['v_last'] for r in quick]))])
    print('## The held start: the climb riders that reach the turn down\n')
    print(table(['water', 'arm', 'reach the turn down', 's after the label', 'vW', 'm ahead of the crest', 'θ °', 'yaw rate °/s', 'lean asked °',
                 'body\'s bank °', 'rail °', 'fall within 0.5 s of the trigger', 'their rail on the last standing step °', 'their vW then'], rows))
    print()


if __name__ == '__main__':
    catch(sys.argv[1])
    held(sys.argv[2], [int(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '1,2,3').split(',')])
