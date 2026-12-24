"""speed.py <folder> <arm> <folder> <arm>: the five rows that can change, by the speed through the water as R2 is let go: down by 5 s, saved, lost, and the owner's pump by itself."""
import os
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()): exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'kinds.py')).read())
GO={'he2to4':.4,'he2to8':.8,'pump3i':1.2,'pump3iP13':1.2,'to12':1.2}
N=lambda k:k[:4]+('new',)
for name,(F,S,P) in ALL.items():
    fe=lambda k:99 if S[k][0] is None else S[k][0]
    Q=[k for k in P if k[3] in GO]; v=lambda k:F[k][round(GO[k[3]]*60)]['vW'] if round(GO[k[3]]*60) in F.get(k,{}) else None
    print('==',name)
    for lo,hi in ((0,8),(8,9.5),(9.5,10.5),(10.5,11.5),(11.5,99)):
        X=[k for k in Q if v(k) is not None and lo<=v(k)<hi]
        print(f'  {lo}-{hi}: n {len(X)} by 5 s {sum(fe(k)<=5 for k in X)}->{sum(fe(N(k))<=5 for k in X)} saved {sum(fe(k)<=5<fe(N(k)) for k in X)} lost {sum(fe(N(k))<=5<fe(k) for k in X)} | pump3i only n {sum(k[3]=="pump3i" for k in X)}: {sum(fe(k)<=5 for k in X if k[3]=="pump3i")}->{sum(fe(N(k))<=5 for k in X if k[3]=="pump3i")}')
    print('  saved',sorted((round(v(k),1),k[:4]) for k in Q if fe(k)<=5<fe(N(k)))); print('  lost',sorted((round(v(k),1),k[:4]) for k in Q if fe(N(k))<=5<fe(k)))
