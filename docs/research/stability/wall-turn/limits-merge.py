"""One table over the waves: merge.py '<label>=<file>:<case>[:<hand>][,<file>:<case>…]' … ; the same hands on every wave (R2 pressed again with the throw, t1 up to 1.35 from the piece's own first), shares of the whole grid."""
import json,sys,os,gzip
L={'A1':(0.32,0,0.73),'A2':(0.50,0.34,0.83),'A3':(0.20,0.10,0.27),'A4':(0.42,0.25,0.57),'A5':(3.0,1.9,3.7),'A6':(1.45,1.23,1.86),'A7':(0.40,0.27,0.65),'A8':(0.39,0.0,0.8),'A9':(1.06,0.86,1.83)}
PLAN={'G':98,'F':112,'A2':112,'B':112}; D=os.environ.get('RIDES',os.path.join(os.path.dirname(os.path.abspath(__file__)),'rides','limits'))
beside=lambda f: gzip.open(f'{D}/{f}.jsonl.gz','rt') if os.path.exists(f'{D}/{f}.jsonl.gz') else open(f'{D}/{f}.jsonl')
for a in sys.argv[1:]:
    label,parts=a.split('='); got=[]; n=0; waves=[]; falls=0; count=0
    for p in parts.split(','):
        f,c,*h=p.split(':'); h=h[0] if h else 'quick'; w=f.split('-')[1]; r=[json.loads(l) for l in beside(f)]
        r=[q for q in r if not q.get('trunk') and q['case']==c and q['hands']==h and q['again']==1 and (w!='F' or q['t1']<=1.36)]
        xs={q['x'] for q in r}; x=0.3 if 0.3 in xs else max(xs) if xs else 0; r=[q for q in r if q['x']==x]
        seen={}; 
        for q in r: seen[(q['t1'],q['t2'],q['let'])]=q
        got+=list(seen.values()); n+=PLAN[w]; waves.append(f"{w}{len(seen)}"); falls+=sum(q['fell'] is not None for q in seen.values())
    out=[]
    for k,(m,lo,hi) in L.items():
        v=[q[k] for q in got if q[k] is not None]; b=min(v,key=lambda x:abs(x-m)) if v else None
        out.append(f"{k} {b if b is not None else '-'} ({100*sum(lo<=x<=hi for x in v)/n:.0f})")
    deck=sorted(q['deck'] for q in got if q['deck'] is not None); legs=sorted(q['legs'] for q in got if q['legs'] is not None)
    print(f"{label:22s} {' '.join(waves):18s}",' | '.join(out),f"| nose>20 {100*sum((q['noseMost'] or 0)>20 and q['nose'] is not None for q in got)/n:.0f} | deck {deck[len(deck)//2] if deck else None} legs {legs[len(legs)//2] if legs else None} | fall {100*falls/max(1,len(got)):.0f}")
