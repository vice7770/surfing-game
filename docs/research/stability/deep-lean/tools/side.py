"""3.8c (Q2): toe side against heel side. For the regular stance (it faces the board's -x rail) 'right' (steer -1) is the
toe side and 'left' (steer +1) the heel side. Per stance and side: balance falls, the heading by tS 2.5 (rides up), and
the chain over tS 1.75-2.0 (M, rail, e, cPA; chain.py's medians). usage: EXTRA=<address> side.py <run dir>"""
import os, statistics as st, sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import compare, chain
from load import load_set
run = os.path.abspath(sys.argv[1]); compare.EXTRA = os.environ.get('EXTRA', '&cueLater=on&plantFloor=6&flows=three&legTwist=braced')
L = compare.labels(run); H = compare.heading(load_set(run)[0])
T = chain.table(run, sides=('left', 'right'), names=['qRid', 'rail', 'cPA', 'bank'])
print('| stance | side | balance falls | H by 2.5, median (n up) | M 1.75-2.0 | rail | bank | cPA |')
print('| --- | --- | --- | --- | --- | --- | --- | --- |')
for stance in ('none', 'compress', 'crouch'):
    for side, name in (('right', 'toe'), ('left', 'heel')):
        ids = [k for k, v in L.items() if v['script'] == f'{stance}:{side}' and v['stood']]
        bal = sum(1 for k in ids if L[k]['fell'] and L[k]['cause'] == 'balance')
        h = [H[k] for k in ids if k in H]
        c = T[(stance, side)][(1.75, 2.0)][0]
        print(f"| {stance} | {name} | {bal} of {len(ids)} | {st.median(h):.1f} ({len(h)}) | {c['qRid']:.1f} | {c['rail']:.1f} | {c['bank']:.1f} | {c['cPA']:.3f} |")
