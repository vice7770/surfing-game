"""My ride `turn` against the stored ride of the same hands, row by row."""
import json,sys
import numpy as np
mine,stored=sys.argv[1:3]; S={}
for l in open(stored):
    d=json.loads(l)
    if d.get('kind')=='ride' and d['name']=='turn off 0.1 0.85 0.5 0 free': S[d['wave']]=d
for l in open(mine):
    if not l.endswith('\n'): break
    d=json.loads(l)
    if d['kind']!='ride' or d['name']!='turn' or d['wave'] not in S: continue
    f=lambda x:np.array([[np.nan if v is None else v for v in r[:12]] for r in x['rows']],float)
    a,b=f(d),f(S[d['wave']]); a=a[np.isin(np.round(a[:,0],3),np.round(b[:,0],3))]; n=min(len(a),len(b)); e=np.abs(a[:n,2:12]-b[:n,2:12]).max(1); i=np.flatnonzero(e>1e-3)
    print(d['wave'],'stand',d['stand'],S[d['wave']]['stand'],'rows',n,'largest difference %.5f'%e.max(),'first row over 0.001:',None if len(i)==0 else round(a[i[0],0]-d['stand'],2))
