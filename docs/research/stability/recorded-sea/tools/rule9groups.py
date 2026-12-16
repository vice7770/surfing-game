"""rule9groups.py <run's rides.jsonl> <baseline json>: the fourth line of the owner's rule 9: balance falls by group and stance in the full stability report, against the baseline; the rides that lasted and now fall, and the other way round."""
import json,collections,sys
def rd(p):
    t=open(p).read()
    try:
        j=json.loads(t); rows=j if isinstance(j,list) else j.get('rides') or j.get('rows') or j
        if isinstance(rows,dict): rows=[dict(v,id=k) for k,v in rows.items()]
    except json.JSONDecodeError: rows=[json.loads(l) for l in t.splitlines() if l.strip()]
    return {x['id']:x for x in rows}
N=rd(sys.argv[1]); B=rd(sys.argv[2])
T=collections.defaultdict(lambda:[0]*7); both=sorted(set(B)&set(N))
for k in both:
    b,n=B[k],N[k]; t=T[(b['group'],b['script'].split(':')[0])]; t[0]+=1
    t[1]+=bool(b['fell'] and b.get('cause')=='balance'); t[2]+=bool(n['fell'] and n.get('cause')=='balance'); t[3]+=bool(b['fell']); t[4]+=bool(n['fell']); t[5]+=(not b['fell']) and bool(n['fell']); t[6]+=bool(b['fell']) and not n['fell']
print(len(B),len(N),len(both)); print('group, stance | rides | falls the report calls balance | all falls | lasted, now falls | fell, now lasts')
for g in sorted(T): t=T[g]; print(f"{g[0]:9} {g[1]:9} {t[0]:3} | {t[1]:3} -> {t[2]:3} {'MORE' if t[2]>t[1] else ''} | {t[3]:3} -> {t[4]:3} | {t[5]} | {t[6]}")
print('all',sum(t[1] for t in T.values()),'->',sum(t[2] for t in T.values()))
for k in both:
    if (not B[k]['fell'])!=(not N[k]['fell']): print('  ',k,'base fell at',B[k]['fellAt'],'now',N[k]['fellAt'],N[k].get('cause'))
