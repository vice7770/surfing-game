# s1: the Snap thrown out of the first low turn with the nose near 25 (where most came round) and near 15 below (the film's moment): Snap as it ships; with the quick way over, which the game's own switch leaves out under Snap; its legs left long; its weight on the tail halved with it; the rhythm of the legs: long until the nose is highest, then bent to Crouch's or to Compress's depth
import json,sys
B=sys.argv[1]; P=[]
SET={'today':{},'roll':{'roll':1},'legs':{'snapDepth':0},'legs+press':{'snapDepth':0,'press':.35},'rhythm-crouch':{'rhythm':.65},'rhythm-compress':{'rhythm':1}}
for k,leg,full,a in (('R.1','r2',.75,.1),('L.1','l2',.75,.1),('L.5','l2',1,.5),('R1.3','r2',1,.3)):
    for n in (-25,-15):
        for w,g in SET.items():
            P.append({'name':f'{k} {n} {w}','set':g,'steps':[{leg:[1,.1 if leg=='l2' else 0,.1],'stick':[full,a,.1],'until':{'round':n,'since':5.5}},{'stick':[-1,0,.1],'snap':1,'l2':0,'r2':0,'until':{'t':1.2}},{'stick':0,'snap':0}],'trims':False,'ends':7.5})
json.dump(P,open(B+'/plans/s1.json','w')); print(len(P))
