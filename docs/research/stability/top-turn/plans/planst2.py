# t2: where the speed goes: the throw that comes round (nose 25 to 15 below), with what else a hand can do at that moment: the stance kept, let go, the other stance, the weight forward, both
import json,sys
B=sys.argv[1]; P=[]
WITH={'kept':{},'letgo':{'l2':[0,0,.05],'r2':[0,0,.05]},'fwd5':{'trim':[.5,0,.1]},'fwd10':{'trim':[1,0,.1]},'letgo-fwd':{'l2':[0,0,.05],'r2':[0,0,.05],'trim':[1,0,.1]},'letgo-later':'later','back5':{'trim':[-.5,0,.1]}}
for k,leg,full,a,a0 in (('L','l2',.75,.3,.1),('R','r2',.75,.1,0)):
    for n in (-25,-20,-15):
        for w,g in WITH.items():
            low={leg:[1,a0,.1],'stick':[full,a,.1],'until':{'round':n,'since':5.5}}
            if g=='later': go=[{'stick':[-1,0,.1],'until':{'t':.35}},{'l2':[0,0,.05],'r2':[0,0,.05],'until':{'t':.85}}]
            else: go=[{'stick':[-1,0,.1],**g,'until':{'t':1.2}}]
            P.append({'name':f'{k} {n} {w}','steps':[low]+go+[{'stick':0,'trim':0}],'trims':False,'ends':7.5})
json.dump(P,open(B+'/plans/t2.json','w')); print(len(P))
