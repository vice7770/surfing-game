"""3.9h phase 1: what the stick buys, by the time since it was pressed (read only; added after the rows were read,
about 20:15 UTC on 2026-12-11; not part of the registration's rule).

usage: python3 -I stickresponse.py <runs dir> [ARMS=A0,P2] [SEEDS=1,2,3,4,5] [BASE=hisway] [SCRIPTS=hisway:sline,hisway:sline1] [BASE'S RUNS DIR]

Each S-line ride is set against the ride on the same wave, seed and arm whose stick stays at zero (`hisway`; with
BASE=hisway:sline1 the rides before sline1's stick, for a batch that has no `hisway`; with a sixth argument the base
ride is read from that runs dir's file of the same arm and seed, for amendment D's batch, whose process has no
`hisway`: control D.3 shows the two processes give the same rows). Both ride the same water from the same catch, so
the difference is what the stick did. Per time since the stick's start (tS 0, 0.5 or 1.0),
medians over the pairs still standing:
- the heading's difference toward the open side (the `o` row's `hdg`), deg;
- the lean asked (`o.ask`), the body's bank from the vertical (`o.bank`) and the rail on the water (`o.rail`), toward
  the open side, deg;
- the yaw rate (`f.yaw`, deg/s) beside a level banked turn's at the rail and speed, g tan(rail) / vW;
- the lean the board's carve holds, atan(vW × yaw rate / g), with the yaw rate averaged over ±0.1 s: the lean at which
  a body riding that carve neither tips in nor out;
- the body tipping on its own: the angle a body reaches when its feet press at their edge from the first instant and
  nothing else holds it, theta(t) = (d / h)(cosh(t / tau) - 1), tau = sqrt(h / g), with the game's own numbers from
  `LEAN_IN_RATE`'s note (`src/physics/AttachedRider.ts:778`): h = 0.68 m to the centre of mass, d = 0.13 m, the feet's
  half-width. It is a yardstick for the body's own limit, not a rider.
The S-line turns back 1.2 s after its label, so a pair is read only while the S-line's stick is still the up turn's
(the `s` row's phase -1 or 1).
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from climbread import G, fmt, load, med, table, wrap  # noqa: E402

START = {'hisway:sline0': 0.0, 'hisway:sline': 0.5, 'hisway:sline1': 1.0}
H_COM, D_FEET = 0.68, 0.13
TAU = math.sqrt(H_COM / G)


def tip(t):
    return math.degrees((D_FEET / H_COM) * (math.cosh(t / TAU) - 1))


def main():
    root = sys.argv[1]
    arms = (sys.argv[2] if len(sys.argv) > 2 else 'A0,P2').split(',')
    seeds = [int(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '1,2,3,4,5').split(',')]
    base = sys.argv[4] if len(sys.argv) > 4 else 'hisway'
    scripts = (sys.argv[5] if len(sys.argv) > 5 else 'hisway:sline,hisway:sline1').split(',')
    base_root = sys.argv[6] if len(sys.argv) > 6 else None
    print(f'## What the stick buys, by the time since it was pressed (against `{base}` on the same wave; seeds {seeds})\n')
    print(f'The body tipping on its own: h {H_COM} m, d {D_FEET} m, tau {TAU:.3f} s.\n')
    for arm in arms:
        pairs = {}
        for seed in seeds:
            path = f'{root}/{arm}/big_s{seed}.jsonl'
            if not os.path.exists(path):
                continue
            rides = load(path, tuple(scripts) + (base,))
            if base_root:
                rides.update(load(f'{base_root}/{arm}/big_s{seed}.jsonl', (base,)))
            for (script, wave), rd in rides.items():
                if script not in scripts or script == base:
                    continue
                h = rides.get((base, wave))
                if not h or not rd.get('f') or not h.get('f') or not rd.get('s'):
                    continue
                d = next((rd['s'][k]['dir'] for k in sorted(rd['s']) if rd['s'][k].get('dir')), None)
                if d is None:
                    continue
                pairs.setdefault(script, []).append((rd, h, d))
        for script in scripts:
            rows = []
            for dt in (0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0, 2.25, 2.5):
                k = round((START[script] + dt) * 60)
                if base in START and START[base] + 1e-9 < START[script] + dt:
                    continue
                got = []
                for rd, h, d in pairs.get(script, []):
                    s = rd['s'].get(k)
                    if s is None or s['ph'] not in (-1, 1) or k not in rd['f'] or k not in h['f'] or k not in rd.get('o', {}) or k not in h.get('o', {}):
                        continue
                    o, oh, f = rd['o'][k], h['o'][k], rd['f'][k]
                    rail = d * o['rail']
                    near = [rd['f'][j]['yaw'] for j in range(k - 6, k + 7) if j in rd['f']]
                    held = math.degrees(math.atan(f['vW'] * math.radians(d * sum(near) / len(near)) / G))
                    got.append((d * wrap(o['hdg'] - oh['hdg']), d * o.get('ask', 0.0), d * o['bank'], rail, d * f['yaw'],
                                math.degrees(G * math.tan(math.radians(max(-80.0, min(80.0, rail)))) / max(f['vW'], 1.0)), f['vW'], held))
                if len(got) < 3:
                    continue
                m = lambda i: med([x[i] for x in got])
                rows.append([f'{dt:g}', f'{START[script] + dt:g}', len(got), fmt(m(0), 1), fmt(m(1), 1), fmt(m(2), 1), fmt(m(7), 1), fmt(min(tip(dt), 90.0), 1) if tip(dt) < 90 else 'past 90', fmt(m(3), 1), fmt(m(4), 1), fmt(m(5), 1), fmt(m(6))])
            if rows:
                print(f'**{arm}, `{script}`** (the stick from tS {START[script]:g}; {len(pairs.get(script, []))} pairs)\n')
                print(table(['s since the stick', 'tS', 'pairs still in the up turn', 'heading gained °', 'lean asked °', 'body\'s bank °', 'the lean the carve holds °', 'a body tipping on its own °', 'rail °', 'yaw rate °/s', 'g tan(rail) / vW °/s', 'vW'], rows))
                print()


if __name__ == '__main__':
    main()
