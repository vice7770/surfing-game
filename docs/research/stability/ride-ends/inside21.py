"""inside21.py: the slow class taken apart, the stick in the last second, and wave by wave"""
import sys,collections
from class21 import *
X=rides('next11.pickle','score2-next11.jsonl','score3-next11.jsonl',newgame if (sys.argv[1:] or ['new'])[0]=='new' else todays); COLS,R,W=load('next11.pickle')
D=[r for r in X if r['T'] is not None]
for r in X:
    g=R[r['key']]; P=[g['p'][i] for i in sorted(g['p'])]; end=r['tl'] if r['T'] is not None else 4.5
    q=[p for p in P if p[0]<=end+1e-6]; r['umax']=max(p[2] for p in q); r['nmax']=max(p[3] for p in q)
    q2=[p for p in P if r['T'] is not None and p[0]<=r['T']]; r['ntop']=max(p[3] for p in q2) if q2 else None
    t47=r.get('t47'); r['flick']=None
    if t47 is not None: b=[p for p in P if p[0]>=t47 and p[0]<=(r['T'] or 4.5)]; r['flick']=sum(p[25]<0 for p in b)/max(1,len(b)); r['back1']=next((p[0] for p in b if p[25]<0),None)
for z in('all','B','M'):
    q=[r for r in D if r['cls']=='slow' and z in('all',r['size'])]
    if not q: continue
    def show(n,s): print(f"  {n:58s} {len(s):3d} rides, {len({r['wave'] for r in s}):2d} waves | nose then {med([r['nose'] for r in s]):.0f}, through {med([r['u'] for r in s]):.1f}, own {med([r['D'] for r in s]):.1f}, slope {med([r['slope'] for r in s]):.0f}, lost at {med([r['t2'] or .2 for r in s]):.2f} s, {med([r['T']-(r['t2'] or .2) for r in s]):.2f} s before the end") if s else print(f'  {n:58s} none')
    print('==',z,'too slow:',len(q))
    a=[r for r in q if r['umax']<6]; show('never over 6 m/s through the water',a)
    b=[r for r in q if r['umax']>=6]
    show('had 6 m/s, lost before the nose was at 47',[r for r in b if r['nmax']<47])
    show('had 6 m/s, nose over 70 when lost',[r for r in b if r['nmax']>=47 and r['nose']>=70])
    show('had 6 m/s, nose under 70 when lost',[r for r in b if r['nmax']>=47 and r['nose']<70])
print('\nhow far round the nose went before the fall, of the lost rides whose turn was finished:')
for z in 'BM':
    q=[r for r in D if r['size']==z and r['nmax']>=47]
    if q: print(' ',z,len(q),'middle %.0f, nine in ten under %.0f; over 80: %d'%(med([r['ntop'] for r in q]),quant([r['ntop'] for r in q],.9),sum(r['ntop']>=80 for r in q)))
print('\nthe stick in the last second before the end (share of the time): toward the wave / centred / back')
for c in ORDER:
    q=[r for r in D if r['cls']==c]; s=[x for r in q for x in r['sticks']]
    if s: print(f"  {c:11s} {sum(x>0 for x in s)/len(s):.2f} / {sum(x==0 for x in s)/len(s):.2f} / {sum(x<0 for x in s)/len(s):.2f} | rides with some of it back: {sum(any(x<0 for x in r['sticks']) for r in q)} of {len(q)}")
# wave by wave: who decides
wv=collections.defaultdict(list)
for r in X: wv[r['wave']].append(r)
full=[w for w in wv if all(r['T'] is not None for r in wv[w])]; none=[w for w in wv if all(r['T'] is None for r in wv[w])]
S=lambda w: life(R[(*w,'straight')]['end']) if (*w,'straight') in R else None
print(f"\n{len(full)} waves where every hand is down ({sum(len(wv[w]) for w in full)} rides), of them {sum(S(w) is None for w in full)} where the one who goes straight is up at 5.1 s; {len(none)} where none is; {len(wv)-len(full)-len(none)} mixed ({sum(r['T'] is not None for w in wv if w not in full for r in wv[w])} lost rides of {sum(len(wv[w]) for w in wv if w not in full)})")
for w in full: print('  ',w,'by class',dict(collections.Counter(r['cls'] for r in wv[w])),'longest',round(max(r['T'] for r in wv[w]),2),'straight',S(w))
print('mixed waves by class:',dict(collections.Counter(r['cls'] for w in wv if w not in full for r in wv[w] if r['T'] is not None)))
