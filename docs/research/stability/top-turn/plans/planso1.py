# o1: ordinary riding: a first turn toward the wave, the stick thrown straight over at T, held 0.8 s, then let go or thrown back again. The change of side at the foot of the wave, as any player makes it.
import json,sys
B=sys.argv[1]; P=[]
for st,a0 in (('r2',.2),('l2',.1),('tall',0)):
    for full in (.75,1):
        for T in (1.2,1.7,2.3,3.0):
            for again in (0,1):
                low={} if st=='tall' else {st:[1,a0,.1]}
                P.append({'name':f'{st} {full} {T} {"back" if again else "once"}','steps':[{**low,'stick':[full,.3,.1],'until':{'since':T}},{'stick':-full,'until':{'t':.8}},{'stick':full if again else 0,'until':{'t':.8}},{'stick':0}],'trims':True,'ends':7})
json.dump(P,open(B+'/plans/o1.json','w')); print(len(P))
