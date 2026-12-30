# press.py: reads the stored rides of one run, for far.py and split.py
import os,json,numpy as np
R=os.environ['RUNS'].rstrip('/')+'/'
def load(run):
    L=[json.loads(l) for l in open(R+run+'.jsonl')]; C=L[0]['columns']; c={k:i for i,k in enumerate(C)}; m=np.memmap(R+run+'.f32',dtype=np.float32,mode='r').reshape(-1,len(C))
    for d in L:
        if d['kind']=='ride' and d['count']>0: yield d,np.array(m[d['at']:d['at']+d['count']],float),c
