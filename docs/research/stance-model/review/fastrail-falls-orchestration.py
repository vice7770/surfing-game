# Which Compress balance falls does fastRail remove, and at what speed did the board go? (stability report's 1 s turn)
import sys, json, statistics as st
off,on=[{r['id']:r for r in (json.loads(l) for l in open(p+'/rides.jsonl') if l.strip())} for p in sys.argv[1:3]]
for s in ('none','compress','crouch'):
    ids=[i for i,r in off.items() if r['group']=='big' and r['script'].startswith(s+':')]
    a={i for i in ids if off[i]['cause']=='balance'}; b={i for i in ids if on[i]['cause']=='balance'}
    print(s,'off',len(a),'on',len(b),'| gone',sorted(a-b),'| new',sorted(b-a),'| kept',sorted((i,off[i]['fellAt'],on[i]['fellAt']) for i in a&b))
