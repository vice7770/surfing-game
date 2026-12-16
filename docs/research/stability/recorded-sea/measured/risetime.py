"""risetime.py <t> <target m> <label=root/arm>...: rides where R2 is let go for good at <t> s: how long the legs take to come up to <target> m of fold (+0.02), the load's highest and lowest in the second after, the lean at the let-go and 0.5 s later, and who falls within 1.2 s"""
import json,sys,statistics as st
t0,target=float(sys.argv[1]),float(sys.argv[2])
def load(p):
    R={}
    for s in '1345':
        try: f=open(f'{p}/V/big_s{s}.jsonl')
        except FileNotFoundError: continue
        for l in f:
            d=json.loads(l)
            if d.get('kind')=='ride' and 'cm' in d and 'fo' in d and d['script'].endswith('n5-60-20'): R[(s,d['wave'],d['script'])]=d
    return R
q=lambda v,p: sorted(v)[min(len(v)-1,int(p*len(v)))] if v else float('nan')
for a in sys.argv[3:]:
    n,p=a.split('='); R=load(p); i=int(t0*60); T=[]; hi=[]; lo=[]; b0=[]; b5=[]; down=0; N=0; late=0
    for d in R.values():
        if len(d['v'])<=i+2: continue
        N+=1; down+=len(d['v'])<(t0+1.2)*60
        up=next((k for k in range(i,len(d['fo'])) if d['fo'][k]<=target+0.02),None)
        if up is None: late+=1
        else: T.append((up-i)/60)
        w=d['ld'][i:i+60]; hi.append(max(w)); lo.append(min(w)); b0.append(abs(d['b'][i]))
        if len(d['b'])>i+30: b5.append(abs(d['b'][i+30]))
    print(f"{n:8s} n {N:2d} | up after {q(T,.5):.2f} s (a quarter {q(T,.25):.2f}, three quarters {q(T,.75):.2f}), never {late} | load: highest {q(hi,.5):.2f}, lowest {q(lo,.5):.2f} | lean {q(b0,.5):.0f} -> {q(b5,.5):.0f} deg after 0.5 s | down within 1.2 s {down}")
