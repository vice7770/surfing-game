"""read.py plane <file> | depth <sea file> | table <sea file> <ride> <who> : prints what the probes measured. Depths in m under the water (+ under)."""
import json,sys
rows=[json.loads(l) for l in open(sys.argv[2])]
kind=sys.argv[1]
if kind=='plane':
    print('air  start           lay    head  chest  hips   nose   tail  pitch')
    for q in rows:
        if q['kind']=='rest': print(f"{q['air']:<4} {q['how']:14} {q.get('lay') or 0:5.2f} "+' '.join(f"{q[k]:6.2f}" for k in ('head','chest','hips','nose','tail','pitch')),'' if q['on'] else 'IN THE WATER')
if kind=='depth':
    for ride in dict.fromkeys(q['ride'] for q in rows if q['kind']=='row'):
        whos=list(dict.fromkeys(q['who'] for q in rows if q['kind']=='row' and q['ride']==ride))
        for who in whos:
            S=[q for q in rows if q['kind']=='row' and q['ride']==ride and q['who']==who]
            first=next((q['t'] for q in S if q['held']!='free'),None); cl=next((q['t'] for q in S if q['climb']),None); lie=next((q['t'] for q in S if q['on'] and not q['climb']),None)
            print(f'\n{ride} / {who}: hands {first} climb {cl} lies {lie}')
            n=0
            for q in S:
                if round(q['t']*60)%30==0:
                    print(f"  {q['t']:5.1f} {q['phase'][:7]:7}{'c' if q['climb'] else ' '} head {q['head']:5.2f} chest {q['chest']:5.2f} hips {q['hips']:5.2f} nose {q['nose']:5.2f} tail {q['tail']:5.2f} pitch {q['pitch']:5.1f} up {q['up']:5.2f} air body {q['airBody']:.2f} board {q['airBoard']:.2f} flow {q['flowBody']:5.2f} {q['flowBoard']:5.2f} vy {q['vy']:5.2f} place {q['alongDeck']:5.2f}")
if kind=='table':
    ride,who=sys.argv[3:5]; marks=[tuple(map(float,m.split('-'))) for m in sys.argv[5:]]
    S=[q for q in rows if q['kind']=='row' and q['ride']==ride and q['who']==who]
    cols=[[q for q in S if a<=q['t']<b] for a,b in marks]
    m=lambda c,f: sum(f(q) for q in c)/len(c)
    for k in ('head','chest','hips','nose','tail','pitch','alongDeck','airBody','airBoard','flowBody','flowBoard','vy','boardVy'): print(f'{k:14}',*[f'{m(c,lambda q:q[k]):9.2f}' for c in cols])
    for k in S[0]['N']: print(f'{k:14}',*[f'{m(c,lambda q:q["N"][k] or 0):9.0f}' for c in cols])
    # What comes from outside the pair: weights, lifts, water; against the change of the pair's momentum.
    print(f"{'sum outside':14}",*[f"{m(c,lambda q:sum(q['N'][k] or 0 for k in ('bodyWeight','boardWeight','boardLift','boardWater','bodyLift','bodyDrag'))):9.0f}" for c in cols])
if kind=='copies':
    print('who, climb starts, lies, board deep when the climb starts, head stays out from, tail less than 0.5 m from, deepest head and tail after the climb starts, steepest in 5 s, in the water again')
    R=[q for q in rows if q['kind']=='row']
    for ride in dict.fromkeys(q['ride'] for q in R):
        for who in dict.fromkeys(q['who'] for q in R if q['ride']==ride):
            S=[q for q in R if q['who']==who and q['ride']==ride]
            c=next((q['t'] for q in S if q['climb']),None) if not who.startswith(('rest','paddling','set')) else S[0]['t']
            if c is None: print(ride,who,'never climbs'); continue
            A=[q for q in S if q['t']>=c]; lies=next((q['t'] for q in A if q['on'] and not q['climb']),None)
            # From when for good: the first moment after which it holds for a whole second.
            good=lambda k,lim: next((q['t'] for i,q in enumerate(A) if A[-1]['t']-q['t']>=1 and all(p[k]<lim for p in A[i:i+60])),None)
            out=next((q['t'] for q in A if not q['on']),None)
            print(f"{ride} {who:26} climb {c:5.2f} lies {lies} deep {A[0]['mid']:.2f} head out {good('head',0)} tail {good('tail',.5)} deepest {max(q['head'] for q in A if q['t']<c+6):.2f} {max(q['tail'] for q in A if q['t']<c+6):.2f} steepest {max(q['pitch'] for q in A if q['t']<c+5):.0f} fell again {out}")
