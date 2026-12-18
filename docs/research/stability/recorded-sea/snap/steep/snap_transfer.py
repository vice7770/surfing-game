"""Frozen input from wave 1 vs no button on the first standing seed 3 recording."""
from snap_trials import b, here, run_set, table
import sys

if __name__ == '__main__':
    files = sorted((b/'sea/allon16_s3').glob('w*.json'))
    if not files:
        raise SystemExit('No standing recording in the first three waves of seed 3')
    wave = int(files[0].stem[1:])
    data = list(run_set((3,wave), [44,54,55], [(0,0),(37,27)], 'stock', 'transfer',
                        '--reuse' in sys.argv, releases=(70,)))
    table(here/'snap-transfer.csv',data)
    for r in data:
        print(wave,r['target'],r['hold'],r['order'],r['fall'],r.get('course3'),r.get('exit3'))
