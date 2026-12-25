"""load20.py: the first seconds of every first turn on today's waves, out of the stored rides, into one pickle a size (rows at 0, 0.05, 0.1 ... s after the stand)."""
import json,glob,os,pickle,sys
T=os.environ['RIDES']+'/'
UPTO=3.2
def hands(folder,name):
    """which hands to take from a folder, under which name"""
    if folder in('m1','out15'):            # the rise before (gentle); their `+path` is an older form: not taken
        return None if '+' in name else name
    if folder=='new15': return name if name.endswith('+path') else None
    if folder=='out':
        return {'none-0.2':'none-0.2','none-0.5':'none-0.5','tall':'none-1','tallstraight':'none-straight'}.get(name)
    if folder=='later': return name if '-' in name and name.split('-')[1].split('+')[0] in('1.3','1.4','1.5','1.6') else None
for size,z in(('big','B'),('medium','M')):
    R={}; meta={}; src={}; same=[0,0]
    for folder,pat in(('m1',z+'?n.jsonl'),('out15',z+'?n.jsonl'),('new15',z+'?n.jsonl'),('out',z+'?n.jsonl'),('later',z+'?.jsonl')):
        for f in sorted(glob.glob(T+folder+'/'+pat)):
            sea=None
            for l in open(f):
                q=l[8:20].replace(' ',''); k='con' if q.startswith('"control') else 'p",' if q.startswith('"p"') else 'end' if q.startswith('"end"') else ''
                if k=='con':
                    o=json.loads(l); assert o['swell']==size,f; sea=o['seed']; assert 'canyonLine=reef' in o['search'],f; continue
                if k in('p",','end'): assert sea is not None,f
                if k=='p",':
                    o=json.loads(l)
                    if o['start']!=0: continue
                    h=hands(folder,o['style'])
                    if h is None: continue
                    p=o['p']
                    if p[0]>UPTO: continue
                    K=(sea,o['wave'],h); 
                    if src.setdefault(K,f)!=f:   # ridden twice, in two rounds: the first stays, the second is only compared
                        assert folder=='out',(K,f,src[K]); q=next((x for x in R[K] if x[0]==p[0]),None); same[0]+=q==p; same[1]+=1; continue
                    R.setdefault(K,[]).append(p)
                elif k=='end':
                    o=json.loads(l)
                    if o['start']!=0: continue
                    h=hands(folder,o['style'])
                    if h is None or o['stand'] is None: continue
                    if (sea,o['wave'],h) in meta: continue
                    meta[(sea,o['wave'],h)]=dict(stand=o['stand'],fell=None if o['fell'] is None else round(o['fell']-o['stand'],3),lost=o['lost'],cause=o['cause'])
            print(folder,os.path.basename(f),len(R),len(meta),flush=True)
    pickle.dump((R,meta),open(size+'.pkl','wb'),protocol=4); print(size,'rows ridden twice, the same:',same); print(size,len(R),'rides',len({k[:2] for k in R}),'waves')
