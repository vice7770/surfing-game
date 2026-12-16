"""rule9.py: the owner's rule for a new design (handoff rule 9, four lines), read on the recorded Big seas and on the stability report.
1 balance falls on the Big Compress test turns down by half; 2 the heading change by 2.5 s after the stand, pair by pair, median 0 or more; 3 no ride that lasts today falls; 4 no group of the stability report gets more balance falls.
usage: [REF=<root>/<arm>] python3 -I tools/rule9.py <arm root> <arms> [seeds]; run from the folder that holds rs/runs, wp1 and wt."""
import sys,statistics as st,os,json,collections
sys.dont_write_bytecode=True
src=open(__file__.rsplit('/',1)[0]+'/harm.py').read().split("G=('T1','T2','C')")[0]
av=sys.argv; sys.argv=[av[0]]; exec(src); sys.argv=av
REF=os.environ.get('REF','zall/zero').split('/')  # the rides of today's balance
root,arms=av[1],av[2].split(','); sea=[int(x) for x in (av[3] if len(av)>3 else '1,2,3,4,5,6,7,8,9,10').split(',')]
for arm in arms:
    print('==',arm)
    for gs,nm in ((('T2',),'2 s turns'),(('T1',),'1 s turns'),(('T1','T2','C'),'turns and climbs')):
        A,B=load(*REF,gs,sea),load(root,arm,gs,sea); ks=sorted(set(A)&set(B)); ea,eb=kinds(A,ks),kinds(B,ks)
        bal=lambda D:sum(1 for k in ks if D[k][0] is not None and D[k][1]=='balance')
        last=[k for k in ks if A[k][0] is None]; gone=[k for k in last if B[k][0] is not None]; won=[k for k in ks if A[k][0] is not None and B[k][0] is None]
        print(f"  {nm:17} {len(ks):3} rides | balance falls after 2 s {ea[1]} -> {eb[1]} | cause 'balance' at any time {bal(A)} -> {bal(B)} | lasting today {len(last)}, of them fall {len(gone)}; lasting new {len(won)}")
        for k in gone[:30]: print('       ',k,'falls at',B[k][0],B[k][1])
    for g,nm in (('T1','1 s turn'),('T2','2 s turn')):
        X={k:r for s in sea for k,r in lrides(R+REF[0],REF[1],[s],(g,)).items()}; Y={k:r for s in sea for k,r in lrides(R+root,arm,[s],(g,)).items()}
        p=[turned(Y[k],90)-turned(X[k],90) for k in X if k in Y and turned(X[k],90) is not None and turned(Y[k],90) is not None]
        print(f'  {nm}: heading by 2.5 s after the stand, pair by pair, median {st.median(p):+.1f} deg of {len(p)} pairs, {sum(x<0 for x in p)} behind')
