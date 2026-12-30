# The corner with a true arrival: with the wave toward the beach, 2 / 3.5 / 5 m/s slower than its crest, 5 or 7 m/s along it, set down at the foot where the face stands 7 degrees, the nose along the way through the water or 10 more up, lean 0
# or 15 into the low turn. That way the nose points 40 to 55 below along the wave: the low turn is still to be ridden. Hands: the low turn held in Low to the end (hold); let go at one nose and the stick thrown at another, from above, with the
# button from the first on (s-25/0) or without one (n-25/0). usage: plansarrive.py FOLDER TAG t along crest
import json,sys
B,tag,t,along,crest=sys.argv[1],sys.argv[2],*map(float,sys.argv[3:6]); P=[]; low={'stick':[.75,0,.001],'r2':[1,0,.001]}
H={'hold':[{**low,'until':{'t':9}}]}
for p,q in((-25,0),(-15,15),(-15,30),(0,30),(-35,-10)):
    for k in('s','n'):
        if k=='n' and (p,q) not in((-25,0),(-15,30)): continue
        b={'snap':1} if k=='s' else {}
        H[f'{k}{p}/{q}']=[{**low,'until':{'round':p}},{'r2':[0,0,.05],**b,'until':{'round':q,'most':1}},{'stick':[-1,0,.1],'r2':[0,0,.05],**b,'until':{'t':1.1}},{'stick':0,'snap':0}]
for b in(2,3.5,5):
    for v in(5,7):
        for up in(0,10):
            for lean in(0,15):
                for h,steps in H.items(): P.append({'name':f'c{b} a{v} up{up} l{lean} {h}','place':{'t':t,'along':along,'crest':crest,'ahead':0,'round':up,'speed':0,'foot':7,'behind':b,'vx':v,'lean':lean,'legs':.3},'steps':steps,'ends':4})
json.dump(P,open(f'{B}/plans/{tag}.json','w')); print(len(P))
