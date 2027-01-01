"""Who takes and who gives the speed over the water along a low turn (README, "Where the speed goes"): reads `top.ts`'s rides alone with J.path (do 'arrive').
usage: spent.py <run.jsonl ...>   J a kg of surfer and board: d(w^2/2) = hull (rub, press) + fins and rails + body in the water + height + wave + what is left over. "Slope": 6 deg or more under the board. "Good": upright, 5.3 m/s or more, 14 to 42 deg below the crest's line, the crest 4.5 m behind."""
import json,re,sys
import numpy as np
D=[]
for f in sys.argv[1:]:
    for d in map(json.loads,filter(str.strip,open(f))):
        if d['kind']!='arrival' or not d.get('path'): continue
        w,_,b,st,dur=d['name'].split('|')[:5]; p=np.array([[np.nan if x is None else x for x in q] for q in d['path']],float); up=abs(d['deck'])<=30 and abs(d['body'])<=40 and (d['fell'] is None or d['fell']>d['t']+.15)
        D.append(dict(n=d['name'],w=w,b=float(b[1:]),dur=float(dur),st=st,p=p,up=up,t=d['t'],above=d['above'],through=d['through'],good=up and -42<=d['above']<-14 and d['through']>=5.3))
PARTS=('slope, no stick','slope, stick','flat, stick','flat, no stick')
def parts(d):
    """[rub, press, fins and rails, body, height, water rising, water ahead, left over, all, seconds] of each part of the way to 4.5 m."""
    p=d['p']; out={k:np.zeros(10) for k in PARTS}
    for i in range(1,len(p)):
        if p[i,0]>d['t']+.05: break
        m=(p[i,0]+p[i-1,0])/2; k=('slope' if (p[i,9]+p[i-1,9])/2>=6 else 'flat')+(', stick' if d['b']<=m<d['b']+d['dur'] else ', no stick'); out[k][:9]+=p[i,10:19]-p[i-1,10:19]; out[k][9]+=p[i,0]-p[i-1,0]
    return out
at=lambda d,t,k: float(np.interp(t,d['p'][:,0],d['p'][:,k]))
line=lambda k,X: print(f'    {k:16s} {X[9]:+.2f} s | hull {X[0]+X[1]:+.1f} (rub {X[0]:+.1f} press {X[1]:+.1f}) fins and rails {X[2]:+.1f} body {X[3]:+.1f} | height {X[4]:+.1f} wave {X[5]+X[6]:+.1f} | all {X[8]:+.1f}')
G={'good':[d for d in D if d['good']],'pointed, slow':[d for d in D if d['up'] and -42<=d['above']<-14 and d['through']<5.3],'too far up':[d for d in D if d['up'] and d['above']>=-14],'too far down':[d for d in D if d['up'] and d['above']<-42]}
print(len(D),'low turns arrive;',{k:len(v) for k,v in G.items()},'| left over, the most of any ride',round(max(abs(sum(parts(d)[k][7] for k in PARTS)) for d in D),2),'J a kg')
for nm,L in G.items():
    if not L: continue
    print(f"{nm} {len(L)}: speed at the stand {np.median([at(d,.05,1) for d in L]):.1f}, most {np.median([np.nanmax(d['p'][d['p'][:,0]<=d['t'],1]) for d in L]):.1f}, at 4.5 m {np.median([d['through'] for d in L]):.1f}; furthest in front of the crest {np.median([np.nanmax(np.abs(d['p'][d['p'][:,0]<=d['t'],6])) for d in L]):.1f} m")
    for k in PARTS: line(k,np.array([parts(d)[k] for d in L]).mean(0))
acc=[];wt=[]
for w in sorted({d['w'] for d in D}):
    g=[d for d in D if d['w']==w and d['good']]; s=[d for d in D if d['w']==w and d['up'] and not d['good']]
    if g and s: f=lambda L: np.array([[parts(d)[k] for k in PARTS] for d in L]).mean(0); acc.append(f(g)-f(s)); wt.append(len(g)*len(s)/(len(g)+len(s)))
if acc: print('good less the other upright ones of the same wave'); m=np.average(acc,axis=0,weights=wt); [line(k,x) for k,x in zip((*PARTS,'all together'),(*m,m.sum(0)))]
