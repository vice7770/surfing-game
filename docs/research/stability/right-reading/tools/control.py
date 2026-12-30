# control.py [-v]: the finished switch (`deck`) beside the harmless nudges (`on1`, `back1`: the start 1 cm further along and 1 cm less far) and beside the bench arm `rollankle`, each against today on the same waves and hands: rides that change sides at 5 s and 8 s, by size. RUNS = the folder of the runs (S2-*, S3-*: today and rollankle; T-*: deck, on1, back1)
import os,json,glob,sys,collections,numpy as np
B=os.environ['RUNS']+'/'; T={}; left=collections.Counter(); reads=collections.defaultdict(set)
for r in sorted(glob.glob(B+'S2-*.jsonl')+glob.glob(B+'S3-*.jsonl')+glob.glob(B+'T-*.jsonl')):
    L=[json.loads(l) for l in open(r) if l.strip()]
    if not any(d.get('kind')=='done' for d in L): print('not finished:',os.path.basename(r)); continue
    for d in L:
        if d.get('kind')=='ride' and d['arm'] in('today','rollankle','deck','on1','back1'):
            sea=os.path.basename(r).split('-')[1].split('_')[0].split('.')[0]; k=(sea,d['wave'],d['name']); T[(*k,d['arm'])]=(8.0 if d['fell'] is None else min(8.0,d['fell']),d['stand'],d['test']); reads[d['arm']].add((tuple(d.get('reads',())),d.get('nudge')))
arms=[a for a in('rollankle','deck','on1','back1') if any(k[3]==a for k in T)]
print('what each arm read [roll, ankle, body, swing], nudge:',{a:sorted(map(str,v)) for a,v in reads.items()})
K0=[k[:3] for k in T if k[3]=='today' and all((*k[:3],a) in T for a in arms)]; print(len(K0),'pairs an arm on',len({k[:2] for k in K0}),'waves')
def side(K,a,s): return [((T[(*k,a)][0]>=s-1e-6)*1-(T[(*k,'today')][0]>=s-1e-6)*1) for k in K]
for z,l in(('','both sizes'),('b','Big'),('m','Medium')):
    K=[k for k in K0 if k[0].startswith(z)]; n=len(K); print(f'{l}: {n} rides, today up at 5 s {sum(T[(*k,"today")][0]>=5-1e-6 for k in K)}, at 8 s {sum(T[(*k,"today")][0]>=8-1e-6 for k in K)}')
    for a in arms:
        out=f'   {a:10s}'
        for s in(5,8):
            v=side(K,a,s); w=collections.Counter()
            for k,x in zip(K,v): w[k[:2]]+=x
            won=v.count(1); lost=v.count(-1); out+=f'| {s} s: {sum(T[(*k,a)][0]>=s-1e-6 for k in K)}, won {won} lost {lost} net {won-lost:+d} (of 100 {100*(won-lost)/n:+.1f}), waves more/same/fewer {sum(x>0 for x in w.values())}/{sum(1 for q in {k[:2] for k in K} if w[q]==0)}/{sum(x<0 for x in w.values())} '
        D=np.array([T[(*k,a)][0]-T[(*k,'today')][0] for k in K]); print(out+f'| later/sooner by over 0.25 s {(D>.25).sum()}/{(D<-.25).sum()}, moved at all {(np.abs(D)>1e-6).sum()}, stood at the same instant {sum(abs(T[(*k,a)][1]-T[(*k,"today")][1])<1e-9 for k in K)}')
if 'deck' in arms and 'on1' in arms:
    # the rides the switch wins or loses: are they the ones a nudge moves as well?
    for s in(5,8):
        w=[k for k,x in zip(K0,side(K0,'deck',s)) if x>0]; l=[k for k,x in zip(K0,side(K0,'deck',s)) if x<0]
        print(f'at {s} s the switch wins {len(w)}; of those a nudge wins too', {a:sum((T[(*k,a)][0]>=s-1e-6) for k in w) for a in arms if a in('on1','back1')},'| it loses',len(l),'; a nudge loses too',{a:sum((T[(*k,a)][0]<s-1e-6) for k in l) for a in arms if a in('on1','back1')})
if '-v' in sys.argv:
    for a in arms:
        if a=='rollankle': continue
        print(a,'sooner by over 0.25 s or lost at 5 s:'); [print('   ',*k,f"{T[(*k,'today')][0]:.2f} > {T[(*k,a)][0]:.2f} ({T[(*k,a)][2]})") for k in sorted(K0) if T[(*k,a)][0]-T[(*k,'today')][0]<-.25 or (T[(*k,a)][0]<5-1e-6<=T[(*k,'today')][0]+0)]
