# reached.py NAME [cN]: what the numbers told and what the body reached, over the rides that came round: wound up (button to throw), thrown (throw to highest nose + 0.05), turned (the 0.3 s after)
import json,sys,os,glob,numpy as np
T=os.environ['TT']; name=sys.argv[1]; want=sys.argv[2] if len(sys.argv)>2 else None; G=[]
for f in sorted(glob.glob(f'{T}/seek/{name}-s*.jsonl')):
    L=[json.loads(l) for l in open(f)]; C=L[0]['columns']; D=np.fromfile(f[:-6]+'.f32',np.float32).reshape(-1,len(C)) if os.path.getsize(f[:-6]+'.f32') else None
    if D is None: continue
    for d in L[1:]:
        if d.get('kind')!='ride' or not d['count'] or (want and not d['name'].endswith(' '+want)): continue
        m=d['m']
        if m.get('s45',9)>.65 or (m.get('sTop') or {}).get('nose',0)<30 or 'over' in m and m['over'] is not None: continue
        a=D[d['at']:d['at']+d['count']]; g=lambda k:a[:,C.index(k)].astype(float); sn=np.where(g('snap')>.05)[0]; th=np.where((g('snap')>.05)&(g('stick')<-.45))[0]
        ny=2*(g('qy')*g('qz')-g('qw')*g('qx')); nx=2*(g('qx')*g('qz')+g('qw')*g('qy')); seen=np.degrees(np.arctan2(ny,-nx))
        if not len(sn) or not len(th): continue
        i,j=sn[0],th[0]; k=j+int(np.argmax(np.where(np.abs(seen[j:])<90,seen[j:],-99)[:60])); e=min(len(a)-1,k+18); S={'wound':(i,j+1),'thrown':(j,k+4),'turned':(k+3,e+1)}; row={}
        for n,(p,q) in S.items():
            s=slice(p,max(p+1,q)); tw=g('twist')[s]; ex=g('ext')[s]; row[n]=dict(shoulders=(tw.min(),tw.max()),pace=np.abs(np.diff(g('twist')[p:max(p+2,q)])).max()*60,trunk=(g('swing')[s].min(),g('swing')[s].max()),lean=(g('bank')[s].min(),g('bank')[s].max()),ask=(g('ask')[s].min(),g('ask')[s].max()),deck=(g('roll')[s].min(),g('roll')[s].max()),feet=(100*g('copx')[s].min(),100*g('copx')[s].max()),along=(100*g('copz')[s].min(),100*g('copz')[s].max()),legs=(ex.min(),ex.max()),legpace=np.abs(np.diff(g('ext')[p:max(p+2,q)])).max()*60,load=(g('load')[s].min(),np.nanmax(g('load')[s])))
        G.append((d['name'],row)); 
print(len(G),'rides that came round:',', '.join(n for n,_ in G)[:300])
for n in('wound','thrown','turned'):
    print(n); 
    for k in ('shoulders','pace','trunk','lean','ask','deck','feet','along','legs','legpace','load'):
        v=[r[n][k] for _,r in G]
        if not v: continue
        if isinstance(v[0],tuple): lo,hi=[x[0] for x in v],[x[1] for x in v]; print(f"  {k:9s} from {np.median(lo):7.2f} ({min(lo):.2f} to {max(lo):.2f}) to {np.median(hi):7.2f} ({min(hi):.2f} to {max(hi):.2f})")
        else: print(f"  {k:9s} {np.median(v):7.2f} ({min(v):.2f} to {max(v):.2f})")
