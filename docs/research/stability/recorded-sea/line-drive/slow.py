"""slow.py <full.jsonl> <wave> <script end> [seconds]: the last seconds of a ride from the full rows, a line each 0.1 s."""
import json,sys,math
p,w,sc=sys.argv[1],int(sys.argv[2]),sys.argv[3]; back=float(sys.argv[4]) if len(sys.argv)>4 else 2.0
T={};fell=None;cause=None
for l in open(p):
    d=json.loads(l)
    if d.get('wave')!=w or not str(d.get('script','')).endswith(sc): continue
    if d['kind']=='summary': fell=d['fellAfterStand'];cause=d['cause']; continue
    if 'tS' in d: T.setdefault(round(d['tS']*60),{})[d['kind']]=d
print(p.split('/')[-1],'wave',w,sc,'fell',fell,cause)
ks=sorted(T); end=ks[-1]
print('  tS   vW  ahead slope | nose roll rail bank  ask want | body: over feet fwd, up | res lim    | N/mg  wet  | stick course')
for k in ks:
    if k<end-back*60 or (end-k)%6: continue
    r=T[k]; f,o,b,q=r.get('f',{}),r.get('o',{}),r.get('b',{}),r.get('p',{})
    sl=b.get('sl',[0,0]); bf=b.get('bf',[0,0,1]); 
    print(f"{k/60:5.2f} {f.get('vW',0):5.1f} {b.get('aoc') if b.get('aoc') is not None else float('nan'):5.1f} {math.degrees(math.atan(math.hypot(*sl))):5.1f} | {math.degrees(math.asin(bf[1])):5.1f} {o.get('roll',0):5.1f} {o.get('rail',0):5.1f} {o.get('bank',0):5.1f} {o.get('ask',0):5.1f} {o.get('want',0):5.1f} | {q.get('Gz',0):6.3f} {q.get('Lw',0):6.3f} | {f.get('res',0):5.2f} {str(f.get('lim')):6s} | {q.get('N',0)/ (73*9.81):4.2f} {b.get('wet',0):5.3f} | {f.get('st',0):5.2f} {o.get('hdg',0):6.1f} {f.get('crs',0):6.1f}")
