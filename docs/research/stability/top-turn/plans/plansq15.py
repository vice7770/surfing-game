# q15: q14's 42 hands, and Low held from the stand to the end with the stick thrown as the nose passes 40, 25 or 15 below on the climb: b = the Snap's button with the stick, n = without it, w = with it and the whole way back of the hips on bent legs too (its.bent 1). usage: plansq15.py FOLDER
import json,sys
B=sys.argv[1]; P=json.load(open(B+'/plans/q14.json'))
for a in(40,25,15):
    for w,snap,st in(('b',1,{}),('n',0,{}),('w',1,{'its':{'bent':1}})):
        P.append({'name':f'held L -{a} {w}','from':{'of':f'trunk L -{a}','step':1},'set':st,'steps':[{'stick':[-1,0,.1],'r2':1,'snap':snap,'until':{'t':1.6}},{'stick':0,'snap':0}],'trims':False,'ends':8})
json.dump(P,open(B+'/plans/q15.json','w')); print(len(P))
