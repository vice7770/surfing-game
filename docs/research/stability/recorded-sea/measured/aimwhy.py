"""aimwhy.py <out root> <group> <seas> <arm,arm> <tag>: the cutback tick by tick from its start: what the stick asks, what the balance aims at, where its plan is, where the body is, the face's tilt across the board (all in the side of the cutback), then the nose, its rate, the speed, place, load, bar"""
import json,statistics as st,sys
root,g,seas,arms,tag=sys.argv[1:6]
med=lambda L,n=0: round(st.median(L),n) if L else None
for arm in arms.split(','):
    out=[]
    for s in seas.split(','):
        for l in open(f'runs/{root}/{arm}/{g}/big_s{s}.jsonl'):
            if '"ride"' not in l[:20]: continue
            d=json.loads(l)
            if not (tag in d['script'] and len(d['v'])>36 and d['v'][36]>=4.5): continue
            c=[int(x)%10 if x>=0 else -1 for x in d['cm']]; i4=next((i for i,x in enumerate(c) if x==4),None)
            if i4 is None: continue
            side=1 if d['as'][min(i4+20,len(d['as'])-1)]>=0 else -1
            out.append((d,i4,side))
    print('==',arm,tag,len(out),'rides')
    print('    t   n | stick asks  aims at  plan at  body at | face tilt  roll | nose  rate | speed ahead | place  load  bar')
    for k in range(-12,200,int(sys.argv[6]) if len(sys.argv)>6 else 18):
        X=[(d,i4+k,sd) for d,i4,sd in out if 0<=i4+k<len(d['v'])-6]
        if len(X)<3: break
        a=lambda j: med([sd*d['aim'][i][j] for d,i,sd in X if d.get('aim') and len(d['aim'][i])>j and d['aim'][i][j] is not None])
        f=lambda key,sgn=True,n=0: med([(sd if sgn else 1)*d[key][i] for d,i,sd in X if d.get(key) and d[key][i] is not None],n)
        rate=med([sd*(d['h'][min(i+6,len(d['h'])-1)]-d['h'][max(i-6,0)])*5 for d,i,sd in X])
        print(f"{k/60:5.1f} {len(X):3d} | {f('as')} | {a(0)} | {a(1)} | {f('b')} | {a(2)} {f('r')} | {f('h')} {rate} | {f('v',False,1)} {f('ah',False,1)} | {med([d['cp'][i][0] for d,i,sd in X if d.get('cp') and d['cp'][i]],3)} {med([d['ld'][i] for d,i,sd in X if d.get('ld') and d['ld'][i] is not None],2)} {med([d['q'][i] for d,i,sd in X],2)}")
