# quick.py SEA:WAVE,… TAG[=ARM~] words… [TAG words…] : how many of the thrown hands come 45 below within the clips' times (0.40 and 0.65 s from the highest nose), and 20 below within 0.3; the 24 hands thrown by the clock, with ALL=1 all 42
import sys,os; a=sys.argv[1:]; sys.path.insert(0,'.'); sys.argv=['x','x']
src=open('kicks.py').read().split("if a[1]=='arms'")[0]; A=a; exec(src); a=A
W=a[0].split(','); ALL=os.environ.get('ALL')=='1'
for x in a[1:]:
    tag,w=x.split('~'); D=[]
    for r in runs(tag,sorted({q.split(':')[0] for q in W})):
        if f'{r.sea}:{r.wave}' not in W or not r.name.endswith(' '+w) or r.name.startswith('trunk') or not (ALL or r.name.startswith('time')): continue
        d=more(look(r),r); d['lost']=r.fell; D.append(d)
    H=[d for d in D if d['thrown']]; c=[d['c45'] for d in H if d.get('c45') is not None]; e=[d['c20'] for d in H if d.get('c20') is not None]
    print(f"{x:10s} {len(D)} hands, thrown {len(H)} | 20/45 {len(e)}/{len(c)} | 45 within 0.40 {sum(v<=.4 for v in c)}, 0.50 {sum(v<=.5 for v in c)}, 0.65 {sum(v<=.65 for v in c)}, 0.80 {sum(v<=.8 for v in c)}, 1.0 {sum(v<=1 for v in c)} | 20 within 0.30 {sum(v<=.3 for v in e)}, 0.45 {sum(v<=.45 for v in e)} | rate 45ers {F(mid([d['rate'] for d in H if d.get('c45') is not None]),0)} | down 1/2 s {sum(d['lost'] is not None and d['lost']-d['over']<=1 for d in H)}/{sum(d['lost'] is not None and d['lost']-d['over']<=2 for d in H)}")
