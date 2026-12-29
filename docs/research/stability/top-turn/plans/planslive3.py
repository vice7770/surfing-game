# live3: from the first turns that stand in the running sea (Big 2, wave 6), the second low turn held on: which of them come to the wall, and when
import json,sys
B=sys.argv[1]; P=[{'name':'to-s','steps':[{'until':{'since':.016}},{}],'trims':False,'ends':12}]
FIRST={'A':(0,.75,.1),'B':(0,.75,.5),'C':(.2,.75,.3)}
for k,(a0,full,a) in FIRST.items():
    P.append({'name':k,'from':{'of':'to-s','step':1},'steps':[{'r2':[1,a0,.1],'stick':[full,a,.1],'until':{'round':-56,'most':5}},{'stick':0,'until':{'since':5.2}},{}],'trims':False,'ends':12})
    for b in (5.3,5.8,6.3,6.8):
        for full2 in (.75,1):
            for leg in ('L','C'):
                low={'l2':[1,0,.2],'r2':0} if leg=='L' else {'r2':1}
                P.append({'name':f'{k}{leg} {b} {full2}','from':{'of':k,'step':2},'steps':[{'until':{'since':b}},{'stick':[full2,0,.1],**low,'until':{'since':12}}],'trims':False,'ends':10.5})
json.dump(P,open(B+'/plans/live3.json','w')); print(len(P))
