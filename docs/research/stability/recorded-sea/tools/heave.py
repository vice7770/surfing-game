"""heave.py: section 48(a). Run from the folder that holds rs/runs: python3 -I tools/heave.py <root/arm> <group> <seed> <wave> <drive> <from s> <to s> [step]: what carries the body up and down, in body weights, from the bench's heights (HEAVEROW).
The body's height = the water's surface under the board + the board over the water + the leg (along the body's up, upright part) + the rest (the lean). Each part's upward acceleration over g, 0.1 s fits."""
import json,sys,math
root,g,s,w,dr,t0,t1=sys.argv[1:8]; st=int(sys.argv[8]) if len(sys.argv)>8 else 4
d=next(json.loads(l) for l in open(f'rs/runs/{root}/{g}/big_s{s}.jsonl') if f'"script":"{dr}"' in l and f'"wave":{w},' in l.replace('"wave":'+w+'}','"wave":'+w+',}') and '"kind":"ride"' in l)
H=d['hv']; n=len(H); G=9.81
c=lambda j:[h[j] for h in H]
yb,su,yp,vyb,vyp,le,lr,lv,al,pit,wet,upy,fy,ll=[c(j) for j in range(14)]
lean=[math.radians(x) for x in d['b']]
leg=[le[i]*math.cos(lean[i]) for i in range(n)]; hull=[yb[i]-su[i] for i in range(n)]; rest=[yp[i]-yb[i]-leg[i] for i in range(n)]
def acc(y,i,k=3):
    # least squares parabola over +-k steps
    a=max(0,i-k); b=min(n-1,i+k); X=[(j-i)/60 for j in range(a,b+1)]; Y=y[a:b+1]; m=len(X)
    S=[sum(x**p for x in X) for p in range(5)]; T=[sum(y0*x**p for x,y0 in zip(X,Y)) for p in range(3)]
    M=[[S[0],S[1],S[2],T[0]],[S[1],S[2],S[3],T[1]],[S[2],S[3],S[4],T[2]]]
    for q in range(3):
        pv=M[q][q]
        M[q]=[v/pv for v in M[q]]
        for r in range(3):
            if r!=q: M[r]=[x-M[r][q]*y0 for x,y0 in zip(M[r],M[q])]
    return 2*M[2][3]/G
print(f"{root} {g} sea {s} wave {w} {dr}: {n/60:.2f} s")
print('   t    v  lean  roll | push 1+a | path  hull   leg  lean | over water  leg out  rest  pitch  wet  slope')
for i in range(round(float(t0)*60),min(n,round(float(t1)*60)+1),st):
    P=[acc(y,i) for y in (yp,su,hull,leg,rest)]
    print(f"{i/60:5.2f} {d['v'][i]:4.1f} {d['b'][i]:5.0f} {d['r'][i]:5.0f} | {fy[i]:4.2f} {1+P[0]:4.2f} | {P[1]:+.2f} {P[2]:+.2f} {P[3]:+.2f} {P[4]:+.2f} | {hull[i]*100:6.1f} cm {le[i]*100:5.1f} {lr[i]*100:5.1f} {pit[i]:5.1f} {wet[i]:.2f} {d['sl'][i]}")
