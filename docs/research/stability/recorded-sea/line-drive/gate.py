"""gate.py <roots> <arm> <seeds>: falls after 2 s on the line drive: did the board drop under 3 m/s (the lean switched off until 4 m/s again) before the fall, how long before, and which way did he go over: toward the wave or toward the beach?"""
import json,sys,statistics as st,collections
roots=sys.argv[1].split(','); arm=sys.argv[2]; seeds=sys.argv[3].split(',')
C=collections.Counter();lead=[];way=collections.Counter(); n=0; early=0; ups=0; gated_ok=0
for root in roots:
    for s in seeds:
        R={};E={}
        try: F=open(f'runs/{root}/{arm}/U/big_s{s}.jsonl')
        except FileNotFoundError: continue
        for l in F:
            d=json.loads(l); k=(d.get('wave'),d.get('script'))
            if d['kind']=='ride': R[k]=d
            elif d['kind']=='summary': E[k]=d
        for k in R:
            f=E[k].get('fellAfterStand'); m=int((f if f is not None else 8)*60); v=[x or 0 for x in R[k]['v'][:m]]; b=R[k]['b'][:m]; h=R[k]['h'][:m]
            # the latch: off once under 3 (after having been over 4), on again over 4
            on=True; off=None; spans=[]
            for i,x in enumerate(v):
                if on and x<3 and i>60: on=False; off=i
                elif not on and x>4: on=True; spans.append((off,i))
            if f is None: ups+=1; gated_ok+=len(spans)+(0 if on else 1); continue
            if f<2: early+=1; continue
            n+=1
            # which way he goes over: the body's lean at the end; riding right (path along -x) the wave is on his right: lean - is toward the wave
            last=next((x for x in reversed(b) if x is not None),0); right=k[1].endswith('R')
            hd=h[m-40] if m>40 and h[m-40] is not None else 0
            toward='wave' if (last<0)==(hd<0) else 'beach'
            if not on: C['off when he fell']+=1; lead.append((m-off)/60); way['off: toward the '+toward]+=1
            else: C['on when he fell']+=1; way['on: toward the '+toward]+=1
print(arm,'falls after 2 s',n,dict(C),'| off for (s) before the fall, median',round(st.median(lead),2) if lead else None,[round(x,1) for x in sorted(lead)],'|',dict(way),'| of',ups,'rides that last, times the lean went off and he rode on:',gated_ok)
