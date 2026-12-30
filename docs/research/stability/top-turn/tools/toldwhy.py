# toldwhy.py TAG WORD … : what the body and the board do from the throw on, middle of the thrown hands that are still up, by share told
import sys,os; tag,words=sys.argv[1],sys.argv[2:]; sys.path.insert(0,'.'); sys.argv=['x','x']
src=open('kicks.py').read().split("if a[1]=='arms'")[0]; exec(src)
WS=[tuple(w.split(':')) for w in os.environ.get('WS','b1:5,b2:6,m1:4,m2:6').split(',')]; R=[r for r in runs(tag,sorted({s for s,_ in WS})) if (r.sea,str(r.wave)) in WS and r.name.split()[0] in ('time','nose')]; AT=[-.3,-.1,0,.1,.2,.3,.4,.5,.6,.8]
print('s from the throw',AT)
for w in words:
    G={k:[[] for _ in AT] for k in ('lean','rail','load','round','back','km/h','twist','up')}; n=0
    for r in R:
        if not r.name.endswith(' '+w): continue
        d=more(look(r),r)
        if not d['thrown']: continue
        n+=1; i=int(np.searchsorted(r.t,d['over']-1e-3)); e=len(r.t) if r.fell is None else int(np.searchsorted(r.t,r.fell-1e-3)); b=r.c('bank'); side=np.sign(-b[max(0,i-20)]) or 1
        for j,s in enumerate(AT):
            k=i+int(round(s*60))
            if 0<=k<e:
                for q,v in (('lean',b[k]*side),('rail',r.c('rail')[k]*side),('load',r.c('load')[k]),('round',r.round[k]-r.round[i]),('back',0),('km/h',3.6*np.linalg.norm([r.c('v'+z)[k] for z in 'xyz'])),('twist',r.c('twist')[k]*side)): G[q][j].append(float(v))
                G['up'][j].append(1)
    print(w,n,'thrown'); [print('  ',q.ljust(6),' '.join(f'{(len(v) if q=="up" else mid(v)):7.2f}' if v else '      -' for v in G[q])) for q in ('lean','rail','twist','load','round','km/h','up')]
