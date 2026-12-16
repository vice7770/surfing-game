"""foamcount.py <root> <arms> <seas>: for every fall of the steering surfer in the short recordings: the biggest change of the water's shoreward speed under the board in 0.3 s during the last 0.8 s,
and the same over the whole ride before that. Says whether the water moved before the fall."""
import json,sys,math
root,arms,seas=sys.argv[1],sys.argv[2].split(','),sys.argv[3].split(',')
def jump(z,a,b,n=18):
    best=(0,0)
    for i in range(max(a,n),b):
        d=z[i]-z[i-n]
        if abs(d)>abs(best[0]): best=(d,i)
    return best
for arm in arms:
    print(arm)
    for s in seas:
        D={}
        for l in open(f'rs/runs/{root}/{arm}/U/big_s{s}.jsonl'):
            d=json.loads(l)
            if d['kind'] in('km','summary'): D.setdefault((d['wave'],d['script']),{}).setdefault(d['kind'],[]).append(d)
        for (w,sc),v in D.items():
            S=v['summary'][0]; K=v.get('km',[]); f=S.get('fellAfterStand')
            z=[k['w'][13] for k in K]; n=len(z)
            if f is None or f>=8 or n<60: 
                j,i=jump(z,0,n); print('  %s %2d %s up at 8 s          | biggest change of the water in 0.3 s: %+.1f m/s at %.1f s'%(s,w,sc[7:],j,i/60)); continue
            j,i=jump(z,n-48,n); e,q=jump(z,0,n-48) if n>70 else (0,0); v5=K[max(0,n-31)]['v']
            print('  %s %2d %s %.2f s %-10s %4.1f m/s | last 0.8 s: %+.1f m/s (from %.1f), %.2f s before the end | before: %+.1f at %.1f s'%(s,w,sc[7:],f,S.get('cause'),v5,j,z[i-18] if i>=18 else z[0],(n-1-i)/60,e,q/60))
