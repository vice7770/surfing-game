"""allthree.py: the unfinished full run of the three pieces (raw summaries), beside the accepted run of `on` and the baseline: rides, falls and mean time standing by group and stance."""
import json,collections,glob,os
J=json.load(open('wt/water-picture/docs/research/stability/baseline-full.json')); R=J.get('rides') if isinstance(J,dict) else J
B={x['id']:x for x in (R if isinstance(R,list) else R.values())}
O={r['id']:r for r in map(json.loads,open('wp1/full-on3/rides.jsonl'))}; N={}
for p in glob.glob('wp1/full-all4/*_s*.jsonl'):
    g,s=os.path.basename(p)[:-6].split('_s')
    if g not in('big','med','prac') or not s.isdigit(): continue
    for l in open(p):
        if '"summary"' not in l: continue
        d=json.loads(l)
        if d['kind']!='summary' or d.get('stand') is None: continue
        for q in (g,'medium','practice'):
            k=f"{q}:s{s}:w{d['wave']}:{d['script']}"
            if k in B: N[k]=d; break
T=collections.defaultdict(lambda:[0]*12); f=lambda x: 8.0 if x is None else min(8.0,x)
for k,d in N.items():
    b,o=B[k],O[k]; t=T[(b['group'],b['script'].split(':')[0])]; t[0]+=1; x,y,z=f(b['fellAt'] if b['fell'] else None),f(o['fellAt'] if o['fell'] else None),f(d['fellAfterStand'])
    t[1]+=bool(b['fell']); t[2]+=bool(o['fell']); t[3]+=d['fellAfterStand'] is not None; t[4]+=x; t[5]+=y; t[6]+=z; t[7]+=z<y-.25; t[8]+=z>y+.25; t[9]+=z<x-.25; t[10]+=z>x+.25
print('group, stance | rides | falls today, on, all | mean time standing today, on, all | all against on: shorter, longer by 0.25 s | all against today: shorter, longer')
for g in sorted(T): t=T[g]; print(g,t[0],'|',t[1],t[2],t[3],'|',*(round(t[q]/t[0],2) for q in (4,5,6)),'|',t[7],t[8],'|',t[9],t[10])
