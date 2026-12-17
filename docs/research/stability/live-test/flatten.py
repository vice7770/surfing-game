"""How many falls end with the board rolling flat under a leaning body: live test rides (lb_*.jsonl) and bench runs (folders of big_s*.jsonl)."""
import json,glob,sys
def sig(lean,roll,n):
    # the last 0.4 s: the board at least 14 deg on its rail, then within 8 deg of flat (or over the other way) at the end, the body still 25 deg or more over
    L=lean[-1:][0]; w=roll[max(0,n-24):]; s=1 if L<0 else -1   # a body leaning left (-) has its board rolled +
    return abs(L)>=25 and max(s*x for x in w)>=14 and s*roll[-1]<=8
for f in sys.argv[1:]:
    T=H=E=0; U=[]
    if f.endswith('.jsonl'):
        for l in open(f):
            d=json.loads(l)
            if not d['stand'] or d['end']!='fell' or d['rows'][0][9]>=4: continue
            T+=1; a=d['rows']; 
            if sig([x[1] for x in a],[x[2] for x in a],len(a)): H+=1; U.append((round(d['up'],2),a[-1][6],a[-12][9] if len(a)>12 else None))
    else:
        for g in glob.glob(f+'/*/big_s*.jsonl'):
            S={}; 
            for l in open(g):
                if l.startswith('{"kind":"ride"'):
                    d=json.loads(l); S[(d['script'],d['wave'])]=d
                elif l.startswith('{"kind":"summary"'):
                    d=json.loads(l); k=(d['script'],d['wave'])
                    if d.get('fell') is None or k not in S: continue
                    q=S[k]; n=len(q['b'])
                    if d['fellAfterStand']>8: continue
                    T+=1
                    if sig(q['b'],q['r'],n): H+=1; U.append(round(d['fellAfterStand'],2))
    print(f.split('/')[-2] if f.endswith('/foot0') else f,'falls',T,'| the board rolled flat under the leaning body',H,U[:30])
