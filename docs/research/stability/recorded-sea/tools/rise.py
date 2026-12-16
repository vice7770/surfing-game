"""rise.py <root> <arms> <seeds> [group] [base of each arm, a:b,…]: a steering surfer's rides: falls before 1 s, between 1 and 2 s, after; and how light the feet were before a fall in the first second."""
import json,sys,statistics as st
root,arms,seeds=sys.argv[1],sys.argv[2].split(','),sys.argv[3].split(','); group=sys.argv[4] if len(sys.argv)>4 else 'U'
def load(a):
    D={}
    for s in seeds:
        try: f=open(f'{root}/{a}/{group}/big_s{s}.jsonl')
        except FileNotFoundError: continue
        q={}
        for l in f:
            d=json.loads(l)
            if d['kind']=='ride': q[(d['script'],d['wave'])]=d
            elif d['kind']=='summary' and d['stand'] is not None: D[(s,d['wave'],d['script'])]=(d['fellAfterStand'],d['cause'],q.get((d['script'],d['wave'])))
    return D
DD={a:load(a) for a in arms}
common=set.intersection(*[set(D) for D in DD.values()])
print('rides each had',len(common),{a:len(D) for a,D in DD.items()})
for a in arms:
    D=DD[a]; e1=e2=bal=stall=other=up=0; light=[]; T=[]; fast=[]
    for k in sorted(common):
        t,c,q=D[k]; T.append(t if t is not None else 8.0)
        v=q['v'] if q else []
        fast.append(sum(1 for x in v if x is not None and x>=6)/60)
        if t is None: up+=1; continue
        if t<2:
            if t<1: e1+=1
            else: e2+=1
            if q and q.get('lf') and t<1:
                w=[x for x in q['lf'][max(0,int(t*60)-12):int(t*60)] if x is not None]
                if w: light.append(min(w))
            continue
        late=[x for x in v[-30:] if x is not None]
        if late and st.median(late)<6: stall+=1
        elif c=='balance': bal+=1
        else: other+=1
    L=f"feet's least push in the 0.2 s before a fall in the first second: median {st.median(light):.2f} of the weight, under 0.4 in {sum(1 for x in light if x<0.4)} of {len(light)}" if light else ''
    print(f"{a:7} fall <1 s {e1:3} 1-2 s {e2:3} (both {e1+e2:3}) | balance {bal:3} stall {stall:3} other {other:2} | up {up:3} | middle {st.median(T):.2f} mean {st.mean(T):.2f} s | over 6 m/s {st.mean(fast):.2f} s | {L}")
