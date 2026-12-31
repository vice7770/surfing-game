"""Do the reads of `why.py` foretell which of the fresh low turns some setting brings round? usage: tells.py <runs folder> <folder with the desks> <list of the fresh low turns, .json>
A low turn counts as turned if any of the settings, told now or 0.1 s sooner or later, brings it round in both views."""
import json,sys,glob,collections
import numpy as np
R,D=sys.argv[1].rstrip('/')+'/',sys.argv[2].rstrip('/')+'/'; F=[d['name'] for d in json.load(open(sys.argv[3]))]; A={}
for f in glob.glob(R+'why-*.jsonl'):
    for d in map(json.loads,filter(str.strip,open(f))):
        if d['kind']=='arrival': A[d['name']]=d
W=collections.Counter(); N=collections.defaultdict(lambda:-99.); tries=0
for part in (0,1):
    ids=json.load(open(f'{D}jobs/fresh{part}.json'))['ids']; order=[s[0] for i in ids for s in json.load(open(f'{D}desk-fresh{part}/tell-0-{i}.json'))['seeds']]
    for d in map(json.loads,filter(str.strip,open(R+f'fresh{part}.jsonl'))):
        if d['kind']=='try':
            tries+=1
            for n,v in zip(order,d['v']): W[n]+=bool(v.get('whole')); N[n]=max(N[n],v['nose'])
yes=[n for n in F if W[n]]; no=[n for n in F if not W[n]]; print(len(yes),'turned at least once,',len(no),'never;',sum(W.values()),'whole of',sum(1 for _ in F)*33)
met=lambda n:'t' in A[n].get('foot',{}); print(f"the wall comes under the board (35 deg): turned {sum(map(met,yes))} of {len(yes)}, never {sum(map(met,no))} of {len(no)}; whole rides with the wall {sum(W[n] for n in F if met(n))} of {33*sum(map(met,F))}, without {sum(W[n] for n in F if not met(n))} of {33*sum(not met(n) for n in F)}")
g=lambda n,k:A[n]['foot'].get(k,np.nan) if k in('comes','roll','face','height') else A[n]['foot'].get(k[5:],np.nan) if k.startswith('foot ') else A[n][k]
for lab,K in (('with the crest 4.5 m behind the body, all of them',('above','nose','through','closing','deck','load','wall','wall3')),('as the wall comes, where it comes',('foot above','foot through','comes','roll','face','foot load','height'))):
    print(lab)
    for k in K:
        a=np.array([g(n,k) for n in yes],float); b=np.array([g(n,k) for n in no],float); a=a[~np.isnan(a)]; b=b[~np.isnan(b)]; x=np.array([g(n,k) for n in F],float); w=np.array([W[n] for n in F]); o=[n for n in np.argsort(x) if not np.isnan(x[n])]; q=[w[o[i*len(o)//4:(i+1)*len(o)//4]].sum() for i in range(4)]
        print(f'  {k}: middle turned {np.median(a):.2f}, never {np.median(b):.2f}; the turned one is higher in {np.mean((a[:,None]>b)+.5*(a[:,None]==b)):.2f} of the pairs; whole rides by quarter, low to high {q}')
print('by wave',{w:f"{sum(n.startswith(w+'|') for n in yes)} of {sum(n.startswith(w+'|') for n in F)}" for w in sorted({n.split('|')[0] for n in F})})
# Two reads together, split at their middles over the hundred.
NINE=['b1-1|a45z175|b0.4|Low|1.4','b1-1|a45z175|b0.8|Crouch|1.1','b1-3|a45z175|b0.1|Crouch|2.0','m1-3|a55z179|b1.2|Low|1.4','m1-4|a50z170|b0.1|Crouch|1.4','m1-4|a45z170|b0.1|Crouch|1.4','m2-6|a50z179|b0.1|Low|1.4','m2-10|a55z170|b0.4|Low|1.4','SE5|climb5-a']
m1,m2=(float(np.median([A[n][k] for n in F])) for k in('wall','through')); print(f'water in front steeper than {m1:.0f} deg, speed over the water more than {m2:.1f} m/s:')
for a in(1,0):
    for b in(1,0): c=lambda n:(A[n]['wall']>=m1)==a and (A[n]['through']>=m2)==b; L=[n for n in F if c(n)]; print(f"  steep {'yes' if a else 'no '}, fast {'yes' if b else 'no '}: {len(L)} low turns, {sum(n in yes for n in L)} turned, whole rides {sum(W[n] for n in L)} of {33*len(L)}; of the nine {sum(c(n) for n in NINE)}")
al=[n for n in A if n not in NINE and n!='SE5|climb5-b']; print('all others: steep and fast',sum(A[n]['wall']>=m1 and A[n]['through']>=m2 for n in al),'of',len(al))
