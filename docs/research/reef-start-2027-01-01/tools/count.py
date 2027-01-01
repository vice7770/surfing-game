"""The table of the starting places (`places.ts`): python3 places.py [-v] <jsonl ...>   seas of one size. A wave's height is its crest over the trough before it where the game's own start lies; "big" from 1.5 m on Medium, 2 m on Big.
Down: the surfer has fallen. The wall: 45 degrees or more within 2 m of the board toward the crest. Still up at 9 s: on the board and the wave not lost. Right: rule 2 of top-bound as the plain hand's button would go down 0.65 s before the crest, and the body 18 degrees or less from upright."""
import json,sys,statistics as S,collections
V='-v' in sys.argv; files=[a for a in sys.argv[1:] if not a.startswith('-')]
def right(k): return bool(k) and -30<k[2]<=-18 and 12<=k[3]<=36 and k[6]>=45 and k[4]>=4.2
def right2(k): return right(k) and k[1]<5.2
def good(k): return right2(k) and abs(k[7])<=18
med=lambda l: S.median(l) if l else float('nan')
P=collections.OrderedDict(); W={}; C={}
for f in files:
    L=[json.loads(l) for l in open(f) if l.strip()]; sea=L[0]; s=f"{sea['swell'][0]}{sea['seed']}"; BIG=1.5 if sea['swell']=='medium' else 2.; h=next((d for d in L if d['kind']=='heights'),None)
    at={d['wave']:d['at'] for d in L if d['kind']=='swell'}
    def height(w,k):
        if not h: return float('nan')
        r=h['rows'][k]; dt=h['step']; tp=sea['tp']; p=sea['places'][k]; begin=at[w]+p['nearer']/6.5; i=lambda t:int(max(0,(t-h['t0'])/dt)); a=r[i(begin+2):i(begin+9)]
        if not a: return float('nan')
        c=i(begin+2)+a.index(max(a)); return max(a)-min(r[max(0,c-int(.6*tp/dt)):c+1])
    for k,p in enumerate(sea['places']):
        q=P.setdefault(p['name'],dict(tried=0,stood=0,bt=0,bs=0,rides=[],small=[],hs=[]))
        rides=collections.defaultdict(list)
        for d in L:
            if d['kind']=='ride' and d['place']==p['name']: rides[d['wave']].append(d)
        for w in at:
            H=height(w,0); own=height(w,k); r=[d for d in rides.get(w,[]) if d['stand'] is not None]; q['tried']+=1; q['stood']+=bool(r); big=H>=BIG; q['bt']+=big; q['bs']+=big and bool(r)
            if not r and w in rides: q['fellup']=q.get('fellup',0)+1
            q['hs'].append((s,w,round(H,2),round(own,2),bool(r)))
            for d in r: q['rides'].append(dict(d,sea=s,H=H))
print('place | waves stood up on of tried | big waves | rides | down by 2 s | by 5 s | wall at all | first wall (middle) | wall by 4 s | still up at 9 s | plain hands right (rule 2; rule 1) | plain down by 2 s | plain wall by 4 s')
pc=lambda a,b: f'{100*a/b:.0f} %' if b else '-'
for n,q in P.items():
    R=q['rides']; N=len(R); d=lambda t,X=R: sum(1 for x in X if x['fell'] is not None and x['fell']<=t); wall=[x['first2'] for x in R if x['first2'] is not None]; w4=sum(1 for v in wall if v<=4); up=sum(1 for x in R if not(x['fell'] is not None and x['fell']<9) and not(x['lost'] is not None and x['lost']<9) and x['ends']>=9); pl=[x for x in R if x['hand'].startswith('plain')]; pw=sum(1 for x in pl if x['first2'] is not None and x['first2']<=4)
    print(f"{n:6s} | {q['stood']:3d} of {q['tried']:3d} | {q['bs']:2d} of {q['bt']:2d} | {N:4d} | {d(2):3d} ({pc(d(2),N)}) | {d(5):3d} ({pc(d(5),N)}) | {len(wall):3d} ({pc(len(wall),N)}) | {med(wall):4.1f} s | {w4:3d} ({pc(w4,N)}) | {up:3d} ({pc(up,N)}) | {sum(good(x['key']) for x in pl):2d} ({sum(right2(x['key']) for x in pl)}; {sum(right(x['key']) for x in pl)}) of {len(pl)} | {d(2,pl):2d} ({pc(d(2,pl),len(pl))}) | {pw:2d} ({pc(pw,len(pl))})")
if V:
    print('\nby hand:')
    for n,q in P.items():
        for hnd in dict.fromkeys(x['hand'] for x in q['rides']):
            X=[x for x in q['rides'] if x['hand']==hnd]; f=lambda t: sum(1 for x in X if x['fell'] is not None and x['fell']<=t); w=[x['first2'] for x in X if x['first2'] is not None]; print(f"  {n:6s} {hnd:13s} {len(X):3d} rides, down by 2 s {f(2):2d}, by 3 s {f(3):2d}, by 5 s {f(5):2d}, wall by 4 s {sum(1 for v in w if v<=4):2d}, middle {med(w):.1f} s, right {sum(good(x['key']) for x in X)}")
    print('\nwaves (height at the game\'s start): who stood up where')
    K=list(P); base=P[K[0]]['hs']
    for i,(s,w,H,_,_) in enumerate(base): print(f"  {s} w{w:<2d} {H:4.2f} m |",' '.join(f"{n}{'+' if P[n]['hs'][i][4] else '-'}{P[n]['hs'][i][3]:.1f}" for n in K))
