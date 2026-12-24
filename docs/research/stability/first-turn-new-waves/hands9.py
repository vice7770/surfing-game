import sys,statistics as st,collections
sys.argv=['x','out7']; exec(open('medium7.py').read().split("print('runs'")[0])
for m in(None,'old','new'):
    for y in('along','quick','quickfree','pump','straight','pumpstraight'):
        a=of(y,m); f=[r for r in a if r.fell<5 and r.fell<=r.lost]; l=[r for r in a if r.lost<5 and r.lost<r.fell]
        print(f"{m or 'both':4s} {y:13s} of {len(a)}: fell by 5 s {len(f)}, lost the wave by 5 s {len(l)}; life, middle {st.median([min(r.life,6) for r in a]):.2f}; by 3 s {sum(r.life<3 for r in a)}, by 4 s {sum(r.life<4 for r in a)}, by 5 s {sum(r.life<5 for r in a)}; nose past 90 within 3 s {sum(r.far>90 for r in a)}")
A={r.key:r for r in of('along')}; Q={r.key:r for r in of('quick')}; F={r.key:r for r in of('quickfree')}
sv=[k for k in A if A[k].life<5<=Q[k].life]; print('saved by quick:',len(sv),'of these past 90 with along',sum(A[k].far>90 for k in sv),'with quick',sum(Q[k].far>90 for k in sv),'| the same surfers with quickfree up at 5 s',sum(F[k].life>=5 for k in sv),'| fell with along at',sorted(round(A[k].life,1) for k in sv)); print('waves',len({A[k].wave for k in sv}))
d=[Q[k].life-A[k].life for k in A if A[k].life<5]; print('quick minus along, life, of those down by 5 s: middle',round(st.median(d),2),'shorter by 0.2 s and more',sum(x<-.2 for x in d),'longer',sum(x>.2 for x in d))
past=[k for k in A if A[k].far>90]; print('past 90 with along:',len(past),'life middle',round(st.median([A[k].life for k in past]),2),'->',round(st.median([Q[k].life for k in past]),2))
