"""rawgroups.py <run folder> [more folders]: the rides of a stability run that is still going, read from its raw summaries against the accepted baseline (full). Big, Medium, Practice by seed."""
import json,glob,os,collections,sys
B={x['id']:x for x in json.load(open('wt/water-picture/docs/research/stability/baseline-full.json'))} if isinstance(json.load(open('wt/water-picture/docs/research/stability/baseline-full.json')),list) else None
if B is None:
    J=json.load(open('wt/water-picture/docs/research/stability/baseline-full.json')); R=J.get('rides') or J.get('rows') or J
    B={x['id']:x for x in R} if isinstance(R,list) else {k:dict(v,id=k) for k,v in R.items()}
for run in sys.argv[1:]:
    seen={}
    for p in sorted(glob.glob(run+'/*_s*.jsonl')):
        g,s=os.path.basename(p)[:-6].split('_s'); done=False
        if g not in ('big','med','prac') or not s.isdigit(): continue
        for l in open(p):
            if '"summary"' not in l and '"done"' not in l: continue
            d=json.loads(l)
            if d['kind']=='done': done=True
            if d['kind']!='summary' or d.get('stand') is None: continue
            pre={'big':'big','med':'medium','prac':'practice'}[g]
            k=next((k for k in (f"{q}:s{s}:w{d['wave']}:{d['script']}" for q in (pre,g,'med','prac')) if k in B),None)
            if k: seen[k]=d
    up=lambda x:x is None; lost=[];won=[];T=collections.Counter()
    for k,d in seen.items():
        b=B[k]; now=d['fellAfterStand']; T[b['group']]+=1
        if not b['fell'] and now is not None and now<=b['exposure']+1e-6: lost.append((k,now,d['cause']))
        if b['fell'] and (now is None or now>max(8.0,b['fellAt'])): won.append(k)
    late=[(k,B[k]['fellAt'],seen[k]['fellAfterStand'],seen[k]['cause']) for k in seen if B[k]['fell'] and seen[k]['fellAfterStand'] is not None and seen[k]['cause']=='balance' and seen[k]['fellAfterStand']<=B[k]['fellAt']-0.25]
    bal=lambda f:sum(f(k) for k in seen)
    print(run,dict(T),'| falls the report calls balance',bal(lambda k:B[k]['fell'] and B[k]['cause']=='balance'),'->',bal(lambda k:seen[k]['fellAfterStand'] is not None and seen[k]['cause']=='balance'))
    print('  lasted before, fall now:',lost); print('  fell before, last now:',len(won)); print('  a balance fall 0.25 s or more sooner:',late)
