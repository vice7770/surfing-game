# q13: the form of q11 that brings the quick turns (folded with the stick, the feet at 0.35 of the weight from upright to 30 over, 0.38 m deep at most, hips 0.24 m back): n = the count's 18 hands thrown by the nose, on the two waves where q11 has the 24 thrown by the clock; a = all 42. usage: plansq13.py FOLDER
import json,sys
B=sys.argv[1]; Z=json.load(open(B+'/plans/z2.json')); S={'lightOver':[0,30,.35,.38],'its':{'back':.24}}
for n,own in (('q13n',lambda p: p['name'].startswith('nose')),('q13a',lambda p: True)):
    P=[p for p in Z if not p.get('from')]+[{**p,'name':f"{p['name']} b24l3",'set':S} for p in Z if p.get('from') and own(p)]; json.dump(P,open(f'{B}/plans/{n}.json','w')); print(n,len(P))
