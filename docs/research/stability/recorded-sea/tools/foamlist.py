import json,sys,statistics as st
root=sys.argv[1]; H=json.load(open(f"lr/hits_{root.replace('/','_')}.json"))
from collections import defaultdict
W=defaultdict(list)
for h in H: W[(h['k'][0],h['k'][1])].append(h)
print(len(H),'hits on',len(W),'waves')
for w in sorted(W,key=lambda q:(int(q[0]),q[1])):
    for h in W[w]:
        f=h['fell']; d=None if f is None else round(f-h['at'],2)
        print(f"s{w[0]} w{w[1]:2d} {h['k'][2][12:]:7s} at {h['at']:.2f} v {h['v']:5.2f} lean {h['lean']:6.1f} roll {h['roll']:6.1f} from {h['way']:6.1f} stays {h['stay']:.2f} lead {[None if x is None else round(x,2) for x in h['lead']]} | fell {f if f is None else round(f,2)} = hit + {d}")
