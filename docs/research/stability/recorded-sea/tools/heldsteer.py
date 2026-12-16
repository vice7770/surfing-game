"""heldsteer.py: the surfer who steers all the time on the straight, held wave (SEARCH.md section 44)."""
import json,statistics as st,os
def load(root,seas):
    o={}
    for s in seas:
        p=f'rs/runs/{root}/U/big_s{s}.jsonl'
        if not os.path.exists(p): continue
        km={}
        for l in open(p):
            if '"km"' in l[:20]:
                d=json.loads(l); km.setdefault((d['wave'],d['script']),[]).append((d['n']/60,d['ed'][0],d['v']))
            elif '"summary"' in l[:20]:
                d=json.loads(l)
                if d['stand'] is not None: o[(s,d['wave'],d['script'])]=dict(fell=d['fellAfterStand'])
        for (w,c),K in km.items():
            if (s,w,c) in o: o[(s,w,c)]['km']=K
    return o
def say(nm,o):
    n=len(o); up=sum(r['fell'] is None for r in o.values()); early=sum(r['fell'] is not None and r['fell']<2 for r in o.values())
    foam=dry=0
    for r in o.values():
        if r['fell'] is None or r['fell']<2: continue
        if any(t>r['fell']-1.6 and e==0 for t,e,_ in r.get('km',[])): foam+=1
        else: dry+=1
    print(f"{nm:34} {n:3} rides on {len({k[:2] for k in o})} waves | up {up} | before 2 s {early} | later with foam {foam}, without {dry} | mean {st.mean(8 if r['fell'] is None else r['fell'] for r in o.values()):.2f} s")
S=[1,3,5,4]
say("today's wave, today's balance",load('edgez/zero',S)); say("today's wave, B0ta",load('edge/B0ta',S))
Z,B=load('heldu/zero',S),load('heldu/B0ta',S); ks=set(Z)&set(B); say("held, today's balance",Z); say("held, B0ta",B)
print('lasting today',sum(Z[k]['fell'] is None for k in ks),'of them fall',sum(Z[k]['fell'] is None and B[k]['fell'] is not None for k in ks),'| newly last',sum(Z[k]['fell'] is not None and B[k]['fell'] is None for k in ks))
