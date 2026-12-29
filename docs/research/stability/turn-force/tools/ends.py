# ends.py TAG NAMEPART...: for each held turn: what stands at its limit in the last second before the bar is gone, one line a ride
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from lib import *
tag=sys.argv[1]; want=sys.argv[2:]
print('ride | fell after stick | at the fall-1.0,-0.6,-0.3,-0.1: km/h, body, deck, rail, press, load, bar | first at a limit (s before): bite rail>48, edge press>120, knee>.85, grip>.85')
for r in runs(tag):
    if want and not all(w in r.name for w in want): continue
    if not derive(r): continue
    n=r.name.split(); T=float(n[3]); sg=-1 if n[0]!='back' else 1
    end=r.fell if r.fell is not None else r.t[-1]
    i0=at(r,T)
    if i0 is None: continue
    o='%s w%d %-22s fell %s |'%(r.sea,r.wave,r.name,'%.2f'%(end-T) if r.fell is not None else ' no ')
    for d in (1,.6,.3,.1):
        k=at(r,end-d)
        if k is None or k<i0: continue
        o+=' %d/%d/%d/%d/%d/%.1f/%.2f'%(r.vg[k]*3.6,sg*r.bank[k],sg*r.roll[k],sg*r.rail[k],sg*r.cop[k],r.load[k],r.res[k])
    w=slice(i0,len(r.t)); f=[]
    for nm,x in (('bite',abs(r.rail[w])>48),('edge',abs(r.cop[w])>120),('knee',c(r,'knee')[w]>.85),('grip',c(r,'grip')[w]>.85),('red',r.res[w]<.3)):
        if x.any(): f.append('%s %.2f'%(nm,end-r.t[w][np.argmax(x)]))
    print(o,'|',', '.join(f))
