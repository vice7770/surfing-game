import os,subprocess
D=os.path.dirname(os.path.abspath(__file__))
R="#c0392b";B="#1f6fb2";G="#777";K="#222";LB="#e3eef8";GR="#ececec"
def esc(s):return s.replace("&","&amp;").replace("<","&lt;")
o=[]
def t(x,y,txt,sz=18,anc="start",fill=K,w="normal",rot=False):
    tr=f' transform="rotate(-90 {x} {y})"' if rot else ''
    o.append(f'<text x="{x}" y="{y}"{tr} font-family="Helvetica, Arial, sans-serif" font-size="{sz}" text-anchor="{anc}" fill="{fill}" font-weight="{w}">{esc(txt)}</text>')
def r(x,y,w,h,f):o.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{f}"/>')
def l(x1,y1,x2,y2,c="#999",d=False,w=2):
    o.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{c}" stroke-width="{w}"'+(' stroke-dasharray="8 6"' if d else '')+'/>')
def line(pts,c):
    o.append(f'<polyline points="{" ".join(f"{a:.1f},{b:.1f}" for a,b in pts)}" fill="none" stroke="{c}" stroke-width="2.5"/>')
    for a,b in pts:o.append(f'<circle cx="{a:.1f}" cy="{b:.1f}" r="5.5" fill="{c}"/>')
H=1400
t(800,44,"Why the surfer loses speed after a turn",32,"middle",w="bold")
t(800,80,"measured on today's wave: where the turn leaves the rider matters more than the turn itself",24,"middle",w="bold")

# ---- Panel 1
t(40,140,"The ride with no stick",24,w="bold")
x0,x1=110,760
X=lambda v:x0+v/6*(x1-x0)
def vaxis(y0,y1,ymax,step,title,xticks):
    Y=lambda v:y1-(y1-y0)*v/ymax
    l(x0,y0,x0,y1,"#444");l(x0,y1,x1,y1,"#444")
    for v in range(0,ymax+1,step):
        l(x0-6,Y(v),x0,Y(v),"#444");t(x0-12,Y(v)+6,str(v),16,"end")
        if v:l(x0,Y(v),x1,Y(v),GR,w=1)
    for v in range(0,7):
        l(X(v),y0,X(v),y1,GR,w=1) if v else None
        if xticks:l(X(v),y1,X(v),y1+6,"#444");t(X(v),y1+26,str(v),16,"middle")
    t(x0,y0-10,title,18,w="bold")
    return Y
Y1=vaxis(205,335,40,10,"speed on the HUD, km/h",False)
Y2=vaxis(415,545,16,4,"metres ahead of the crest",True)
t((x0+x1)/2,545+54,"seconds after the stand",18,"middle")
r(x0,Y2(6),x1-x0,Y2(2)-Y2(6),LB)
t(X(2.2),Y2(4)+6,"the part of the wave that pushes",16,fill=B)
l(x0,Y2(0),x1,Y2(0),"#444")
line([(X(a),Y1(b)) for a,b in [(0,27.6),(0.5,30.4),(1,36.7),(1.5,38.1),(2,37.6),(3,34.5),(4,27.8),(5,21.3),(6,14.8)]],R)
line([(X(a),Y2(b)) for a,b in [(0,2.7),(0.5,3.6),(1,4.9),(1.5,7.1),(2,9.1),(3,12.5),(4,14.1),(5,14.6),(6,13.6)]],"#444")
t(X(4.3),Y1(36),"speed on the HUD",17,fill=R,w="bold")
t(X(3.3),Y2(9.5),"distance ahead of the crest",17,fill="#444",w="bold")
l(X(1.25),200,X(1.25),545,G,True,2)
r(108,384,230,30,"#fff");t(110,405,"metres ahead of the crest",18,w="bold")
t(X(1.25)+8,Y1(8),"leaves it at 1.25 s",17,fill=G,w="bold")
t(40,650,"rides still standing: 30 at the stand, 23 at 2 s, 19 at 6 s",18)

# ---- Panel 2
t(840,140,"What the wave gives and what the water takes, by place",24,w="bold")
x0,x1,y0,y1=920,1540,250,540
Y=lambda v:y1-(y1-y0)*v/10
l(x0,y0,x0,y1,"#444");l(x0,y1,x1,y1,"#444")
for v in range(0,11,2):
    l(x0-6,Y(v),x0,Y(v),"#444");t(x0-12,Y(v)+6,str(v),16,"end")
    if v:l(x0,Y(v),x1,Y(v),GR,w=1)
t(868,(y0+y1)/2,"km/h gained or lost each second",17,"middle",rot=True)
gl=["2–4","4–6","6–9","9–12","12–16"];bl=[8.9,8.0,4.5,1.4,0.6];rd=[4.4,4.6,7.1,8.2,7.2]
W=(x1-x0)/5;bw=44
for i in range(5):
    c=x0+(i+.5)*W
    for v,col,off in [(bl[i],B,-bw-2),(rd[i],R,2)]:
        r(c+off,Y(v),bw,y1-Y(v),col);t(c+off+bw/2,Y(v)-7,str(v),17,"middle",col,"bold")
    t(c,y1+26,gl[i],17,"middle")
# bracket
bx0=x0+8;bx1=x0+2*W-8
l(bx0,y1+44,bx1,y1+44,B,w=3);l(bx0,y1+36,bx0,y1+44,B,w=3);l(bx1,y1+36,bx1,y1+44,B,w=3)
t((bx0+bx1)/2,y1+68,"the pushing part",17,"middle",B,"bold")
t((x0+x1)/2,y1+98,"metres ahead of the crest",18,"middle")
r(x0+10,168,18,18,B);t(x0+36,183,"the wave's push",17,fill=B,w="bold")
r(x0+10,194,18,18,R);t(x0+36,209,"the water's drag",17,fill=R,w="bold")
t(x1,183,"past 9 m the rider loses",17,"end",R,"bold");t(x1,209,"about 6.5 km/h every second",17,"end",R,"bold")

# ---- Panel 3
t(40,740,"The price of a turn on its rail",24,w="bold")
t(40,768,"drag at 32–36 km/h through the water",18,fill=G)
x0,x1,y0,y1=110,760,800,1160
Y=lambda v:y1-(y1-y0)*v/32
l(x0,y0,x0,y1,"#444");l(x0,y1,x1,y1,"#444")
for v in range(0,33,8):
    l(x0-6,Y(v),x0,Y(v),"#444");t(x0-12,Y(v)+6,str(v),16,"end")
    if v:l(x0,Y(v),x1,Y(v),GR,w=1)
t(52,(y0+y1)/2,"km/h lost each second",17,"middle",rot=True)
r(x0,Y(25),x1-x0,Y(17)-Y(25),LB)
t(x0+12,Y(25)+26,"a real wave's steep pocket would give about 17–25 at that speed",17,fill=B,w="bold")
t(x0+12,Y(25)+50,"(computed from its slope, not measured)",17,fill=B,w="bold")
l(x0,Y(8.9),x1,Y(8.9),B,w=3)
t(x0+10,Y(8.9)-32,"the most this wave gives",17,fill=B,w="bold");t(x0+10,Y(8.9)-10,"(in the pushing part)",17,fill=B,w="bold")
W=(x1-x0)/3
for i,(lab,v) in enumerate([("board flat",5.8),("rail 20–35°",7.7),("rail 35° or more",10.0)]):
    c=x0+(i+.5)*W
    r(c-50,Y(v),100,y1-Y(v),R)
    if i==1:r(c-28,Y(v)-24,56,22,"#fff")
    t(c,Y(v)-7,str(v),18,"middle",R,"bold");t(c,y1+28,lab,17,"middle")

# ---- Panel 4
t(840,740,"The same kind of turn, real and in the game",24,w="bold")
cx=[870,1070,1215,1375,1540]
ty=790
l(cx[0],ty,cx[4],ty,"#444",w=2)
heads=[["","" ],["speed going in"],["the turn"],["speed for the","next turn"]]
for j,hh in enumerate(heads[1:],1):
    for k,s_ in enumerate(hh):t((cx[j]+cx[j+1])/2,ty+26+k*20,s_,17,"middle",w="bold")
l(cx[0],ty+58,cx[4],ty+58,"#444",w=2)
rows=[(ty+58,["Real surfers","(Forsyth et al. 2024,","214 waves)"],[["26 km/h"],["99° in 0.96 s"],["24 km/h"]],B),
      (ty+138,["The game today"],[["37 km/h"],["45° after","about 2 s"],["19–24 km/h","one second after"]],R)]
for yy,rh,cells,col in rows:
    for k,s_ in enumerate(rh):t(cx[0]+4,yy+30+k*20,s_,17,fill=col if k==0 else K,w="bold" if k==0 else "normal")
    for j,cl in enumerate(cells,1):
        for k,s_ in enumerate(cl):t((cx[j]+cx[j+1])/2,yy+34+k*22,s_,18,"middle",col,"bold")
    l(cx[0],yy+80,cx[4],yy+80,"#ccc",w=1)
t(870,1070,"degrees turned about 1 s after the turn starts",19,w="bold")
bx0,bx1=880,1530
Xd=lambda v:bx0+v/110*(bx1-bx0)
t(bx0,1112,"real: 99° in 0.96 s",17,fill=B,w="bold");r(bx0,1120,Xd(100)-bx0,34,B)
t(bx0,1190,"the game: 15° after 1.2 s, from the stick at full lock",17,fill=R,w="bold");r(bx0,1198,Xd(15)-bx0,34,R)
ay=1250
l(bx0,ay,bx1,ay,"#444")
for v in range(0,111,20):
    l(Xd(v),ay,Xd(v),ay+6,"#444");t(Xd(v),ay+26,str(v),16,"middle")
t((bx0+bx1)/2,ay+52,"degrees",18,"middle")

# footer
t(40,1340,"Measured on the Canyon, Big waves, your game settings of today, riding your way with Compress; 30 rides per test.",16,fill=G)
t(40,1364,"Speeds are over the ground (the HUD's), except panel 3's subtitle. 'Computed' values come from the measured slope, not from rides.",16,fill=G)
svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="{H}" viewBox="0 0 1600 {H}"><rect width="1600" height="{H}" fill="#fff"/>'+"".join(o)+'</svg>'
p=os.path.join(D,"close.svg");open(p,"w").write(svg)
subprocess.run(["sips","-s","format","png",p,"--out",os.path.join(D,"close.png")],check=True,capture_output=True)
