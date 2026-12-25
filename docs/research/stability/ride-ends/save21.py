"""save21.py: every ride of the count, new rise and today's, with its class and the moment it was lost, one line a wave: rides.json"""
import json
from class21 import *
COLS,R,W=load('next11.pickle'); WH=whites(W,R); f2=lambda x,n=2: None if x is None else round(x,n)
out=[]; new=rides('next11.pickle','score2-next11.jsonl','score3-next11.jsonl',newgame); old=rides('next11.pickle','score2-next11.jsonl','score3-next11.jsonl',todays)
for w in sorted({r['wave'] for r in new}):
    g=R[(*w,'straight')]; c=med([g['own'][i][1] for i in g['own']]); p=WH[w][1] if w in WH else None; p=p if p and p>1 else None
    def rec(r):
        if r['T'] is None: return [r['hand'],None]
        b=r['b1']; return [r['hand'],f2(r['T']),r['cls'],r.get('sub'),f2(r['t2'] or .2),f2(r['t3'] or .2),[f2(b[0],1),f2(b[1],1),f2(b[2],1),f2(b[3],0),f2(b[4],0)] if b else None]
    out.append(dict(size={'B':'Big','M':'Medium'}[w[0]],sea=w[1],wave=w[2],crest=f2(c,1),white=f2(p,1),needed=f2(hypot(c,p),1) if p else None,straight=f2(life(g['end'])),new=[rec(r) for r in new if r['wave']==w],today=[rec(r) for r in old if r['wave']==w]))
head=dict(what="order 21: how every ride of the check of 02d670c8e ends within 5.1 s of the stand",ride=["hand","down at, s after the stand (null = up)","class","kind","last way out, s after the stand (still up 2 s later)","the same, 3 s","one second before: m/s over the ground, m/s through the water, m ahead of the own crest, m to the white along the wave, slope toward the beach in deg"],wave="crest, white, needed: m/s; needed = over the ground, to stay beside the white; straight = when the surfer who goes straight is down")
open('rides.json','w').write('{"head":'+json.dumps(head)+',\n"waves":[\n'+',\n'.join(json.dumps(o,separators=(',',':')) for o in out)+'\n]}\n'); print(len(out),'waves',sum(len(o['new']) for o in out),sum(r[1] is not None for o in out for r in o['new']),sum(len(o['today']) for o in out),sum(r[1] is not None for o in out for r in o['today']))
