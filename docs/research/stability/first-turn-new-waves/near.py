"""near.py: does a surfer who stands up on a flat wave fall early, and does a start 10 m nearer to the beach take that away? By LINE.md's part of 24 December, 03:43 UTC .
  python3 -I near.py 4-6
flat: the water under the board slopes less than 16 degrees 0.1 s after the stand; level: less than 12."""
import json,os,sys,statistics as st
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from importlib.machinery import SourceFileLoader
c6=SourceFileLoader('count6',os.path.dirname(os.path.abspath(__file__))+'/count6.py').load_module()
D=os.path.dirname(os.path.abspath(__file__)); EARLY=3.0
W=os.environ.get('WAVE_ROWS','stored')+'/'
# map, size, name, file of the owner's start and its number there, file of the nearer start and its number there
if sys.argv[1]=='stored': RUNS=[('new','B','B1',W+'cB2.jsonl',0,W+'cBn.jsonl',4),('new','B','B2',W+'cB2n.jsonl',1,W+'cB2n.jsonl',2),('new','B','B3',W+'cB3n.jsonl',1,W+'cB3n.jsonl',2)]
else:
    H=os.environ.get('RIDES',D+'/out')+'/'; a=sys.argv[1].split('-'); RUNS=[({'o':'old','n':'new'}[m],z,f'{z}{n}{m}',H+f'{z}{n}{m}.jsonl',0,H+f'{z}{n}{m}.jsonl',3) for m in 'on' for z in 'MB' for n in range(int(a[0]),int(a[-1])+1)]
R=[]
for m,z,f,p0,i0,p3,i3 in RUNS:
    for path,i,slot in ((p0,i0,0),(p3,i3,3)):
        if not os.path.exists(path): continue
        ends={};F={};done=False
        for l in open(path):
            d=json.loads(l);k=d['kind']
            if k=='done': done=True
            elif k=='end' and d['start']==i: ends[(d['wave'],d['style'])]=d
            elif k=='f' and d['start']==i and d['style']=='along' and d['tS'] is not None and abs(d['tS']-.1)<.06 and d['slope'] is not None: F.setdefault(d['wave'],d)
        if not done:
            if slot==0: print('NOT FINISHED, left out:',f)
            continue
        for (w,y),d in ends.items():
            if y!='along': continue
            s=ends.get((w,'straight')); q=F.get(w,{})   # no pop-up: only the first surfer of the wave exists
            R.append(dict(m=m,z=z,f=f,i=slot,w=w,placed=d['placed'],up=c6.life(d) if d['stand'] is not None else None,st=c6.life(s) if s and s['stand'] is not None else None,v=q.get('v'),s=q.get('slope'),ahead=q.get('ahead')))
med=lambda v,f='4.1f':(lambda q:format(st.median(q),f) if q else '   -')([x for x in v if x is not None])
early=lambda T:sum(r['up']<EARLY for r in T); sl=lambda T:sum(r['st'] is not None and r['st']<EARLY for r in T)
print('(b) THE NEARER START beside the owner\'s, the same waves')
print(f"{'':34s} waves stood early along (share) early straight | slope at the stand  speed  ahead of the crest | flat stands")
for m in ('old','new'):
    for z in ('M','B','MB'):
        for i,name in ((0,"the owner's start"),(3,'10 m nearer')):
            T=[r for r in R if r['m']==m and r['z'] in z and r['i']==i]; S=[r for r in T if r['up'] is not None]
            if T: print(f"  {m} {z:3s} {name:24s} {len(T):5d} {len(S):5d} {early(S):8d} ({100*early(S)/len(S) if S else 0:3.0f} %) {sl(S):14d} | {med([r['s'] for r in S]):>12s} {med([r['v'] for r in S]):>12s} {med([r['ahead'] for r in S]):>10s} | {sum(r['s'] is not None and r['s']<16 for r in S)}")
    A=[r for r in R if r['m']==m and r['i']==0 and r['up'] is not None]; B=[r for r in R if r['m']==m and r['i']==3 and r['up'] is not None]
    if A and B and early(A): print(f"  {m}: share of early falls {early(B)/len(B)/(early(A)/len(A)):.2f} of the owner's start's (line 0.50 or less), surfers who stand {len(B)/len(A):.2f} (line 0.75 or more)")
print('\n(a) FLAT STANDS from the owner\'s start (slope 0.1 s after the stand)')
for m in ('old','new'):
    for z in ('M','B','MB'):
        S=[r for r in R if r['m']==m and r['z'] in z and r['i']==0 and r['up'] is not None and r['s'] is not None]; E=[r for r in S if r['up']<EARLY]; U=[r for r in S if r['up']>=EARLY]
        if not S: continue
        fl=lambda T,b=16:sum(r['s']<b for r in T); print(f"  {m} {z:3s} stood {len(S):3d}: flat {fl(S):3d} ({100*fl(S)/len(S):3.0f} %) | early {len(E):2d}, flat {fl(E):2d} | stay up {len(U):2d}, flat {fl(U):2d} | under 12: early {fl(E,12)} of {fl(S,12)}; 12 to 16: {fl(E)-fl(E,12)} of {fl(S)-fl(S,12)}; from 16: {len(E)-fl(E)} of {len(S)-fl(S)}")
print('   (line, new map: at least two thirds of the early falls flat, fewer than half of those who stay up, and more flat stands than on the old map)')
print('\nall starts, by the slope:')
for m in ('old','new'):
    S=[r for r in R if r['m']==m and r['up'] is not None and r['s'] is not None]; print(f'  {m} '+' | '.join(f"{a}-{b}: {early(T)} early along, {sl(T)} straight, of {len(T)}" for a,b in ((0,8),(8,12),(12,16),(16,20),(20,90)) for T in [[r for r in S if a<=r['s']<b]]))
