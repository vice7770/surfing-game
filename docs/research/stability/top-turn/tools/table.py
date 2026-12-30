# table.py NAME [cN|best] : each start's throws in one line each: nose, share of the wall, times, hips' most, least load until level, over
import json,sys,os,glob
T=os.environ['TT']; n=sys.argv[1]; c=sys.argv[2] if len(sys.argv)>2 else 'best'
if c=='best': c='c'+open(f'{T}/seek/{n.replace(".best","")}.best.c').read()
for f in sorted(glob.glob(f'{T}/seek/{n}-s*.jsonl')):
    for l in open(f):
        d=json.loads(l)
        if d.get('kind')=='ride' and d['name'].endswith(' '+c): m=d['m']; t=m.get('sTop') or {}; print(d['name'],'up',t.get('nose'),'at',t.get('face'),'| level',m.get('s0','-'),'20',m.get('s20','-'),'45',m.get('s45','-'),'low',m.get('sLow'),'| hips',m.get('hang'),'| load',t.get('load'),'least',m.get('hold','-'),'| over',m.get('over','-'),'| falls',d['fell'],d['test'])
