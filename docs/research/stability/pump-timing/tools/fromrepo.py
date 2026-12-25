"""fromrepo.py: the first turn with L2 alone, R2 alone and the pump, from the committed ends alone (../one-rise/later-ends.jsonl.gz and ../ride-ends/rides.json). Run in this folder's parent."""
import gzip,json,collections
from math import comb
sign=lambda a,b: min(1,2*sum(comb(a+b,i) for i in range(min(a,b)+1))/2**(a+b)) if a+b else 1
E={}
for l in gzip.open('one-rise/later-ends.jsonl.gz','rt'):
    d=json.loads(l)
    if d['form']=='final' and d['stand'] is not None: E[d['size'],d['sea'],d['wave'],d['hand'].replace('+path','')]=min([x for x in((d['fell']-d['stand']) if d['fell'] is not None else None,d['lost']) if x is not None] or [99])
S=('1','1.1','1.2','1.3','1.4','1.5','1.6','2')
print('A. nine older seas of each size, the final form of the rise: down within 5 s of the stand')
for z in('big','medium'):
    W=sorted({k[:3] for k in E if k[0]==z})
    for name,sticks in(('stick at 1.1 to 1.6 s',S[1:7]),('all eight sticks, 1 to 2 s',S)):
        V=[w for w in W if all(w+(f'{h}-{s}',) in E for h in('l2','p3i','p6r') for s in sticks)]; c={h:[sum(E[w+(f'{h}-{s}',)]<5 for s in sticks) for w in V] for h in('l2','p3i','p6r')}
        d=[a-(b+e)/2 for a,b,e in zip(c['l2'],c['p3i'],c['p6r'])]; lo,hi=sum(x<0 for x in d),sum(x>0 for x in d); print(f"   {z:6s} {name}: L2 alone {sum(c['l2'])}, the two pumps {sum(c['p3i'])} and {sum(c['p6r'])}, each of {len(V)*len(sticks)}; L2 fewer on {lo} waves, more on {hi} of {len(V)}, chance {sign(lo,hi):.6f}")
print('B. the new game (02d670c8e), six seas, the new rise with L2 and the pump: down within 5 s, and in the first turn itself')
J=json.load(open('ride-ends/rides.json'))
for z in('Big','Medium'):
    for s in('0.2','0.5','1'):
        n=collections.Counter(); k=collections.Counter(); first=collections.Counter(); lo=hi=0
        for w in J['waves']:
            if w['size']!=z: continue
            sh={}
            for r in w['new']:
                a,b=r[0].replace('+path','').split('-')
                if b!=s: continue
                g='pump' if a[0]=='p' else a; dn=r[1] is not None and r[1]<5; n[g]+=1; k[g]+=dn; first[g]+=(len(r)>2 and r[2]=='first turn'); sh.setdefault(g,[]).append(dn)
            if 'pump' in sh: x=sum(sh['l2'])/len(sh['l2'])-sum(sh['pump'])/len(sh['pump']); lo+=x<-1e-9; hi+=x>1e-9
        print(f"   {z:6s} stick at {s} s: "+', '.join(f'{name} {k[g]} of {n[g]} (first turn {first[g]})' for g,name in(('l2','L2 alone'),('r2','R2 alone'),('pump','the pump')) if n[g])+(f'; L2 fewer than the pump on {lo} waves, more on {hi}, chance {sign(lo,hi):.3f}' if n['pump'] else ''))
