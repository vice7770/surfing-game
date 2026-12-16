"""deciding.py <seas> <label=root/arm>...: Codex's deciding measurement (Q4): at matched early starts (0.2 s, to 60 deg), 0.8 to 1.5 s after the stick: lean, board's roll, how far the path over ground has bent, speed, where he presses, push"""
import json,sys,os,math,statistics as st
def wrap(a): return (a+180)%360-180
seas=sys.argv[1].split(',')
def load(p):
    O={}
    for s in seas:
        f=f'{p}/U/big_s{s}.jsonl'
        if not os.path.exists(f): continue
        for l in open(f):
            if '"ride"' not in l[:20]: continue
            d=json.loads(l)
            if ':surf0.2-60-' in d['script'] and len(d['v'])>36 and d['v'][36]>=4.5: O[(s,d['wave'],d['script'])]=d
    return O
A=[(a.split('=')[0],load(a.split('=')[1])) for a in sys.argv[2:]]
keys=set(A[0][1])
for _,o in A: keys&=set(o)
print(len(keys),'matched starts')
for t in (0.5,0.8,1.0,1.2,1.5,2.0,2.5):
    print(f'{t} s after the stick')
    for lab,o in A:
        R={k:[] for k in ('b','r','course','h','v','cp','ld')}
        for k in keys:
            d=o[k]; s0=next((i for i,x in enumerate(d['st']) if abs(x)>0.5),None)
            if s0 is None: continue
            i=s0+int(t*60); sg=1 if d['st'][s0]>0 else -1
            if i+6>=len(d['h']): continue
            c=lambda j:math.degrees(math.atan2(d['px'][j+6]-d['px'][j-6],d['pz'][j+6]-d['pz'][j-6]))
            R['b'].append(abs(d['b'][i])); R['r'].append(abs(d['r'][i])); R['v'].append(d['v'][i]); R['h'].append(sg*wrap(d['h'][i]-d['h'][s0]))
            c0=c(max(6,s0)); R['course'].append(abs(wrap(c(i)-c0)))
            if 'cp' in d and d['cp'][i] is not None: R['cp'].append(abs(d['cp'][i][0] if isinstance(d['cp'][i],list) else d['cp'][i])); R['ld'].append(d['ld'][i][0] if isinstance(d['ld'][i],list) else d['ld'][i])
        m=lambda v,f='5.1f':format(st.median(v),f) if v else '    -'
        print(f"   {lab:8s} n{len(R['b']):3d} lean {m(R['b'])} roll {m(R['r'])} heading {m(R['h'])} path bent {m(R['course'])} | {m(R['v'])} m/s | presses at {m(R['cp'],'.3f')} push {m(R['ld'],'.2f')}")
