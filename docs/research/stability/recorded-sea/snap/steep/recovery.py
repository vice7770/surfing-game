"""Change only ordinary player inputs after the same measured face crossing."""
import sys
from flow_check import trials
from wave import here, save
from edge_run import groups

HELD = [[0, 1], [4, 1]]
ACTIONS = [
    dict(id='S', until=0, legs=HELD),
    dict(id='release', until=0, legs=[[0, 0], [4, 0]]),
    *[dict(id=f'up{ticks}', until=0,
           legs=[[0, 1], [ticks/60-.001, 1], [ticks/60, 0], [4, 0]])
      for ticks in (12, 24, 36, 54)],
    dict(id='half', until=0, legs=[[0, .5], [4, .5]]),
    *[dict(id=name, until=0, legs=HELD,
           trim=[[0, amount], [.599, amount], [.6, 0], [4, 0]])
      for name, amount in [('front', 1), ('back', -1)]],
    dict(id='ease', until=30, legs=HELD),
]


def forks(key, drives, reuse):
    seed, wave, track = key
    name = f'recover-{seed}-{wave}-{track}'
    first = {}
    for _, _, script, action, row, fields in trials(
            key, name, [('pocket', 'steep')], drives, drives, reuse, ACTIONS):
        # The reversal frame is shared. Each copy receives its own inputs from the next frame.
        start = (row['trace'][0], row['rows'][0], row['exposure'][0]) if row else None
        assert first.setdefault(script, start) == start, (script, action)
        yield dict(seed=seed, wave=wave, lineup=track, tick=drives[script], action=action, **fields)


if __name__ == '__main__':
    rows = []
    for key, drives in groups().items():
        if key[2] == 'lip34' or (len(sys.argv) > 2 and key[:2] != tuple(map(int, sys.argv[1:3]))):
            continue
        for row in forks(key, drives, '--reuse' in sys.argv):
            rows.append(row)
            if row['up']:
                print(row['tick'], row['action'], row['speed'], row['exit'], row['fall'], flush=True)
    if len(sys.argv) <= 2:
        assert len(rows) == 11 * len(ACTIONS)
        save(here/'recovery.csv', rows)
