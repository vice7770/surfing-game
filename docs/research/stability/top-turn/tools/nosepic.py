# nosepic.py OUT.jpg "TAG=ARM[~word]=name" … : the nose as the beach sees it, over the time from its highest: a line for every turn whose nose the beach sees come to 45 below before the surfer falls, on the count's four waves,
# beside the band between the five top turns of the clips (`clips.json`). TT: the folder of the runs; END: s shown; WS: other waves than the count's four (`ps:1,ps:2`)
import sys,os,json; PIC,*SETS=sys.argv[1:]; sys.path.insert(0,'.'); sys.argv=['x']
src=open('kicks.py').read().split("if a[1]=='arms'")[0]; exec(src)
from PIL import Image,ImageDraw,ImageFont
SHORT=.35 # the nose counts only while the beach sees at least this share of its length
WS=[tuple(w.split(':')) for w in os.environ.get('WS','b1:5,b2:6,m1:4,m2:6').split(',')]
C=[c for c in json.load(open('clips.json')).values() if isinstance(c,dict) and c['kind']=='top']; PT=[[(0.,c['top'])]+[(c[k],y) for k,y in(('T2',30),('T3',0),('T4',-30),('T5',-45)) if k in c] for c in C]
def turn(r,o,n):
    """From the highest nose the beach sees within 1.5 s of the stick, up to 45 below; the angle is not told while the beach sees less than SHORT of the nose's length (the board within 20 degrees of pointing at the beach or away from it). Toward the beach (from above 60 or more round, and seen 10 or more down from the highest) the turn is done there; away from it, into the wave, nothing is told: no turn counted."""
    x,y,z,w=(r.c(q) for q in('qx','qy','qz','qw')); A=np.where(np.hypot(2*(x*z+w*y),2*(y*z-w*x))<SHORT,np.nan,r.seen)[o:n]; g=r.round[o:n]-360*round(float(r.round[o])/360); ok=~np.isnan(A)
    if ok[:90].sum()<4: return None
    B_=np.where(ok,A,-999.); k=int(np.argmax(B_[:90]))
    if A[k]<10: return None
    for i in range(k,len(A)):
        if not ok[i]: return (A[k:i],'at the beach') if g[i]<=-60 and A[i-1]<=min(5,A[k]-10) else None
        if A[i]<=-45: return (A[k:i+1],'45') if A[i]>-90 else None
    return None
L=[]
for g in SETS:
    tag,arm,name=g.split('='); arm,_,w=arm.partition('~'); S=[]; thrown=0
    for r in runs(tag,sorted({s for s,_ in WS})):
        if (r.sea,str(r.wave)) not in WS or not r.name.startswith(('time','nose')) or r.arm!=arm or (w and not r.name.endswith(' '+w)): continue
        d=look(r)
        if not d['thrown']: continue
        thrown+=1; o=int(np.searchsorted(r.t,d['over']-1e-3)); n=len(r.t) if r.fell is None else int(np.searchsorted(r.t,r.fell-1e-3))
        if n-o<4: continue
        u=turn(r,o,n)
        if u is not None and len(u[0])<=120: S.append((*u,r.sea,r.wave,r.name))
    L.append((name,S)); e=[(len(x[0])-1)/60 for x in S]
    if os.environ.get('EACH'): print('\n'.join(f'    {x[2]}:{x[3]} {x[4]:20s} {x[0][0]:3.0f} up, last {x[0][-1]:4.0f}, {(len(x[0])-1)/60:.2f} s, {x[1]}' for x in S))
    print(f"{name}: thrown {thrown}, the beach sees {len(S)} come round ({sum(x[1]=='45' for x in S)} to 45 below, {sum(x[1]!='45' for x in S)} until the nose points at the beach); highest {np.median([x[0][0] for x in S]):.0f}, in {np.median(e):.2f} s in the middle, quickest {min(e,default=0):.2f}, within 0.5 s {sum(v<=.5 for v in e)}")
print('clips: 45 below',[p[-1][0] for p in PT])
Z=2; W,H=1600*Z,900*Z; X0,X1,Y0,Y1=170*Z,1530*Z,110*Z,780*Z; img=Image.new('RGB',(W,H),'#ffffff'); D=ImageDraw.Draw(img); f=lambda s: ImageFont.truetype('/System/Library/Fonts/HelveticaNeue.ttc',s*Z)
hi,lo,end=68,-60,float(os.environ.get('END','1.6')); px=lambda t:X0+(X1-X0)*t/end; py=lambda a:Y0+(Y1-Y0)*(hi-a)/(hi-lo); INK='#666666'
band=np.arange(0,max(p[-1][0] for p in PT)+.001,.005); ys=np.array([np.interp(band,[q[0] for q in p],[q[1] for q in p]) for p in PT]); D.polygon([(px(t),py(a)) for t,a in zip(band,ys.max(0))]+[(px(t),py(a)) for t,a in zip(band[::-1],ys.min(0)[::-1])],fill='#dbe3ec')
for a in range(lo,hi+1,30): D.line([(X0,py(a)),(X1,py(a))],fill='#c2c2c2' if a==0 else '#e7e7e7',width=(2 if a==0 else 1)*Z); D.text((X0-16*Z,py(a)),f"{abs(a)}° up" if a>0 else f"{abs(a)}° down" if a<0 else 'level',font=f(24),fill=INK,anchor='rm')
for i in range(int(round(end/.2))+1): D.text((px(.2*i),Y1+18*Z),f'{.2*i:.1f}',font=f(24),fill=INK,anchor='mt')
D.text((20*Z,56*Z),'nose, seen from the beach',font=f(26),fill=INK,anchor='ls'); D.text((X1,Y1+62*Z),'seconds from the highest nose',font=f(26),fill=INK,anchor='rt')
COL=['#c2541a','#257de0','#767676']
for (name,S),ink in [*zip(L,COL)][::-1]:
    for u,*_ in S:
        p=[(px(i/60),py(a)) for i,a in enumerate(u)]; D.line(p,fill=ink,width=3*Z,joint='curve'); c=p[-1]; D.ellipse([c[0]-6*Z,c[1]-6*Z,c[0]+6*Z,c[1]+6*Z],fill=ink,outline='#ffffff',width=2*Z)
x=X1-10*Z
for j,(name,ink) in enumerate([('surfers in the videos','band')]+[(n,i) for (n,_),i in zip(L,COL)]):
    y=Y0+(72+44*j)*Z; D.text((x,y),name,font=f(28),fill='#191919',anchor='rm'); w=D.textlength(name,font=f(28)); D.rounded_rectangle([x-w-62*Z,y-(12 if ink=='band' else 2)*Z,x-w-16*Z,y+(12 if ink=='band' else 2)*Z],radius=2*Z,fill='#dbe3ec' if ink=='band' else ink)
if os.path.dirname(PIC): os.makedirs(os.path.dirname(PIC),exist_ok=True)
img.resize((1600,900),Image.LANCZOS).save(PIC,quality=93); print(PIC)
