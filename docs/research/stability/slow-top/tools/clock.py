import os,json,sys,numpy as np
R=os.environ['RUNS'].rstrip('/')+'/'
K=['part','felt','through','heading','bank','l15','roll','r15','wroll','asked','aimroll','aimlean','ankle','copx','cx','copz','swing','twist','reserve','load','share']
for a in sys.argv[2:]:
    run,name,*arm=a.split('@')
    L=[json.loads(l) for l in open(R+run+'.jsonl')]; C=L[0]['columns']; c={k:i for i,k in enumerate(C)}; m=np.memmap(R+run+'.f32',dtype=np.float32,mode='r').reshape(-1,len(C))
    d=[d for d in L if d['kind']=='ride' and d['plan']['name']==name and (not arm or d['arm']==arm[0])][0]; x=np.array(m[d['at']:d['at']+d['count']],float)
    print(run,name,d['arm'],'fell',d['fell'],d.get('cause'),d.get('toward')); print('   t  '+' '.join(f'{k[:6]:>6s}' for k in K if k in c))
    e=int((d['fell'] or 3)*60); st=int(sys.argv[1])
    for i in list(range(1,e,st))+[e-1]: print(f"{x[i,0]:5.2f} "+' '.join(f"{x[i,c[k]]*(100 if k in('copx','cx','copz') else 1):6.1f}" if k not in('part','share','reserve','load') else f"{x[i,c[k]]:6.2f}" for k in K if k in c))
