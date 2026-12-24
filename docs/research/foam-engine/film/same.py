# same.py <log a> <log b>: the same moment in both films: step, solver time, sea's time, the water's own hash, the cameras, the light
import json,sys
def rows(f):
    o={}; light=[]
    for l in open(f):
        if not l.startswith('{'): continue
        r=json.loads(l)
        if 'water' in r and 'solver' in r: o[r['step']]=(r['solver'],r['sea'],r['water'],json.dumps(r['cams'],sort_keys=True))
        if 'light' in r: light.append((r['step'],r['light']))
        if 'failed' in r: print('FAILED',f,r)
    return o,light
a,la=rows(sys.argv[1]); b,lb=rows(sys.argv[2]); print(len(a),len(b),'moments; only in one:',sorted(set(a)^set(b))[:5])
for i,n in enumerate(('solver time','sea time','water','camera')): print(n,'the same in',sum(a[s][i]==b[s][i] for s in a if s in b),'of',len(set(a)&set(b)))
k=sorted(a)[0]; print('first',a[k][:3],b.get(k,())[:3]); print(la,lb)
