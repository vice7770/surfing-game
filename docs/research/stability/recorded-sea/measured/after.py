"""after.py <seas> <label=root/arm>...: what the board does after the stick is let go (T1: 1 s stick, T2: 2 s): heading at the release, 0.5, 1, 1.5 and 2 s after it, lean then, and how fast it still turns"""
import json,sys,os,statistics as st
def wrap(a): return (a+180)%360-180
seas=sys.argv[1].split(','); arms=[a.split('=') for a in sys.argv[2:]]
for g,drv in (('T1',('left','right')),('T2',('left','right'))):
    for lab,p in arms:
        R=[]
        for s in seas:
            f=f'{p}/{g}/big_s{s}.jsonl'
            if not os.path.exists(f): continue
            for l in open(f):
                if '"ride"' not in l[:20]: continue
                d=json.loads(l)
                if d['script'].split(':')[-1] not in drv or len(d['v'])<37 or d['v'][36]<4.5: continue
                R.append(d)
        row=[]
        out={t:[] for t in (0,0.5,1,1.5,2)}; lean={t:[] for t in out}; v={t:[] for t in out}
        n=0
        for d in R:
            s0=next((i for i,x in enumerate(d['st']) if abs(x)>0.5),None)
            if s0 is None: continue
            e=next((i for i in range(s0,len(d['st'])) if abs(d['st'][i])<0.05),None)
            if e is None: continue
            k=1 if d['st'][s0]>0 else -1; n+=1
            for t in out:
                i=e+int(t*60)
                if i<len(d['h']): out[t].append(k*wrap(d['h'][i]-d['h'][s0])); lean[t].append(abs(d['b'][i])); v[t].append(d['v'][i])
        print(f"{g} {lab:8s} n{n:3d} | heading at the release and 0.5, 1, 1.5, 2 s on:",' '.join(f'{st.median(out[t]):4.0f}' for t in out),'| lean',' '.join(f'{st.median(lean[t]):3.0f}' for t in lean),'| m/s',' '.join(f'{st.median(v[t]):4.1f}' for t in v),'| left',len(out[2]))
