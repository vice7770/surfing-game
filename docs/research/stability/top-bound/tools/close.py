"""A searched plan on the thirteen close rides of the first tables (own, 3 cm, 25 cm, button and throw together 0.07 and 0.03 s sooner and later). usage: close.py <config.json>   (the plan: the best of the config's `out`)"""
import json,os,sys
from importlib.machinery import SourceFileLoader
H=SourceFileLoader('holds',os.path.join(os.path.dirname(os.path.abspath(__file__)),'holds.py')).load_module(); C=H.C; y=json.load(open(C['out']+'.json'))['best']['y']
CLOSE=[dict(s=s) for s in [[0,0],[.03,0],[-.03,0],[0,.03],[0,-.03],[.25,0],[-.25,0],[0,.25],[0,-.25]]]+[dict(s=[0,0],miss=dict(eb=k,et=0)) for k in(-4,-2,2,4)]; v=H.ride([(y,q) for q in CLOSE])
print(H.tell(v),'whole and good, own | 3 cm | 25 cm | sooner | later',' | '.join(f"{sum(1 for d in v[a:b] if d.get('whole'))}/{sum(1 for d in v[a:b] if d.get('good'))} of {b-a}" for a,b in((0,1),(1,5),(5,9),(9,11),(11,13))))
