"""cycles.py <root> <seeds> <arm…>: the line drive's long rides: how long he stays up, how many times he comes back up the wave and drops again (a low in speed under 7 m/s followed by 2 m/s or more back), his speed at each bottom, and the ground covered along the wave."""
import json,sys,statistics as st
root,seeds,arms=sys.argv[1],sys.argv[2].split(','),sys.argv[3:]
for arm in arms:
    ends=[];cyc=[];peaks=[];along=[];mean=[]
    for s in seeds:
        R={};E={}
        for l in open(f'runs/{root}/{arm}/V/big_s{s}.jsonl'):
            d=json.loads(l); k=(d.get('wave'),d.get('script'))
            if d['kind']=='ride': R[k]=d
            elif d['kind']=='summary': E[k]=d
        for k in R:
            f=E[k].get('fellAfterStand'); n=int((f if f is not None else 16)*60); v=[x or 0 for x in R[k]['v'][:n]]
            # peaks and lows of the speed, 2 m/s apart
            P=[];up=True;hi=v[0] if v else 0;lo=hi
            for x in v[:-30] if f is not None else v:
                if up:
                    hi=max(hi,x)
                    if x<hi-2: P.append(hi);up=False;lo=x
                else:
                    lo=min(lo,x)
                    if x>lo+2: up=True;hi=x
            if up: P.append(hi)
            ends.append(f if f is not None else 16); cyc.append(len(P)); peaks.append(P); x=[q for q in R[k]['px'][:n] if q is not None]; along.append(max(x)-min(x) if x else 0); mean.append(st.mean(v) if v else 0)
    print(f"{arm:5s} n {len(ends)} | median time up {st.median(ends):.1f} s | up at 8 s {sum(e>=8 for e in ends)}, 12 s {sum(e>=12 for e in ends)}, 16 s {sum(e>=16 for e in ends)} | drops per ride: {[cyc.count(i) for i in range(0,6)]} (0,1,2,..) | median top speed of drop 1, 2, 3: {[round(st.median(p[i] for p in peaks if len(p)>i),1) if sum(len(p)>i for p in peaks) else None for i in range(4)]} | along {st.median(along):.0f} m | mean speed {st.mean(mean):.1f}")
