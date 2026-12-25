#!/usr/bin/env python3
"""letgo16.py: order 16, question 3. The stick let go in the turn (at 47 deg of nose): how far the board turns on, what the body still leans, what it costs; beside the same surfer with the stick held on (the `t` hands: 2 s of full stick), same ride until the moment of letting go."""
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from near16 import rides,at,med,inpocket
Q=rides()
def go(d,stick):
    """the row at which the stick is let go for the first time"""
    for i,r in enumerate(d['rows']):
        if r['tS']>stick+.1 and abs(r['stick'])<.5: return i
if __name__=='__main__':
    print('A. the stick let go at 47 deg: every hand with an aim')
    hands=[('none',.2),('none',.5),('r2',.2),('r2',.5),('r2',1),('l2',.2),('l2',.5),('l2',1),('p2i',.2),('p2r',.2),('p3i',.2),('p3r',.2),('p6i',.2),('p6r',.2),('p2i',1),('p3i',1),('p6r',1)]
    tot={}
    for size in 'MB':
        print('\n','Medium' if size=='M' else 'Big')
        for h,a in hands:
            for s in('','+path'):
                if s and h in('none','r2'): continue
                name=f"{h}-{'1' if a==1 else a}{s}"; K=[k for k in Q if k[0]==size and k[3]==name]; A=[]
                for k in K:
                    d=Q[k]; i=go(d,a)
                    if i is None: continue
                    R=d['rows']; g=R[i]; j=min(len(R)-1,i+30); top=max(R[i:j+1],key=lambda r:r['nose'])
                    whole=len(R)-1>=i+30   # 1.5 s of it seen
                    A.append(dict(k=k,lean=g['lean'],nose=g['nose'],t=g['tS'],top=top['nose'],tt=top['tS']-g['tS'],w=g['throughWater'],D=g['D'],w5=R[i+10]['throughWater'] if len(R)>i+10 else None,w10=R[i+20]['throughWater'] if len(R)>i+20 else None,w15=R[i+30]['throughWater'] if whole else None,up=d['up'],whole=whole,n15=R[i+30]['nose'] if whole else None,least=min(r['lean'] for r in R[i:j+1])))
                if not A: continue
                W=[x for x in A if x['whole']]; tot.setdefault((size,s),[]).extend(A)
                print(f"{name:14s} let go {len(A):2d} of {len(K):2d} at {med([x['t'] for x in A]):.2f} s, nose {med([x['nose'] for x in A]):.0f}, lean {med([x['lean'] for x in A]):.0f} | up 1.5 s later {len(W):2d}: nose at most {med([x['top'] for x in W]):.0f} after {med([x['tt'] for x in W]):.2f} s, past 75 deg {sum(x['top']>=75 for x in W)}, past 90 {sum(x['top']>=90 for x in W)} | nose then {med([x['n15'] for x in W]):.0f}, lean to the other side {med([x['least'] for x in W]):.0f} | m/s through the water {med([x['w'] for x in W]):.1f} {med([x['w5'] for x in W]):.1f} {med([x['w10'] for x in W]):.1f} {med([x['w15'] for x in W]):.1f}")
    for (size,s),A in sorted(tot.items()):
        W=[x for x in A if x['whole']]; print('all hands',size,'new' if s else 'today','let go',len(A),'on',len({x['k'][:3] for x in A}),'waves | whole',len(W),'| past 75',sum(x['top']>=75 for x in W),'past 90',sum(x['top']>=90 for x in W),'| middle top',round(med([x['top'] for x in W])),'| went down within 1.5 s',len(A)-len(W))
