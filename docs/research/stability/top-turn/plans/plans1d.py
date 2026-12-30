# who comes to the steep wall: one ordinary first turn, along with the wave, a second low turn let go again, and then nothing: the state on the way to the wall
import json,sys
B=sys.argv[1]; P=[]
for go in (0,1.2):
    for let in (-60,-45):
        n=f'first {go} {let}'
        P.append({'name':n,'steps':[{'r2':[1,0,.1],'until':{'t':max(.02,go)}},{'stick':[1,0,.1],'until':{'round':let,'most':4}},{'stick':0,'until':{'t':12}},{'stick':0}],'trims':go>0,'ends':12.5})
        for t2 in (5.0,5.7,6.4,7.1,7.8):
            for let2 in (-50,-20):
                P.append({'name':f'{n} {t2} {let2}','from':{'of':n,'step':2},'steps':[{'until':{'since':t2}},{'stick':1,'r2':0,'l2':[1,0,.2],'until':{'round':let2,'most':3}},{'stick':0,'until':{'t':12}},{'stick':0}],'trims':False,'ends':12.5})
json.dump(P,open(B+'/plans/s1d.json','w')); print(len(P))
