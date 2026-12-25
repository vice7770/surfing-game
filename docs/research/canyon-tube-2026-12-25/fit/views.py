"""views.py : two builder's pictures. sections.png: the lip on the approved wall through its fall, for three heights over the depth. along.png: one recorded wave's sheet (lipsheet.ts) with the wall held under it,
from three cameras, flat light, no water light, no foam: what is seen of the hollow, not how it will look."""
import sys,os,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from tubegeo import D,target
from onwall import hollow
B=json.load(open(D+'liptable.json')); TIP=B['tip']; ps=np.array(B['ps']); font=lambda n: ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',n)
smooth=lambda t: np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
def lip(over,p,H):
    C=B['cases']; c=0 if over<=C[1]['over'] else 1; w=np.clip((over-C[c]['over'])/(C[c+1]['over']-C[c]['over']),0,1.15); f=lambda k: np.array([[np.interp(p,ps,np.array(C[k]['at'])[:,j,i]) for i in (0,1)] for j in range(B['rows'])])
    R=(1-w)*f(c)+w*f(c+1); T=((1-w)*C[c]['T_rootH']+w*C[c+1]['T_rootH'])*H**.5; j=np.arange(B['rows']); off=R[-1,0]-target(1-R[-1,1],H)/H; R[:,0]-=off*smooth((j-TIP)/(B['rows']-1-TIP)); on=target(1-np.minimum(1,R[:,1]),H)/H; g=smooth((over-.8)/.12)*smooth(p/.25); R[:,0]=on+(R[:,0]-on)*g; return R*H,T
def landing(over):
    C=B['cases']; return float(np.interp(over,[c['over'] for c in C],[c['lands'] for c in C]))
def sections(out):
    W,Hh=1800,640; im=Image.new('RGB',(W,Hh),(250,250,248)); d=ImageDraw.Draw(im); S=112
    for n,(H,over,what) in enumerate(((1.66,.98,'1.66 m high: a lip, no tube'),(1.90,1.12,'1.90 m: a slit'),(2.11,1.24,'2.11 m: a tube'))):
        ox=80+n*590; oy=470; P=lambda x,y: (ox+90+x*S,oy-y*S); q=np.linspace(0,1,200); wall=np.c_[target(q,H),H*(1-q)]; back=np.c_[np.linspace(-1.4,0,30),H*(1-.25*(np.linspace(-1.4,0,30)/1.6)**2)]; full=np.r_[back,wall,[[3.9,0]]]
        d.polygon([P(*v) for v in full]+[P(3.9,-.4),P(-1.4,-.4)],fill=(196,222,228)); d.line([P(*v) for v in full],fill=(40,90,110),width=3)
        for k,p in enumerate((.3,.6,.9,None)):
            p=p or landing(over); R,T=lip(over,p,H); col=[(170,190,200),(120,160,180),(60,120,150),(10,60,100)][k]
            if k==3: d.polygon([P(*v) for v in R],fill=(150,196,210))
            d.line([P(*v) for v in R],fill=col,width=2 if k<3 else 4)
            if k==3: A,l,s,_=hollow(R/H,H); R3=R
        d.text((ox,18),what,font=font(27),fill=(20,20,20)); d.text((ox,56),f'{over:.2f} x the 1.70 m of water. Lands after {T*landing(over):.2f} s, {R3[TIP,0]:.2f} m ahead',font=font(17),fill=(70,70,70)); d.text((ox,80),f'hollow at the landing {l:.2f} x {s:.2f} m ({A:.2f} m2)' if A>.03 else 'hollow at the landing: next to none',font=font(17),fill=(70,70,70))
        d.line([P(0,-.55),P(1,-.55)],fill=(0,0,0),width=3); d.text(P(1.08,-.47),'1 m',font=font(17),fill=(0,0,0))
    d.text((80,Hh-62),'Light to dark: 0.3, 0.6 and 0.9 of the fall in the run, and the landing on the drawn wall. The wall is the approved one. The lip is from the runs with 1.81, 1.70 and 1.40 m of water; the two on the left lie between runs.',font=font(17),fill=(70,70,70)); im.save(out)
def along(src,k,out,views=('shoulder','rider','swimmer'),size=(900,560)):
    S=json.load(open(src))[k]; V=np.array(S['sheet']).reshape(S['stations'],S['rows'],4)[:,:,:3]; f=S['front']; Wl=sorted(S['wall']); x=np.array([w[0] for w in Wl]); zc,low,top,L,g=(np.array([w[i] for w in Wl]) for i in (1,2,3,4,5)); X=np.arange(f-15,f+13,.25)
    i=lambda v: np.interp(X,x,v); beh=X-f; Hq=i(top)-i(low); Hf=np.interp(f-.01,x,top-low); lowf=i(low)
    # behind the white's end the wall keeps the height it had there until the lip is down, then takes the lane's own
    land=V[-1,0,0]-f; hold=1-smooth((beh-land)/4); lowV=np.interp(X,V[:,0,0],V[:,0,1]-0)
    crestV=np.interp(X,V[:,0,0],V[:,0,1]); H=np.where(beh<0,Hq,Hq*(1-hold)+hold*np.where(beh<=land,Hf*.98,Hf*.94)); lowf=np.where(beh<0,lowf,np.where(beh<=land,crestV-H,lowf)); q=1-np.linspace(1,0,40)**1.0; q=np.linspace(0,1,40)**1.3
    quads=[];cols=[]
    def grid(P,kind):
        a,b=P.shape[:2]
        for r in range(a-1):
            for c in range(b-1): quads.append(P[[r,r+1,r+1,r],[c,c,c+1,c+1]]); cols.append(kind if kind!='wall' else ('white' if beh[r]>land+.3 else 'wall'))
    gx=np.where(beh<land,1,i(g)); back=np.linspace(-6,-.02,14); ahead=np.linspace(.15,5,10); Z=i(zc); wall=np.zeros((len(X),14+40+10,3)); wall[:,:,0]=X[:,None]
    for r in range(len(X)):
        t=target(q,max(.3,H[r])); foot=t[-1]; t=t*gx[r]+(1-gx[r])*q*max(foot,L[np.argmin(abs(x-X[r]))]); wall[r,14:54,1]=lowf[r]+H[r]*(1-q); wall[r,14:54,2]=Z[r]+t; wall[r,:14,1]=lowf[r]+H[r]*(1-.42*smooth(-back/7)); wall[r,:14,2]=Z[r]+back; wall[r,54:,1]=lowf[r]-0*ahead; wall[r,54:,2]=Z[r]+t[-1]+ahead
    grid(wall,'wall'); grid(V[:,:TIP+1],'lip'); grid(V[:,TIP:],'under'); Q=np.array(quads); W,Hh=size; im=Image.new('RGB',(W*len(views),Hh),(222,234,240))
    Zf=float(np.interp(f,X,Z)); foot=lambda px: float(np.interp(px,X,Z+[target(1,max(.3,h)) for h in H])); lo=lambda px: float(np.interp(px,X,lowf))
    for n,v in enumerate(views):
        if v=='shoulder': eye=np.array([f-24,2.6,Zf+9]); to=np.array([f+1,.8,Zf+.5]); fov=24
        elif v=='rider': eye=np.array([f-4.5,lo(f-4.5)+1.55,foot(f-4.5)+.2]); to=np.array([f+1.5,.9,Zf+1.2]); fov=60
        else: eye=np.array([f-8,lo(f-8)+.7,foot(f-8)+3.5]); to=np.array([f+2,.75,Zf+1.2]); fov=34
        F=(to-eye)/np.linalg.norm(to-eye); R=np.cross(F,[0,1,0]); R/=np.linalg.norm(R); U=np.cross(R,F); s=Hh/2/np.tan(np.radians(fov/2)); q_=Q-eye; dep=q_@F; ok=(dep>.25).all(1); xy=np.stack([W/2+s*(q_@R)/np.maximum(dep,.01),Hh/2-s*(q_@U)/np.maximum(dep,.01)],-1); N=np.cross(Q[:,1]-Q[:,0],Q[:,3]-Q[:,0]); N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
        N*=-np.sign((N*(Q.mean(1)-eye)).sum(1))[:,None]; lit=.5+.5*np.clip(N@(np.array([-.5,.75,.45])/1.0),-1,1); p=Image.new('RGB',(W,Hh),(222,234,240)); d=ImageDraw.Draw(p)
        for k_ in np.argsort(-dep.mean(1)):
            if not ok[k_]: continue
            base={'wall':(70,150,165),'white':(235,240,240),'lip':(120,200,205),'under':(30,90,115)}[cols[k_]]; d.polygon([tuple(t) for t in xy[k_]],fill=tuple(int(c*(.35+.65*lit[k_])) for c in base))
        d.text((14,10),{'shoulder':'from the shoulder (24 m ahead, long lens)','rider':'from a surfer\'s eyes, 4.5 m ahead','swimmer':'from the water, 8 m ahead'}[v],font=font(22),fill=(10,30,40)); im.paste(p,(n*W,0))
    im.save(out); print(out.split('/')[-1],'t',round(S['t'],2),'front',round(f,1),'open',round(land,1))
if __name__=='__main__':
    O=D+'../out/'; sections(O+'lip-sections.png'); along(D+'b1M.sheet.json',2,O+'lip-along.png')
