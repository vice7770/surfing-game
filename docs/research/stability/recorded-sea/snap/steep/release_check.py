"""Replace the heading cue with a timed stick release and compare both water samplers."""
import sys
from wave import save, here
from turn_exit import exits
from recovery import HELD

ACTIONS = [dict(id='angle', until=30, legs=HELD)] + [
    dict(id=f'tick{ticks}', holdFrames=ticks, legs=HELD) for ticks in (74,80,86)
]


if __name__ == '__main__':
    data = []
    for seed, wave, targets in [(4,1,[54,55]), (4,8,[44,55]), (5,1,[44,54])]:
        for row in exits((seed,wave,'in'), targets, '--reuse' in sys.argv, tag='free',
                         actions=ACTIONS, sides=('pocket','original')):
            print(seed, wave, row['side'], row['target'], row['action'], row['freeTick'],
                  row['fall'], row['speed'], row['exit'], row['exit3'], flush=True)
            data.append(row)
    save(here/'release-check.csv', data)
