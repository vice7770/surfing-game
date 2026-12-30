import json,os,sys,numpy as np
T=os.environ['TT']+'/runs/'
def load(f):
    L=[json.loads(l) for l in open(T+f+'.jsonl')]; C=L[0]['columns']; W=len(C); M=np.memmap(T+f+'.f32',dtype=np.float32,mode='r'); return {(l['arm'],l['name']):(l,np.array(M[l['at']*W:(l['at']+l['count'])*W]).reshape(-1,W),C) for l in L if l.get('kind')=='ride' and l['count']}
def up(e):
    if e is None: return '?'
    l,a,C=e; j=np.nonzero(a[:,C.index('stick')]<-.3)[0]
    if not len(j): return 'no stick'
    return 'up' if l['fell'] is None else f"{l['fell']-a[j[0],0]:.2f}"
for w in('b1_5','b2_6','m1_4','m2_6'):
    f=T+f'o1-{w}.jsonl'
    if not os.path.exists(f) or '"done"' not in open(f).read()[-200:]: print(w,'not ridden'); continue
    O=load('o1-'+w); J=load('j3-'+w); Z=load('z2-'+w); a,b=O[('today','time L -25/0.5')],Z.get(('today','time L -25/0.5')); same='?' if b is None else (a[0]['fell']==b[0]['fell'],[k for k in b[2] if k in a[2] and len(a[1])==len(b[1]) and not np.array_equal(a[1][:,a[2].index(k)],b[1][:,b[2].index(k)],equal_nan=True)][:5],len(a[1])==len(b[1]))
    print(w,'the same as this evening\'s today:',same)
    for n in(-40,-25,-15): print(f"  {n}: today with the button {up(O.get(('today',f'held L {n} b')))}, without {up(O.get(('today',f'held L {n} n')))} | new with {up(J.get(('glide',f'held L {n} b')))}, without {up(J.get(('glide',f'held L {n} n')))}")
