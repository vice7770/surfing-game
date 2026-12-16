"""replay.py <seas> [root/arm of the arm] [root/arm it stands against]: section 40's four lines. The turns and climbs in Compress (T1, T2, C); today is zall/zero."""
import json,sys,statistics as st
seas=sys.argv[1].split(','); arm=sys.argv[2] if len(sys.argv)>2 else 'rpl/B0ta_rp'; old=sys.argv[3] if len(sys.argv)>3 else 'slb/B0ta'
def load(p,g,s):
    R={}
    try: F=open(f'rs/runs/{p}/{g}/big_s{s}.jsonl')
    except FileNotFoundError: return R
    for l in F:
        if '"summary"' in l:
            d=json.loads(l)
            if d['kind']=='summary': R[(g,s,d['wave'],d['script'])]=d
    return R
A,B,Z={}, {}, {}
for s in seas:
    for g in('T1','T2','C'):
        b=load(arm,g,s)
        if not b: continue
        B.update(b); A.update(load(old,g,s)); Z.update(load('zall/zero',g,s))
K=[k for k in B if k in A and k in Z]
f=lambda d:d.get('fellAfterStand')
early=lambda d:f(d) is not None and f(d)<2
bal=lambda d:f(d) is not None and f(d)>=2 and d.get('cause')=='balance'
lasts=lambda d:f(d) is None
print(len(K),'rides on seas',sorted({k[1] for k in K},key=int))
L=[k for k in K if early(A[k]) and not early(Z[k])]
print('1. early with the old one and not today:',len(L),'| no longer early with the arm:',sum(not early(B[k]) for k in L),'| new early falls:',sum(early(B[k]) and not early(A[k]) for k in K))
for k in L: print('     ',k,'today',f(Z[k]),'old',f(A[k]),'arm',f(B[k]),B[k].get('cause'))
n=lambda R,t:sum(t(R[k]) for k in K)
print('2. before 2 s:',n(Z,early),n(A,early),n(B,early),'| balance after 2 s (all causes as the file writes them):',n(Z,bal),n(A,bal),n(B,bal),'(today, old, arm)')
h=lambda d,q:d.get(q)
print('4. last with the old one and fall with the arm:',[(k,round(f(B[k]),2)) for k in K if lasts(A[k]) and not lasts(B[k])],'| newly last:',sum(lasts(B[k]) and not lasts(A[k]) for k in K))
up=lambda d:f(d) if f(d) is not None else 8
d=[up(B[k])-up(A[k]) for k in K]; print('   mean up, s:',round(st.mean(up(Z[k]) for k in K),2),round(st.mean(up(A[k]) for k in K),2),round(st.mean(up(B[k]) for k in K),2),'| longer by 0.3 s or more:',sum(x>.3 for x in d),'shorter:',sum(x<-.3 for x in d))
print('   fields:',[q for q in A[K[0]] if 'ead' in q or 'turn' in q.lower()][:12])
