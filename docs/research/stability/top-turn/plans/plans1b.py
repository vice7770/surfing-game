# step 1: a player's ride from the usual start to the steep wall (four ways there, order 28's hands), then clip 17's low turn and top turn with the wave telling when: branches from each trunk
import json,sys
B=sys.argv[1]; P=[]
T=[('E',-60,5.5,'r2',10),('D',-55,6.4,'l2',10),('G',-56,6.38,'l2',-50),('F',-55,6.78,'l2',-40)]
for nm,let,t2,st,let2 in T:
    o={'r2':0,'l2':[1,0,.2]} if st=='l2' else {'r2':1}
    P.append({'name':f'to-{nm}','steps':[{'r2':[1,0,.1],'stick':[1,0,.1],'until':{'round':let,'most':5}},{'stick':0,'until':{'since':t2}},{'stick':1,**o,'until':{'round':let2,'most':3}},{'stick':0,'until':{'near':7,'most':4}},{'until':{'t':3}},{'stick':0}],'trims':False,'ends':12.5})
    for near in (7,6,5,4):
        for off in (.2,.4,.6):
            for thr in (.5,.7,.9):
                for act in ('stick','snap'):
                    s=[{'until':{'near':near,'most':3}},{'stick':1,'r2':[1,0,.1],'l2':0,'until':{'t':min(off,thr)}},{'r2':0,'until':{'t':max(.02,thr-off)}},{'stick':-1,'r2':0,'snap':[1,0,.05] if act=='snap' else 0,'until':{'t':.8}},{'stick':0,'snap':0}]
                    if off>=thr: s[1:3]=[{'stick':1,'r2':[1,0,.1],'l2':0,'until':{'t':thr}}]
                    P.append({'name':f'{nm} {near} {off} {thr} {act}','from':{'of':f'to-{nm}','step':3},'steps':s,'trims':False,'only':True,'ends':12.5})
json.dump(P,open(B+'/plans/s1b.json','w')); print(len(P))
