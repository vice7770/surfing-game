# look.py <recording without extension> [out.jpg]: crests over place and time on three columns, twins and merges
import sys,json,numpy as np
from PIL import Image,ImageDraw,ImageFont
R=sys.argv[1]; J=json.load(open(R+'.json')); W=len(J['xs']); D=J['depthCount']; T=len(J['times']); z0=J['z0']
raw=np.fromfile(R+'.bin',dtype=np.uint8).reshape(T,W*D*3); H=raw[:,:W*D*2].copy().view(np.int16).reshape(T,W,D)*0.0002; B=raw[:,W*D*2:].reshape(T,W,D)/250.
t=np.array(J['times']); z=np.arange(D)+z0; still=np.array(J['still']); dt=t[1]-t[0]
def crests(h,wet,prom):
    # places of maxima along z whose fall on both sides is prom or more before something higher comes
    out=[]; n=len(h); i=1
    idx=[k for k in range(2,n-2) if h[k]>=h[k-1] and h[k]>h[k+1] and wet[k]>0.3]
    for k in idx:
        l=h[k]; a=k-1
        while a>=0 and h[a]<=h[k]: l=min(l,h[a]); a-=1
        r=h[k]; b=k+1
        while b<n and h[b]<=h[k] : r=min(r,h[b]); b+=1
        if h[k]-max(l if a>=0 else l,r)>=prom: out.append((k,h[k],h[k]-max(l,r)))
    return out
def tracks(col,prom):
    live=[]; done=[]
    for n in range(T):
        C=crests(H[n,col],still[col]+H[n,col],prom); used=set()
        for tr in sorted(live,key=lambda q:-q[-1][1]):
            zl=tr[-1][1]; v=7.0 if len(tr)<4 else (tr[-1][1]-tr[-4][1])/(tr[-1][0]-tr[-4][0]); best=None
            for j,(k,hh,p) in enumerate(C):
                if j in used: continue
                d=z[k]-(zl+v*(t[n]-tr[-1][0]))
                if abs(d)<=2.6+1.2*(t[n]-tr[-1][0]) and (best is None or abs(d)<abs(best[1])): best=(j,d)
            if best: used.add(best[0]); k,hh,p=C[best[0]]; tr.append((t[n],z[k],hh,p,B[n,col,max(0,k-3):k+8].max()))
        for tr in [q for q in live if t[n]-q[-1][0]>0.85]: live.remove(tr); done.append(tr)
        for j,(k,hh,p) in enumerate(C):
            if j not in used: live.append([(t[n],z[k],hh,p,B[n,col,max(0,k-3):k+8].max())])
    return [q for q in done+live if q[-1][1]-q[0][1]>12]
if __name__=='__main__':
    big=J['height']>2; prom=0.3 if big else 0.2; print(J['swell'],'seed',J['seed'],'Hs',round(J['height'],2),'T',J['period'],'start',J['start'],'grid',J['grid'],'seconds',T and t[-1])
    print('still depth at x 105:',{int(a):round(float(still[J['xs'].index(105)][a-z0]),2) for a in(-470,-400,-366,-300,-250,-230,-215,-150,-100,-50)})
    for x in (105,50,0):
        c=J['xs'].index(x); Q=tracks(c,prom); print('x',x,'crests that run 12 m or more:',len(Q))
        for at in (-380,-300,-250,-225,-200,-170,-140,-110):
            P=sorted([(np.interp(at,[p[1] for p in q],[p[0] for p in q]),np.interp(at,[p[1] for p in q],[p[3] for p in q])) for q in Q if q[0][1]<=at<=q[-1][1]])
            g=np.diff([p[0] for p in P]); close=sum(g<0.45*J['period']); print('  z',at,'crests',len(P),'| gaps s: middle',round(float(np.median(g)),1) if len(g) else None,'| closer than',round(0.45*J['period'],1),'s:',int(close),'| fall behind/before m, middle',round(float(np.median([p[1] for p in P])),2) if P else None)
        born=[q for q in Q if q[0][1]>z0+70 and q[0][0]>3]; print('  born on the way (not at the edge):',len(born),'at z',sorted(int(q[0][1]) for q in born))
        ends=[]
        for q in Q:
            if q[-1][0]>t[-1]-2 or q[-1][1]>-60: continue
            n=[o for o in Q if o is not q and o[0][0]<=q[-1][0]<=o[-1][0]]; d=[abs(np.interp(q[-1][0],[p[0] for p in o],[p[1] for p in o])-q[-1][1]) for o in n]
            if d and min(d)<14: ends.append(int(q[-1][1]))
        print('  end in another wave (merge):',len(ends),'at z',sorted(ends))
    if len(sys.argv)>2:
        ih=3; S=[]
        for x in (105,50,0):
            c=J['xs'].index(x); A=H[:,c,80:440].T; lo,hi=-0.6*J['height']*0.6,1.1*J['height']; G=np.clip((A-lo)/(hi-lo),0,1); im=np.zeros(A.shape+(3,),np.uint8); im[...,0]=(20+215*G**1.4); im[...,1]=(45+205*G); im[...,2]=(90+160*G**0.7)
            w=B[:,c,80:440].T>0.25; im[w]=(255,120,60); S.append(Image.fromarray(im).resize((1500,540),Image.BILINEAR))
        pic=Image.new('RGB',(1500,3*540+20),'white')
        for i,s in enumerate(S): pic.paste(s,(0,i*550))
        d=ImageDraw.Draw(pic)
        for i,x in enumerate((105,50,0)):
            d.text((8,i*550+6),f'x {x}  time to the right {t[-1]:.0f} s, beach at the bottom (z {z0+80} to {z0+440})',fill='white')
            for zz in (-252,-215,-150): y=i*550+(zz-(z0+80))/360*540; d.line((0,y,1500,y),fill=(255,255,0)); d.text((1400,y-12),str(zz),fill=(255,255,0))
        pic.save(sys.argv[2],quality=88)
