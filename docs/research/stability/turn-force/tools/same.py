# same.py TAG [low|back]: at the same lean of the body, which stance pulls harder; and what each lean costs in speed (against the straight ride of the same stance on the same wave)
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from lib import *
tag=sys.argv[1]; kind=sys.argv[2] if len(sys.argv)>2 else 'low'; sg=-1 if kind=='low' else 1
R=[r for r in runs(tag) if derive(r)]
P=defaultdict(lambda: defaultdict(lambda: defaultdict(list)))
for r in R:
    n=r.name.split()
    if n[0]!=kind or n[1] not in('tall','crouch','compress'): continue
    T=float(n[3]); st=sg*np.where(kind=='low',-1,-1)*0+abs(c(r,'stick')); b=sg*r.bank; d=np.gradient(b)*60; v=c(r,'through')
    ok=(st>0.45)&(r.t>T+.3)&np.isfinite(r.pull)&(abs(d)<25)&(r.res>.05)
    k='Big' if r.sea[0]=='b' else 'Medium'
    dv=np.full(len(r.t),np.nan); dv[9:-9]=(r.vg[18:]-r.vg[:-18])/.3
    for lo in range(15,60,5):
        m=ok&(b>=lo)&(b<lo+5)
        if m.sum()<4: continue
        P[(k,lo)][n[1]][(r.sea,r.wave)].append([np.median(x[m]) for x in (sg*r.pull,sg*r.force,sg*r.cop,r.load,v,sg*r.roll,dv,r.vg)])
print('body lean | stance: waves/ticks groups, pull g, force line, press mm, load, m/s through, deck, speed change m/s each s')
for k in sorted(P,key=lambda q:(q[0]!='Medium',q[1])):
    for s in ('tall','crouch','compress'):
        W=P[k].get(s)
        if not W: continue
        m=[S.median(S.median(x[i] for x in w) for w in W.values()) for i in range(8)]
        print('%-6s %d-%d %-9s %2d waves %3d | %.2f g  force %.0f  press %.0f  load %.2f  %.1f m/s  deck %.0f  dv %.1f'%(k[0],k[1],k[1]+5,s,len(W),sum(map(len,W.values())),*m[:7]))
