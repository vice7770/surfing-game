"""trace.py: what the pump does when it loses a surfer whom the same wave keeps with R2 left alone after the stick. The nine fresh Big seas, the new rise. Run in the folder that holds the rides."""
import json,collections
from statistics import median
R={}
for n in range(10,19):
    rows={}
    for l in open(f'pulse/B{n}.jsonl'):
        d=json.loads(l)
        if d['kind']=='control': I={c:i for i,c in enumerate(d['cols'])}
        elif d['kind']=='p' and d['style'].endswith('+path'): rows.setdefault((d['wave'],d['style']),[]).append((d['p'],d['r2']))
        elif d['kind']=='end' and d['stand'] is not None and d['style'][0] in 'abc' and d['style'].endswith('+path'):
            t=[x for x in (None if d['fell'] is None else d['fell']-d['stand'], d['lost']) if x is not None]; h=d['style'][:-5]; s,ph=h[1:].split('-')
            R[(n,d['wave']),h[0],float(s),ph]=dict(end=min(t) if t else 99,cause=d['cause'] if t and (d['lost'] is None or (d['fell'] is not None and d['fell']-d['stand']<=d['lost'])) else 'lost the wave',rows=rows.get((d['wave'],d['style']),[]))
def empty(r):
    """the moment from which the bar stays under a tenth until the end"""
    v=[(p[0],p[I['reserve']]) for p,_ in r['rows'] if p[0]<=r['end'] and p[I['reserve']] is not None]; t=None
    for a,b in reversed(v):
        if b>=.1: break
        t=a
    return t
def last(r,t,up):
    """seconds since R2 was last let go (up) or pressed, at t"""
    v=[(p[0],q>0) for p,q in r['rows'] if p[0]<=t+1e-9]; e=[b[0] for a,b in zip(v,v[1:]) if a[1]!=b[1] and b[1]==(not up)]; return t-e[-1] if e else None
twin=[]; 
for (w,b,s,ph),r in R.items():
    if b in 'ab' and ph not in('on','off') and r['end']<s+4 and R[w,'a',s,'off']['end']>=s+4: twin.append((w,b,s,ph,r))
print(len(twin),'pulsed rides down within 4 s of the stick where the same wave and stick keep the surfer with R2 left alone, on',len({t[0] for t in twin}),'waves; causes',dict(collections.Counter(t[4]['cause'] for t in twin)))
T=[(empty(r),s,b,r) for _,b,s,_,r in twin]; T=[t for t in T if t[0] is not None]; print('the bar empties for good',f"{median(t-s for t,s,_,_ in T):.2f} s after the stick in the middle ride ({len(T)} rides); in the first second {sum(t-s<=1 for t,s,_,_ in T)}, in the second {sum(1<t-s<=2 for t,s,_,_ in T)}, later {sum(t-s>2 for t,s,_,_ in T)}")
for b,period,on in(('a',1.3,1.0),('b',1.0,.5)):
    g=[(last(r,t,True),last(r,t,False)) for t,s,c,r in T if c==b]; bins=collections.Counter()
    for up,dn in g:
        k='no change yet' if up is None else ('let go' if dn is None or up<dn else 'pressed')+f" {min(x for x in(up,dn) if x is not None)//.2*.2:.1f} to {min(x for x in(up,dn) if x is not None)//.2*.2+.2:.1f} s before"
        bins[k]+=1
    print(f'beat {b} ({on:.1f} s on, {period-on:.1f} off), {len(g)} rides: the last thing R2 did before the bar emptied:',', '.join(f'{k} {n}' for k,n in sorted(bins.items())))
# the weight on the feet and the lean, second by second after the stick, the twins side by side
print('\nthe same waves and sticks: middle weight on the feet and lean, tenths of a second after the stick: R2 left alone | let go 0.1 s after the stick (a) | the other pulses, all rides still up')
def at(r,t): return next((p for p,_ in r['rows'] if abs(p[0]-t)<=.026 and p[0]<=r['end']),None)
for k in range(0,16):
    out=[]
    for pick in(lambda b,ph: ph=='off',lambda b,ph: b=='a' and ph=='u0.1',lambda b,ph: b in 'ab' and ph not in('on','off','u0.1')):
        v=[at(r,s+k/10) for (w,b,s,ph),r in R.items() if pick(b,ph)]; v=[p for p in v if p]; out.append(f"{median(p[I['load']] for p in v):.2f} {abs(median(abs(p[I['lean']]) for p in v)):4.0f} deg ({len(v)})")
    print(f'   {k/10:.1f} s  '+'  |  '.join(out))
