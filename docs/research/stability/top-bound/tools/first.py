"""Button and throw told by the clock or by the wave (README, "The turn that holds"): every found turn's thirteen close rides under each rule. usage: first.py <config.json> <out.json>"""
import json,os,sys
from importlib.machinery import SourceFileLoader
H=SourceFileLoader('holds',os.path.join(os.path.dirname(os.path.abspath(__file__)),'holds.py')).load_module(); C=H.C; names=C['founds']
RULES={'clock, gap':dict(button='clock',throw='gap'),'crest, gap':dict(button='crest',throw='gap'),'crest, pitch':dict(button='crest',throw='pitch'),'crest, crest':dict(button='crest',throw='crest'),'clock, gap, legs low':dict(button='clock',throw='gap',legs='low'),'crest, pitch, legs low':dict(button='crest',throw='pitch',legs='low')}
CLOSE=[dict(s=s) for s in [[0,0],[.03,0],[-.03,0],[0,.03],[0,-.03],[.25,0],[-.25,0],[0,.25],[0,-.25]]]+[dict(s=[0,0],miss=dict(eb=k,et=k)) for k in(-4,-2,2,4)]
KIND=['own']+['3 cm']*4+['25 cm']*4+['sooner']*2+['later']*2; res={}
for r,rule in RULES.items():
    rides=[{**q,'miss':dict(eb=q['miss']['eb'],et=0)} if 'miss' in q and rule['throw']=='gap' else q for q in CLOSE]  # with the gap the throw comes with the button
    for f in names: res.setdefault(r,{})[f]=H.ride([(None,q) for q in rides],found=f,rule=rule)
json.dump(res,open(sys.argv[2],'w'),separators=(',',':'))
print('| told by | '+' | '.join(names)+' | all | own | 3 cm | 25 cm | sooner | later |')
for r in RULES:
    v=[res[r][f] for f in names]; w=[[1 if d.get('whole') else 0 for d in x] for x in v]; g,p=[sum(1 for x in v for d in x if d.get(k)) for k in('good','pass')]
    print(f"| {r} | "+' | '.join(str(sum(x)) for x in w)+f" | {sum(map(sum,w))} good {g} pass {p} of {13*len(names)} | "+' | '.join(f"{sum(x[k] for x in w for k in range(13) if KIND[k]==kind)}/{len(w)*KIND.count(kind)}" for kind in('own','3 cm','25 cm','sooner','later'))+' |')
