# t3: the owner's coaching clip (clip 57): the stance let go near the end of the low turn with the stick still out (the legs push long), the stick thrown over W s later, in the light moment
import json,sys
B=sys.argv[1]; P=[]
for k,leg,full,a,a0 in (('L','l2',.75,.3,.1),('R','r2',.75,.1,0)):
    for n in (-50,-40,-30,-20):
        for w in (.15,.3,.45):
            P.append({'name':f'{k} {n} {w}','steps':[{leg:[1,a0,.1],'stick':[full,a,.1],'until':{'round':n,'since':5.5}},{'l2':[0,0,.05],'r2':[0,0,.05],'until':{'t':w}},{'stick':[-1,0,.1],'until':{'t':1.2}},{'stick':0}],'trims':False,'ends':7.5})
json.dump(P,open(B+'/plans/t3.json','w')); print(len(P))
