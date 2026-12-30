# step 1: one clip as a hand on one wave. python plans1.py FOLDER FACES-TAG WAVE CLIP -> plans/s1-<clip>.json, all placed standing at the wave
import json,sys,itertools
B,tag,wave,clip=sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4]; C=json.load(open(sys.argv[5]))[clip]
F={}
for l in open(f'{B}/runs/faces-{tag}.jsonl'):
    o=json.loads(l)
    if o['wave']==wave: F[round(o['t'],1)]={c[0]:c for c in o['cells']}
P=[]
def crest(t,x):
    c=F.get(round(t,1),{}).get(x); return None if c is None else c[1]
# the clip's own seconds, from the highest nose: lead = the board is put down so long before it, already crouching (Compress held)
def hand(lead,over,snap,size=1):
    b0=C.get('B0',C['B1']-.1); go=C['B1']; so=C['S0'] if 'S0' in C else 0
    s=[{'r2':[1,0,.2],'until':{'t':max(.02,lead+b0)}},{'stick':[size,0,.1],'until':{'t':go-b0 if go>b0 else .02}},{'r2':[0,0,.1],'until':{'t':so+over-max(go,b0)}}]
    s.append({'stick':[-1,0,.1],'snap':[1,0,.05] if snap else 0,'until':{'t':C['T6']-(so+over)}}); s.append({'stick':0,'snap':0})
    return s
lead=1.2
for t,x,ahead,rnd in itertools.product((8,8.5,9),(44,48,52,56),(5,7),(-30,0)):
    z=crest(t,x)
    if z is None: continue
    for over in (0,-.2,-.4):
        for snap in (0,1): P.append({'name':f'{clip} {t} {x} {ahead} {rnd} {over} '+('snap' if snap else 'none'),'steps':hand(lead,over,snap),'place':{'t':t,'along':x,'crest':z,'ahead':ahead,'round':rnd,'speed':8},'ends':t+4})
json.dump(P,open(f'{B}/plans/s1-{clip}.json','w')); print(len(P),json.dumps(P[0]) if P else '')
