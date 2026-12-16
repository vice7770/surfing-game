"""heldkinds.py: the kinds of fall and the turns on the straight, held wave, today's balance and B0ta (SEARCH.md section 44)."""
import sys,statistics as st,os,json
sys.dont_write_bytecode=True
src=open(__file__.rsplit('/',1)[0]+'/harm.py').read().split("G=('T1','T2','C')")[0]
av=sys.argv; sys.argv=[av[0]]; exec(src); sys.argv=av
seas=[1,3,5,4]
for gs,nm in ((('T1','T2','C'),'turns and climbs'),(('S',),'straight on')):
    for ra,a,rb,b,t in (('zall','zero','held','zero',"today's balance: today's wave | held wave"),('held','zero','held','B0ta','held wave: today | B0ta'),):
        A,B=load(ra,a,gs,seas),load(rb,b,gs,seas)
        for lab,D in ((ra+'/'+a,A),(rb+'/'+b,B)):
            ks=sorted(D); k=kinds(D,ks); m=st.mean(f(D[x][0]) for x in ks) if ks else 0
            print(f'{nm:17} {lab:12} {len(ks):3} rides on {len({x[1:3] for x in ks})} waves | before 2 s {k[0]} | balance {k[1]} | stall {k[2]} | other {k[3]} | up {k[4]} | mean {m:.2f} s')
for t in (1.0,1.5,2.0):
    for g,nm in (('T1','1 s turn'),('T2','2 s turn')):
        X={k:r for s in seas for k,r in lrides(R+'held','zero',[s],(g,)).items()}; Y={k:r for s in seas for k,r in lrides(R+'held','B0ta',[s],(g,)).items()}
        i=round(60*t); p=[(turned(X[k],i),turned(Y[k],i)) for k in X if k in Y]; p=[(x,y) for x,y in p if x is not None and y is not None]
        print(f'{nm}: heading {t} s after the stick: {st.median([x for x,_ in p]):.1f} -> {st.median([y for _,y in p]):.1f}, pair by pair {st.median([y-x for x,y in p]):+.1f} ({len(p)} pairs)')
