"""The felt-lean round's job lists (`../jobs-p1.txt`, `../jobs-p2.txt`), written from Vicente's address (`../address.txt`), so no switch is typed by
hand. One process a seed carries the control and the five arms on all eight drives, on one sea. Run again, it writes the
same text.
usage: python3 -I mkjobs.py <jobs-p1.txt: seed 1 and R1 | jobs-p2.txt: seeds 2 to 5>
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
address = open(os.path.join(HERE, '..', 'address.txt')).read().strip()
assert address.startswith('?')
pairs = [p.split('=') for p in address[1:].split('&')]
assert len(pairs) == 36 and len({k for k, v in pairs}) == 36, len(pairs)
# The probe's own OWNER holds the first five; `fastRail` goes with each variant (the arm E has `early`).
OWNER = ['canyonWaves', 'rider', 'feltFrame', 'riderBody', 'stanceReach']
assert [k for k, v in pairs[:5]] == OWNER and ['fastRail', 'on'] in pairs
EXTRA = ''.join(f'&{k}={v}' for k, v in pairs if k not in OWNER and k != 'fastRail')
ARMS = {
    'on': '&fastRail=on&lq=on',
    'F1': '&fastRail=on&feltLean=deep&lq=on',
    'F2': '&fastRail=on&feltLean=turn&lq=on',
    'P': '&fastRail=on&entryPace=late-compress',
    'E': '&fastRail=early',
    'P0': '&fastRail=on&entryPace=pace-compress',
}
DRIVES = {'T1': ('TT', '1,8'), 'T2': ('LR', '2,8'), 'C': ('CL', '1,8')}
SCRIPTS = 'hisway:left,hisway:right,hisway:rev,hisway:revR,hisway:climb,hisway:climb1'
ENV = 'PITCH=on,PLACE=on,BODYROW=on,CAPROW=on'
BUNDLE = '<scratch>/bin/felt-probe.mjs'


def variants(arms):
    return ';'.join(f'{a}/{d}={ARMS[a]}&only={only}@{at}' for a in arms for d, (only, at) in DRIVES.items())


def job(name, arms, seed, env=ENV):
    return '|'.join([name, variants(arms), str(seed), 'big', SCRIPTS, EXTRA, BUNDLE, env])


out = sys.argv[1]
head = ['# The felt-lean round, checkpoint 1 (REGISTRATION.md §5). Written by tools/mkjobs.py from address.txt.',
        '# Run: R39V=<session scratch>/fl1 WT=<worktree> nice -n 15 python3 -I docs/research/stability/carve-falls/tools/queue.py <this file> 2 8',
        '# <scratch> here is the round folder, <session scratch>/fl1. A: the control and the five arms, eight drives each, one sea.']
if 'p1' in os.path.basename(out):
    lines = head + ['# Z: R1, the three new switches with their weight at nothing (the knobs feltWeight 0 and entryNoPace 1), seed 1.',
                    job('A', list(ARMS), 1),
                    job('Z', ['F1', 'F2', 'P'], 1, ENV + ',KNOBS=feltWeight=0:entryNoPace=1')]
else:
    lines = head + [job('A', list(ARMS), s) for s in (2, 3, 4, 5)]
open(out, 'w').write('\n'.join(lines) + '\n')
print(f'{out}: {sum(not l.startswith("#") for l in lines)} jobs')
