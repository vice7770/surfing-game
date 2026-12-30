# the top turn out of a SECOND low turn: first turn let go before the board points along the wave, along with the wave coming back, low turn again once the crest is so near, and the stick straight over (no middle) once the nose is so far up the wave
import json,sys
B=sys.argv[1]; P=[]
for let in (-60,-40,-15):
    for near in (9,7,5):
        for st in ('R2','L2'):
            for thr in (20,45):
                for act in ('stick','snap'):
                    on={'r2':[1,0,.2]} if st=='R2' else {'l2':[1,0,.2]}
                    s=[{**({'r2':[1,.2]} if st=='R2' else {'l2':[1,.2]}),'until':{'t':.5}},{'stick':1,'until':{'round':let,'most':4}},{'stick':0,'until':{'near':20,'t':.4}},{'until':{'near':near,'most':5}},
                       {'stick':1,**on,'until':{'round':thr,'most':3}},{'stick':-1,'r2':0,'l2':0,'snap':[1,0,.05] if act=='snap' else 0,'until':{'t':1.0}},{'stick':1,'snap':0,**on,'until':{'t':1.5}},{'stick':0,'r2':0,'l2':0}]
                    P.append({'name':f'{st} {let} {near} {thr} {act}','steps':s,'trims':True,'only':True,'ends':12.5})
json.dump(P,open(B+'/plans/s0e.json','w')); print(len(P))
