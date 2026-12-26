"""samerows.py <the search's folder> <folder of the rides ridden again>: a found ride and the same letters ridden again from the stand as a plain hand, in every number of every row (31 numbers, twenty times a second). `hand.py --prove` compares only the time, the metres along and the moment the nose was 45 deg round."""
import glob,json,os,sys
B={}
for f in sorted(glob.glob(sys.argv[1]+'/S-*.jsonl')):
    for l in open(f):
        d=json.loads(l)
        if d['kind']=='control': s=(d['swell'][0].upper(),d['seed'])
        elif d['kind']=='best': B[(*s,d['wave'],d['plan'],d.get('from'))]=d
same=other=0; none=[]
for f in sorted(glob.glob(sys.argv[2]+'/R-*.jsonl')):
    want=json.load(open(f[:-1]))['want']; P={}; E={}
    for l in open(f):
        d=json.loads(l)
        if d['kind']=='control': s=(d['swell'][0].upper(),d['seed']); cols=d['cols']
        elif d['kind']=='p': P.setdefault((d['wave'],d['style']),[]).append(d['p'])
        elif d['kind']=='end': E[d['wave'],d['style']]=d
    for name,w in want.items():
        b=B.get((*s,w['wave'],w['plan'],w['like']))
        if b is None: none.append((s,name)); continue
        mine=P[w['wave'],name]; e=E[w['wave'],name]; n=min(len(mine),len(b['rows'])); bad=[(i,c) for i in range(n) for c,x,y in zip(cols,mine[i],b['rows'][i]) if x!=y]
        ok=not bad and abs(len(mine)-len(b['rows']))<=1; same+=ok; other+=not ok
        print(f"{s[0]}{s[1]}/{w['wave']} {name}: {n} rows, {'every number the same' if not bad else f'{len(bad)} numbers differ, first {bad[:3]}'}; rows {len(mine)} and {len(b['rows'])}; along {e['along']} and {w['far']} m")
print(same,'the same in every number,',other,'not; not among the rides written whole:',none)
