"""3.8a Q2, second pass: time courses signed toward the steer, per stance, on the same 24 turns the wave does not throw.

Every quantity signed + toward the steer's side (left = board +x for steer +1; right flips). Medians over rides that are
still standing at that time (n given). Angles deg; capture quantities in m and, divided by cH, in angle (deg).
  bank: the body's lean from the world vertical (o row), roll: the deck's, rail: roll less the water's normal
  e  = cPA / cH : the CoM's lean off the felt vertical (deg), + = into the turn
  ed = cSA / cH : its rate (deg/s)
  xi = cA       : the capture point across, m (+ into the turn)
  felt = atan(cFA) : the felt vertical's tilt in the deck frame toward the turn (deg)
  ank = the ankle angle (w row), deg; aT ankle torque N m; swT the hip swing torque; sw the swing angle deg
  hdg = heading change since tS 1.0 (deg, toward the steer)
"""
import math
import statistics as st
import sys
from collections import defaultdict

sys.path.insert(0, __file__.rsplit('/', 1)[0])
from load import load_set, load_labels

S = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad'
RUN = sys.argv[1] if len(sys.argv) > 1 else f'{S}/36z/big-three'
rides, summ, ctl = load_set(RUN)
lab = load_labels(f'{S}/review36j/m/off/big/rides.jsonl')
D = 180 / math.pi
STANCES = ('none', 'compress', 'crouch')
TIMES = [0.9, 1.0, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 2.0, 2.2, 2.4, 2.6, 2.8, 3.0]


def sfr(fr):
    return [x for x in fr if x.get('at') == 1 and x.get('ph') == 'standing']


def nearest(fr, t):
    for x in fr:
        if abs(x['tS'] - t) < 0.009:
            return x
    return None


def q(x, sign, hdg0):
    cH = x.get('cH') or 0.5
    return {
        'bank': sign * x.get('bank', 0), 'roll': sign * x.get('roll', 0), 'rail': sign * x.get('rail', 0),
        'e': sign * D * (x.get('cPA') or 0) / cH, 'ed': sign * D * (x.get('cSA') or 0) / cH, 'xi': sign * (x.get('cA') or 0),
        'felt': sign * D * math.asin(max(-1, min(1, x.get('cFA') or 0))), 'off': sign * (x.get('cOA') or 0),
        'ank': sign * D * (x.get('ank') or 0), 'aT': sign * (x.get('aT') or 0), 'swT': sign * (x.get('swT') or 0), 'sw': sign * D * (x.get('w.sw', x.get('sw')) or 0),
        'hdg': sign * (((x.get('hdg', 0) - hdg0) + 180) % 360 - 180), 'cH': cH, 'yd': x.get('yd'), 'knres': x.get('kn'), 'mg': x.get('mg'),
        'load': (x.get('lL') or 0) / (73.0 * 9.81) if x.get('lL') is not None else None, 'vW': x.get('vW'), 'reach': x.get('cR'),
        'ask': sign * x.get('ask', 0), 'twT': sign * (x.get('twT') or 0), 'p': sign * D * (x.get('p') or 0), 'om': sign * D * (x.get('om') or 0),
        'bankR': sign * (x.get('bankRate') or 0), 'kstrat': x.get('w.kn'), 'uA': sign * (x.get('uA') or 0), 'tR': sign * (x.get('tR') or 0),
    }


def main():
    keep = defaultdict(list)
    for (seed, script, wave), fr in rides.items():
        stance, _, way = script.partition(':')
        if stance not in STANCES or way not in ('left', 'right'):
            continue
        L = lab.get((seed, script, wave))
        if not L or not L['stood'] or L['cause'] in ('wave',):
            continue
        keep[stance].append((seed, wave, way, L, fr))
    fields = ['bank', 'roll', 'rail', 'felt', 'e', 'ed', 'xi', 'mg', 'ank', 'aT', 'swT', 'sw', 'twT', 'hdg', 'cH', 'yd', 'knres', 'load', 'kstrat', 'reach', 'uA', 'p', 'om']
    for stance in STANCES:
        print(f'\n## {stance}: {len(keep[stance])} turns (the wave\'s 12 left out)')
        print('| tS | n | ' + ' | '.join(fields) + ' |')
        print('|' + ' --- |' * (len(fields) + 2))
        for t in TIMES:
            vals = []
            for seed, wave, way, L, fr in keep[stance]:
                s = sfr(fr)
                x0 = nearest(s, 1.0)
                x = nearest(s, t)
                if x is None or x0 is None:
                    continue
                vals.append(q(x, 1 if way == 'left' else -1, x0.get('hdg', 0)))
            if not vals:
                continue
            cells = []
            for f in fields:
                v = [d[f] for d in vals if d.get(f) is not None]
                cells.append(f'{st.median(v):.3g}' if v else '')
            print(f'| {t} | {len(vals)} | ' + ' | '.join(cells) + ' |')


if __name__ == '__main__':
    main()
