from class21 import *
X=rides('next11.pickle','score2-next11.jsonl','score3-next11.jsonl',newgame); COLS,R,W=load('next11.pickle'); D=[r for r in X if r['T'] is not None]; S2=scores('score2-next11.jsonl')
P=lambda r:R[r['key']]['p']
def at(r,t):
    p=P(r); i=round(t*20)
    while i>0 and i not in p: i-=1
    return p.get(i)
print('the eight others: lean 0.9, 0.6, 0.3 s before the end; stick; nose; through; slope')
for r in D:
    if r['cls']=='other': print('  ',r['key'],'%.2f'%r['T'],[(round(at(r,r['T']-b)[7]),at(r,r['T']-b)[25],round(at(r,r['T']-b)[3]),round(at(r,r['T']-b)[2],1),round(at(r,r['T']-b)[C['slopeBeach']])) for b in(.9,.6,.3)])
# the rule on rides that live on
n=bad=long=0
for r in X:
    v=S2[r['key']]['v']; T=r['T'] if r['T'] is not None else 9
    run=0; any_=False; best=0
    for a,k,s,m in v:
        if a<.2 or T-a<2 or (r['T'] is None and a>3.1): continue
        n+=1; no=k>=8 and s/k<.2
        bad+=no; run=run+1 if no else 0; best=max(best,run)
    long+=best>=5
print(f'moments at which the surfer was up 2 s later: {n}, called lost {bad} ({100*bad/n:.2f} %); rides called lost for a quarter of a second or more and up 2 s later: {long} of {len(X)}')
# the turn against going straight, same wave, same time
print('\nspeed over the ground, turned less straight on the same wave, at 1.0 1.5 2.0 2.5 3.0 s after the stand, sticks at 0.2 s')
for z in 'BM':
    out=[]
    for t in(1,1.5,2,2.5,3):
        d=collections.defaultdict(list)
        for r in X:
            if r['size']!=z or r['at']>.3 or (r['T'] is not None and r['T']<t+.2): continue
            s=R.get((*r['wave'],'straight')); i=round(t*20)
            if s and i in s['p'] and (life(s['end']) or 9)>t+.2 and i in P(r): d[r['wave']].append(P(r)[i][1]-s['p'][i][1])
        out.append('%+.1f (%d waves)'%(med([med(v) for v in d.values()]),len(d)))
    print('  ',z,' '.join(out))
# where the speed went: to nose 47, and after it
for z in 'BM':
    for c in('slow','white','first turn',None):
        q=[r for r in X if r['size']==z and (r['T'] is None if c is None else r['T'] is not None and r['cls']==c)]; a=[];b=[];ta=[];tb=[];ea=[];eb=[]
        for r in q:
            p=[P(r)[i] for i in sorted(P(r)) if .1<=i/20<=(r['tl'] if r['T'] is not None else 4.5)]
            if not p: continue
            t47=next((x[0] for x in p if x[0]>=r['at'] and x[3]>=47),None)
            if t47 is None: continue
            top=max((x for x in p if x[0]<=t47),key=lambda x:x[1]); m=next(x for x in p if x[0]==t47); a.append(top[1]-m[1]); ta.append(t47-top[0]); b.append(m[1]-p[-1][1]); tb.append(p[-1][0]-t47)
        if len(a)>4: print(z,c or 'still up',len(a),'| from the fastest moment to nose 47: %.1f m/s in %.2f s | from there to the loss (or 4.5 s): %.1f in %.2f'%(med(a),med(ta),med(b),med(tb)))
