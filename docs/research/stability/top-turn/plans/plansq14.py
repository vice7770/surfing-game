# q14: the count's 42 hands as they are, under a name of their own (`lt`), to ride `snapMove=light` as it is in the code. usage: plansq14.py FOLDER
import json,sys
B=sys.argv[1]; Z=json.load(open(B+'/plans/z2.json')); P=[p if not p.get('from') else {**p,'name':p['name']+' lt'} for p in Z]
json.dump(P,open(B+'/plans/q14.json','w')); print(len(P))
