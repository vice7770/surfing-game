#!/usr/bin/env python3
"""best16.py: order 16, question 4, by the wave: on which waves the surfers are in the pocket (2 to 6 m ahead of the own crest, 0.8 of its speed or more through the water) at 3 s or at 4 s, and what those waves have at the stand."""
import sys,json,glob,os,statistics as st; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from near16 import rides,at,med,inpocket,T
Q=rides()
AIM=['r2-0.2','r2-0.5','l2-0.2+path','l2-0.5+path']+[f'p{n}{b}-0.2+path' for n in '236' for b in 'ir']   # stick by 0.5 s, the owner's stances, with the new rise where it acts
LATE=['r2-1','l2-1+path']+[f'p{n}{b}-1+path' for n in '236' for b in 'ir']
# the wave's own height and front from the straight ride's `w` rows (10 a second, seen at the surfer's own column)
H={}
for p in sorted(glob.glob(T+'m1/*n.jsonl')+glob.glob(T+'out15/*n.jsonl')):
    n=os.path.basename(p)
    if n[2]!='n': continue
    for l in open(p):
        if l.startswith('{"kind":"w"'):
            d=json.loads(l)
            if d['style']=='straight' and not d.get('start',0): H.setdefault((n[0],int(n[1]),d['wave']),[]).append((d['tS'],d['w'][1]))
def corr(x,y):
    P=[(a,b) for a,b in zip(x,y) if a is not None and b is not None]; n=len(P)
    if n<6: return float('nan')
    def rank(v):
        s=sorted(range(n),key=lambda i:v[i]); r=[0]*n; i=0
        while i<n:
            j=i
            while j+1<n and v[s[j+1]]==v[s[i]]: j+=1
            for k in range(i,j+1): r[s[k]]=(i+j)/2
            i=j+1
        return r
    a,b=rank([p[0] for p in P]),rank([p[1] for p in P]); ma,mb=sum(a)/n,sum(b)/n
    sa=sum((u-ma)**2 for u in a)**.5; sb=sum((u-mb)**2 for u in b)**.5
    return sum((u-ma)*(w-mb) for u,w in zip(a,b))/(sa*sb) if sa*sb else float('nan')
for size in 'MB':
    W=sorted({k[:3] for k in Q if k[0]==size}); rows=[]
    for w in W:
        f=lambda S,t:[bool(at(Q[(*w,h)],t)) and inpocket(at(Q[(*w,h)],t)) for h in S if (*w,h) in Q]
        a3,a4,l3,l4=f(AIM,3),f(AIM,4),f(LATE,3),f(LATE,4); up=[Q[(*w,h)]['up']>=5 for h in AIM if (*w,h) in Q]
        r=Q[(*w,'straight')]['rows'][0]; s1=at(Q[(*w,'straight')],1); s2=at(Q[(*w,'straight')],2); h=H.get(w,[]); h0=[x for t,x in h if t<=.6]
        rows.append(dict(w=w,a3=sum(a3),a4=sum(a4),l3=sum(l3),l4=sum(l4),n=len(a3),nl=len(l3),either=sum(x or y for x,y in zip(a3,a4)),up=sum(up),D0=r['D'],v0=r['v'],w0=r['throughWater'],c=r['c'],slope=r['slopeBeach'],pitch=r['pitch'],load=r['load'],gain=r['v']-r['c'],D1=s1 and s1['D'],v1=s1 and s1['v'],slope1=s1 and s1['slopeBeach'],slope2=s2 and s2['slopeBeach'],c2=s2 and s2['c'],height=med([x[2] for x in h0]) if h0 else None,front=med([x[0] for x in h0]) if h0 else None,at=med([x[1] for x in h0]) if h0 else None,white=Q[(*w,'straight')]['stand']['white'] if Q[(*w,'straight')]['stand'] else None))
    print('\n==','Medium' if size=='M' else 'Big',len(rows),'waves; early stick',len(AIM),'hands')
    n=len(rows); print('waves with somebody in the pocket at 3 s',sum(r['a3']>0 for r in rows),', at 4 s',sum(r['a4']>0 for r in rows),', either',sum(r['either']>0 for r in rows),'; rides',sum(r['a3'] for r in rows),sum(r['a4'] for r in rows),'of',sum(r['n'] for r in rows),'| late stick at 3 s',sum(r['l3'] for r in rows),'at 4 s',sum(r['l4'] for r in rows),'of',sum(r['nl'] for r in rows))
    rows.sort(key=lambda r:-(r['either']/r['n']))
    print('rank correlation by the wave of the share in the pocket (either) with:',', '.join(f"{x} {corr([r[x] for r in rows],[r['either']/r['n'] for r in rows]):+.2f}" for x in('D0','v0','w0','c','gain','slope','pitch','load','D1','v1','slope1','slope2','c2','height','front','at','white','up')))
    top=rows[:max(1,round(n/10))]; rest=rows[round(n/10):]; zero=[r for r in rows if r['either']==0]
    for lab,S in(('best tenth',top),('the rest',rest),('never in it',zero)):
        print(f"{lab:12s} {len(S):2d} waves: in the pocket {med([r['either']/r['n'] for r in S]):.2f} of the hands | ahead at the stand {med([r['D0'] for r in S]):.1f} m, speed {med([r['v0'] for r in S]):.1f} (through the water {med([r['w0'] for r in S]):.1f}), crest {med([r['c'] for r in S]):.1f} m/s, slope {med([r['slope'] for r in S]):.1f} deg, nose down {med([r['pitch'] for r in S]):.1f} | height {med([r['height'] for r in S if r['height']]):.2f} m, front {med([r['front'] for r in S if r['front']]):.0f} deg | after 1 s: {med([r['D1'] for r in S if r['D1']]):.1f} m, {med([r['v1'] for r in S if r['v1']]):.1f} m/s, slope {med([r['slope1'] for r in S if r['slope1'] is not None]):.1f} | up at 5 s {sum(r['up'] for r in S)} of {sum(r['n'] for r in S)}")
    for r in rows[:14]: print('  ',r['w'],f"3 s {r['a3']}, 4 s {r['a4']} of {r['n']}; late {r['l3']}, {r['l4']} of {r['nl']}; up {r['up']} | D0 {r['D0']} v0 {r['v0']} c {r['c']} slope {r['slope']} height {r['height']} front {r['front']} | 1 s: {r['D1']:.1f} m {r['v1']} m/s slope {r['slope1']}")
