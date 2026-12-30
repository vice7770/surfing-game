# trunks.py FILE: hands that share their first step ride it once: a trunk a first step, every hand a branch from its end (`hand.ts`: from). A branch goes on one step of the ride (1/60 s) later than the whole hand would
import json,sys
f=sys.argv[1]; P=json.load(open(f)); T={}; out=[]
for p in P:
    key=json.dumps([p['steps'][0],p.get('trims')]); t=T.get(key)
    if t is None: t=T[key]=f'trunk {len(T)}'; out.append({'name':t,'steps':[p['steps'][0],{'until':{'t':1}}],'trims':p.get('trims',False),'ends':p['ends']})
    out.append({**p,'from':{'of':t,'step':1},'steps':p['steps'][1:]})
json.dump(out,open(f,'w')); print(f,len(P),'hands,',len(T),'trunks')
