"""control.py: is `check` (paddled in alone) `straight` (copied one step after the pop-up)? Compared for as long as both are watched: `check` 6 s after the stand (CAP), `straight` 20 s (RIDE).
  python3 -I control.py [run ...]     no names: every finished run in out/"""
import json,os,sys,collections
H=os.environ.get('RIDES',os.path.dirname(os.path.abspath(__file__))+'/out')+'/'; CAP=6.0
def one(name):
    E={};P=collections.defaultdict(list);done=False
    for l in open(H+name+'.jsonl'):
        d=json.loads(l); k=d['kind']
        if k=='done': done=True
        elif k=='end' and d['style'] in('check','straight'): E[d['wave'],d['start'],d['style']]=d
        elif k in('p','last') and d['style'] in('check','straight'): P[d['wave'],d['start'],d['style'],k].append({q:v for q,v in d.items() if q!='style'})
    pairs=ok=rows=0; bad=[]; alone=0
    for (w,i,y),a in sorted(E.items()):
        if y!='check': continue
        b=E.get((w,i,'straight'))
        if b is None:
            if a['pop'] is not None: bad.append((w,i,'popped, and no straight'))
            alone+=1; continue
        pairs+=1; d=[]
        for k in('placed','cue','cueSlope','cueZ','pop','stand','felt','refusal'):
            if a[k]!=b[k]: d.append((k,a[k],b[k]))
        came=lambda e:None if e['crest'] is None or (e['stand'] is not None and round(e['crest']-e['stand'],2)>=CAP) else e['crest']   # the crest's arrival, too, only while both are watched
        if came(a)!=came(b): d.append(('crest',a['crest'],b['crest']))
        if a['stand'] is not None:
            late=lambda e:e['fell'] is not None and round(e['fell']-e['stand'],2)>=CAP
            fa,fb=(None if late(e) else e['fell'] for e in(a,b))
            if fa!=fb: d.append(('fell',a['fell'],b['fell']))
            la,lb=(None if e['lost'] is None or e['lost']>=CAP else e['lost'] for e in(a,b))
            if la!=lb: d.append(('lost',a['lost'],b['lost']))
            if fa is not None:
                for k in('cause','far','top','white'):
                    if a[k]!=b[k]: d.append((k,a[k],b[k]))
                if P[w,i,'check','last']!=P[w,i,'straight','last']: d.append(('last rows',))
            if P[w,i,'check','p']!=P[w,i,'straight','p']: d.append(('p rows',))
            rows+=len(P[w,i,'check','p'])
        if d: bad.append((w,i,d))
        else: ok+=1
    print(f"{name}{'' if done else ' (not finished)'}: {ok} of {pairs} pairs the same ({rows} rows), {alone} waves without a pop-up",*bad)
    return not bad
if __name__=='__main__':
    names=sys.argv[1:] or sorted(f[:-6] for f in os.listdir(H) if f.endswith('.jsonl'))
    sys.exit(0 if all([one(n) for n in names]) else 1)
