# The stick before the wave lifts the surfer off: true arrivals (plansarrive.py) on the open face (37 m ahead of the wall) and where the wall comes up beside it (13 m ahead), the low turn let go at 50 to 35 below and the stick thrown at 30 to 15
# below, so that the body is over when the feet go light; as built, with the hips' spin from upright on, and with the fold only from upright on. usage: plansarrive3.py FOLDER TAG
import json,sys
B,tag=sys.argv[1:3]; A={p['name']:p for p in json.load(open(B+'/plans/aw6.json'))}; P=[]; low={'stick':[.75,0,.001],'r2':[1,0,.001]}
for where,along,crest in(('open',90,-144.5),('x66',66,-142.5)):
    for c in('c2','c3.5'):
        for a in('a5','a7'):
            for p0,q in((-50,-30),(-45,-22),(-40,-15),(-35,-20)):
                for g,s in(('',{}),('-spin',{'spin':[0,100,.25]}),('-late',{'foldAt':0})):
                    p=json.loads(json.dumps(A[f'{c} {a} open l0 hold'])); p['name']=f'{c} {a} {where}{g} l0 s{p0}/{q}'; p['place'].update(along=along,crest=crest); p['set']=s
                    p['steps']=[{**low,'until':{'round':p0}},{'r2':[0,0,.05],'snap':1,'until':{'round':q,'most':1}},{'stick':[-1,0,.1],'r2':[0,0,.05],'snap':1,'until':{'t':1.1}},{'stick':0,'snap':0}]; P.append(p)
json.dump(P,open(f'{B}/plans/{tag}.json','w')); print(len(P))
