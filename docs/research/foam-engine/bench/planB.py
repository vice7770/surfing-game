# planB.py: from the sea's own track, where a broken crest passes: the surfer is put 2 m before it about every 6.7 s of the 90
import json
R=json.load(open('tracks.json')); P=[]; t=283.5
while t<380:
    e=min(R,key=lambda r:abs(r['sea']-t)); g={}
    if abs(e['sea']-t)<0.5:
        for x,z,h,s in e['o']:
            if -158<=x<=-142 and -100<z<-40: g.setdefault(round(z/5),[]).append((x,z,h))
    g=[v for v in g.values() if len(v)>=5]
    if not g: t+=0.5; continue
    v=max(g,key=lambda v:max(q[2] for q in v)); v.sort(); x,z,h=v[len(v)//2]
    P.append(dict(at=round(e['sea'],2),turn=99,place=dict(x=x,z=round(z+2,1),heading=0,speed=6,phase='standing',followSurface=True),height=h)); t+=6.7
json.dump(P,open('planB.json','w')); print(len(P),'placements',[(p['at'],p['place']['x'],p['place']['z'],p['height']) for p in P])
assert len(P)>=10
