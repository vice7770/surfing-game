"""fcerr.py <rows>: the forecast's mistakes in the rides: size, how long a mistake lasts, and what is left if the last known mistake (0.1 s old) is taken off."""
import json,sys,math,statistics as st
D=180/math.pi
names=['roll','rollrate','lean','leanrate','turn','slide','twist','trunk']; U=[D]*8
rides={}
for f in sys.argv[1:]:
    for l in open(f):
        if '"kind":"true"' not in l: continue
        d=json.loads(l); rides.setdefault((f,d['script'],d['wave']),[]).append(d)
def rms(a): return math.sqrt(sum(x*x for x in a)/max(1,len(a)))
def med(a): return st.median([abs(x) for x in a]) if a else float('nan')
print(sum(len(r) for r in rides.values()),'ticks',len(rides),'rides')
for lo,hi in ((1.3,1.8),(1.8,2.3),(2.3,3.3),(3.3,17)):
    print(f'== t {lo}..{hi} (stick at 1.8)')
    for i in range(8):
        e=[];c6=[];c12=[];left={a:[] for a in (0,.5,1)};lp=[]
        for k,r in rides.items():
            er=[(d['xh'][i]-d['x'][i])*U[i] for d in r]; m=0
            for n,d in enumerate(r):
                if n>=6: m+=(er[n-6]-m)/6      # low-passed over 0.1 s, of what is known now
                if not (lo<=d['t']<hi) or n<12: continue
                e.append(er[n]); c6.append(er[n-6]); c12.append(er[n-12]); lp.append(er[n]-m)
                for a in left: left[a].append(er[n]-a*er[n-6])
        if len(e)<10: continue
        cov=lambda a,b: sum(x*y for x,y in zip(a,b))/math.sqrt(sum(x*x for x in a)*sum(y*y for y in b))
        print(f'{names[i]:9s} size {med(e):6.2f} rms {rms(e):6.2f} | alike 0.1 s later {cov(e,c6):5.2f}, 0.2 s {cov(e,c12):5.2f} | left with the last mistake taken off: half {med(left[.5]):6.2f} rms {rms(left[.5]):6.2f}, all {med(left[1]):6.2f} rms {rms(left[1]):6.2f}, smoothed {med(lp):6.2f} rms {rms(lp):6.2f}')
