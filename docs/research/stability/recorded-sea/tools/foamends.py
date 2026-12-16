"""foamends.py <root/arm> [seas]: how the steering rides end, on the waves that carry the surfer: with whitewater under the board in the last 1.6 s or not, fast or slow, early or late."""
import json,sys,statistics as st
root=sys.argv[1]; seas=sys.argv[2].split(',') if len(sys.argv)>2 else [str(i) for i in range(1,11)]
BAD=set(map(tuple,json.load(open('lr/badwaves.json')))) if __import__('os').path.exists('lr/badwaves.json') else set()
C={};tot=0;up=0;L=[]
for s in seas:
    R={}
    for l in open(f'rs/runs/{root}/U/big_s{s}.jsonl'):
        d=json.loads(l)
        if d['kind'] in('km','summary'): R.setdefault((d['wave'],d['script']),{}).setdefault(d['kind'],[]).append(d)
    for (w,c),v in R.items():
        if (s,w) in BAD or (int(s),w) in BAD or not v.get('summary'): continue
        tot+=1; f=v['summary'][0].get('fellAfterStand'); K=v.get('km',[])
        if f is None: up+=1; continue
        last=[r for r in K if r['n']/60>f-1.6]; foam=[r for r in last if r['ed'][0]==0]
        first=foam[0] if foam else None
        sp=st.median([r['v'] for r in K if f-1.6<r['n']/60<f-1.0] or [0])
        key=('before 2 s' if f<2 else 'later',('foam' if foam else 'no foam'),('at 6 m/s or more' if sp>=6 else '4.5 to 6' if sp>=4.5 else 'under 4.5'))
        C[key]=C.get(key,0)+1; L.append((s,w,c[-5:],round(f,2),key,round(sp,1)))
print(root,tot,'rides,',up,'up after 8 s,',tot-up,'fall')
for k in sorted(C): print('  ',C[k],*k,sep=' | ')
json.dump(L,open(f"lr/ends_{root.replace('/','_')}.json",'w'))
