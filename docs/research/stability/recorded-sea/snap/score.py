"""Recount raw press rows. The trace is indexed by 60 Hz frame from the common fork."""
from pathlib import Path
import collections, json, statistics, sys, math
root=Path(__file__).parent
AT=[0,.1,.2,.3,.4,.5,.6,.7,.8,.9,1,1.2,1.5,2,2.5]
def read(run,verbose=True):
    groups=collections.defaultdict(dict)
    for f in sorted((root/'runs'/run/'press/V').glob('big_s*.jsonl')):
        for line in open(f):
            if '"kind":"press"' not in line[:20]:
                if verbose and ('"kind":"replayed"' in line or '"kind":"left"' in line):print(run,f.stem,line.strip())
                continue
            r=json.loads(line)
            g=groups[f.stem,r['wave'],r['script'],r['from']]
            assert r['id'] not in g
            g[r['id']]=r
    return groups
def med(seq):
    a=[x for x in seq if x!=None and math.isfinite(x)]
    return statistics.median(a) if a else math.nan
def unwrap(t,col):
    a=[0.]
    for p,r in zip(t,t[1:]):a.append(a[-1]+(r[col]-p[col]+180)%360-180)
    return a
def crossing(a,n):
    for i,x in enumerate(a):
        if x>=n:return i-(x-n)/(x-a[i-1])
def value(a,i):
    if i==None or i>len(a)-1:return None
    k=int(i)
    return a[k] if k==i else a[k]+(i-k)*(a[k+1]-a[k])
def dwell(a,threshold=18):
    """Longest excursion, linear crossings; endpoints in ticks, length in seconds."""
    longest=0
    start=0 if a[0]>threshold else None
    for i,x in enumerate(a[1:],1):
        if (x>threshold)!=(start!=None):
            k=i-(x-threshold)/(x-a[i-1])
            if start==None:start=k
            else:
                longest=max(longest,k-start)
                start=None
    if start!=None:longest=max(longest,len(a)-1-start)
    return longest/60
def slice_dwell(a,lo,hi):
    if lo==None or hi<=lo:return 0
    # Clamp crossing times to the scoring window, retaining fractional frames.
    best=0
    at=0 if a[0]>18 else None
    for i,x in enumerate(a[1:],1):
        if (x>18)!=(at!=None):
            t=i-(x-18)/(x-a[i-1])
            if at==None:at=t
            else:
                best=max(best,min(hi,t)-max(lo,at))
                at=None
    if at!=None:best=max(best,hi-max(lo,at))
    return best/60
def calc(r):
    t=r['trace'][:121]
    n=unwrap(t,0); o=unwrap(t,1)
    f=[u[2] for u in t]; l=[u[18] for u in t]
    a=crossing(n,5); b=crossing(n,90)
    end=min(len(n)-1,a+30) if a!=None else 0
    # Max progress by the deadline, allowing recovery before the deadline.
    gate=max(n[:int(end)+1]+[value(n,end)]) if a!=None else max(n)
    fast=b!=None and b-a<=30
    own=value(o,b)
    slide=dwell(f)
    window=slice_dwell(f,a,end)
    up=len(t)>120
    ok=fast and 45<=own<=75 and slide>=.15 and up
    return dict(n=n,o=o,a=a,b=b,gate=gate,window=window,fast=fast,own=own,dwell=slide,local=dwell(l),peak=max(f),
                up1=len(t)>60,up=up,ok=ok,half=max((y-x for x,y in zip(n,n[30:])),default=None))
def check(run,G):
    assert G
    ids=list(next(iter(G.values())))
    starts=collections.Counter()
    e=0; samples=0; ticks=0; E=[]
    for key,g in G.items():
        assert set(g)==set(ids),key
        s=g[ids[0]]
        starts[key[0],s['trace'][0][3]>=.25]+=1
        assert (s['trace'][0][3]>=.25)==(s['rows'][0][6]>=.25)
        for i,r in g.items():
            assert r['rows'][0]==s['rows'][0] and r['trace'][0]==s['trace'][0]
            assert r['rows'][0][21:]==[0]*9
            assert len(r['trace'])>=121 or r['fell']!=None,(key,i,len(r['trace']))
            if r['fell']!=None:assert len(r['trace'])==round(r['fell']*60)
            assert len(r['rows'])==sum(round(t*60)<len(r['trace']) for t in AT)
            for x,row in zip(AT,r['rows']):
                assert len(row)==30
                frame=r['trace'][round(60*x)]
                assert max(abs(u-v) for u,v in zip(row[21:],frame[26:]))<.00000051
                samples+=1
                e=max(e,abs(sum(row[21:-1])-row[-1]))
            for a,b in zip(r['trace'],r['trace'][1:]):
                if b[25]==0:
                    assert a[26]==b[26]
                    ticks+=1
            if r['fell']==None and len(r['trace'])<151:E.append((key,i))
    print(run,len(G),'starts',len(ids),'arms',dict(starts),'AT',samples,'max closure',e,'zero steps',ticks,'short',len(E))
def controls(prefix=''):
    solo=read(prefix+'solo'); both=read(prefix+'beside')
    check(prefix+'solo',solo);check(prefix+'beside',both)
    assert solo.keys()==both.keys()
    for k,g in both.items():
        assert g['none']==solo[k]['none']==dict(g['one'],id='none')
        assert g['zero']['rows']!=g['none']['rows']
    print('Identity (all press fields including traces) and isolation OK',len(solo),'forks')
def eligible(G):
    return [g for g in G.values() if next(iter(g.values()))['trace'][0][3]>=.25]
def show(run):
    G=read(run); check(run,G);S=eligible(G)
    print('id   #   up1 up2  t5   0.3  0.5  0.7  1.0  own  max.5  gate  best-gate  fin   dwell local  fast slide hit  active  body')
    for i in S[0]:
        rows=[g[i] for g in S]; a=[calc(r) for r in rows]
        m=lambda k:med(x[k] for x in a)
        print('%4s'%i,len(a),sum(x['up1'] for x in a),sum(x['up'] for x in a),
            *['%5.1f'%y for y in [m('a')/60,*[med(value(x['n'],k) for x in a) for k in (18,30,42,60)],med(value(x['o'],60) for x in a),m('half'),m('gate'),max(x['gate'] for x in a),m('peak')]],
            *['%5.0f'%(m(k)*1000) for k in ['dwell','local']],sum(x['fast'] for x in a),sum(x['dwell']>=.15 for x in a),sum(x['ok'] for x in a),
            round(med(max(t[11] for t in r['trace'][:61]) for r in rows),2),round(med(min(t[9] for t in r['trace'][:61]) for r in rows),3))
if __name__=='__main__':
    for run in sys.argv[1:]:
        if run=='controls':controls();controls('check-')
        else:show(run)
