"""fromrepo.py <ends.json>: the count of hand.py again, by other code and from the repository's file alone."""
import json,re,sys
D=json.load(open(sys.argv[1])); LOST={'M1.1','M1.5','M1.6','M2.7','M2.9','M2.10','M2.12','M2.13','M3.4','M3.5'}
old=lambda h:re.fullmatch(r'(r2|l2|p[236][ir])-[\d.]+',h); dec=lambda h:h.startswith(('line','surf'))
def turnedfor(T,at,by=99): return T-at if at is not None and at<=by and T-at>=0.5 else 0.0
seen={}
for w,v in D['waves'].items():
    H=[(T,turnedfor(T,at),far) for h,(T,at,far) in v['hands'].items() if old(h)]; assert len(H)==18,w
    T,A,F=(max(x[i] for x in H) for i in range(3)); ok=lambda t,a,f:t>=T+2-1e-9 and a>=A+2-1e-9 and f>=F-1e-9
    s=[x for x in v['search'] if ok(10.0 if x[1] is None else min(x[1],10.0),turnedfor(10.0 if x[1] is None else min(x[1],10.0),x[3],3.2),x[4])]
    seen[w]=(T,F,bool(s),any(ok(t,turnedfor(t,at),far) for h,(t,at,far) in v['hands'].items() if dec(h)),any((x[5] or 0)>=30 for x in s))
for name,W in(("Medium's ten lost waves",[w for w in seen if w in LOST]),('all of Medium',[w for w in seen if w[0]=='M']),('all of Big',[w for w in seen if w[0]=='B'])):
    room=[w for w in W if seen[w][0]<=8]; print(f"{name}: {len(W)} waves, room on {len(room)}, a better hand on {sum(seen[w][2] or seen[w][3] for w in room)} (the search {sum(seen[w][2] for w in room)}, December's {sum(seen[w][3] for w in room)}), still along at the end {sum(seen[w][4] for w in room)}:",' '.join(w for w in room if seen[w][2] or seen[w][3]))
a=D['again']; print('ridden again:',sum(abs(x['again'][0]-(10.0 if x['found'][0] is None else min(x['found'][0],10.0)))<.011 and abs(x['again'][2]-x['found'][2])<.051 for x in a.values()),'of',len(a),'the same')
