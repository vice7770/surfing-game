# seek2.py NAME SEED ROUNDS LANES [from.json | test:from.json[,more.json]] : a search for the law's 14 numbers (settings.ts `flip`, `wall`) over 20 starts at once, three moments of the hand each (CMA-ES, 14 tries a round); `test:`: rides given numbers on the test half and prints the count
import json,os,sys,time,subprocess,numpy as np
T=os.environ['TT']; name,seed,rounds,lanes=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); arg=sys.argv[5] if len(sys.argv)>5 else ''; BIN=os.environ.get('BIN','stripflip5'); rng=np.random.default_rng(seed)
#        name   least most begun unit     the source of the wall: the twist's stop 52 deg (0.9 rad; beyond it the shoulders push on with 100 N m at most), the sole 0.13 m, the side swing 1.2 rad (asked up to 1.5), the pitch ankle 0.3 rad, the legs from tall to Low
PAR=[('wind',-1.6,.3,-1.4,.4),('over',-.3,1.6,1.3,.4),('back',-1.6,1.2,-.6,.5),('footB',-.13,.13,.1,.05),('footC',-.13,.13,0,.06),('catch',0,4,2,1),('swingB',-.5,1.5,1.2,.4),('swingC',-.5,1.5,.8,.4),('alongB',-.3,.3,-.1,.12),('legsA',0,1,.1,.3),('legsB',0,1,.8,.3),('legsC',0,1,.8,.3),('most',.1,.5,.3,.1),('p.lead',0,.6,.25,.12),('p.share',.5,2,1.2,.25)]
K=[p[0] for p in PAR]; lo,hi,x0,un=(np.array([p[i] for p in PAR],float) for i in(1,2,3,4)); d=len(K)
def setof(v):
    q=dict(zip(K,[round(float(a),4) for a in v])); p={k[2:]:q.pop(k) for k in list(q) if k[:2]=='p.'}
    if os.environ.get('FEET')=='own': q['footB']=None; q['footC']=None
    return {'low':-1,'flip':{'drop':3,**q},'wall':{'way':1},'push':p}
def hit(M):
    t=M.get('sTop'); return bool(t and t.get('nose') and t['nose']>=30 and t['nose']<=90 and t['face']>=.5 and M.get('s45',9)<=.65 and (t['load'] or 0)>=.35 and t['v']>=2 and (t['foam'] or -1)>=0 and M['did']['deep']<=.05)
def score(M):
    t=M.get('sTop')
    if not t or not t.get('nose') or t['nose']<=0 or t['nose']>90 or not t.get('load') or t['foam'] is None or t['foam']<0: return 0.
    H=t['nose']; base=min(1,H/30)*min(1,t['load']/.35)*min(1,t['v']/2)*min(1,max(0,t['face'])/.5)*(1-min(1,max(0,(M['did']['deep'] or 0))/.3)); p=min(1,max(0,H-M.get('sLow',H))/(H+45))
    s=base*(.2+.5*p)
    if M.get('s45',9)<=.65 and H>=30: s+=base*(.3+.5*min(1,max(0,.65-M['s45'])/.35))
    return s
def ride(Xs,G,f,rows='none'):
    P=[dict(t) for t in G['trunks']]
    for i,x in enumerate(Xs):
        for h in G['kids']+G['hands']: P.append({**h,'name':f"{h['name']} c{i}",'set':setof(x)})
    json.dump({'starts':G['starts'],'plans':P},open(f+'.spec','w')); Q=[]
    for l in range(lanes): Q.append(subprocess.Popen(['nice','-n','5','node',f'{T}/bin/{BIN}.mjs'],env={**os.environ,'SPEC':f+'.spec','OUT':f'{f}-{l}','PART':f'{l}/{lanes}','ROWS':rows,'ARMS':open(f'{T}/stripspec/arms1.json').read(),'ADDRESS':f'{T}/page-main.txt','KEYS':f'{T}/keys-glide.ts'},stdout=subprocess.DEVNULL))
    if any(q.wait() for q in Q): raise SystemExit('a lane failed')
    R=[]
    for l in range(lanes):
        for line in open(f'{f}-{l}.jsonl'):
            q=json.loads(line)
            if q.get('kind')=='ride' and ' c' in q['name']: R.append((int(q['name'].rsplit(' c',1)[1]),q['wave'],q))
    return R
def tell(Xs,G,f,labs):
    R=ride(Xs,G,f,'all'); kinds={i+1:k for h,k in(*((q,'C') for q in G['kids'][:1]),*[(q,{'up':'U','me':'M','co':'O','re':'R'}[q['name'].split()[2][:2]]) for q in G['hands']]) for i in [a-1 for a in h['at']]}
    for i,lab in enumerate(labs):
        q=[(w,r) for c,w,r in R if c==i]; up=[(w,r) for w,r in q if (r['m'].get('sTop') or {}).get('nose') and 30<=r['m']['sTop']['nose']<=90 and r['m']['sTop']['face']>=.5 and (r['m']['sTop']['load'] or 0)>=.35 and r['m']['sTop']['v']>=2 and (r['m']['sTop']['foam'] or -1)>=0]; h=[(w,r) for w,r in q if hit(r['m'])]; lv=[(w,r) for w,r in up if 's0' in r['m']]; t2=[(w,r) for w,r in up if 's20' in r['m']]
        med=lambda x: '-' if not x else f'{np.median(x):.2f}'
        print(f"{lab}: rides {len(q)}, climbs 30 up or more {len(up)} ({len({w for w,_ in up})} starts), of these to level {len(lv)}, 20 below {len(t2)}, 45 below within 0.65 s {len(h)} on {len({w for w,_ in h})} of {len(G['starts'])} starts ({', '.join(k+' '+str(len({w for w,_ in h if kinds[w]==k})) for k in 'CUMOR')}); in {med([r['m']['s45'] for _,r in h])} s, highest nose {med([r['m']['sTop']['nose'] for _,r in h])}, load at most {med([r['m']['did']['load'] for _,r in h])}, legs {med([r['m']['did']['legs'] for _,r in h])} m/s, twist {med([r['m']['did']['twist'] for _,r in h])} deg at {med([r['m']['did']['pace'] for _,r in h])} deg/s")
def sweep():
    # sweep:{'w.first':[0,15],...} : one number at a time beside the begun ones, on the search's half
    G=json.load(open(f'{T}/stripspec/{os.environ.get("HALF","seek2")}_all.json')); b=dict(zip(K,x0)); X=[];labs=[]
    for k,v in json.loads(arg[6:]).items():
        for a in v: q=dict(b); q.update(a if isinstance(a,dict) else {k:a}); X.append(np.array([q[i] for i in K],float)); labs.append(f'{k} {a}')
    tell(X,G,f'{T}/seek/{name}',labs)
def main():
    if arg.startswith('sweep:'): return sweep()
    if arg.startswith('test:'):
        F=arg[5:].split(','); G=json.load(open(f'{T}/stripspec/{os.environ.get("HALF","test2")}_all.json')); return tell([np.array([json.load(open(p))['x'][k] for k in K]) for p in F],G,f'{T}/seek/{name}',[os.path.basename(p) for p in F])
    G=json.load(open(f'{T}/stripspec/{os.environ.get("HALF","seek2")}_all.json')); x=x0.copy()
    if arg: b=json.load(open(arg))['x']; x=np.array([b.get(k,v) for k,v in zip(K,x0)])
    L=14; mu=7; w=np.log(mu+.5)-np.log(np.arange(1,mu+1)); w/=w.sum(); me=1/(w**2).sum(); cc=(4+me/d)/(d+4+2*me/d); cs=(me+2)/(d+me+5); c1=2/((d+1.3)**2+me); cm=min(1-c1,2*(me-2+1/me)/((d+2)**2+me)); da=1+2*max(0,np.sqrt((me-1)/(d+1))-1)+cs; chi=np.sqrt(d)*(1-1/(4*d)+1/(21*d*d))
    m=x/un; s=.6; C=np.eye(d); pc=np.zeros(d); ps=np.zeros(d); best=-1; f=f'{T}/seek/{name}'
    for g in range(1,rounds+1):
        D,B=np.linalg.eigh(C); D=np.sqrt(np.maximum(D,1e-12)); Z=rng.standard_normal((L,d)); Y=(Z*D)@B.T; X=(m+s*Y)*un; Xc=np.clip(X,lo,hi); pen=(((X-Xc)/un)**2).sum(axis=1)
        if g%5==1: Xc[0]=np.clip(m*un,lo,hi); Y[0]=0; Z[0]=0; pen[0]=0
        R=ride(Xc,G,f); S={}; H=np.zeros(L,int); HS=[set() for _ in range(L)]
        for i,wv,q in R:
            S.setdefault((i,wv),[]).append(score(q['m']))
            if hit(q['m']): H[i]+=1; HS[i].add(wv)
        n=len(G['starts']); F=np.array([.6*sum(max(S[(i,k)]) for k in range(1,n+1) if (i,k) in S)/n+.4*sum(np.mean(S[(i,k)]) for k in range(1,n+1) if (i,k) in S)/n for i in range(L)]); o=np.argsort(-(F-.02*pen))
        if F[o[0]]>best: best=F[o[0]]; json.dump({'score':float(best),'round':g,'hits':int(H[o[0]]),'starts':len(HS[o[0]]),'x':dict(zip(K,[round(float(a),4) for a in Xc[o[0]]]))},open(f+'.best.json','w'))
        ym=(w[:,None]*Y[o[:mu]]).sum(axis=0); m=m+s*ym; zm=(w[:,None]*Z[o[:mu]]).sum(axis=0); ps=(1-cs)*ps+np.sqrt(cs*(2-cs)*me)*(B@zm); hs=np.linalg.norm(ps)/np.sqrt(1-(1-cs)**(2*g))<(1.4+2/(d+1))*chi
        pc=(1-cc)*pc+hs*np.sqrt(cc*(2-cc)*me)*ym; C=(1-c1-cm)*C+c1*np.outer(pc,pc)+cm*sum(w[k]*np.outer(Y[o[k]],Y[o[k]]) for k in range(mu)); s*=np.exp(cs/da*(np.linalg.norm(ps)/chi-1)); json.dump({'x':dict(zip(K,[round(float(a),4) for a in np.clip(m*un,lo,hi)]))},open(f+'.mean.json','w'))
        print(g,time.strftime('%H:%M:%S',time.gmtime()),f"best of the round {F[o[0]]:.3f}, mean {F.mean():.3f}, best {best:.3f}; turns {H[o[0]]} on {len(HS[o[0]])} starts, most {H.max()} on {max(len(q) for q in HS)}; step {s:.2f}",flush=True)
    print('done',open(f+'.best.json').read())
main()
