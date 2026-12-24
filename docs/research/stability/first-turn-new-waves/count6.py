"""count6.py: the first turn along the wave, new map against old, by LINE.md.
  python3 -I count6.py stored            the wave builder's own rides of seas 1 to 3 (the test of this script: 3 of 24 and 10 of 29)
  python3 -I count6.py mine 1-6          the rides <M|B><sea><o|n>.jsonl of those seas; "4-6" for the new seas alone
"""
import json,os,sys,random,statistics as st
from math import comb
W=os.environ.get('WAVE_ROWS','stored')+'/'; H=os.environ.get('RIDES',os.path.dirname(os.path.abspath(__file__))+'/out')+'/'
STORED={'old':[('cMt',0),('cM2t',0),('cM3t',0),('cBt',0),('cB2t',0),('cB3t',0)],'new':[('cMn',4),('cM2n',0),('cM3n',0),('cB2',0),('cB2n',1),('cB3n',1)]}
AT={'along':1.0,'late':1.4,'less':1.0,'sole':1.0,'crouch':1.0,'tall':1.0,'pace':1.0,'r2-1+told':1.0}
EARLY=3.0
def read(path):
    ends={};noses={};head=None;done=False
    for l in open(path):
        d=json.loads(l);k=d['kind']
        if k=='control': head=d
        elif k=='end': ends[(d['wave'],d['start'],d['style'])]=d
        elif k=='p':
            a=AT.get(d['style'])
            if a is not None and abs(d['p'][0]-a-1.0)<0.026: noses.setdefault((d['wave'],d['start'],d['style']),d['p'][3])
        elif k=='done': done=True
    return head,ends,noses,done
def life(d): return min(d['fell']-d['stand'] if d['fell'] is not None else 99, d['lost'] if d['lost'] is not None else 99)
def exact(tabs):
    """Each size its own table (early new, stood new, early old, stood old); how often so uneven a split or more comes by chance, both ways."""
    dist={0:1.0}
    for a,n,b,m in tabs:
        k=a+b;N=n+m;p={x:comb(n,x)*comb(m,k-x)/comb(N,k) for x in range(max(0,k-m),min(k,n)+1)}
        dist2={}
        for s,ps in dist.items():
            for x,px in p.items(): dist2[s+x]=dist2.get(s+x,0)+ps*px
        dist=dist2
    seen=dist[sum(t[0] for t in tabs)]
    return sum(p for p in dist.values() if p<=seen*(1+1e-9))
def shuffle(waves,n=20000):
    """waves: {size: {map: [share of the wave's surfers down early]}}; the labels old and new are shuffled among the waves of a size."""
    rng=random.Random(6)
    def stat(W):
        top=bot=0
        for z,m in W.items():
            a,b=m['new'],m['old']
            if a and b: w=len(a)*len(b)/(len(a)+len(b)); top+=w*(st.mean(a)-st.mean(b)); bot+=w
        return top/bot if bot else 0
    seen=stat(waves);hit=0
    for _ in range(n):
        W={}
        for z,m in waves.items():
            all_=m['new']+m['old'];rng.shuffle(all_);W[z]={'new':all_[:len(m['new'])],'old':all_[len(m['new']):]}
        hit+=abs(stat(W))>=abs(seen)-1e-12
    return seen,(hit+1)/(n+1)
def runs(mode,seas):
    for m in ('old','new'):
        if mode=='stored':
            for f,i in STORED[m]: yield m,f,W+f+'.jsonl',i
        else:
            for z in 'MB':
                for s in seas:
                    f=f"{z}{s}{m[0]}";p=H+f+'.jsonl'
                    if os.path.exists(p): yield m,f,p,0
def main():
    mode=sys.argv[1];seas=list(range(int(sys.argv[2].split('-')[0]),int(sys.argv[2].split('-')[-1])+1)) if len(sys.argv)>2 else []
    R={};C={};early=[];arms={}
    for m,f,p,i0 in runs(mode,seas):
        head,ends,noses,done=read(p);z=head['swell'][0].upper()
        # The nearer start (the fourth, `@0:10`) is counted by near.py alone.
        if mode!='stored': ends={k:d for k,d in ends.items() if k[1]<3}
        if not done: print('NOT FINISHED:',f)
        assert (head['line']=='reef')==(m=='new'),f
        waves=sorted({(d['placed'],k[0],k[1]) for k,d in ends.items()});cl={};at=None;n=0
        for t,w,i in waves:
            if at is None or t-at>3: at=t;n+=1
            cl[(w,i)]=n
        for (w,i,y),d in ends.items():
            s=ends.get((w,i,'straight'))
            if y=='along' and i==i0:
                a=life(d) if d['stand'] is not None else None;b=life(s) if s and s['stand'] is not None else None
                R.setdefault((m,z),[]).append((a,b,f,w,noses.get((w,i,y))))
                if a is not None and a<EARLY: early.append((m,f,w,round(a,1),None if b is None else round(b,1),d['cause'],'own' if a>1 and b is not None and b-a>=1 else ''))
            if y=='along' and d['stand'] is not None and mode!='stored': C.setdefault(z,{'new':{},'old':{}})[m].setdefault((f,cl[(w,i)]),[]).append(life(d)<EARLY)
            if d['stand'] is not None and mode!='stored':
                a=arms.setdefault((y,m),{});q=a.setdefault('all' if i!=i0 else 'own',[]);q.append((life(d),noses.get((w,i,y)),f,w,i))
    print(f"{'':10s} {'waves':>6s} {'stood':>6s} {'early along':>12s} {'the turns own':>14s} {'up 5 s along':>13s} {'straight':>9s} {'median up along':>16s} {'straight':>9s}")
    tabs={}
    for z in 'MB':
        for m in ('old','new'):
            r=R.get((m,z),[]);S=[x for x in r if x[0] is not None]
            if not r: continue
            e=sum(x[0]<EARLY for x in S);tabs.setdefault(z,{})[m]=(e,len(S))
            print(f"{z} {m:8s} {len(r):6d} {len(S):6d} {e:12d} {sum(x[0]<EARLY and x[0]>1 and x[1] is not None and x[1]-x[0]>=1 for x in S):14d} {sum(x[0]>=5 for x in S):13d} {sum(x[1] is not None and x[1]>=5 for x in S):9d} {st.median(x[0] for x in S):16.1f} {st.median(x[1] for x in S if x[1] is not None):9.1f}")
    T=[(v['new'][0],v['new'][1],v['old'][0],v['old'][1]) for v in tabs.values() if 'new' in v and 'old' in v]
    if T:
        a,n,b,m=[sum(t[k] for t in T) for k in range(4)];ratio=(a/n)/(b/m) if b else float('inf')
        print(f"\nTHE FIRST COUNT (the owner's start): early along {b} of {m} on the old map, {a} of {n} on the new; {ratio:.2f} times as often; chance {exact(T):.3f} (sizes apart), {exact([(a,n,b,m)]):.3f} (thrown together)")
    if C:
        W2={z:{m:[sum(v)/len(v) for v in d.values()] for m,d in M.items()} for z,M in C.items()};seen,p=shuffle(W2)
        print('THE SECOND COUNT (three starts, by the wave): '+'; '.join(f"{z} {m}: {len(v)} waves, {100*st.mean(v):.0f} % of a wave's surfers early" for z,M in W2.items() for m,v in M.items() if v)+f"; new minus old {100*seen:+.0f} points, chance {p:.3f}")
    print('\nearly falls:');[print('  ',*x) for x in sorted(early)]
    if arms:
        print("\nevery surfer on the same waves (owner's start | all three): stood, down within 3 s of standing, down within 2 s of the stick, nose 1 s after the stick (median of those still up)")
        for y in ('along','straight','late','less','sole','r2-1+told','crouch','crouchstraight','pace','tall','tallstraight'):
            for m in ('old','new'):
                q=arms.get((y,m))
                if not q: continue
                t=[]
                for part in (q.get('own',[]),q.get('own',[])+q.get('all',[])):
                    n=[x[1] for x in part if x[1] is not None];a=AT.get(y)
                    t.append(f"{len(part):3d} {sum(x[0]<EARLY for x in part):3d} {sum(x[0]<a+2 for x in part) if a else '  -':>3} {round(st.median(n)) if n else '-':>4}")
                print(f"  {y:15s} {m}  "+'  |  '.join(t))
if __name__=='__main__': main()
