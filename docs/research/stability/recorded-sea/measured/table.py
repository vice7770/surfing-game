"""table.py <seas> <label=root/arm>…: one README row an arm: rides on waves that had him, up at 8 s / before 2 s / balance [+after 100 deg] / out of speed, turn after 1.5 s (1 s turns) and 2 s (2 s turns), lowest bar."""
import sys,os,collections,statistics as st
T = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools')
sys.path.insert(0,T); sys.dont_write_bytecode=True
from rides import load
def wrap(a): return (a+180)%360-180
seas=[int(s) for s in sys.argv[1].split(',')]
for p in sys.argv[2:]:
    lab,p=p.split('=',1); n=collections.Counter(); tot=0; turn={'T1':[], 'T2':[]}; low=[]; sec=0
    for g in ('T1','T2','C'):
        X=load(os.path.dirname(p),os.path.basename(p),seas,(g,))
        for k,x in X.items():
            if len(x.v)<37 or x.v[36]<4.5: n['never']+=1; continue
            tot+=1; sec+=len(x.v)/60; c=x.cl
            s0=next((i for i,s in enumerate(x.st) if abs(s)>0.5),None)
            if s0 is None: n[c]+=1; continue
            if c=='balance' and max(abs(wrap(h-x.h[s0])) for h in x.h[s0:])>=100: c='after100'
            n[c]+=1
            if g in turn:
                sg=1 if x.st[s0]>0 else -1; at=90 if g=='T1' else 120; i=s0+at
                if i<len(x.h): turn[g].append(abs(wrap(x.h[i]-x.h[s0])))
                low.append(min(x.q[s0:s0+120]) if hasattr(x,'q') else float('nan'))
    m=lambda v: f'{st.median(v):.0f}' if v else '-'
    print(f"| {lab} | {tot} | {n['lasting']} / {n['take-off']} / {n['balance']}{' [+%d]'%n['after100'] if n['after100'] else ''} / {n['stall']} | {sec/max(1,tot):.1f} s | {m(turn['T1'])}° | {m(turn['T2'])}° | {st.median(low):.2f} |")
