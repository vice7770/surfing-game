"""handgap.py <root/arms,…> <seas>: how far over the water the inside hand's own place is (`handGap` in policy.ts, 0: it touches), past 12 degrees of lean with Compress, by the side it is on (+1 the surfer's left), and its twist and push."""
import json,sys,statistics as st
root,arms=sys.argv[1].split('/'); seas=sys.argv[2].split(',')
for arm in arms.split(','):
    G={1:[],-1:[]}; Y={1:[],-1:[]}; L={1:[],-1:[]}
    for g in ('T1','T2','C'):
        for s in seas:
            try: f=open(f'rs/runs/{root}/{arm}/{g}/big_s{s}.jsonl')
            except FileNotFoundError: continue
            for l in f:
                if '"km"' not in l: continue
                d=json.loads(l); h=d.get('hand')
                if d['kind']!='km' or not h or h[0]==0 or len(h)<6 or h[5]>8: continue
                G[h[0]].append(h[5]); Y[h[0]].append(abs(h[1])); L[h[0]].append(max(h[2],h[3]))
    for sd,nm in ((-1,'facing it (right), rear arm'),(1,'facing away (left), leading arm')):
        q=sorted(G[sd])
        if q: print(f"{arm} {nm}: {len(q)} steps, over the water {st.median(q)*100:.1f} cm in the middle, {q[int(.1*len(q))]*100:.1f} to {q[int(.9*len(q))]*100:.1f}; touching {100*sum(x<0.03 for x in q)/len(q):.0f} % of the time; within 15 cm {100*sum(x<0.18 for x in q)/len(q):.0f} %; twist {st.mean(Y[sd]):.1f} N.m, push {st.mean(L[sd]):.0f} N in the mean")
