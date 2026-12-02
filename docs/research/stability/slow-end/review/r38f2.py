"""Coordinator's own slow-end reader for 3.8f: onset of the topple (|bank| up-crossing before the fall, two thresholds,
no fallback), speed there, lean carried, twist torque and angle; and the two traces (s2 w11, big s3 w6)."""
import json, math
from statistics import median
N='/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad'
R=N+'/38f/runs'
def rms(xs): return math.sqrt(sum(x*x for x in xs)/len(xs)) if xs else None
data={}
for g in ('g1','g099','g101'):
    for s in (1,2,3):
        O={};F={};S={}
        for l in open(f'{R}/{g}/med_s{s}.jsonl'):
            r=json.loads(l); k=r['kind']
            if k not in ('o','f','summary'): continue
            v,sc=r['script'].split('/',1)
            if 'hisway' not in sc or v not in ('today','braced'): continue
            run=g+('-e' if '~e' in sc else '-l' if '~l' in sc else '')
            key=(run,s,r['wave'],v)
            if k=='o': O.setdefault(key,[]).append(r)
            elif k=='f': F.setdefault(key,[]).append(r)
            else: S[key]=r
        for key in S:
            if S[key]['stand'] is None: continue
            data[key]=(S[key],O.get(key,[]),F.get(key,[]))
def onset(o, fell, th):
    if fell is None: return None
    last=None; prev=None
    for x in o:
        if x['tS']<2.5 or x['bank'] is None or x['tS']>fell: continue
        big=abs(x['bank'])>th
        if big and prev is False: last=x['tS']
        prev=big
    return last
for th in (5,10):
    d=[];dv=[];lead=[];n=0;miss=0
    for key in data:
        run,s,w,v=key
        if v!='today': continue
        kb=(run,s,w,'braced')
        if kb not in data: continue
        a=data[key]; b=data[kb]
        fa,fb=a[0]['fellAfterStand'],b[0]['fellAfterStand']
        if (fa or 9)<=2.5 and (fb or 9)<=2.5: continue
        n+=1
        oa,ob=onset(a[1],fa,th),onset(b[1],fb,th)
        if oa is None or ob is None: miss+=1; continue
        va={round(x['tS'],3):x['vW'] for x in a[2]}; vb={round(x['tS'],3):x['vW'] for x in b[2]}
        d.append(ob-oa); dv.append(vb[round(ob,3)]-va[round(oa,3)]); lead+= [fa-oa, fb-ob]
    print(f'|bank|>{th}: pairs up past 2.5 {n}, both onsets {len(d)} (missing {miss}); onset braced-today median {median(d):+.3f} s, sooner {sum(x<0 for x in d)}, later {sum(x>0 for x in d)}; speed at onset median {median(dv):+.2f} m/s; onset->fall median {median(lead):.2f} s')
# lean carried and twist
for name,(t0,t1),fld,need in (('bank rms 2.5-3.5',(2.5,3.5),'bank',2.5),('twAct rms 3-4',(3.0,4.0),'twAct',3.99),('twA rms 3-4',(3.0,4.0),'twA',3.99),('bank rms 3-4',(3.0,4.0),'bank',3.99)):
    rat=[]
    for key in data:
        run,s,w,v=key
        if v!='today': continue
        kb=(run,s,w,'braced')
        if kb not in data: continue
        A=[x[fld] for x in data[key][1] if t0<=x['tS']<=t1 and x[fld] is not None]
        B=[x[fld] for x in data[kb][1] if t0<=x['tS']<=t1 and x[fld] is not None]
        la=max([x['tS'] for x in data[key][1]] or [0]); lb=max([x['tS'] for x in data[kb][1]] or [0])
        if need==2.5:
            fa,fb=data[key][0]['fellAfterStand'],data[kb][0]['fellAfterStand']
            if (fa or 9)<=2.5 and (fb or 9)<=2.5: continue
            if not A or not B: continue
        else:
            if la<need or lb<need: continue
        rat.append(rms(B)/max(rms(A),1e-9))
    print(f'{name}: braced/today median x{median(rat):.2f} over {len(rat)} pairs, larger on {sum(r>1 for r in rat)}')
# trace s2 w11 base
def show(key,ts,flds):
    o={round(x['tS'],2):x for x in data[key][1]}; f={round(x['tS'],2):x for x in data[key][2]}
    for t in ts:
        x=o.get(round(t,2)); y=f.get(round(t,2))
        if x is None: continue
        print('   ',f'{t:.2f}', ' '.join(f"{k}={x[k]:.1f}" if isinstance(x.get(k),(int,float)) else f"{k}={x.get(k)}" for k in flds), f"vW={y['vW']:.2f} res={y['res']:.3f} lim={y['lim']}" if y else '')
for v in ('braced','today'):
    print('s2 w11 g1',v)
    show(('g1',2,11,v),[3.3,3.5,3.8,4.0,4.2,4.3,4.4,4.5,4.6,4.7],['bank','roll','rail','twAct','twA','cSA'])
