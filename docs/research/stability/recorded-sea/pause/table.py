# The table for curved.ts: one-step misses with the braced legs known, by the board's roll, in roll rate, lean rate, turn and slip. The legs' own answer is taken through the picture: the change of the picture's step with the legs' stiffness in it.
# usage: miss_table.py <run> <name> <grp> <seeds> [left|right|all] [out.json name]
import sys,json,math,statistics as st
run,name,grp,seeds=sys.argv[1:5]; side=sys.argv[5] if len(sys.argv)>5 else 'all'; D=180/math.pi
def legs(dep): k=800*(0.085/(0.705-dep))**2; return k,0.3*k
rows={}
for s in seeds.split(','):
    for l in open(f'{run}/{name}/{grp}/big_s{s}.jsonl'):
        if l.startswith('{"kind":"km"'):
            r=json.loads(l)
            if side!='all' and not r['script'].endswith(side): continue
            rows.setdefault((s,r['script'],r['wave']),{})[r['n']]=r
E=[-99,0,5,10,15,20,25,30,35,40,45,50,60]
B={}
for k,R in rows.items():
    r0=next((R[n] for n in sorted(R) if n>=30),None)
    if not r0: continue
    sg=1 if r0['rx'][2]>0 else -1
    for n,a in R.items():
        b=R.get(n+1)
        if not b or n<4: continue
        x=a['x']; u=a['u']; kt,ct=legs(a['dep'])
        # The legs' torque is a steady extra of the trunk's own command (+ untwists the body and turns the board the twist's way): its column is the torque state's plus the command's.
        tq=kt*x[6]+ct*(x[7]-x[4])
        p=[sum(a['phi'][i][j]*x[j] for j in range(10))+a['gam'][i][0]*u[0]+a['gam'][i][1]*u[1]+(tq*(a['phi'][i][9]+a['gam'][i][1]) if i<9 else 0) for i in range(10)]
        m=[(b['x'][i]-p[i])*60*D*sg for i in range(10)]
        roll=sg*x[0]*D
        for i in range(len(E)-1):
            if E[i]<=roll<E[i+1]: B.setdefault(i,[]).append((m,roll,k,a['v'])); break
print(f'{"roll":>8s} steps | roll-rate lean-rate turn slip trunk-rate (deg/s^2, slip deg/s); the spread of the turns\' own means (sd)')
T={'at':[0],'roll':[0],'lean':[0],'turn':[0],'slip':[0]}
for i in sorted(B):
    q=B[i]; f=lambda j: st.mean(z[0][j] for z in q)
    per={}
    for z in q: per.setdefault(z[2],[]).append(z[0])
    sd=lambda j: st.pstdev([st.mean(m[j] for m in v) for v in per.values() if len(v)>=4]) if len(per)>2 else 0
    r=st.mean(z[1] for z in q)
    print(f'{r:8.1f} {len(q):6d} | {f(1):7.0f} {f(3):7.0f} {f(4):7.0f} {f(5):7.1f} {f(7):7.0f} | {sd(1):6.0f} {sd(3):6.0f} {sd(4):6.0f} {sd(5):6.1f} {sd(7):6.0f}  turns {len(per)}')
    if i>0:
        for n,v in (('at',r),('roll',f(1)),('lean',f(3)),('turn',f(4)),('slip',f(5))): T[n].append(round(v,1))
if len(sys.argv)>6: json.dump(T,open(sys.argv[6],'w')); print(T)
