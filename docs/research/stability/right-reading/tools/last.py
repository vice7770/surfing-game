# last.py: today against rollRead + ankleRead: 5 s and 8 s by size and by wave, chosen waves, fresh waves, both; how far the net could be by chance of the waves (waves drawn again 20,000 times)
import os,json,collections,numpy as np
B=os.environ['RUNS']+'/'; f=lambda d:8.0 if d['fell'] is None else min(8.0,d['fell']); S={'picked':('S2-b1','S2-b2','S2-m1','S2-m2'),'fresh':('S3-b3_2_3_4','S3-b3_5_6','S3-m3')}; T={}
for s,rs in S.items():
    for r in rs:
        for l in open(B+r+'.jsonl'):
            d=json.loads(l)
            if d['kind']=='ride' and d['arm'] in('today','rollankle'): T[(s,r.split('-')[1].split('_')[0],d['wave'],d['name'],d['arm'])]=f(d)
rng=np.random.default_rng(1)
def line(label,K):
    n=len(K); out=f'{label:18s} n {n:3d}'
    for sec in(5,8):
        a=sum(T[(*k,'today')]>=sec-1e-6 for k in K); b=sum(T[(*k,'rollankle')]>=sec-1e-6 for k in K); W=collections.defaultdict(list)
        for k in K: W[k[:3]].append((T[(*k,'rollankle')]>=sec-1e-6)*1-(T[(*k,'today')]>=sec-1e-6)*1)
        w=np.array([[sum(v),len(v)] for v in W.values()]); won=sum(x>0 for v in W.values() for x in v); lost=sum(x<0 for v in W.values() for x in v); i=rng.integers(0,len(w),(20000,len(w))); q=100*w[i,0].sum(1)/w[i,1].sum(1)
        out+=f' | {sec} s: {a} > {b}, net {b-a:+d} ({100*(b-a)/n:+.1f} of 100, 90 of 100 draws {np.percentile(q,5):+.1f} to {np.percentile(q,95):+.1f}), won {won} lost {lost}, waves more/same/fewer {(w[:,0]>0).sum()}/{(w[:,0]==0).sum()}/{(w[:,0]<0).sum()}'
    D=[T[(*k,'rollankle')]-T[(*k,'today')] for k in K]; print(out+f' | later/sooner by over .25 s {sum(x>.25 for x in D)}/{sum(x<-.25 for x in D)}')
K=[k[:4] for k in T if k[4]=='today']
for s in('picked','fresh',None):
    for z,l in(('','both sizes'),('b','Big'),('m','Medium')): line(f"{s or 'all 26 waves'} {l}",[k for k in K if (s is None or k[0]==s) and k[1].startswith(z)])
