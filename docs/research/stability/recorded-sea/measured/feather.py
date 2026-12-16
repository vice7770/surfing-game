"""feather.py <label=root/arm,root/arm,…>…: letting the stick go and feathering it across the middle on a steep face (the slope under the board 10 deg or more, 1 s after the stand on, over 4.5 m/s): from one step to the next how far the aim
and the ankle's command jump, how often a second the ankle's command turns round, and how fast the nose goes with the stick in the middle."""
import json,sys
def pct(z,p): z=sorted(z); return z[min(len(z)-1,int(p*len(z)))] if z else float('nan')
for a in sys.argv[1:]:
    lab,ps=a.split('=',1); near=dict(aim=[],an=[],turn=[],n=0,rev=0); cross=[]; mid=[]; rest=dict(aim=[],an=[])
    for p in ps.split(','):
        import glob
        for f in glob.glob(p+'/V/big_s*.jsonl'):
            for l in open(f):
                if not l.startswith('{"kind":"ride"'): continue
                d=json.loads(l); n=len(d['st'])
                if n<61 or 'aim' not in d: continue
                for i in range(60,n-2):
                    if d['sl'][i]<10 or d['v'][i]<4.5 or i>n-30: continue
                    ja=abs(d['aim'][i+1][0]-d['aim'][i][0]) if d['aim'][i+1] and d['aim'][i] else None; jn=abs(d['an'][i+1]-d['an'][i])
                    q=near if abs(d['st'][i])<=0.2 else rest
                    if ja is not None: q['aim'].append(ja)
                    q['an'].append(jn)
                    if q is near:
                        near['n']+=1
                        if (d['an'][i+1]-d['an'][i])*(d['an'][i]-d['an'][i-1])<0 and jn>0.15 and abs(d['an'][i]-d['an'][i-1])>0.15: near['rev']+=1
                        if abs(d['st'][i])<0.05 and i+1<n: near['turn'].append(abs((d['h'][i+1]-d['h'][i-1]+180)%360-180)*30)
                    if d['as'][i]*d['as'][i+1]<0 and ja is not None: cross.append(ja)
    print(f"{lab:8s} stick within 0.2 of the middle: {near['n']/60:5.0f} s | aim a step: 95% {pct(near['aim'],.95):.2f}, most {max(near['aim'] or [0]):.1f} deg (stick away: {pct(rest['aim'],.95):.2f}, {max(rest['aim'] or [0]):.1f}) | ankle a step: 95% {pct(near['an'],.95):.2f}, most {max(near['an'] or [0]):.1f} (away: {pct(rest['an'],.95):.2f}, {max(rest['an'] or [0]):.1f}) | ankle turns round {60*near['rev']/max(1,near['n']):.1f} times a second | crossing the middle: {len(cross)} times, aim jumps {pct(cross,.5):.2f}, most {max(cross or [0]):.1f} | nose with the stick in the middle: {pct(near['turn'],.5):.0f}, 90% {pct(near['turn'],.9):.0f} deg/s")
