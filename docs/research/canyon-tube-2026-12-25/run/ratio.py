"""Height of each wave over the low water ahead against the water it stands in, on its way in; crest and low from the runs' own tracks."""
import json,sys,os,numpy as np
R=os.path.dirname(os.path.abspath(__file__)); first=True
for n in ['e14_scout_L11','e16_scout_L11','e18_scout_L11','f22_p1_L11','f22_p2_L12','f22back_p1_L11','f22back_p2_L12','d36_scout_L11','d44_scout_L11']:
    d=f'{R}/runs/{n}'; t=json.load(open(d+'/track.json')); r=t if isinstance(t,list) else next(v for v in t.values() if isinstance(v,list) and v and isinstance(v[0],dict))
    if first: print('fields',list(r[0])); print('example',r[len(r)//2]); first=False
    print(n,len(r),'records'); 
    for q in r[::max(1,len(r)//14)]: print('   ',{k:(round(v,3) if isinstance(v,float) else v) for k,v in q.items() if not isinstance(v,(list,dict))})
