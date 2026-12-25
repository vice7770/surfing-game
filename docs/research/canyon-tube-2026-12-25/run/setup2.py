"""setup2.py NAME LEVEL KIND HEIGHT_M [TOUT0 TMAX DTOUT XWIN0 XWIN1] : the exact steady wave of HEIGHT_M metres on the 3.11 m contour, the sea before it
0.25 m low as recorded. env LOW (m), BACK (m/s of water running out ahead of it), FLOOR (a file of "z depth" lines instead of the recorded floor)."""
import sys,json,math,os,subprocess,shutil,numpy as np
from solitary import height,field
RUN=os.path.dirname(os.path.abspath(__file__))+'/'; name,level,kind,A=sys.argv[1],int(sys.argv[2]),sys.argv[3],float(sys.argv[4])
h0=3.11; DOM=48.; XF=8.; g=9.81; low=float(os.environ.get('LOW','0.25')); back=float(os.environ.get('BACK','0')); d1=float(os.environ.get('START',h0))-low; d=f'{RUN}runs/{name}_{kind}_L{level}'; os.makedirs(d+'/facets',exist_ok=True)
Z,S=np.loadtxt(os.environ.get('FLOOR',RUN+'floor_today.txt')).T
F,s=height(A/d1); X,Y,U,V=field(F,s); r=d1/h0; vs=math.sqrt(r)
Xh,Yh,Uh,Vh=XF+X*r,-low/h0-(-Y)*r,U*vs,V*vs   # in h0; still level of the low water at -low
x=np.arange(0,DOM+.001,.004); eta=np.interp(x,Xh[-1],Yh[-1]); np.savetxt(d+'/train.dat',np.c_[x,eta,np.gradient(eta,.004)],fmt='%.7f')
gx=np.arange(0,DOM+.001,.02); gy=np.arange(-1.5,.9,.01); T=np.zeros((len(gx),len(gy),2)); yb=np.array([np.interp(gx,Xh[b],Yh[b]) for b in range(len(Xh))]); ub=np.array([np.interp(gx,Xh[b],Uh[b]) for b in range(len(Xh))]); vb=np.array([np.interp(gx,Xh[b],Vh[b]) for b in range(len(Xh))])
for i in range(len(gx)): T[i,:,0]=np.interp(gy,yb[:,i],ub[:,i]); T[i,:,1]=np.interp(gy,yb[:,i],vb[:,i])
bx=np.arange(0,DOM+.001,.02); bz=np.clip((bx-XF)*h0-150,-150,-22); bed=np.interp(bz,Z,S)/h0
if back: T[...,0]-=back/math.sqrt(g*h0)*((1-low/h0)/np.maximum(np.interp(gx,bx,bed)-low/h0,.2))[:,None]
with open(d+'/uv.txt','w') as f: f.write(f'0 0.02 {len(gx)} {gy[0]} 0.01 {len(gy)}\n'); np.savetxt(f,T.reshape(-1,2),fmt='%.6f')
open(d+'/bed.txt','w').write(f'0 0.02 {len(bed)}\n'+'\n'.join(f'{v:.6f}' for v in bed)+'\n'); c=F*vs; json.dump(dict(L=14.,c=c,crest=(A-low)/h0,trough=-low/h0,crests_x=[XF,XF],front=XF,H_m=A,a_over_d=A/d1,back=back),open(d+'/train.json','w'),indent=1)
a=sys.argv[5:]; tout,tmax,dt=(float(v) for v in a[:3]) if a else (0,23,.1); win=a[3:5]
open(d+'/params.txt','w').write('\n'.join(f'{k}={v}' for k,v in dict(name=name,kind=kind,level=level,h0=h0,H_over_h0=A/h0,period=0,HS=1.70/h0,S2=.14,domain=DOM,tout0=tout,tmax=tmax,xwin0=win[0] if win else '',xwin1=win[1] if win else '',xtoe=XF+15.8,XF=XF,train_c=c,BED=d+'/bed.txt').items())+'\n')
shutil.copy(RUN+'periodic_canyon.c',d); B=os.environ.get('BASILISK',os.path.expanduser('~/basilisk-C/basilisk-source/src')); env=dict(os.environ,BASILISK=B,PATH=os.environ['PATH']+':'+B)
fl=f'-DUVTABLE -DLEVEL={level} -DDOMAIN={DOM} -DTRAIN_C={c} -DDTOUT={dt} -DTMAX={tmax} -DTOUT0={tout}'+(f' -DXWIN0={win[0]} -DXWIN1={win[1]}' if win else '')
q=subprocess.run(f'qcc -O2 {fl} periodic_canyon.c -o canyon_{name}_{kind} -lm',shell=True,cwd=d,env=env,capture_output=True,text=True); print(name,'compiled' if q.returncode==0 else q.stderr[-1500:],'height/depth',round(A/d1,3),'speed',round(c*math.sqrt(g*h0),2),'m/s')
