"""Frozen input from wave 1 vs no button on the first standing seed 3 recording."""
from snap_trials import b, here, run_set, table
import sys

if __name__ == '__main__':
    files = sorted((b/'sea/allon16_s3').glob('w*.json'))
    if not files:
        raise SystemExit('No standing recording in the first three waves of seed 3')
    wave = int(files[0].stem[1:])
    data = []
    for track in ('in','std'):
        for tag, start, hold, release in [('transfer',37,27,70), ('brief',25,15,80)]:
            if track == 'std':
                tag += '-std'
            for r in run_set((3,wave), [44,54,55], [(0,0),(start,hold)], 'stock', tag,
                             '--reuse' in sys.argv, releases=(release,), lineup=track):
                data.append(dict(lineup=track, **r))
    table(here/'snap-transfer.csv',data)
    print(sum(r['order'] is not None for r in data), 'of', len(data), 'ordered')
