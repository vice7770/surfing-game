"""The settings a search moves, and how a point becomes a policy (`policy.ts`). Read only; writes JSON to the file named.

usage: space.py screen <out.json>       today's balance ('zero'); each gain alone one unit up ('+') and down ('-'), deep on the rail
                                        ('a.lean', 't.lean') and at the turn's start ('ea.lean', 'et.lean'); three points a
                                        twentieth of a unit away in every gain ('j1' to 'j3', how much a ride changes by itself);
                                        and the yardsticks: 'E' and 'P' (the switches), 'B' and 'Bk' (round B's design, whole and
                                        its gains alone), 'Pm' (a late pace twice today's), 'L25', 'L30', 'L35' (the lean asked
                                        lands softly past that many degrees), 'PL' (the late pace with a soft landing), and the
                                        late pace with each steadier arm: 'PE', 'PB', 'PLB'

A unit of a gain is written for the state's usual distance from the balance's aim while the board is deep (the median of the
felt-lean round's `lq` rows): at that distance one unit moves the ankle by 0.03 rad of its 0.25, or the twist by 15 N·m of its 100.
"""
import json, random, sys

STATES = ['roll', 'rollRate', 'lean', 'leanRate', 'yaw', 'slip', 'twist', 'upper', 'ankleLag', 'twistLag']
# rad, rad/s, rad, rad/s, rad/s, rad, rad, rad/s
DEV = {'roll': 0.2, 'rollRate': 0.6, 'lean': 0.25, 'leanRate': 0.6, 'yaw': 0.4, 'slip': 0.035, 'twist': 0.7, 'upper': 0.7}
SIZE = {'a': 0.03, 't': 15.0}
NAMES = [f'{q}.{s}' for q in ('a', 't', 'ea', 'et') for s in DEV]
FROM, TO = 12.0, 25.0


def plus(point):
    """`point`: units by name, as 'a.lean' (the ankle's gain on the lean) or 't.lean' (the twist's)."""
    m = [[0.0] * 10, [0.0] * 10]
    for name, units in point.items():
        q, s = name.split('.')
        m[0 if q == 'a' else 1][STATES.index(s)] = units * SIZE[q] / DEV[s]
    return m


def policy(point, lo=FROM, hi=TO):
    """The gains of `point`: deep on the rail, and those named with an 'e' at the turn's start."""
    early = {k[1:]: v for k, v in point.items() if k[0] == 'e'}
    p = {'deep': {'from': lo, 'to': hi, 'plus': plus({k: v for k, v in point.items() if k[0] != 'e'})}}
    if early:
        p['turn'] = {'plus': plus(early)}
    return p


if __name__ == '__main__':
    if sys.argv[1] == 'screen':
        out = {'zero': policy({})}
        for n in NAMES:
            out[n + '+'] = policy({n: 1.0})
            out[n + '-'] = policy({n: -1.0})
        rng = random.Random(1)
        for i in (1, 2, 3):
            out[f'j{i}'] = policy({n: rng.choice((-0.05, 0.05)) for n in NAMES})
        out['E'] = {'search': '&fastRail=early'}
        out['P'] = {'search': '&fastRail=on&entryPace=late-compress'}
        out['B'] = {'deep': {'from': 15, 'to': 25, 'weights': {'railRows': 'G12'}, 'whole': True}}
        out['Bk'] = {'deep': {'from': 15, 'to': 25, 'weights': {'railRows': 'G12'}}}
        out['Pm'] = {'pace': {'k': 2, 'after': 0.25}}
        out['L25'] = {'land': {'above': 25, 'k': 0.5}}
        out['L30'] = {'land': {'above': 30, 'k': 0.5}}
        out['L35'] = {'land': {'above': 35, 'k': 0.25}}
        late = '&fastRail=on&entryPace=late-compress'
        out['PL'] = {'search': late, 'land': {'above': 30, 'k': 0.35}}
        out['PE'] = {'search': '&fastRail=early&entryPace=late-compress'}
        out['PB'] = {'search': late, 'deep': out['B']['deep']}
        out['PLB'] = {**out['PL'], 'deep': out['B']['deep']}
        # SEARCH.md section 6: the braced legs in the balance's picture.
        w = {'twistLegs': 'braced'}
        out['W'] = {'weights': w}
        out['We'] = {'weights': {**w, 'twistLegsPart': 'estimate'}}
        out['Wg'] = {'weights': {**w, 'twistLegsPart': 'gains'}}
        out['PW'] = {'search': late, **out['W']}
        out['PWe'] = {'search': late, **out['We']}
        out['EW'] = {'weights': {**w, 'railRows': 'G12'}}
        out['BW'] = {'weights': w, 'deep': out['B']['deep']}
        json.dump(out, open(sys.argv[2], 'w'), indent=1)
        print(len(out), 'policies')
