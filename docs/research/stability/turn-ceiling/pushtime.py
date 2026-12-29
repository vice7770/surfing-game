"""When the legs push in the turns best.ts found, against the deepest lean and the most pull: python3 pushtime.py <best.jsonl> …"""
import json,sys
for f in sys.argv[1:]:
    for r in map(json.loads,open(f)):
        if not r.get('rides'): continue
        q=r['rows'][:130]; legs=[z[7] for z in q]; lean=[z[2] for z in q]; pull=[z[1] for z in q]
        # the largest rise of the legs within the ride up to 1.6 s
        best=(0,0,0)
        for i in range(0,96):
            for j in range(i+3,min(97,i+48)):
                if legs[j]-legs[i]>best[0]+.002: best=(legs[j]-legs[i],i,j)
        d,i,j=best
        if d<.05: print(r['kind'],r.get('ask',r['speed']),r['stance'],'no push (',round(100*d),'cm )'); continue
        a=next(k for k in range(i,j+1) if legs[k]-legs[i]>=.1*d); b=next(k for k in range(i,j+1) if legs[k]-legs[i]>=.9*d)
        m=max(range(len(lean)),key=lambda k:lean[k]); p=max(range(len(pull)),key=lambda k:pull[k])
        print(r['kind'],r.get('ask',r['speed']),r['stance'],f"push {100*d:.0f} cm from {q[a][0]:.2f} to {q[b][0]:.2f} s | lean {lean[a]:.0f} at its start, deepest {lean[m]:.0f} at {q[m][0]:.2f} | pull {pull[a]:.2f} at its start, most {pull[p]:.2f} at {q[p][0]:.2f}")
