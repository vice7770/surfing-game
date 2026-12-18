"""Follow a late turn past the two-second score. Only change the player's controls."""
import math
import sys
from wave import script, save, here
from flow_check import trials
from recovery import HELD

ACTIONS = [
    dict(id=f'hold{angle}', until=angle, legs=HELD) for angle in (0,15,30,45)
] + [
    dict(id=f'rise{angle}', until=angle, legs=[[0,1],[.999,1],[1,0],[4,0]])
    for angle in (0,15,30,45)
]


def exits(key, targets, reuse, *, tag='exit', actions=ACTIONS, sides=('pocket',)):
    seed, wave, track = key
    name = f'{tag}-{seed}-{wave}-{track}'
    drives = {script(.2, t, 'R'): t for t in targets}
    first = {}
    for side, _, drive, arm, ride, fields in trials(
            key, name, [(side, 'steep') for side in sides], drives, {}, reuse, actions, duration=3.15):
        start = ride and (ride['trace'][0], ride['rows'][0], ride['exposure'][0])
        assert first.setdefault((side, drive), start) == start
        ex = ride['exposure'] if ride else []
        trace = ride['trace'] if ride else []
        assert len(ex) == len(trace)
        assert fields['fall'] is not None or len(ex)>180
        if fields['up']:
            assert abs(ex[120][3]-fields['exit'])<.001
        # Sample zero belongs to the common order, before the copy has used its own stick.
        release = next((i for i, sample in enumerate(ex) if i > 0 and sample[4]==0), None)
        assert release is None or all(sample[4] == 0 for sample in ex[release:])
        if arm.startswith('tick'):
            expect = int(arm[4:])
            assert release == (expect if len(ex) > expect else None)
        course3 = None
        if len(trace) > 180:
            course3 = round(sum(math.remainder(y[1]-x[1], 360)
                                for x, y in zip(trace[:180], trace[1:181])), 3)
        yield dict(seed=seed, wave=wave, lineup=track, target=drives[drive], side=side, action=arm,
                   course3=course3, reserve3=trace[180][3] if len(trace)>180 else None,
                   freeTick=release, exit25=round(ex[150][3],3) if len(ex)>150 else None,
                   exit3=round(ex[180][3],3) if len(ex)>180 else None, **fields)


if __name__ == '__main__':
    data = []
    for wave, targets in [(1,[54,55]), (8,[44])]:
        for row in exits((4,wave,'in'), targets, '--reuse' in sys.argv):
            print(row['wave'], row['target'], row['action'], row['freeTick'], row['fall'],
                  row['exit'], row['exit25'], row['exit3'], flush=True)
            data.append(row)
    save(here/'turn-exit.csv', data)
