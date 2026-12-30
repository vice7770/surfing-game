# fitplates.py "TRAIN new" "TEST new" ["TRAIN old"] : weights for the new hull = today's plus a correction fitted on (ride less told) on the new hull. Forms: a = the game's whole form, each stance and the slow part its own; s = one correction for all stances (and one for the slow part);
# l = one for all stances with the terms of roll, slip, turn and speed only. Judged on rides not seen. OUT FORM LAM: written as the game's table
import sys,os,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); os.environ['CLAMP']='[1.05,3.5,1.1,2.5,2.5,0.35]'
from refit import *
trn,ten=(rows(s) for s in sys.argv[1:3]); W0=oldW(26); lams=[float(x) for x in os.environ.get('LAMS','0.01,0.1,1').split(',')]
side=lambda a:np.where(np.sign(col(a,'x2'))==0,1,np.sign(col(a,'x2')))
LEAN=[0,1,2,3,6,7,9,10,12,16,17,18,19]; NONL=[1,2,4,5,7,8,10,11,13,17,21]   # n: only what grows with the square of a lean or a roll and up: the law of a board near level stays today's
def gate(a): return (np.clip((abs(col(a,'x2'))*D-20)/10,0,1)*np.clip((10.5-col(a,'v'))/1.5,0,1))[:,None]
def parts(a,form):
    if form.isupper(): return parts(a,form.lower())*gate(a)   # capital: the correction comes in with the body's lean, 15 to 25 degrees
    F=T26(a); s=slow(a)[:,None]; g=share(a)
    if form=='a': return big(a)
    if form=='s': return np.concatenate([F,F*s],1)
    if form=='n': return np.concatenate([F[:,NONL],F[:,NONL]*s],1)
    if form=='m': return np.concatenate([np.concatenate([F[:,NONL]*g[:,[k]],F[:,NONL]*s*g[:,[k]]],1) for k in range(3)],1)
    return np.concatenate([F[:,LEAN],F[:,LEAN]*s],1)
def widen(V,form):
    form=form.lower()
    if form=='a': return V
    n=26
    if form=='m':
        out=[]; q=len(NONL)
        for k in range(3): U=np.zeros((52,4)); U[NONL]=V[2*k*q:(2*k+1)*q]; U[[n+i for i in NONL]]=V[(2*k+1)*q:(2*k+2)*q]; out.append(U)
        return np.concatenate(out)
    U=np.zeros((52,4))
    if form=='n': q=len(NONL); U[NONL]=V[:q]; U[[n+i for i in NONL]]=V[q:]; return np.concatenate([U]*3)
    if form=='s': U[:]=V
    else: U[LEAN]=V[:len(LEAN)]; U[[26+i for i in LEAN]]=V[len(LEAN):]
    return np.concatenate([U]*3)
def fitd(a,form,lam):
    X=parts(a,form); Y=target(a)-law(a); b=np.minimum(12,(abs(col(a,'x0'))*D//5).astype(int)); cnt=np.bincount(b,minlength=13); w=1/np.sqrt(np.maximum(cnt[b],400)); w/=w.mean()
    cut=np.array([90,18,25,5.]); Y=np.clip(Y,-cut,cut); s=np.sqrt((X**2*w[:,None]).mean(0))+1e-9; Z=X/s
    for it in range(4):
        if it==0: k=np.ones_like(Y)
        else: E=Y-Z@V; c=1.35*np.median(abs(E),0)/.675; k=np.minimum(1,c/np.maximum(abs(E),1e-9))
        V=np.stack([np.linalg.solve((Z*(w*k[:,q])[:,None]).T@Z+lam*len(X)*np.eye(Z.shape[1]),(Z*(w*k[:,q])[:,None]).T@Y[:,q]) for q in range(4)],1)
    return widen(V/s[:,None],form)
def score(a,dW,g=1):
    e=(target(a)-law(a)-(big(a)@dW*g if dW is not None else 0))*side(a)[:,None]; r=abs(col(a,'x0'))*D; o=''
    for lo,hi in((0,10),(10,20),(20,30),(30,40),(40,50)):
        q=(r>=lo)&(r<hi); o+=f' {lo}-{hi}: '+' '.join('%5.1f(%4.1f)'%(e[q,k].mean(),np.median(abs(e[q,k]))) for k in(0,1,2))+' |'
    return o
if __name__=='__main__':
    print('train',len(trn),'test',len(ten)); print('test: mean (middle size) of roll, lean, turn by the board\'s roll'); print('today\'s  ',score(ten,None)); best={}
    for form in os.environ.get('FORMS','a,s,l').split(','):
        for lam in lams: best[form,lam]=fitd(trn,form,lam); print(f'{form} {lam:<6g}',score(ten,best[form,lam],gate(ten) if form.isupper() else 1))
    if os.environ.get('OUT'):
        W=W0+best[os.environ['FORM'],float(os.environ['LAM'])]; n=26
        s="/* HEAD */\nexport const WATER_LAWS_PLATES: readonly StanceLaw[] = [\n"
        for k,nm in enumerate(('Standing tall','Crouch','Compress')):
            s+=f'  // {nm}.\n  {{\n    at: {AT[k]:g},\n'
            for part,j in(('law',2*k),('slow',2*k+1)): s+=f'    {part}: [\n'+''.join('      ['+', '.join(repr(round(float(v),6)) for v in r)+'],\n' for r in W[j*n:(j+1)*n])+'    ],\n'
            s+='  },\n'
        open(os.environ['OUT'],'w').write(s+'];\n'); print('written',os.environ['OUT'])
