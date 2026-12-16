# How the rides end that one balance loses and the other keeps: the last lean, how fast it went, the speed, foam under the board in the last 1.6 s.
import json,glob,statistics as st,sys
def load(root):
    R={};F={}
    for p in glob.glob(f'rs/runs/{root}/U/big_s*.jsonl'):
        s=int(p.split('_s')[-1].split('.')[0])
        for l in open(p):
            if '"km"' not in l[:40] and '"summary"' not in l: continue
            d=json.loads(l); k=(s,d['wave'],d['script'])
            if d['kind']=='km': R.setdefault(k,[]).append(d)
            elif d['kind']=='summary': F[k]=(d['fellAfterStand'],d.get('cause'))
    return R,F
A,FA=load(sys.argv[1]); B,FB=load(sys.argv[2])
rows=[]
for k in FB:
    if k not in FA: continue
    a,b=FA[k][0],FB[k][0]
    if a is None and b is not None:
        K=B[k]; end=K[-1]; sg=1 if k[2].endswith('L') else -1
        last=[r for r in K if r['n']>=end['n']-36]
        foam=any(r['ed'][0]==0 for r in K if r['n']>=end['n']-96)
        lean=lambda r:-sg*r['x'][2]*57.3
        at=lambda t:min(K,key=lambda r:abs(r['n']-(end['n']-60*t)))
        rows.append((k,round(b,2),FB[k][1],[round(lean(at(t))) for t in(1.0,.6,.3,0)],round(st.median(r['v'] for r in last),1),'foam' if foam else '-',[round(r,2) for r in (at(.6)['x'][1]*57.3*-sg,at(.6)['x'][3]*57.3*-sg)]))
for r in sorted(rows): print(*r)
print(len(rows),'lost;', sum(1 for r in rows if r[5]=='foam'),'with foam;', sum(1 for r in rows if max(abs(x) for x in r[3][:3])>=38),'past 38 deg;', sum(1 for r in rows if r[1]<2),'before 2 s')
