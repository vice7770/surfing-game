"""six15.py [seas]: the six lines of REGISTRATION.md, 23:29 UTC, for the gentler end of the path (after merge15.py). Today, the path as first built, the new end."""
import runpy,sys,io,os,contextlib,statistics as st
T=os.path.dirname(os.path.abspath(__file__))+'/'; SEAS=sys.argv[1] if len(sys.argv)>1 else '1-9'
def load(d,seas):
    sys.argv=['rows15.py',T+d,seas]
    with contextlib.redirect_stdout(io.StringIO()): return runpy.run_path(T+'rows15.py')
A=load('new15',SEAS); B=load('cmp15',SEAS); life=A['life']; L2=A['TWELVE'][8:]; EARLY,LATE=A['PUMP'][:6],A['PUMP'][6:]
def tri(rows,by=5,seas=None):
    """of the pairs of these rows: how many, down by then today, with the path as first built, with the new end; and saved and lost against today"""
    n=t=p=q=s=l=0; m=0
    for r in rows:
        o={w:a for w,a,b in B['pairs'](r)}
        for w,a,b in A['pairs'](r):
            if seas and int(w[0][1]) not in seas: continue
            n+=1; t+=life(a)<by; q+=life(b)<by; s+=life(a)<by<=life(b); l+=life(b)<by<=life(a)
            if w in o: m+=1; p+=life(o[w])<by
    return n,t,(p if m==n else None),q,s,l
def tell(name,rows,most,by=5,seas=None,text=''):
    n,t,p,q,s,l=tri(rows,by,seas); print(f"  {name:44s} of {n:4d}: today {t:3d}, the path as first built {'-' if p is None else p}, THE NEW END {q:3d} (against today saved {s}, lost {l})"+(f" | at most {most}: {'HOLDS' if q<=most else 'FAILS'}" if most is not None else '')+text); return n,t,p,q
print('runs',' '.join(A['runs']),'| waves with a stand',len(A['waves']))
print('\n1. L2 at the stand and the early pump, down by 5 s'); tell('L2 at the stand',L2,188); tell('the pump, stick at 0.2 s',EARLY,367)
print('\n2. L2 later'); later={4,5,6}; fresh={1,2,3,7,8,9}; l2b=['l2b-0.2','l2b-0.5','l2b-1']
tell('L2 from 0.2 s, seas 4 to 6',l2b,52,seas=later); tell('L2 from 0.4 s',['l2c-0.5','l2c-1'],33,seas=later); tell('the pump begun late',['pb5-0.2','pb5-1'],42,seas=later); tell('L2 from 0.05 s (no line)',['l2a-0.2','l2a-1'],None,seas=later); tell("the report's Crouch hands (no line)",['rep-left','rep-right'],None,seas=later)
n,t,p,q,s,l=tri(l2b,5,fresh); print(f"  L2 from 0.2 s, the fresh seas (my own line)   of {n:4d}: today {t}, the new end {q} (saved {s}, lost {l}) | at most {t+2}: {'HOLDS' if q<=t+2 else 'FAILS'}")
for r in l2b: tell('   '+r+', all',[r],None)
print('\n3. The pump, stick at 1 s, told as it comes'); tell('the pump, stick at 1 s',LATE,None)
for r in LATE: tell('   '+r,[r],None)
print('\n4. The rise itself, down by 1.2 s'); tell('L2 at the stand and the pump, 16 rows',L2+EARLY+LATE,44,by=1.2)
for name,rows in(('L2 at the stand',L2),('stick at 0.2 s',EARLY),('stick at 1 s',LATE)): tell('   '+name,rows,None,by=1.2)
print('\n5. The turn: 45 degrees round and still up half a second later')
def turn(G,k,d,far=45):
    P=G['P']; i=G['C']['nose']; stick=float(k[-1].replace('+path','').split('-')[1].rstrip('t')); v=[(p[0],p[i]) for p in P[k] if p[0]>=stick-.03 and p[i] is not None]
    for t,x in v:
        if x-v[0][1]>=far: return life(d)>t+.5
    return False
tot=[0]*4
for name,rows in(('L2 at the stand',L2[:3]),('the pump, stick at 0.2 s',EARLY),('the pump, stick at 1 s',LATE)):
    c=[0]*4
    for r in rows:
        for w,a,b in A['pairs'](r): c[0]+=1; c[1]+=turn(A,w+(r,),a); c[3]+=turn(A,w+(r+'+path',),b)
        for w,a,b in B['pairs'](r): c[2]+=turn(B,w+(r,),a)
    tot=[x+y for x,y in zip(tot,c)]; print(f'  {name:26s} of {c[0]}: today {c[1]}, the path as first built {c[2]}, THE NEW END {c[3]}')
print(f"  together of {tot[0]}: today {tot[1]}, the path as first built {tot[2]}, THE NEW END {tot[3]} | at least {tot[2]} (over nine seas 1042): {'HOLDS' if tot[3]>=tot[2] else 'FAILS'}")
print('  the nose at 4.5 s, the new end less the path as first built, and less today, in the middle of the rides up with both')
at=A['at']; mid=A['mid']
for name,rows in(('L2 at the stand',L2[:3]),('the pump, stick at 0.2 s',EARLY),('the pump, stick at 1 s',LATE),('all',L2[:3]+EARLY+LATE)):
    o=[]
    for G in(B,A):
        v=[]
        for r in rows:
            for w,a,b in G['pairs'](r):
                x,y=G['at'](w+(r,),4.5,'nose'),G['at'](w+(r+'+path',),4.5,'nose')
                if min(life(a),life(b))>4.53 and x is not None and y is not None: v.append(y-x)
        o.append(f'{mid(v):+.1f} degrees ({len(v)} pairs)')
    print(f'  {name:26s} '+' | '.join(o))
print('\n6. Down between 1.5 and 1.8 s where today stays up at 5 s: TELL AT ONCE'); k=0
for r in sorted({s[2][:-5] for s in A['E'] if s[2].endswith('+path')}):
    o={w:a for w,a,b in B['pairs'](r)}
    for w,a,b in A['pairs'](r):
        if 1.5<=life(b)<1.8 and life(a)>=5: k+=1; print(f"  {w[0]} wave {w[1]}, {r}: down at {life(b):.2f} s; the path as first built {'-' if w not in o else 'up' if life(o[w])>=5 else format(life(o[w]),'.2f')+' s'}")
print('  rides:',k)
