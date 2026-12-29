# back.py TAG+TAG2 arms seas [least speed through the water at the throw, m/s]: the turn back after the low turn, in rides whose hand throws the stick over ("film compress 1 1.7 fin g0.3"), only where every arm got there: speed at the
# throw, most lean asked and had, pull (best 0.3 s), best 0.96 s, degrees back after 1 and 1.5 s and the most within 2 s, falls within 2 s of the throw; the middle of a wave's rides, then of the waves
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
tags,arms,seas=sys.argv[1].split('+'),sys.argv[2].split(','),sys.argv[3].split(','); slow=float(sys.argv[4]) if len(sys.argv)>4 else 0; D={}
for t in tags:
    for r in runs(t,seas):
        n=r.name.split()
        if n[0]!='film' or n[5]=='g0' or n[4] not in arms or not derive(r): continue
        s=c(r,'stick'); k=np.nonzero(s<-.5)[0]
        if not len(k): continue
        i=k[0]; q=turn(r,r.t[i],1)
        if q is None: continue
        w=[at(r,r.t[i]+x) for x in(1,1.5)]; j=min(len(r.t),i+90)
        # the nose still goes the old way at first: the way back is counted from its furthest
        q['back1']=None if w[0] is None else r.nose[w[0]]-r.nose[i:w[0]].min(); q['back15']=None if w[1] is None else r.nose[w[1]]-r.nose[i:w[1]].min()
        z=r.nose[i:min(len(r.t),i+121)]; q['back2']=(z-np.minimum.accumulate(z)).max()   # the most the nose comes back within 2 s, a ride that ends sooner counts to its end
        q['ask']=c(r,'ask')[i:j].max(); q['had']=r.bank[i:j].max(); q['thr']=c(r,'through')[i]; q['early']=r.fell is not None and r.fell-r.t[i]<2; D[(r.sea,r.wave,n[1],n[3],n[5]),n[4]]=q
K=sorted(k for k in {k[0] for k in D} if all((k,a) in D for a in arms) and min(D[k,a]['thr'] for a in arms)>=slow)
print(f'{" ".join(seas)}: {len(K)} turns back that every arm got to, {len({k[:2] for k in K})} waves\n| | m/s through the water at the throw | lean asked | lean | pull, g | best s | back after 1 s | 1.5 s | most back within 2 s | falls within 2 s |\n|'+'---|'*10)
for a in arms:
    Q=[D[k,a] for k in K]; m=lambda key:bywave(Q,key)[0]
    print(f'| {a} | {m("thr"):.1f} | {m("ask"):.0f} | {m("had"):.0f} | {m("pull"):.2f} | {m("pull1"):.2f} | {m("back1"):.0f} | {m("back15"):.0f} | {m("back2"):.0f} | {sum(q["early"] for q in Q)} |')
