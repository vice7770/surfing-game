# straight again: a first turn along the wave, a turn back, then straight to the beach for 0.3, 1 or 2 s (`straight-again.json`: the trunks by sea and wave; `fast`: the fastest there were), and from there the full stick to either side,
# held 1.1 s or let go after 0.6 s, alone and with the Snap's button at the stick, 0.15 s before and after it. usage: plansstraight.py FOLDER, which gets straight-<sea>-usual.json and straight-<sea>-fast.json
import json,sys,os
T=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'straight-again.json')))
for sea,kinds in T.items():
    for kind,trunks in kinds.items():
        P=[]
        for t in trunks:
            P.append({**t,'ends':99})
            for s in (1,-1):
                for tag,hold in (('',1.1),(' | let go 0.6',.6)):
                    for snap,more in ((None,''),(.2,''),(.05,' -0.15'),(.35,' +0.15')):
                        if more and not tag: continue
                        go={'stick':[s,.2,.1],'until':{'t':round(.2+hold,3)}}; end={'stick':0}
                        if snap is not None: go['snap']=[1,snap,.1]; end['snap']=0
                        P.append({'name':f'{t["name"]} | stick {s:+g} | {"no button" if snap is None else "button"}{tag}{more}','from':{'of':t['name'],'step':4},'steps':[go,end],'ends':t['ends'],'arms':['today'] if snap is None else ['today','throw']})
        json.dump(P,open(f'{sys.argv[1]}/straight-{sea.split(":")[0]}-{kind}.json','w')); print(sea,kind,len(trunks),'trunks',len(P),'plans')
