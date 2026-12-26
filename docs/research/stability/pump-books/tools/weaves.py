"""weaves.py <steady> <weave:period s,...> <file>: does steering up and down the face make a pump pay? A weave W is ridden without a pump, with R2 pressed for half of every period at four phases (Wp0 to Wp3, first presses a quarter of a period apart).
For the weave: how far it goes up and down, how the feet's load swings, what it costs against the steady line. For each phase, over whole periods from its first press on, beside the same weave without a press: the legs' work, and the speed past the crest at the same height, the body's own height over the board left out (m/s). Only spans in which both are up; the longest whole number of periods that a wave allows."""
import json,sys
from collections import defaultdict
from statistics import mean,median
base,weaves,f=sys.argv[1],[x.split(':') for x in sys.argv[2].split(',')],sys.argv[3]; R=defaultdict(dict); P=defaultdict(dict); END={}; MB,MR=2.54,73.0; FROM=4.0
for l in open(f):
    d=json.loads(l)
    if d['kind']=='control': J={c:i for i,c in enumerate(d['cols'])}; I={c:i for i,c in enumerate(d['books'])}
    elif d['kind']=='e': R[d['wave'],d['style']][round(d['e'][0]*20)]=d['e']
    elif d['kind']=='p': P[d['wave'],d['style']][round(d['p'][0]*20)]=d['p']
    elif d['kind']=='end' and d['stand'] is not None: t=[x for x in(None if d['fell'] is None else d['fell']-d['stand'],d['lost']) if x is not None]; END[d['wave'],d['style']]=min(t) if t else 10.
waves=sorted({w for w,s in R})
def E(o):
    c=o[I['crest']]; return o[I['kBoard']]+o[I['kBody']]-c*(MB*o[I['vz']]+MR*o[I['bz']])+.5*(MB+MR)*c*c, o[I['height']]-MR*9.81*(o[I['yBody']]-o[I['yBoard']])
legs=lambda o:(o[I['W.board.rider']] or 0)+(o[I['W.body.contact']] or 0)+(o[I['W.body.legDrive']] or 0)
def beside(x,y,a,b):
    'how much faster past the crest at the same height x is at b than y, if both were the same at a'
    if any(k not in r or r[k][I['crest']] is None for r in(x,y) for k in(a,b)): return None
    k0,h0=E(x[a]); k1,h1=E(x[b]); q0,g0=E(y[a]); q1,g1=E(y[b]); m=MB+MR; return (2*max(0,q1+(k1+h1-k0-h0)-(q1+g1-q0-g0))/m)**.5-(2*q1/m)**.5, (legs(x[b])-legs(x[a]))-(legs(y[b])-legs(y[a])), 100*(x[b][I['legs']]-y[b][I['legs']])
for W,T in weaves:
    T=float(T); n=round(T*20); rows=[]; print(f"\n{W}, one period {T} s")
    for w in waves:
        r,s=R.get((w,W),{}),R.get((w,base),{}); p=P.get((w,W),{})
        if not r or not s: continue
        a=round(FROM*20); b=min(END.get((w,W),0),END.get((w,base),0),9.8); N=int((b-FROM-.05)/T); q=[p[k] for k in range(a,a+max(N,1)*n+1) if k in p]
        if not q: continue
        L=sorted(o[J['load']] for o in q if o[J['load']] is not None); ah=[o[J['ahead']] for o in q if o[J['ahead']] is not None]; ln=[o[J['lean']] or 0 for o in q]
        z=beside(r,s,a,a+N*n) if N>=1 else None
        print(f"  wave {w}: up {END.get((w,W),0):.1f} s (steady {END.get((w,base),0):.1f}); {min(ah):.1f} to {max(ah):.1f} m in front of the crest, lean {min(ln):+.0f} to {max(ln):+.0f} deg, load a tenth under {L[len(L)//10]:.2f}, a tenth over {L[9*len(L)//10]:.2f}"+(f"; against the steady line after {N} periods {z[0]:+.2f} m/s" if z else '; falls before one period is over'))
    for i in range(4):
        h=f'{W}p{i}'; got=[]
        for w in waves:
            r,s=R.get((w,h),{}),R.get((w,W),{}); e=min(END.get((w,h),0),END.get((w,W),0),9.8); a=round((FROM+.4*(T/1.6 if W.startswith(('w7','Tw7')) else 1)+i*T/4)*20) if W.startswith(('w7','Tw7')) else round((FROM+T/4+i*T/4)*20); N=int((e-a/20-.05)/T)
            if N<1 or not r or not s: continue
            z=beside(r,s,a,a+N*n)
            if z is None: continue
            seg=[(r[k],r[k+1]) for k in range(a,a+N*n) if k in r and k+1 in r]; dn=[(q[I['legs']]-o[I['legs']],(o[I['load']]+q[I['load']])/2) for o,q in seg if o[I['load']] is not None and q[I['load']] is not None]; bend=[(-d,l) for d,l in dn if d<0]; stretch=[(d,l) for d,l in dn if d>0]; wm=lambda x:sum(d*l for d,l in x)/sum(d for d,l in x) if x else float('nan')
            got.append((w,N,z[0],z[1]/N,z[2],wm(bend),wm(stretch),END[w,h]-END[w,W],a/20))
        if got: print(f"  first press at {got[0][8]:.2f} s: "+'; '.join(f"wave {g[0]} after {g[1]} periods {g[2]:+.2f} m/s, legs {g[3]:+.0f} J a period, load bending {g[5]:.2f} stretching {g[6]:.2f}, up {g[7]:+.1f} s" for g in got)+f" | mean {mean(g[2] for g in got):+.2f} m/s")
        else: print(f"  first press p{i}: nobody rides a whole period")
