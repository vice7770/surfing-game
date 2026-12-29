# step 0 in both games: low turn until the nose, from above, is 40 up the wave; up the face with the stick in the middle until half of its height (0.6 s at most); there the stick goes over, alone or with Snap, for 1.0 s; then the next low turn
import json,sys
B=sys.argv[1]; P=[]
ST={'R2up':dict(l2=0,r2=1),'tall':dict(l2=0,r2=0),'L2up':dict(l2=1,r2=0)}
for st,h in ST.items():
    for low in (.7,1.7,2.7):
        for inp,size,over in (('pad',1,.1),('pad34',.75,.1),('keys',1,.2)):
            for act in ('stick','snap'):
                s=[{'l2':[h['l2'],.2],'r2':[h['r2'],.2],'until':{'t':low}},{'stick':[size,0,over],'until':{'round':40,'most':3.5}},{'stick':[0,0,over],'l2':0,'r2':0,'until':{'face':.5,'t':.6}},
                   {'stick':[-1,0,over],'snap':[1,0,.05] if act=='snap' else 0,'until':{'t':1.0}},{'stick':[size,0,over],'snap':0,'r2':[h['r2'],0,.2],'l2':[h['l2'],0,.2],'until':{'t':1.5}},{'stick':0,'r2':0,'l2':0}]
                P.append({'name':f'{st} {low} {inp} {act}','steps':s,'trims':True,'only':True,'ends':9})
json.dump(P,open(B+'/plans/s0d.json','w')); print(len(P))
