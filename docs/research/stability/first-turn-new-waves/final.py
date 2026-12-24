"""final.py: every number the page, the log and the report use, in one file (final.json). Read only. python3 -I final.py"""
import os,sys,json,collections,statistics as st,datetime
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); sys.argv=['x']
from importlib.machinery import SourceFileLoader
L=lambda n:SourceFileLoader(n,H+f'/{n}.py').load_module()
t=L('turnfalls'); e=t.e; c=t.c; k=L('kinds'); c6=L('count6')
P={'4-6':(4,5,6),'1-3':(1,2,3)}; R={p:c.load(s) for p,s in P.items()}; ALL=R['4-6']+R['1-3']; N={}
runs=sorted(f[:3] for f in os.listdir(H+'/out') if f.endswith('.jsonl') and '"kind":"done"' in open(H+'/out/'+f).read()[-400:]); N['runs']=runs; N['complete']=len(runs)==24
W=lambda G:len({(r.run,r.wave) for r in G})
def cnt(T,m,z='MB',s=(0,)): S=[r for r in T if r.m==m and r.start in s and r.run[0] in z]; return [sum(r.early for r in S),len(S)]
def p_(T): return c6.exact([(*cnt(T,'new',z),*cnt(T,'old',z)) for z in 'MB'])
for p,T in (*R.items(),('all',ALL)):
    o,n=cnt(T,'old'),cnt(T,'new'); N[f'owner {p}']={'old':o,'new':n,'times':(n[0]/n[1])/(o[0]/o[1]) if o[0] else None,'chance':p_(T),'M old':cnt(T,'old','M'),'M new':cnt(T,'new','M'),'B old':cnt(T,'old','B'),'B new':cnt(T,'new','B')}
    N[f'three {p}']={'old':cnt(T,'old',s=(0,1,2)),'new':cnt(T,'new',s=(0,1,2))}
    for m in('old','new'):
        E=[r for r in T if r.m==m and r.early]; N[f'kinds {p} {m}']={K:[len(G),W(G)] for K in k.KINDS for G in [[r for r in E if k.kind(r)==K]]}
    for name,lo,hi in(('slow',0,5.5),('rest',5.5,99)):
        S=[r for r in T if r.v0 is not None and lo<=r.v0<hi]; N[f'stand {name} {p}']={'straight early':sum(r.straight is not None and r.straight<3 for r in S),'along early':sum(r.early for r in S),'all':len(S),'waves':W(S)}
own=[r for r in ALL if r.own]
for name,G in(('at speed',[r for r in own if t.peak(r)<=60]),('turned past',[r for r in own if t.peak(r)>90]),('between',[r for r in own if 60<t.peak(r)<=90])):
    d={'all':[len(G),W(G)],'old':[sum(r.m=='old' for r in G),W([r for r in G if r.m=='old'])],'new':[sum(r.m=='new' for r in G),W([r for r in G if r.m=='new'])],'M':[sum(r.run[0]=='M' for r in G),W([r for r in G if r.run[0]=='M'])],'both signs':sum(t.both(r) for r in G)}
    for key,f in(('v at stick',lambda r:r.at('v',0.9,1.05)),('v before fall',lambda r:t.before(r,'v')),('nose before fall',lambda r:t.before(r,'nose')),('lean before fall',lambda r:abs(t.before(r,'lean')) if t.before(r,'lean') is not None else None),('up',lambda r:r.life),('straight',lambda r:r.straight)):
        V=[f(r) for r in G if f(r) is not None]; d[key]=[round(min(V),1),round(st.median(V),1),round(max(V),1)] if V else None
    for y in('late','less','sole','r2-1+told','crouch','tall'):
        A=[r for r in G if r.arm.get(y) is not None]; S=[r for r in A if r.arm[y]>=r.life+1]; d[y]=[len(S),len(A),W(S),W(A)]
    N[name]=d
for z in 'MB':
    for m in('old','new'):
        F=[r for r in ALL if r.m==m and r.run[0]==z and r.at('v',0.9,1.05) is not None]; up=[r for r in F if not r.early]; T=[r for r in F if t.peak(r)>90]
        N[f'past 90 {z} {m}']=[len(T),len(F),W(T),W(F),sum(r.life<5 for r in T)]; N[f'both signs {z} {m}']=[sum(t.both(r) for r in up),len(up),sum(t.both(r) for r in F),len(F)]
F=[r for r in ALL if r.at('v',0.9,1.05) is not None]
N['past 90, over by 5 s']=[sum(r.life<5 for r in F if t.peak(r)>90),sum(t.peak(r)>90 for r in F),W([r for r in F if t.peak(r)>90])]; N['not past 90, over by 5 s']=[sum(r.life<5 for r in F if t.peak(r)<=90),sum(t.peak(r)<=90 for r in F),W([r for r in F if t.peak(r)<=90])]
for m in('old','new'):
    for name,f in(('under 9',lambda r:r.at('v',0.9,1.05)<9),('from 9',lambda r:r.at('v',0.9,1.05)>=9)):
        F=[r for r in ALL if r.m==m and r.at('v',0.9,1.05) is not None and f(r)]; T=[r for r in F if t.peak(r)>90]; N[f'past 90 {name} {m}']=[len(T),len(F),W(T),W(F)]
for p,T in R.items():
    for m in('old','new'):
        F=[r for r in T if r.m==m and not r.slow and r.run[0]=='B']; E=[r for r in F if e.edge(r)]; N[f'edge B {p} {m}']=[len(E),len(F),e.waves(E),e.waves(F)]
# the slope as near.py reads it (the ten-a-second rows, whole degrees, 0.1 s after the stand): the reading LINE.md's 16 degrees was written for
FS={}
for f in runs:
    for l in open(H+'/out/'+f+'.jsonl'):
        if '"kind":"f"' not in l or '"along"' not in l: continue
        d=json.loads(l)
        if d['style']=='along' and d['tS'] is not None and abs(d['tS']-.1)<.06 and d['slope'] is not None: FS.setdefault((f,d['wave'],d['start']),d['slope'])
sl0=lambda r:FS.get((r.run,r.wave,r.start))
for p,T in (*R.items(),('all',ALL)):
    for m in('old','new'):
        for who,ss in(('owner',(0,)),('three',(0,1,2))):
            S=[r for r in T if r.m==m and r.start in ss and sl0(r) is not None]; fl=[r for r in S if sl0(r)<16]; st_=[r for r in S if sl0(r)>=16]
            N[f'flat {who} {p} {m}']={'flat':len(fl),'all':len(S),'early flat':sum(r.early for r in fl),'early steep':sum(r.early for r in st_),'own flat':sum(r.own for r in fl),'own steep':sum(r.own for r in st_),'straight early flat':sum(r.straight is not None and r.straight<3 for r in fl),'straight early steep':sum(r.straight is not None and r.straight<3 for r in st_),'waves flat':W(fl),'waves':W(S)}
for p,ss in P.items():
    B=[]
    for f in runs:
        if int(f[1]) not in ss: continue
        for l in open(H+'/out/'+f+'.jsonl'):
            d=json.loads(l) if '"kind":"end"' in l else None
            if d and d['style']=='straight' and d['stand'] is not None and d['cueSlope'] is not None: B.append((d['cueSlope'],min(d['fell']-d['stand'] if d['fell'] is not None else 99,d['lost'] if d['lost'] is not None else 99)))
    N[f'cue {p}']=[sum(u<3 for q,u in B if q<14),sum(q<14 for q,u in B),sum(u<3 for q,u in B if q>=14),sum(q>=14 for q,u in B)]
N['time']=datetime.datetime.now(datetime.timezone.utc).strftime('%H:%M')
json.dump(N,open(H+'/final.json','w'),indent=1)
if __name__=='__main__':
    for a,b in N.items(): print(a,'|',json.dumps(b))
