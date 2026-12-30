# curves.py : the found turns on the mended board beside Snap rides (form 3b, plain keys) from the real arrivals, over time from the moment the water under the board first stands at 10 deg: wall, lean of the body and roll of the deck (deg, + to the beach), load (body weights), nose as the beach sees it
import json,os,numpy as np
T=os.environ['TT']; A=(-.4,-.2,0,.1,.2,.3,.4,.5)
def found(n,a='test'):
    r=json.load(open(f'{T}/wall/mended/{n}_{a}.json'))['rides']; r=(r[0] if isinstance(r,list) else list(r.values())[0])['ticks']; z=next(t['t'] for t in r if t['wall']>=10); f=lambda s,k:min(r,key=lambda t:abs(t['t']-z-s))[k] if r[0]['t']-.02<=z+s<=r[-1]['t']+.02 else None
    return [[f(s,k) for s in A] for k in('wall','lean','deck','load','nose')]
def sea(name,part,ride):
    L=[json.loads(l) for l in open(f'{T}/seek/{name}-{part}.jsonl')]; C=L[0]['columns']; D=np.fromfile(f'{T}/seek/{name}-{part}.f32',np.float32).reshape(-1,len(C)); d=next(d for d in L if d.get('name')==ride); a=D[d['at']:d['at']+d['count']]; g=lambda k:a[:,C.index(k)]; w=np.degrees(np.arctan(np.hypot(g('slopeX'),g('slopeZ')))); o=int(np.argmax(g('snap')>.5)); z=next(i for i in range(o,len(a)) if w[i]>=10)
    ny=2*(g('qy')*g('qz')-g('qw')*g('qx')); nx=2*(g('qx')*g('qz')+g('qw')*g('qy')); se=np.degrees(np.arctan2(ny,-nx)); V=[w,g('bank'),g('roll'),g('load'),se]; return [[float(v[z+round(s*60)]) if 0<=z+round(s*60)<len(a) else None for s in A] for v in V]
def show(lab,M): return f"| {lab} | "+' | '.join('-' if M[0][i] is None else f"{M[0][i]:.0f} / {M[1][i]:.0f} / {M[2][i]:.0f} / {M[3][i]:.1f} / {M[4][i]:.0f}" for i in range(len(A)))+' |'
if __name__=='__main__':
    print('| Ride | '+' | '.join(f'{a:+g} s' for a in A)+' |\n|'+' --- |'*(len(A)+1))
    for n,l in(('G2','`G2-all`'),('N2','`N-a2`'),('N3','`N-a3`')): print(show(l,found(n)))
    for r in('big2-w5-e 0.35/+0.05','big2-w5-b 0.35/+0.3','big2-w5-g 0.35/+0.05'): print(show('Snap, `'+r.split()[0]+'`, throw '+r.split('/')[1]+' s',sea('e1','s0','sea '+r+' c0')))
