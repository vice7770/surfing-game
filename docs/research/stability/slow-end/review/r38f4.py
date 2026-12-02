"""Is braced's larger active twist torque (tS 3-4, his way, Medium) more than its larger lean? Per pair (run, seed, wave),
rides up at tS 4.0 in both: twAct rms / |bank| rms for each, braced over today; and the regression slope of twAct on bank
(through 0) over tS 3-4 pooled per variant; and the same over the rows where |bank| < 3 deg (before any topple)."""
import json, math
from statistics import median
R='/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38f/runs'
O={}
for g in ('g1','g099','g101'):
    for s in (1,2,3):
        for l in open(f'{R}/{g}/med_s{s}.jsonl'):
            if not l.startswith('{"kind":"o"'): continue
            x=json.loads(l); v,sc=x['script'].split('/',1)
            if 'hisway' not in sc or v not in ('today','braced'): continue
            run=g+('-e' if '~e' in sc else '-l' if '~l' in sc else '')
            O.setdefault((run,s,x['wave'],v),[]).append(x)
rms=lambda xs: math.sqrt(sum(a*a for a in xs)/len(xs))
rat=[];slope={'today':[0,0],'braced':[0,0]};slope3={'today':[0,0],'braced':[0,0]};g_=[]
for k,rows in O.items():
    run,s,w,v=k
    if v!='today' or (run,s,w,'braced') not in O: continue
    a=[x for x in rows if 3.0<=x['tS']<=4.0]; b=[x for x in O[(run,s,w,'braced')] if 3.0<=x['tS']<=4.0]
    if not a or not b or rows[-1]['tS']<3.99 or O[(run,s,w,'braced')][-1]['tS']<3.99: continue
    ta=rms([x['twAct'] for x in a])/max(rms([x['bank'] for x in a]),1e-6)
    tb=rms([x['twAct'] for x in b])/max(rms([x['bank'] for x in b]),1e-6)
    rat.append(tb/ta)
    for vv,xs in (('today',a),('braced',b)):
        for x in xs:
            slope[vv][0]+=x['twAct']*x['bank']; slope[vv][1]+=x['bank']**2
            if abs(x['bank'])<3: slope3[vv][0]+=x['twAct']*x['bank']; slope3[vv][1]+=x['bank']**2
print(f'(twAct rms / bank rms) braced over today: median x{median(rat):.2f} over {len(rat)} pairs, larger on {sum(r>1 for r in rat)}')
for vv in ('today','braced'):
    print(f'{vv}: twAct per deg of bank (pooled slope, tS 3-4) {slope[vv][0]/slope[vv][1]:.2f} N m/deg; rows with |bank|<3: {slope3[vv][0]/slope3[vv][1]:.2f}')
