# seek2.py NAME SEED ROUNDS LANES [from.json | test:from.json[,more.json]] : a search for the law's 14 numbers (settings.ts `flip`, `wall`) over 20 starts at once, three moments of the hand each (CMA-ES, 14 tries a round); `test:`: rides given numbers on the test half and prints the count
import json,os,sys,time,subprocess,numpy as np
T=os.environ['TT']; name,seed,rounds,lanes=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); arg=sys.argv[5] if len(sys.argv)>5 else ''; BIN=os.environ.get('BIN','stripflip7'); rng=np.random.default_rng(seed)
#        name   least most begun unit     the source of the wall: the twist's stop 52 deg (0.9 rad; beyond it the shoulders push on with 100 N m at most), the sole 0.13 m, the side swing 1.2 rad (asked up to 1.5), the pitch ankle 0.3 rad, the legs from tall to Low
PAR=[('wind',-1.6,.3,-1.4,.4),('over',-.3,1.6,1.3,.4),('back',-1.6,1.2,-.6,.5),('footB',-.13,.13,.1,.05),('footC',-.13,.13,0,.06),('catch',0,4,2,1),('swingA',-1.5,1.5,.5,.4),('swingB',-1.5,1.5,1.2,.4),('swingC',-1.5,1.5,.8,.4),('alongB',-.3,.3,-.1,.12),('legsA',0,1,.1,.3),('legsB',0,1,.8,.3),('legsC',0,1,.8,.3),('most',.1,.5,.3,.1),('from',-90,20,-15,12),('w.over',-15,30,5,6),('w.most',35,80,72,8),('w.deep',0,1,.2,.25),('p.lead',0,.6,.25,.12),('p.share',.5,2,1.2,.25)]
# ONE: a search over named arrivals with the hand's three moments among the numbers (let go, s from the arrival; the button so long after it; the throw so long after that): is there any ride at all that comes round there?
MX=.25 if os.environ.get('ONE') or os.environ.get('FAST') else .6; ONE=[e for e in os.environ.get('ONE','').split(',') if e]; REST=os.environ.get('AT')=='rest'
# from arrivals that stand upright already: only the button and the throw are the hand's, s from the moment the water under the board first stands at 10 deg with nothing pressed (`wall`)
if ONE and REST: PAR+=[('w.first',-30,15,-15,8),('alongA',-.3,.3,-.15,.12),*[('h.throw:'+e,-.4,.6,.0,.1) for e in ONE],('h.press',.03,1,.55,.12)]
elif ONE: PAR+=[('h.let',-1.6,-.2,-.95,.2),('h.soft',.05,.7,.15,.15),('h.press',-.4,.7,0,.15),('h.throw',.05,1.2,.4,.2)]
# FAST: starts as entry G's on the strip (fast, a little below the line, upright), the hand's two moments among the numbers: the button s after the start, the throw s after the button, each try three throws 0.08 s apart
FAST=os.environ.get('FAST')
if FAST: PAR+=[('h.press',0,.8,.2,.15),('h.throw',.03,1,.3,.2)]
# FIX (json): numbers held at a value and not searched
FIX=json.loads(os.environ.get('FIX','{}')); PAR=[p for p in PAR if p[0] not in FIX]
K=[p[0] for p in PAR]; lo,hi,x0,un=(np.array([p[i] for p in PAR],float) for i in(1,2,3,4)); d=len(K)
def setof(v):
    q={**FIX,**dict(zip(K,[round(float(a),4) for a in v]))}; p={k[2:]:q.pop(k) for k in list(q) if k[:2]=='p.'}; w={k[2:]:q.pop(k) for k in list(q) if k[:2]=='w.'}; [q.pop(k) for k in list(q) if k[:2]=='h.']
    if os.environ.get('FEET')=='own': q['footB']=None; q['footC']=None
    # FORM=1: the numbers ride in the game's own form (`WALL_TURN`, `snapMove=wall`) and not in the bench's
    return {'low':-1,'flip':{'drop':3,**q},'wall':{'way':1,**w},'push':p,**({'turn':{'its':json.loads(os.environ.get('ITS','{}'))}} if os.environ.get('FORM') else {})}
def hit(M):
    if (M.get('hang') or 0)>80: return False
    t=M.get('sTop'); return bool(t and t.get('nose') and t['nose']>=30 and t['nose']<=90 and t['face']>=.5 and M.get('s45',9)<=.65 and (t['load'] or 0)>=.35 and t['v']>=2 and (t['foam'] or -1)>=0 and M['did']['deep']<=.05 and (M.get('hold') is None or M['hold']>=.35) and (M.get('slow') is None or M['slow']>=2))
def score(M):
    t=M.get('sTop')
    if not t or not t.get('nose') or t['nose']<=0 or t['nose']>90 or not t.get('load') or t['foam'] is None or t['foam']<0: return 0.
    H=t['nose']; base=min(1,H/30)**2*min(1,t['load']/.35)*min(1,t['v']/2)*min(1,max(0,t['face'])/.5)*(1-min(1,max(0,(M['did']['deep'] or 0))/.3))*np.exp(-(max(0,(M.get('hang') or 0)-78)/18)**2); p=min(1,max(0,H-M.get('sLow',H))/(H+45))
    if 'over' in M and 's45' not in M: return base*.2
    s=base*(.2+.5*p)
    if M.get('s45',9)<=.65 and H>=30: s+=base*min(1,(M.get('hold') or .35)/.35)*(.3+.5*min(1,max(0,.65-M['s45'])/.35)+(.05 if M.get('stays') and M['stays'][1] is not None and -90<=M['stays'][1]<=-45 else 0))
    return s
def ride(Xs,G,f,rows='none'):
    P=[dict(t) for t in G['trunks']]
    for i,x in enumerate(Xs):
        if FAST:
            a,b=(float(x[K.index(k)]) for k in('h.press','h.throw'))
            for w in(-.08,0,.08): t=max(.03,b+w); P.append({'name':f'fast {a:.2f}+{t:.2f} c{i}','set':setof(x),'steps':[{'until':{'t':round(max(a,.017),4)}},{'snap':1,'until':{'t':round(t,4)}},{'stick':[-1,0,.1],'snap':1,'until':{'t':1.1}},{'stick':0,'snap':0}],'ends':round(a+t+1.2,3)})
            continue
        for h in G['kids']+G['hands']: P.append({**h,'name':f"{h['name']} c{i}",'set':setof(x)})
    json.dump({'starts':G['starts'],'plans':P},open(f+'.spec','w')); Q=[]
    for l in range(lanes): Q.append(subprocess.Popen(['nice','-n','5','node',f'{T}/bin/{BIN}.mjs'],env={**os.environ,'SPEC':f+'.spec','OUT':f'{f}-{l}','PART':f'{l}/{lanes}','ROWS':rows,'ARMS':open(f'{T}/stripspec/{os.environ.get("ARMF","arms1")}.json').read(),'ADDRESS':f'{T}/page-main.txt','KEYS':f'{T}/keys-glide.ts'},stdout=subprocess.DEVNULL))
    if any(q.wait() for q in Q): raise SystemExit('a lane failed')
    R=[]
    for l in range(lanes):
        for line in open(f'{f}-{l}.jsonl'):
            q=json.loads(line)
            if q.get('kind')=='ride' and ' c' in q['name']: R.append((int(q['name'].rsplit(' c',1)[1]),q['wave'],q))
    return R
# the arrivals on the Canyon's own water (searide.ts keeps them; ENTRIES.md): entry, its last step; half for the search, half for the test
SM=os.environ.get('SEAS',''); ENT={'seek2':['big2-w5-e','big2-w5-g','big2-w5-h','big2-w5-b','big1-w7-a','big2-w6-a'],'test2':['big2-w5-f','big2-w5-i','big2-w5-a','big2-w5-d','big1-w7-b','big2-w6-b']}
ENT['all']=ENT['seek2']+ENT['test2']+['big2-w5-51','big2-w5-c']; ENT['named']=[e for e in os.environ.get('ENTS','').split(',') if e]; ENT['five']=[f'big2-w5-{k}' for k in 'efghi']; L5=json.load(open(f'{T}/entries.json')); SW=os.environ.get('SEAW','seek2'); THROWS=json.loads(os.environ.get('THROWS','[-0.45,-0.2,0.05,0.3]')); LEADS=json.loads(os.environ.get('LEADS','[0.35]'))
HANDS=json.loads(os.environ.get('HANDS','null'))
def seahands():
    P=[]
    # [let go, press, throw], s from the arrival: the entry is left in its second low turn, the stick held up the wave
    for e in ENT[SW] if HANDS else []:
        a=L5['arrives'][e]; r=L5['stance'][e][2]
        for h in HANDS:
            ev=sorted([(a+h[0],{'stick':[0,0,.1]}),(a+h[1],{'l2':[0,0,.05],'r2':[0,0,.05],'snap':1}),(a+h[2],{'stick':[-1,0,.1]})],key=lambda q:q[0]); st=[{'stick':[1,0,.001],'l2':[L5['stance'][e][0],0,.05],'r2':[L5['stance'][e][1],0,.05],'until':{'since':round(max(r+.05,ev[0][0]),4)}}]
            for i,(t,q) in enumerate(ev): st.append({**q,**({'until':{'since':round(max(r+.05,ev[i+1][0]),4)}} if i<2 else {'until':{'t':1.1}})})
            P.append({'press':round(max(r+.05,a+h[1]),4),'name':f"sea {e} {h[0]:+g}/{h[1]:+g}/{h[2]:+g}",'entry':e,'steps':st+[{'stick':0,'snap':0}],'ends':round(ev[2][0]+1.3,3)})
    if HANDS: return P
    for e in ENT[SW]:
        a=L5['arrives'][e]; r=L5['rests'][e]
        for q in LEADS:
            for u in THROWS:
                b=max((r if os.environ.get('AT')=='rest' else L5['lets'][e])+.02,a+u-q); t=a+u
                if t<b+.03: continue
                P.append({'press':round(b,4),'name':f'sea {e} {q:g}/{u:+g}','entry':e,'steps':([{'until':{'since':round(b,4)}}] if os.environ.get('AT')=='rest' else [{'stick':[1,0,.001],'l2':[L5['stance'][e][0],0,.05],'r2':[L5['stance'][e][1],0,.05],'until':{'since':L5['lets'][e]}},{'stick':[0,0,.1],'until':{'since':round(b,4)}}])+[{'l2':[0,0,.05],'r2':[0,0,.05],'snap':1,'until':{'since':round(t,4)}},{'stick':[-1,0,.1],'snap':1,'until':{'t':1.1}},{'stick':0,'snap':0}],'ends':round(t+1.3,3)})
    return P
def resthands(Xs):
    P=[]; ip=K.index('h.press')
    for i,x in enumerate(Xs):
        b=float(x[ip])
        for e in ONE:
            u=float(x[K.index('h.throw:'+e)]); a=L5['wall'][e]; r=L5['rests'][e]; t0=max(r+.03,a+u-b)
            for w in(-.08,0,.08):
                t=max(t0+.03,a+u+w); P.append({'entry':e,'press':round(t0,4),'trunk':f'{e} {i}','steps':[{'until':{'since':round(t0,4)}},{'l2':[0,0,.05],'r2':[0,0,.05],'snap':1,'until':{'since':round(t,4)}},{'stick':[-1,0,.1],'snap':1,'until':{'t':1.1}},{'stick':0,'snap':0}],'ends':round(t+1.2,3),'name':f'sea {e} {t0-a:+.2f}/{t-a:+.2f} c{i}','set':setof(x)})
    return P
def onehands(Xs):
    if REST: return resthands(Xs)
    P=[]; i4=[K.index(k) for k in('h.let','h.soft','h.press','h.throw')]
    for i,x in enumerate(Xs):
        a,soft,b,c=(float(x[j]) for j in i4)
        for e in ONE:
            A=L5['arrives'][e]; r=L5['stance'][e][2]+.05; t1=max(r,A+a); t2=max(r,A+a+b)
            for w in (-.08,0,.08):
                t3=max(t2+.03,A+a+b+c+w); ev=sorted(([(t1,{'stick':[0,0,round(soft,3)]})] if t1<t3-.02 else [])+[(t2,{'l2':[0,0,.05],'r2':[0,0,.05],'snap':1}),(t3,{'stick':[-1,0,.1]})],key=lambda q:q[0]); st=[{'stick':[1,0,.001],'l2':[L5['stance'][e][0],0,.05],'r2':[L5['stance'][e][1],0,.05],'until':{'since':round(ev[0][0],4)}}]
                for n,(t,q) in enumerate(ev): st.append({**q,'until':{'since':round(ev[n+1][0],4)} if n<len(ev)-1 else {'t':1.1}})
                P.append({'entry':e,'press':round(t2,4),'trunk':f'{e} {i}','steps':st+[{'stick':0,'snap':0}],'ends':round(ev[-1][0]+1.3,3),'name':f'sea {e} {a:+.2f}/{a+b:+.2f}/{t3-A:+.2f} c{i}','set':setof(x)})
    return P
SEAP=[]
def seaopen(rows):
    sea_of=lambda e:L5['sea'][e]+'-w'+L5['wave'][e]; W5,W67=[[e for e in ENT[SW] if (sea_of(e)=='big2-w5')==k] for k in(True,False)]; J=[]
    if ONE: W5,W67=([e for e in ONE if (sea_of(e)=='big2-w5')==k] for k in(True,False))
    for es in [[e] for e in ONE] if ONE and lanes>=len(ONE) else (W5,W67) if lanes>1 else (W5+W67,):
        by={}
        for e in es: by.setdefault(sea_of(e),[]).append(e)
        J.append([{'sea':os.environ['SEAB2'] if k.startswith('big2') else os.environ['SEAB1'],'wave':int(k[-1]),'entries':v} for k,v in by.items()])
    for j in J:
        if not j: continue
        q=subprocess.Popen(['nice','-n','5','node',*os.environ.get('NODEARGS','').split(),f'{T}/bin/{os.environ.get('SEABIN','searide')}.mjs'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True,env={**os.environ,'JOBS':json.dumps(j),'STEPS':json.dumps(L5['last' if os.environ.get('AT')=='rest' else 'turn']),'ARMS':open(f'{T}/stripspec/{os.environ.get("ARMF","arms1")}.json').read(),'ADDRESS':f'{T}/page-main.txt','KEYS':f'{T}/keys-glide.ts','ROWS':rows}); SEAP.append((q,j))
    for q,_ in SEAP:
        if q.stdout.readline().strip()!='ready': raise SystemExit('the sea bench did not start')
def searide(Xs,f,rows='none',sets=None):
    if not SEAP: seaopen(rows)
    H=[] if ONE else seahands(); json.dump({'bodies':json.load(open(f'{T}/stripspec/found.json'))['bodies'],'plans':onehands(Xs) if ONE else [{**h,'name':f"{h['name']} c{i}",'set':x} for i,x in enumerate(sets if sets is not None else [setof(x) for x in Xs]) for h in H]},open(f+'.sea','w')); R=[]
    for l,(q,_) in enumerate(SEAP): q.stdin.write(json.dumps({'spec':f+'.sea','out':f'{f}-s{l}'})+'\n'); q.stdin.flush()
    for l,(q,_) in enumerate(SEAP):
        if q.stdout.readline().strip()!='ok': raise SystemExit('a sea lane failed')
        for line in open(f'{f}-s{l}.jsonl'):
            r=json.loads(line)
            if r.get('kind')=='ride': R.append((int(r['name'].rsplit(' c',1)[1]),r['entry'],r))
    return R
def seatell(R,labs):
    for i,lab in enumerate(labs):
        q=[(w,r) for c,w,r in R if c==i]; up=[(w,r) for w,r in q if (r['m'].get('sTop') or {}).get('nose') and 30<=r['m']['sTop']['nose']<=90]; h=[(w,r) for w,r in q if hit(r['m'])]
        n=lambda k:[(w,r) for w,r in up if k in r['m']]; best=sorted(q,key=lambda x:-score(x[1]['m']))[:3]
        print(f"{lab}: arrivals {len({w for w,_ in q})}, throws {len(q)}, nose 30 up or more {len(up)}, to level {len(n('s0'))}, 20 below {len(n('s20'))}, 45 below within 0.65 s, all told {len(h)} on {len({w for w,_ in h})} arrivals; over the back {sum('over' in r['m'] and 's45' not in r['m'] for _,r in q)}, down within 0.6 s of the throw {sum(r['fell'] is not None and r['m'].get('after',9)<.6 for _,r in q)}; mean marks {np.mean([score(r['m']) for _,r in q]):.3f}")
        for w,r in best: m=r['m']; t=m.get('sTop') or {}; print(f"    {r['name']}: marks {score(m):.2f}, highest {t.get('nose')} at {t.get('face')}, load {t.get('load')}, {t.get('v')} m/s, level {m.get('s0','-')}, 20 below {m.get('s20','-')}, 45 below {m.get('s45','-')}, lowest {m.get('sLow')}, load at most {(m.get('did') or {}).get('load')}, falls {r['fell']} ({r['cause']}/{r['test']})")
def tell(Xs,G,f,labs):
    R=ride(Xs,G,f,'all'); kinds={i+1:k for h,k in(*((q,'C') for q in G['kids'][:1]),*[(q,{'up':'U','me':'M','co':'O','re':'R'}[q['name'].split()[2][:2]]) for q in G['hands']]) for i in [a-1 for a in h['at']]}
    for i,lab in enumerate(labs):
        q=[(w,r) for c,w,r in R if c==i]; up=[(w,r) for w,r in q if (r['m'].get('sTop') or {}).get('nose') and 30<=r['m']['sTop']['nose']<=90 and r['m']['sTop']['face']>=.5 and (r['m']['sTop']['load'] or 0)>=.35 and r['m']['sTop']['v']>=2 and (r['m']['sTop']['foam'] or -1)>=0]; h=[(w,r) for w,r in q if hit(r['m'])]; lv=[(w,r) for w,r in up if 's0' in r['m']]; t2=[(w,r) for w,r in up if 's20' in r['m']]
        med=lambda x: '-' if not x else f'{np.median(x):.2f}'
        print(f"{lab}: rides {len(q)}, climbs 30 up or more {len(up)} ({len({w for w,_ in up})} starts), of these to level {len(lv)}, 20 below {len(t2)}, 45 below within 0.65 s {len(h)} on {len({w for w,_ in h})} of {len(G['starts'])} starts ({', '.join(k+' '+str(len({w for w,_ in h if kinds[w]==k})) for k in 'CUMOR')}); in {med([r['m']['s45'] for _,r in h])} s, highest nose {med([r['m']['sTop']['nose'] for _,r in h])}, load at most {med([r['m']['did']['load'] for _,r in h])}, legs {med([r['m']['did']['legs'] for _,r in h])} m/s, twist {med([r['m']['did']['twist'] for _,r in h])} deg at {med([r['m']['did']['pace'] for _,r in h])} deg/s")
def seasweep():
    # sea:{'today':null,...} or sea:[{number: value}, ...] : numbers beside the begun ones, or a whole `set` (key 'set'), on the arrivals; the rides' rows stay beside the marks
    b=dict(zip(K,x0)); sets=[]; labs=[]
    for a in json.loads(arg[4:]):
        if 'set' in a: sets.append(a['set']); labs.append(a.get('name','set'))
        elif 'file' in a: q=json.load(open(a['file']))['x']; sets.append(setof([q.get(k,b[k]) for k in K])); labs.append(os.path.basename(a['file']))
        else: q=dict(b); q.update(a); sets.append(setof([q[k] for k in K])); labs.append(json.dumps(a))
    seatell(searide(None,f'{T}/seek/{name}','all',sets),labs)
def rowsof(name):
    # every ride of a job with its rows: name, entry, columns' reader
    out=[]
    for l in range(len(SEAP)):
        L=[json.loads(q) for q in open(f'{T}/seek/{name}-s{l}.jsonl')]; C=L[0]['columns']; D=np.fromfile(f'{T}/seek/{name}-s{l}.f32',np.float32).reshape(-1,len(C))
        out+=[(d,D[d['at']:d['at']+d['count']],C) for d in L if d.get('kind')=='ride']
    return out
def bodies():
    # bodies: the found turns' movement (December's G2-all, N-a2, N-a3, numbers over time) from the named arrivals, set so that its wall comes when the start's wall does (the water under the board first at 10 deg), and a little sooner and later
    F=json.load(open(f'{T}/stripspec/found.json'))['bodies']; mark={'G2':1.167,'N2':1.25,'N3':1.267}; f=f'{T}/seek/{name}'; seaopen('all')
    def go(P,g):
        json.dump({'plans':P,'bodies':F},open(g+'.sea','w'))
        for l,(q,_) in enumerate(SEAP): q.stdin.write(json.dumps({'spec':g+'.sea','out':f'{g}-s{l}'})+'\n'); q.stdin.flush()
        for q,_ in SEAP:
            if q.stdout.readline().strip()!='ok': raise SystemExit('a sea lane failed')
    go([{'entry':e,'name':f'sea {e} rest c0','steps':[{}],'ends':L5['arrives'][e]+2} for e in ENT[SW]],f+'rest'); t10={}
    for d,a,C in rowsof(name+'rest'):
        w=np.degrees(np.arctan(np.hypot(a[:,C.index('slopeX')],a[:,C.index('slopeZ')]))); i=next((i for i in range(60,len(a)) if w[i]>=10),None); t10[d['entry']]=None if i is None else float(a[i,C.index('t')]); print(d['entry'],'wall 10 deg at',t10[d['entry']],'nothing pressed: falls',d['fell'])
    O=json.loads(os.environ.get('OFFS','[-0.3,-0.2,-0.1,0,0.1,0.2,0.3]')); P=[]
    for i,n in enumerate(F):
        for e,t in t10.items():
            for o in O if t else []: P.append({'entry':e,'name':f'sea {e} {n}/{o:+g} c{i}','steps':[{}],'look':round(t-.2,3),'ends':round(t+2,3),'set':{'body':{'of':n,'lead':round(mark[n]-t+o,4)}}})
    go(P,f); R=[(int(d['name'].rsplit(' c',1)[1]),d['entry'],d) for d,_,_ in rowsof(name)]; seatell(R,list(F)); json.dump(t10,open(f+'.t10.json','w'))
def serve():
    # keeps the arrivals and rides every job put into seek/q (json: name, sets or numbers, labs, throws, leads, only); ends after `IDLE` s without one
    global THROWS,LEADS,HANDS,SEAP; import glob,io,contextlib
    f0=f'{T}/seek/q/'; seaopen('all'); print('open',time.strftime('%H:%M:%S',time.gmtime()),flush=True); last=time.time(); b=dict(zip(K,x0))
    while time.time()-last<float(os.environ.get('IDLE','240')) and not os.path.exists(f0+'stop'):
        J=sorted(glob.glob(f0+'*.job'))
        if not J: time.sleep(.5); continue
        j=json.load(open(J[0])); os.remove(J[0]); THROWS=j.get('throws',THROWS); LEADS=j.get('leads',LEADS); HANDS=j.get('hands',HANDS); n=os.path.basename(J[0])[:-4]; sets=[]; labs=[]
        for a in j['laws']:
            if 'set' in a: sets.append(a['set']); labs.append(a.get('name',json.dumps(a['set'])))
            elif 'file' in a: q=json.load(open(a['file']))['x']; sets.append(setof([q.get(k,b[k]) for k in K])); labs.append(os.path.basename(a['file']))
            else: q=dict(b); q.update(a); sets.append(setof([q[k] for k in K])); labs.append(json.dumps(a))
        out=io.StringIO()
        with contextlib.redirect_stdout(out): seatell(searide(None,f'{T}/seek/{n}','all',sets),labs)
        open(f0+n+'.part','w').write(out.getvalue()+time.strftime('%H:%M:%S',time.gmtime())+'\n'); os.rename(f0+n+'.part',f0+n+'.txt'); last=time.time()
    for q,_ in SEAP: q.stdin.close(); q.wait()
def sweep():
    # sweep:{'w.first':[0,15],...} : one number at a time beside the begun ones, on the search's half
    G=json.load(open(f'{T}/stripspec/{os.environ.get("HALF","seek2")}_all.json')); b=dict(zip(K,x0)); X=[];labs=[]
    for k,v in json.loads(arg[6:]).items():
        for a in v: q=dict(b); q.update(a if isinstance(a,dict) else {k:a}); X.append(np.array([q[i] for i in K],float)); labs.append(f'{k} {a}')
    tell(X,G,f'{T}/seek/{name}',labs)
def fasttell():
    # fast:a.json,b.json : given numbers on the other starts, every start alone
    G=json.load(open(f'{T}/stripspec/{os.environ["HALF"]}_all.json')); F=arg[5:].split(','); R=ride([np.array([json.load(open(q))['x'][k] for k in K]) for q in F],G,f'{T}/seek/{name}','all'); seatell([(i,w,q) for i,w,q in R],[os.path.basename(q) for q in F])
def main():
    if arg.startswith('fast:'): return fasttell()
    if arg=='serve': return serve()
    if arg=='bodies': return bodies()
    if arg.startswith('sea:'): return seasweep()
    if arg.startswith('sweep:'): return sweep()
    if arg.startswith('test:'):
        F=arg[5:].split(','); G=json.load(open(f'{T}/stripspec/{os.environ.get("HALF","test2")}_all.json')); return tell([np.array([json.load(open(p))['x'][k] for k in K]) for p in F],G,f'{T}/seek/{name}',[os.path.basename(p) for p in F])
    G=json.load(open(f'{T}/stripspec/{os.environ.get("HALF","seek2")}_all.json')) if SM!='only' else None; x=x0.copy()
    if arg: b=json.load(open(arg))['x']; x=np.array([b.get(k,v) for k,v in zip(K,x0)])
    L=int(os.environ.get('POP',14)); mu=L//2; w=np.log(mu+.5)-np.log(np.arange(1,mu+1)); w/=w.sum(); me=1/(w**2).sum(); cc=(4+me/d)/(d+4+2*me/d); cs=(me+2)/(d+me+5); c1=2/((d+1.3)**2+me); cm=min(1-c1,2*(me-2+1/me)/((d+2)**2+me)); da=1+2*max(0,np.sqrt((me-1)/(d+1))-1)+cs; chi=np.sqrt(d)*(1-1/(4*d)+1/(21*d*d))
    m=x/un; s=float(os.environ.get('STEP0',.6)); C=np.eye(d); pc=np.zeros(d); ps=np.zeros(d); best=-1; f=f'{T}/seek/{name}'
    if os.environ.get('RESUME'):
        # goes on from another search's state, number by number: one it did not have begins at its first value
        z=np.load(f"{T}/seek/{os.environ['RESUME']}.state.npz",allow_pickle=True); was=list(z['K']); s=float(z['s']); ix=[(i,was.index(k)) for i,k in enumerate(K) if k in was]
        for i,j in ix: m[i]=z['m'][j]; pc[i]=z['pc'][j]; ps[i]=z['ps'][j]
        for i,j in ix:
            for p,q in ix: C[i,p]=z['C'][j,q]
    for g in range(1,rounds+1):
        D,B=np.linalg.eigh(C); D=np.sqrt(np.maximum(D,1e-12)); Z=rng.standard_normal((L,d)); Y=(Z*D)@B.T; X=(m+s*Y)*un; Xc=np.clip(X,lo,hi); pen=(((X-Xc)/un)**2).sum(axis=1)
        if g%5==1: Xc[0]=np.clip(m*un,lo,hi); Y[0]=0; Z[0]=0; pen[0]=0
        # SEED2: a known set of numbers ridden beside the first round, told and not learned from
        if g==1 and os.environ.get('SEED2'):
            q=json.load(open(os.environ['SEED2']))['x']; Xc[1]=np.array([q.get(k,v) for k,v in zip(K,x0)]); Y[1]=(Xc[1]/un-m)/s; Z[1]=(Y[1]@B)/D
        ROWS1='all' if ONE else 'none'; R=(ride(Xc,G,f) if SM!='only' else [])+([(i,1000+(ONE or ENT[SW]).index(w),q) for i,w,q in searide(Xc,f,ROWS1)] if SM else []); S={}; H=np.zeros(L,int); HS=[set() for _ in range(L)]
        for i,wv,q in R:
            S.setdefault((i,wv),[]).append(score(q['m']))
            if hit(q['m']): H[i]+=1; HS[i].add(wv)
        KS=sorted({k for _,k in S}); wt=np.array([4. if k>=1000 else 1. for k in KS]) if SM=='both' else np.ones(len(KS)); wt/=wt.sum(); F=np.array([sum(a*(MX*max(S[(i,k)])+(1-MX)*np.mean(S[(i,k)])) for a,k in zip(wt,KS) if (i,k) in S) for i in range(L)]); o=np.argsort(-(F-.02*pen))
        if g==1 and os.environ.get('SEED2'):
            print('the known set',round(float(F[1]),3)); [print('  ',q['name'],'up',(q['m'].get('sTop') or {}).get('nose'),'at',(q['m'].get('sTop') or {}).get('face'),'level',q['m'].get('s0'),'45',q['m'].get('s45'),'over',q['m'].get('over'),'falls',q['fell'],q['test']) for i,_,q in R if i==1]
        if F[o[0]]>best: best=F[o[0]]; json.dump({'score':float(best),'round':g,'hits':int(H[o[0]]),'starts':len(HS[o[0]]),'x':dict(zip(K,[round(float(a),4) for a in Xc[o[0]]]))},open(f+'.best.json','w')); ONE and [__import__('shutil').copyfile(f'{f}-s{l}.{x}',f'{f}.best-s{l}.{x}') for l in range(len(SEAP)) for x in('jsonl','f32')]; ONE and open(f+'.best.c','w').write(str(int(o[0])))
        ym=(w[:,None]*Y[o[:mu]]).sum(axis=0); m=m+s*ym; zm=(w[:,None]*Z[o[:mu]]).sum(axis=0); ps=(1-cs)*ps+np.sqrt(cs*(2-cs)*me)*(B@zm); hs=np.linalg.norm(ps)/np.sqrt(1-(1-cs)**(2*g))<(1.4+2/(d+1))*chi
        pc=(1-cc)*pc+hs*np.sqrt(cc*(2-cc)*me)*ym; C=(1-c1-cm)*C+c1*np.outer(pc,pc)+cm*sum(w[k]*np.outer(Y[o[k]],Y[o[k]]) for k in range(mu)); s*=np.exp(cs/da*(np.linalg.norm(ps)/chi-1)); json.dump({'x':dict(zip(K,[round(float(a),4) for a in np.clip(m*un,lo,hi)]))},open(f+'.mean.json','w'))
        np.savez(f+'.state.npz',m=m,s=s,C=C,pc=pc,ps=ps,best=best,K=np.array(K)); print(g,time.strftime('%H:%M:%S',time.gmtime()),f"best of the round {F[o[0]]:.3f}, mean {F.mean():.3f}, best {best:.3f}; turns {H[o[0]]} on {len(HS[o[0]])} starts, most {H.max()} on {max(len(q) for q in HS)}; step {s:.2f}"+(' | '+'; '.join(f"{q['name'].split()[1][5:]} {q['name'].split()[2]} up {(q['m'].get('sTop') or {}).get('nose')} at {(q['m'].get('sTop') or {}).get('face')} load {(q['m'].get('sTop') or {}).get('load')}, level {q['m'].get('s0','-')} 20 {q['m'].get('s20','-')} 45 {q['m'].get('s45','-')} low {q['m'].get('sLow')} over {q['m'].get('over','-')} pushed {(q['m'].get('did') or {}).get('load')}" for i,_,q in R if i==o[0]) if ONE else ''),flush=True)
    print('done',open(f+'.best.json').read())
main()
