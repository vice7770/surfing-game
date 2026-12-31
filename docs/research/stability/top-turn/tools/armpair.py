# armpair.py SEA:WAVE,… TAG ARM… : quick.py's count for two or more games ridden with the same hands in one run (`ARMS`): all 42 hands, and hand by hand how many ride the same to the last digit, and what happens to those that do not
import sys,os; A=sys.argv[1:]; sys.path.insert(0,'.'); sys.argv=['x','x']
src=open('kicks.py').read().split("if a[1]=='arms'")[0]; a=['x','x']; exec(src)
W=A[0].split(','); D={}
for r in runs(A[1],sorted({q.split(':')[0] for q in W})):
    if f'{r.sea}:{r.wave}' in W and r.name.startswith(('time','nose')): d=more(look(r),r); d['lost']=r.fell; d['r']=r; D[(r.arm,r.sea,r.wave,r.name)]=d
for arm in A[2:]:
    L=[d for k,d in D.items() if k[0]==arm]; H=[d for d in L if d['thrown']]; c=[d['c45'] for d in H if d.get('c45') is not None]; e=[d['c20'] for d in H if d.get('c20') is not None]
    print(f"{arm:8s} {len(L)} hands, thrown {len(H)} | 20/45 {len(e)}/{len(c)} | 45 within 0.40 {sum(v<=.4 for v in c)}, 0.50 {sum(v<=.5 for v in c)}, 0.65 {sum(v<=.65 for v in c)}, 0.80 {sum(v<=.8 for v in c)}, 1.0 {sum(v<=1 for v in c)} | down 1/2 s {sum(d['lost'] is not None and d['lost']-d['over']<=1 for d in H)}/{sum(d['lost'] is not None and d['lost']-d['over']<=2 for d in H)}")
one=A[2]
for arm in A[3:]:
    same=0; rest=[]
    for k,d in D.items():
        if k[0]!=arm: continue
        o=D[(one,)+k[1:]]; x,y=o['r'].a,d['r'].a; n=min(len(x),len(y))
        if len(x)==len(y) and np.array_equal(np.nan_to_num(x),np.nan_to_num(y)): same+=1; continue
        i=next((i for i in range(n) if not np.array_equal(np.nan_to_num(x[i]),np.nan_to_num(y[i]))),n-1); rest.append((k,o,d,x[i][0]))
    print(arm,'same to the last digit',same,'| others',len(rest))
    for k,o,d,t in rest:
        f=lambda q:f"highest {q.get('top')} 45 {q.get('c45')} fell {q['lost'] and round(q['lost']-(q.get('over') or 0),2)}"
        print('  ',k[1],k[2],f'{k[3]:22s}',f'differs from {t:.2f} |',one,f(o),'|',arm,f(d))
