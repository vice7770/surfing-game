"""same.py <folder/arm> <folder/arm> <groups> <seas>: are the rides of two run folders the same in every field they both have? Prints how many are, and where the others part."""
import json,os,sys
R='rs/runs/'; A,B,gs,seas=sys.argv[1:5]
def rows(root,g,s):
    p=f'{R}{root}/{g}/big_s{s}.jsonl'; D={}; done=False
    if not os.path.exists(p): return D,None
    for l in open(p):
        d=json.loads(l)
        if d['kind'] in('ride','summary'): D.setdefault((d['wave'],d['script']),{})[d['kind']]=d
        elif d['kind']=='done': done=True
    return D,done
tot=eq=0
for g in gs.split(','):
    for s in seas.split(','):
        (a,da),(b,db)=rows(A,g,s),rows(B,g,s); ks=sorted(set(a)&set(b)); same=0; out=[]
        for k in ks:
            bad=None
            for kind in ('ride','summary'):
                x,y=a[k].get(kind),b[k].get(kind)
                if (x is None)!=(y is None): bad=kind+' missing'; break
                if x is None: continue
                for f in sorted(set(x)&set(y)):
                    if x[f]==y[f]: continue
                    bad=f"{f} from step {next((i for i,(p,q) in enumerate(zip(x[f],y[f])) if p!=q),min(len(x[f]),len(y[f])))}" if isinstance(x[f],list) else f'{f}: {x[f]} / {y[f]}'; break
                if bad: break
            if bad is None: same+=1
            else: out.append((k,bad,a[k]['summary']['fellAfterStand'],b[k]['summary']['fellAfterStand']))
        tot+=len(ks); eq+=same
        print(f'{g} sea {s}: {same} of {len(ks)} the same'+('' if len(a)==len(b)==len(ks) else f' (rides {len(a)} and {len(b)})')+('' if da and db else ' NOT COMPLETE'))
        for o in out[:6]: print('    ',o)
print('all:',eq,'of',tot)
