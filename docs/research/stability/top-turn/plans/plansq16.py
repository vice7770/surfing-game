# q16: q15's hands, and Low held on with the button early, at 40 or 25 below on the climb, and the stick 0.35 or 0.7 s later or never. usage: plansq16.py FOLDER
import json,sys
B=sys.argv[1]; P=json.load(open(B+'/plans/q15.json'))
for a in(40,25):
    for wait in(.35,.7,None):
        go=[{'r2':1,'snap':1,'until':{'t':wait}},{'stick':[-1,0,.1],'r2':1,'snap':1,'until':{'t':1.1}}] if wait else [{'r2':1,'snap':1,'until':{'t':1.6}}]
        P.append({'name':f"early L -{a}/{wait or 'never'} e",'from':{'of':f'trunk L -{a}','step':1},'set':{},'steps':go+[{'stick':0,'snap':0}],'trims':False,'ends':8})
json.dump(P,open(B+'/plans/q16.json','w')); print(len(P))
