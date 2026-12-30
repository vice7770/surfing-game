# The surfer meets the wall from the open face: set down with a true arrival (plansarrive.py) 1 to 19 m ahead of the wall's steepest place along the crest, so that the low turn is ridden there and the wall comes up beside it. Four hands; and,
# at the place 37 m ahead (27 degrees all along), the hips' spin once upright (`spin`), with the feet light and not. usage: plansarrive2.py FOLDER TAG t
import json,sys
B,tag,t=sys.argv[1],sys.argv[2],float(sys.argv[3]); A={p['name']:p for p in json.load(open(B+'/plans/aw6.json'))}; P=[]
for along in(54,57,60,63,66,69,72):
    for c in('c2','c3.5'):
        for a in('a5','a7'):
            for h in('hold','s-35/-10','s-25/0','n-25/0'):
                p=json.loads(json.dumps(A[f'{c} {a} open l0 {h}'])); p['name']=f'{c} {a} x{along} l0 {h}'; p['place'].update(along=along,crest=-141.5-(along-53)*.08,t=t); P.append(p)
for c in('c2','c3.5'):
    for a in('a5','a7'):
        for h in('s-35/-10','s-25/0','s-15/15'):
            for g,s in(('spin',{'spin':[0,100,.25]}),('late',{'spin':[10,100,.25]}),('light',{'spin':[0,100,.25],'lightOver':[0,30,.15]})):
                p=json.loads(json.dumps(A[f'{c} {a} open l0 {h}'])); p['name']=f'{c} {a} open-{g} l0 {h}'; p['set']=s; P.append(p)
json.dump(P,open(f'{B}/plans/{tag}.json','w')); print(len(P))
