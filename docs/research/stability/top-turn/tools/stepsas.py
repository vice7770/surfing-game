# stepsas.py OUT NAME.steps.json… : scout rides in the bench's form (OUT.jsonl, OUT.f32), for the same readers
import json,sys,os,numpy as np
o=sys.argv[1]; at=0; out=[]; F=[]
for f in sys.argv[2:]:
    q=json.load(open(f)); A=np.array(q['rows'],float).astype(np.float32); r=json.load(open(f.replace('.steps.','.ride.')))
    if not out: out.append({'kind':'sea','columns':q['columns']})
    out.append({'kind':'ride','name':os.path.basename(f)[:-11],'fell':None if r.get('fell') is None else r['fell']-r['stand'],'test':r.get('cause'),'at':at,'count':len(A)}); at+=len(A); F.append(A)
open(o+'.jsonl','w').write('\n'.join(map(json.dumps,out))); np.concatenate(F).tofile(o+'.f32')
