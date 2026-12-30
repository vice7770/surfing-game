# each.py TAG [words...]: a line a ride: the state as the stick goes over to the beach's side, the highest nose, the way back, the end
import sys; sys.path.insert(0,sys.path[0]); from lib import *
R=runs(sys.argv[1]); W=sys.argv[2:]
def line(r):
    j=np.nonzero(r.c('stick')<-.05)[0]
    if not len(j): return None
    i=j[0]; n=len(r.t); e=min(n,i+120); s=r.seen; f=lambda i:'%.0f/%.0f f%.2f a%.1f %.1f(%.1f) l%.0f'%(r.round[i],s[i],r.c('face')[i],r.c('ahead')[i],r.c('through')[i],r.vg[i],r.c('bank')[i])
    ok=[k for k in range(i,e) if np.isfinite(s[k]) and r.round[k]>-60]; k1=max(ok,key=lambda k:s[k]) if ok else i
    lv=next((r.t[k]-r.t[k1] for k in range(k1,e) if np.isfinite(s[k]) and s[k]<=0),None); d=next((r.t[k]-r.t[k1] for k in range(k1,e) if np.isfinite(s[k]) and s[k]<=-45),None); lo=min((s[k] for k in range(k1,e) if np.isfinite(s[k])),default=0)
    hi=i+int(np.argmax(r.round[i:e])); return dict(r=r,top=s[k1],lv=lv,d=d,lo=lo,text='%-34s %-5s %2d | over %.2f: %s | most above %.0f | top %.0f seen after %.2f s: %s | level %s, 45 below %s, lowest %.0f | above ends %.0f, quickest back %.0f/s | fell %s %s'%(r.name,r.arm,r.wave,r.t[i],f(i),r.round[hi],s[k1],r.t[k1]-r.t[i],f(k1),'%.2f'%lv if lv is not None else '-','%.2f'%d if d is not None else '-',lo,r.round[e-1],-np.nanmin(r.rate[i:e]) if np.isfinite(r.rate[i:e]).any() else 0,'-' if r.fell is None else '%.2f after the top'%(r.fell-r.t[k1]),r.test))
L=[x for x in (line(r) for r in R if all(w in r.name.split() or w==r.arm for w in W)) if x]
if __name__=='__main__':
    for x in L: print(x['text'])
    print(len(L),'rides; nose 30 up or more',sum(x['top']>=30 for x in L),'; of them to level',sum(x['top']>=30 and x['lv'] is not None for x in L),'; to 45 below',sum(x['top']>=30 and x['d'] is not None for x in L))
