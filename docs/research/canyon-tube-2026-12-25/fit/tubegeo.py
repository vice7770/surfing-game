"""The tube on one recorded wave, as sections every so many centimetres along the crest.
Shape: our own run of the Canyon's old bed (periodic_canyon23f74_a38, level 13), scaled by the recorded wave's height; the wall ahead of it is the
approved wall's own formula (steepMap.ts). a = metres ahead of the place where the wave breaks (the white's end of the approved wall)."""
import json,numpy as np
import os; D=os.environ.get('TUBE_DATA',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../data'))+'/'
smooth=lambda t: np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
SH=.08
def shape(H):
    ang=np.radians(65+15*np.clip((H-1.2)/.6,0,1)); r=1-np.cos(ang); return (1-SH)/r,SH/r,np.sin(ang)/r
def target(p,H):
    h,s,l=shape(H); p=np.asarray(p,float); q=np.clip(1-p,0,None)
    return np.where(p<=SH,H*np.sqrt(np.clip(p*(2*s-p),0,None)),H*(l-np.sqrt(np.clip(q*(2*h-q),0,None))))
class Run:
    def __init__(s,case='periodic_canyon23f74_a38_L13'):
        l=json.load(open(D+case+'_library.json')); p=json.load(open(D+case+'_plunge.json')); s.h0=l['h0_m']; s.Hv=p['at_vertical']['H_m']; s.T=p['pre_touchdown']['open_s']
        tt=p['t_touchdown']; ts=l['time_scale_s']; s.t=[];s.P=[];s.C=[]
        for f in l['frames']:
            t=(f['t']-tt)*ts+s.T
            if t<-.9 or (t<0 and f['flags']) : continue
            P=np.array(f['profile']); H=f['H_trough']; P=np.stack([(P[:,0]-f['crest'][0])/H,(P[:,1]-f['trough'])/H],1)
            if f['phase']!='post': s.t.append(t); s.P.append(P)
            elif f.get('cavity32') and f['tube']: s.C.append((t-s.T,(np.array(f['cavity32'])-[f['crest'][0],f['trough']])/H))
        s.t=np.array(s.t)
    def at(s,t):
        t=min(max(t,s.t[0]),s.t[-1]); k=min(len(s.t)-2,max(0,np.searchsorted(s.t,t)-1)); w=(t-s.t[k])/(s.t[k+1]-s.t[k]); return s.P[k]*(1-w)+s.P[k+1]*w
if __name__=='__main__':
    r=Run(); print('open',r.T,'Hv',r.Hv,'frames',len(r.t),'cavities',len(r.C)); 
    for H in (1.2,1.6,1.85,2.1,2.3): print(H,'open for',round(r.T*np.sqrt(H/r.Hv),2),'s')
    P=r.at(0); print('vertical frame heights by index',[(i,round(P[i,1],2),round(P[i,0],2)) for i in range(0,128,8)])
    P=r.at(r.T*.98); print('landing frame',[(i,round(P[i,1],2),round(P[i,0],2)) for i in range(0,128,8)])
