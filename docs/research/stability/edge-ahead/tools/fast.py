"""3.8g: the fast rides by name. H by T1 (tS 1.0 -> T1, toward the steer; three.py's reading) on the deep turns up at T1 in
all three runs, ranked by the reference's own H (the same lean without the key); the N fastest with run / ref / braced, and
how many of them the run turns further than braced. usage: [T1=2.5] [N=5] python3 -I fast.py <run> <ref> <braced>"""
import os, sys
sys.argv, args = sys.argv[:1] + sys.argv[1:4], sys.argv[1:4]
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'three.py')).read()
src = src[:src.index('R, A, B = ')]
g = {}; exec(src, g)
N = int(os.environ.get('N', 5))
R, A, B = (g['H'](d) for d in args)
for s in g['STANCES']:
    c = sorted((k for k in R if k.split(':')[3] == s and k in A and k in B), key=lambda k: -A[k])[:N]
    if not c: continue
    print(f'{s}: the {len(c)} fastest by {os.path.basename(args[1])} (deg by T1 {g["T1"]}): run / ref / braced')
    for k in c: print(f'  {k}: {R[k]:6.1f} / {A[k]:6.1f} / {B[k]:6.1f}')
    print(f'  run further than braced on {sum(R[k] > B[k] + 0.05 for k in c)} of {len(c)}; run mean {sum(R[k] for k in c)/len(c):.1f}, ref {sum(A[k] for k in c)/len(c):.1f}, braced {sum(B[k] for k in c)/len(c):.1f}')
