"""more-sets.py: the same classes on the older sets"""
import sys,collections
import class21
from class21 import *
def table(X,cap,title):
    D=[r for r in X if r['T'] is not None and r['T']<cap]; print(f'\n### {title}: {len(D)} of {len(X)} down by {cap} s, {len({r["wave"] for r in X})} waves')
    for z in 'BM':
        d=[r for r in D if r['size']==z]; n=sum(r['size']==z for r in X)
        if not d: continue
        print(f' {z}: {len(d)} of {n} | '+' | '.join(f"{c} {sum(r['cls']==c for r in d)} ({100*sum(r['cls']==c for r in d)/len(d):.0f} %, {len({r['wave'] for r in d if r['cls']==c})} waves; lost {med([r['T']-(r['t2'] or .2) for r in d if r['cls']==c]):.2f} s before the end, at {med([r['t2'] or .2 for r in d if r['cls']==c]):.2f})" for c in ORDER if any(r['cls']==c for r in d)))
        w=[r for r in d if r['cls']=='white']; s=[r for r in d if r['cls']=='slow']
        print('    white:',dict(collections.Counter(r.get('sub') for r in w)),'slow:',dict(collections.Counter(r.get('sub') for r in s)))
class21.newgame=None
L=rides('later.pickle','score2-later.jsonl','score2-later.jsonl',lambda h:h.endswith('+path')); table(L,5.1,'later sticks (1.0 to 2.0 s), new rise, 5.1 s'); table(L,6.1,'the same, 6.1 s')
Lt=rides('later.pickle','score2-later.jsonl','score2-later.jsonl',lambda h:'+' not in h); table(Lt,5.1,"later sticks, today's rise, 5.1 s")
O=rides('out18.pickle','score2-out18.jsonl','score2-out18.jsonl',lambda h:h in('r2-0.2','l2-0.2+path','p3i-0.2+path')); table(O,5.1,'nine Medium seas, stick at 0.2 s, 5.1 s'); table(O,8.05,'the same, 8 s')
