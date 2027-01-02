# above.py <recording> <out.jpg>: crest lines of the good waves from above, every 1.5 s, and how far the line runs ahead at the reef
import os,sys,json,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
R,OUT=sys.argv[1],sys.argv[2]; sys.argv=['look',R]
import look
from PIL import Image,ImageDraw,ImageFont
J=look.J; xs=J['xs']; z=look.z; t=look.t; dt=t[1]-t[0]; big=J['height']>2; prom=0.3 if big else 0.2
TR=[look.tracks(i,prom) for i in range(len(xs))]; c0=xs.index(105); zs0=J['start']['z']
good=[q for q in TR[c0] if q[0][1]<zs0-6 and q[-1][1]>-130 and np.interp(zs0,[p[1] for p in q],[p[3] for p in q])>=0.6*J['height']]
print('good waves at x 105:',len(good))
def at(q,tt): return float(np.interp(tt,[p[0] for p in q],[p[1] for p in q])) if q[0][0]-0.3<=tt<=q[-1][0]+0.3 else None
def line(q,tt):
    out={}; 
    for side in (range(c0,-1,-1),range(c0,len(xs))):
        last=at(q,tt); prev=None
        if last is None: return out
        for i in side:
            b=[(abs(v-(last if prev is None else last+0.5*(last-prev))),v) for v in (at(k,tt) for k in TR[i]) if v is not None]
            if not b: break
            m=min(b)
            if m[0]>4.5: break
            prev,last=last,m[1]; out[xs[i]]=last
    return out
F='/System/Library/Fonts/HelveticaNeue.ttc'; f=lambda s,b=0: ImageFont.truetype(F,s,index=b)
n=min(4,len(good)); W=1600; PH=470; pic=Image.new('RGB',(W,PH*((n+1)//2)+10),(246,248,250)); d=ImageDraw.Draw(pic)
for g,q in enumerate(good):
    ts=np.interp(zs0,[p[1] for p in q],[p[0] for p in q]); row=[]
    for s in np.arange(0,16.1,1):
        L=line(q,ts+s); 
        if len(L)<20: continue
        X=np.array(sorted(L)); Z=np.array([L[x] for x in X])
        m=(X>=-60)&(X<=160); k=np.polyfit(X[m],Z[m],1) if m.sum()>6 else (0,0); r=Z-np.polyval(k,X)
        side=np.median(Z[(X>=80)&(X<=150)]) if ((X>=80)&(X<=150)).any() else np.nan; corner=max(Z[(X>=20)&(X<=75)]) if ((X>=20)&(X<=75)).any() else np.nan; left=np.median(Z[(X<=-25)]) if (X<=-25).any() else np.nan
        row.append((int(s),round(float(side),1),round(float(corner-side),1),round(float(left-side),1),round(float(np.max(np.abs(np.diff(Z)/np.diff(X)))),2)))
    print('wave',g+1,'passes the start at',round(ts,1),'s: (s after, z at x 80..150, reef corner ahead m, x<-25 ahead m, steepest slant)'); print('  ',row)
    if g<n:
        ox,oy=(g%2)*(W//2)+40,(g//2)*PH+40; w,h=W//2-80,PH-70; pxx=lambda x:ox+(x+70)/250*w; pz=lambda v:oy+(v+235)/(200)*h
        d.rectangle((ox,oy,ox+w,oy+h),fill=(214,230,241)); d.line([(pxx(55),pz(-150)),(pxx(55-(100/np.tan(np.radians(42)) if False else 100*np.cos(np.radians(42)))),pz(-150+100*np.sin(np.radians(42))))],fill=(190,140,70),width=5)
        for s in np.arange(0,18.1,1.5):
            L=line(q,ts+s); X=sorted(L)
            if len(X)>5: d.line([(pxx(x),pz(L[x])) for x in X],fill=(16,62,104),width=3)
        d.text((ox+6,oy-32),f'wave {g+1}',fill=(20,30,45),font=f(22,1))
pic.save(OUT,quality=90)
