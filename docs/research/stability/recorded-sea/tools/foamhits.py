"""foamhits.py <root/arm> [seas]: every time the whitewater comes under the board on the steering rides, and how it ends.
A hit: the layer under the board's middle goes over 3 cm (`ed` of pulse.ts) after at least 0.2 s without it, once the surfer has stood 1 s. Told for each: how long before it the edge was 1, 2 and 3 m off,
from where it comes, the lean, the push, where the feet press and the speed at the hit, how long the board stays in it, and whether the surfer is down within 1 s of the hit, or of coming out."""
import json,sys,statistics as st
root=sys.argv[1]; FROM=int(60*float(__import__('os').environ.get('FROM','1'))); seas=sys.argv[2].split(',') if len(sys.argv)>2 else [str(i) for i in range(1,11)]
GOOD=json.load(open('lr/good.json')) if __import__('os').path.exists('lr/good.json') else None
def load():
    R={}
    for s in seas:
        for l in open(f'rs/runs/{root}/U/big_s{s}.jsonl'):
            d=json.loads(l)
            if d['kind'] in('km','summary'): R.setdefault((s,d['wave'],d['script']),{}).setdefault(d['kind'],[]).append(d)
    return {k:v for k,v in R.items() if v.get('summary') and v.get('km')}
if __name__=='__main__':
    R=load(); H=[]
    for k,v in R.items():
        K=v['km']; f=v['summary'][0].get('fellAfterStand')
        dry=12; i=0; n=len(K)
        while i<n:
            r=K[i]; on=r['ed'][0]==0
            if not on: dry+=1; i+=1; continue
            if dry>=12 and r['n']>=FROM:
                j=i
                while j+1<n and (K[j+1]['ed'][0]==0 or any(q['ed'][0]==0 for q in K[j+1:j+7])): j+=1
                back=K[max(0,i-120):i]
                def lead(m):
                    t=None
                    for q in reversed(back):
                        if q['ed'][0]<=m: t=q['n']
                        else: break
                    return None if t is None else (r['n']-t)/60
                H.append(dict(k=k,at=r['n']/60,out=K[j]['n']/60,stay=(K[j]['n']-r['n'])/60,fell=f,lean=-r['x'][2]*57.3,roll=-r['x'][0]*57.3,v=r['v'],push=r['ct'][0],cop=r['ct'][2],lead=[lead(m) for m in(1,2,3)],way=K[i-1]['ed'][1] if i else 0,i=i,j=j))
                i=j+1; dry=0; continue
            dry=0; i+=1
    print(root,len(R),'rides,',len(H),'hits after 1 s on',len({h['k'] for h in H}),'rides')
    die=lambda h:h['fell'] is not None and (h['fell']-h['at']<1.0 or h['fell']-h['out']<.5)
    D=[h for h in H if die(h)]; L=[h for h in H if not die(h)]
    for nm,Q in(('down within 1 s of it (or 0.5 s of coming out)',D),('rides on',L)):
        if not Q: continue
        m=lambda g:round(st.median(g),2)
        print(f"  {nm}: {len(Q)}; at {m([h['at'] for h in Q])} s; |lean| {m([abs(h['lean']) for h in Q])}; speed {m([h['v'] for h in Q])}; push {m([h['push'] for h in Q])}; presses {m([abs(h['cop'])*100 for h in Q])} cm out; stays {m([h['stay'] for h in Q])} s; edge 1/2/3 m off before it: {[m([h['lead'][a] for h in Q if h['lead'][a] is not None]) for a in range(3)]} s; from {sorted(round(h['way']) for h in Q)[::max(1,len(Q)//12)]}")
    json.dump(H,open(f"lr/hits_{root.replace('/','_')}.json",'w'))
