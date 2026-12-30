"""same.py TAG1 TAG2 WAVE: the off check: every ride of TAG2 named `<hand> | none` against TAG1's `<hand>` (or `<hand> | none`), bit by bit (over TAG1's columns). Env BOOK_RUNS."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import book
a,b,w=sys.argv[1:4]; X,Y=book.Run(a,w),book.Run(b,w); m=len(X.cols); assert X.cols==Y.cols[:m]
P={(r['arm'],r['name'].split(' | ')[0]):r for r in X.rides if ' | ' not in r['name'] or r['name'].endswith('| none')}; n=same=0
for r in Y.rides:
    if ' | ' in r['name'] and not r['name'].endswith('| none'): continue
    p=P.get((r['arm'],r['name'].split(' | ')[0]))
    if p is None: continue
    n+=1; u=np.asarray(X.a[p['at']:p['at']+p['count']]); v=np.ascontiguousarray(Y.a[r['at']:r['at']+r['count'],:m]); ok=u.shape==v.shape and u.tobytes()==v.tobytes() and p['fell']==r['fell'] and p['cause']==r['cause']
    same+=ok
    if not ok: print('  differs:',w,r['arm'],r['name'],u.shape,v.shape,p['fell'],r['fell'])
print(a,'against',b,w,': rides compared',n,', the same bit by bit',same)
