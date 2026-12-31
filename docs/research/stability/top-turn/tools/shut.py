# shut.py FILE… : the steepest water in front of the crest while the button is held, hand by hand, one line a wave
import json,sys
for f in sys.argv[1:]:
    W={}
    for l in open(f):
        d=json.loads(l)
        if d.get('kind')=='ride' and d.get('sight'):
            s=d['sight']; W.setdefault(d['wave'],[]).append((s[0][8],max(x[8] for x in s),max(x[1] for x in s),d['name'],round((d.get('begins') or [0])[-1],1)))
    for w,v in sorted(W.items()): print(f.split('/')[-1],'wave',w,len(v),'hands | at the press',f'{min(x[0] for x in v):.0f} to {max(x[0] for x in v):.0f}','| most while held',f'{min(x[1] for x in v):.0f} to {max(x[1] for x in v):.0f}','| gate opened',sum(x[2]>0 for x in v),[x[3:]+(x[0],x[1]) for x in v if x[1]>=33][:4])
