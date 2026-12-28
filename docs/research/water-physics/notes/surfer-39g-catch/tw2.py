import json,sys,collections,glob
S=sys.argv[1]
def load(pat):
    tw=collections.defaultdict(list); summ={}
    for p in sorted(glob.glob(pat)):
        seed=p.split('_s')[-1].split('.')[0]
        for l in open(p):
            if l.startswith('{"kind":"tw"'):
                r=json.loads(l); tw[(seed,r['wave'])].append((r['t'],r['ph'],r['vW']))
            elif l.startswith('{"kind":"summary"'):
                r=json.loads(l)
                if r['script']=='none:left': summ[(seed,r['wave'])]=r
    return tw,summ
D,Ds=load(f'{S}/39c/runs/b1/D/big_s*.jsonl'); K,Ks=load(f'{S}/39g/runs/b1/K/big_s*.jsonl')
print('D keys',len(D),'K keys',len(K))
# tw duplicates per script? check t monotonic
k=sorted(D)[0]; ts=[x[0] for x in D[k]]; print('sample',k,len(ts),ts[:3],ts[-3:], 'dupes', len(ts)-len(set(ts)))
print('seed wave | D: t0 t1 n vWmax t(3.6) cue stand | K: t0 t1 n vWmax t(3.6) cue stand')
for key in sorted(set(D)|set(K)|set(Ds)|set(Ks), key=lambda k:(k[0],k[1])):
    def s(T,Ss):
        v=T.get(key,[]); 
        sm=Ss.get(key,{})
        if not v: return f'{"-":>38} cue {sm.get("cue")} st {sm.get("stand")}'
        # dedupe by t
        d={}
        for t,ph,w in v: d[t]=(ph,w)
        ts=sorted(d); w=[d[t][1] for t in ts]
        t36=next((t for t in ts if d[t][1]>=3.6),None)
        return f'{ts[0]:6.2f} {ts[-1]:6.2f} {len(ts):4d} {max(w):5.2f} {str(t36):>7} cue {sm.get("cue")} st {sm.get("stand")}'
    print(key,'|',s(D,Ds),'|',s(K,Ks))
