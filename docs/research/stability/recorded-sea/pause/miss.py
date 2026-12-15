# The picture's miss, with the braced legs' own twist torque taken out of it. usage: miss.py <runs/run> <name> <seeds> [lean|time|roll] [group]
import sys,json,collections
run,name,seeds=sys.argv[1:4]; by=sys.argv[4] if len(sys.argv)>4 else 'time'; grp=sys.argv[5] if len(sys.argv)>5 else 'T2'
D=57.29578; HZ=60
R=collections.defaultdict(dict)
for s in seeds.split(','):
    for l in open(f'{run}/{name}/{grp}/big_s{s}.jsonl'):
        if l.startswith('{"kind":"km"'):
            r=json.loads(l); R[(s,r['script'],r['wave'],r['s'])][r['n']]=r
B=collections.defaultdict(list)
for k,rows in R.items():
    for n in sorted(rows):
        if n<3 or n+1 not in rows or 'phi' not in rows[n]: continue
        a,b=rows[n],rows[n+1]; sg=1 if a['rx'][2]>0 else -1; x=a['x']
        pred=[sum(p*q for p,q in zip(a['phi'][i],x))+sum(p*q for p,q in zip(a['gam'][i],a['u'])) for i in range(10)]
        d=[b['x'][i]-pred[i] for i in range(10)]
        lev=0.085/max(0.1,0.705-a['dep']); kl=800*lev*lev; T=kl*x[6]+0.3*kl*(x[7]-x[4])
        col=[a['phi'][i][9]+a['gam'][i][1] for i in range(8)]
        d2=[d[i]-col[i]*T if i<8 else d[i] for i in range(10)]
        key=int(sg*x[2]*D//5)*5 if by=='lean' else int(sg*x[0]*D//5)*5 if by=='roll' else n//9*9
        # the steady turning error the miss stands for: miss over the picture's own loss of turn a step
        B[key].append(dict(d=[sg*v for v in d],d2=[sg*v for v in d2],x=[sg*v for v in x],v=a['v'],T=sg*T,b=sg*a['b'][1],ba=sg*a['b'][0],xh=[sg*v for v in a['xh']],yl=1-a['phi'][4][4]))
print('miss a second toward the turn, deg/s^2, as it is -> with the braced legs known. T = the legs\' extra torque on the board, N.m; trunk b = what the balance had learned of it.')
print(f"{by:>5s} {'steps':>5s} {'v':>5s} {'lean':>5s} {'roll':>5s} {'turn':>6s} {'twist':>6s} | {'trunk rate':>16s} | {'turn':>16s} | {'roll rate':>16s} | {'lean rate':>16s} | {'T':>5s} {'trunk b':>7s}")
for k in sorted(B):
    q=B[k]
    if len(q)<40: continue
    m=lambda f: sum(f(z) for z in q)/len(q)
    c=lambda i: f"{m(lambda z:z['d'][i])*D*HZ:7.0f} ->{m(lambda z:z['d2'][i])*D*HZ:6.0f}"
    print(f"{k:5d} {len(q):5d} {m(lambda z:z['v']):5.1f} {m(lambda z:z['x'][2])*D:5.1f} {m(lambda z:z['x'][0])*D:5.1f} {m(lambda z:z['x'][4])*D:6.1f} {m(lambda z:z['x'][6])*D:6.1f} | {c(7)} | {c(4)} | {c(1)} | {c(3)} | {m(lambda z:z['T']):5.1f} {m(lambda z:z['b']):7.1f}")
