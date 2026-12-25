import json,sys
t=json.load(open(sys.argv[1])); r=t['track']
if len(sys.argv)<3: print(r[-1]['t'],r[-1]['x'])
else:
    a=t['analysis']; f,l=r[0]['t'],r[-1]['t']; tm=max(f,a['tmin']); print(max(f,a['t_from']),min(l,a['t_to']),a['xmin_plunge'],tm,[q for q in r if q['t']>=tm-1e-9][0]['x']-.5)
