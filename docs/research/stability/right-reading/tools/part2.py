# part2.py <arm> <runs>: rides that win or lose 5 s: what the misreading was from the stand to where the two rides part (5 cm), nose up or down alike
import os,sys,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); arm=sys.argv[1]; runs=sys.argv[2].split(','); sys.argv=['x',os.environ['RUNS'],','.join(runs)]
import clock as C
T={}
for run in runs:
    for d,x,c in C.rides(run): T[(run,d['wave'],d['name'],d['arm'])]=(d,x)
f8=lambda f:8.0 if f is None else min(8.0,f); won=lost=0
for k in sorted(k for k in T if k[3]=='today'):
    d,x=T[k]; d2,y=T[(*k[:3],arm)]; a,b=f8(d['fell']),f8(d2['fell'])
    if (a>=5)==(b>=5): continue
    won+=b>a; lost+=b<a; n=min(len(x),len(y)); far=np.sqrt(((x[:n,2:5]-y[:n,2:5])**2).sum(1)); p=np.where(far>.05)[0]; i=int(p[0]) if len(p) else n-1; nose,true,read=C.reading(x,c); er=np.degrees(C.wrap(read-true)); s=800*np.abs(np.radians(er))/(.13*np.maximum(x[:,c['load']],.2)*716); s=np.where(x[:,c['load']]>.35,s,0); j=int(np.argmax(s[:i+1])); m=min(len(x)-1,int(np.searchsorted(x[:,0],min(a,b)-1e-6)))
    print(f"  {'WON ' if b>a else 'LOST'} {k[0][3:]:12s} w{k[1]} {k[2]:17s} {a:.2f} > {b:.2f} by {(d if a<b else d2)['test']:8s} | apart at {x[i,0]:.2f} s | until then the reading is off by {abs(er[j]):.1f} deg at the most-weighted moment ({x[j,0]:.2f} s: nose {nose[j]:+.0f}, roll {abs(np.degrees(true[j])):.0f}, load {x[j,c['load']]:.1f}), share {s[j]:.2f} | body's pitch off the deck there {np.degrees(x[j,c['pAngle']]-x[j,c['pDeck']]):+.0f}")
print(arm,'won',won,'lost',lost)
