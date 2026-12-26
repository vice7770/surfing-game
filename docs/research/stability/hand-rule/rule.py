"""rule.py <folder> [--try]: the lines of REGISTRATION.md, read once. The rides are P-<B|M><sea>.jsonl of turn.ts (rows to ten seconds). It refuses while a sea is missing or a file is not whole. --try: any seas, for a test on water that isn't counted.
Down = fallen or off the wave. By the wave: the three stances are averaged on each wave; the chance is a two-sided sign test over the waves that differ."""
import glob,json,os,re,sys
from collections import defaultdict
from math import comb
from statistics import mean
folder,trying=sys.argv[1],'--try' in sys.argv
WANT={**{f'M{s}':None for s in range(29,41)},**{f'B{s}':None for s in range(31,39)}}
STANCES={'L2':'l2','R2':'r2','the pump':'pump'}; TODAY={'l2':'l2-0.2','r2':'r2-0.2','pump':'p3i-0.2'}
R=defaultdict(dict); seas=set(); games=set(); FACE={}; WHITE={}
for f in sorted(glob.glob(os.path.join(folder,'P-*.jsonl'))):
    P=defaultdict(list); lines=[json.loads(l) for l in open(f)]
    if lines[-1]['kind']!='done': sys.exit(f'{os.path.basename(f)} is not whole')
    for d in lines:
        if d['kind']=='control':
            I={c:i for i,c in enumerate(d['cols'])}; s=d['swell'][0].upper()+str(d['seed']); seas.add(s)
            games.add((d['build'],d['search'])); usual=d['starts'][0]==d['game']; assert usual,f'{f}: not the usual start'
        elif d['kind']=='f' and d['start']==0 and d['style']=='straight' and d['tS']<=.3: k=f"{s}/{d['wave']}"; FACE[k]=max(FACE.get(k,0),d['slope'])
        elif d['kind']=='stand' and d['start']==0: WHITE[f"{s}/{d['wave']}"]=d['white']
        elif d['kind']=='p' and d['start']==0: P[d['wave'],d['style']].append(d['p'])
        elif d['kind']=='end' and d['start']==0 and d['stand'] is not None:
            t=[x for x in(None if d['fell'] is None else d['fell']-d['stand'],d['lost']) if x is not None]; T=min(t) if t else 99.; r=[q for q in P[d['wave'],d['style']] if q[0]<=T]
            v=[q[I['throughWater']] for q in r if 3<=q[0]<=4]
            R[f"{s}/{d['wave']}"][d['style']]=dict(T=T,up=min(T,10.),along=d['along'],nose=max([q[I['nose']] or 0 for q in r] or [0]),turned=d['turned'] is not None and d['turned']<=T,v=mean(v) if v else None)
if len(games)!=1 or next(iter(games))[0]!='e150d832e': sys.exit(f'not one and the same game: {games}')
missing=sorted(set(WANT)-seas)
if missing and not trying: sys.exit(f'not yet: {len(missing)} of {len(WANT)} seas are missing: {" ".join(missing)}')
def sign(a,b): n=a+b; return min(1.,2*sum(comb(n,k) for k in range(max(a,b),n+1))/2**n) if n else 1.
def against(waves,a,b,key):
    """by the wave: the mean difference of `key` between hands a and b (dicts stance -> name), waves with more and with less, the chance"""
    D=[mean(key(R[w][a[s]])-key(R[w][b[s]]) for s in a) for w in waves]; up,down=sum(x>1e-9 for x in D),sum(x<-1e-9 for x in D); return mean(D),up,down,sign(up,down)
down5=lambda x:100.*(x['T']<5); upt=lambda x:x['up']; along=lambda x:x['along']
def harmless(waves,name):
    """order 23's first question: the pump begun T s after the stand beside the same stick with L2 alone, on the waves where both are up at T: who is down three seconds later"""
    for h,b,t in(('one-p2','one-l2',2),('one-p3','one-l2',3),('l2-p3','l2-0.2',3),('l2-p4','l2-0.2',4)):
        W=[w for w in waves if h in R[w] and b in R[w] and R[w][h]['T']>=t and R[w][b]['T']>=t]
        if not W: continue
        a,c=[R[w][h]['T']<t+3 for w in W],[R[w][b]['T']<t+3 for w in W]; more,less=sum(x and not y for x,y in zip(a,c)),sum(y and not x for x,y in zip(a,c)); d=100*(mean(a)-mean(c)); p=sign(more,less)
        print(f"  {name:12} {'one second' if b=='one-l2' else 'today':10} pump from {t} s: {len(W):3} waves, down within 3 s {sum(a):3} with it, {sum(c):3} without, {d:+.0f} in 100 ({more} more, {less} fewer, chance {p:.2f}): {'harmless' if d<=5 and not(more>less and p<.05) else 'not harmless'}; time up {mean(upt(R[w][h])-upt(R[w][b]) for w in W):+.2f} s, along {mean(along(R[w][h])-along(R[w][b]) for w in W):+.1f} m")
def table(name,waves):
    print(f'\n{name}: {len(waves)} waves\nhand                 down by 3 s, 5 s, 8 s in 100   time up   along the wave   farthest nose   speed at 3 to 4 s   45 deg round')
    for h in ['straight']+list(TODAY.values())+[f'{r}-{s}' for r in('one','pace') for s in STANCES.values()]+sorted({h for w in waves for h in R[w]}-{'straight',*TODAY.values(),*(f'{r}-{s}' for r in('one','pace') for s in STANCES.values())}):
        x=[R[w][h] for w in waves if h in R[w]]
        if x: v=[y['v'] for y in x if y['v'] is not None]; print(f"{h:20} {mean(100*(y['T']<3) for y in x):5.0f} {mean(down5(y) for y in x):5.0f} {mean(100*(y['T']<8) for y in x):5.0f}               {mean(upt(y) for y in x):5.2f} s   {mean(along(y) for y in x):6.1f} m         {mean(y['nose'] for y in x):5.0f}           {mean(v) if v else float('nan'):5.1f} m/s          {mean(100*y['turned'] for y in x):4.0f}")
M=[w for w in R if w[0]=='M' and all(h in R[w] for h in TODAY.values())]; B=[w for w in R if w[0]=='B' and all(h in R[w] for h in TODAY.values())]
said={}
for r,name in(('one','RULE 1, one second'),('pace','RULE 2, stay with the wave')):
    a={s:f'{r}-{s}' for s in STANCES.values()}; W=[w for w in M if all(h in R[w] for h in a.values())]
    if not W: continue
    d,more,less,c=against(W,a,TODAY,down5); each={n:mean(down5(R[w][a[s]])-down5(R[w][TODAY[s]]) for w in W) for n,s in STANCES.items()}; one=d<=-20 and c<.025 and all(x<=0 for x in each.values())
    t,lo,sh,ct=against(W,a,TODAY,upt); two=t>=1 and ct<.025
    g,fa,ne,cg=against(W,a,TODAY,along); three=g>=-2
    x=[R[w][h]['turned'] for w in W for h in a.values() if R[w][h]['T']>=2]; share=100*mean(x); four=share>=80
    said[r]=(one,two,three,four)
    print(f"\n{name}, Medium, {len(W)} waves, against today's hand")
    print(f"  1. down by 5 s: {d:+.1f} in 100 (asked -20), fewer on {less} waves, more on {more}, chance {c:.4f} (asked under 0.025); by stance {', '.join(f'{n} {v:+.0f}' for n,v in each.items())}: {'HOLDS' if one else 'MISSED'}")
    print(f"  2. time up: {t:+.2f} s (asked +1.0), longer on {lo}, shorter on {sh}, chance {ct:.4f}: {'HOLDS' if two else 'MISSED'}")
    print(f"  3. along the wave: {g:+.1f} m (asked -2 or better), farther on {fa}, less far on {ne}, chance {cg:.4f}: {'HOLDS' if three else 'MISSED'}")
    print(f"  4. the nose 45 deg round, of the {len(x)} rides up for two seconds: {share:.0f} in 100 (asked 80): {'HOLDS' if four else 'MISSED'}")
    print('  so:','ALL FOUR HOLD: a tip for Medium' if all(said[r]) else 'no tip' if not(one and two) else 'longer, but a smaller ride: told, no tip without the owner')
W=[w for w in B if 'pace-l2' in R[w]]
if W:
    a,b={'l2':'pace-l2'},{'l2':'l2-0.2'}; d,more,less,c=against(W,a,b,down5); t,lo,sh,ct=against(W,a,b,upt); g,fa,ne,cg=against(W,a,b,along); ok=d<=5 and((t>=.5 and ct<.05) or (g>=5 and cg<.05))
    print(f"\nRULE 2, Big, {len(W)} waves, L2 held, against L2 with today's hand\n  down by 5 s {d:+.1f} in 100 (at most +5; fewer on {less}, more on {more}); time up {t:+.2f} s (+0.5 with chance under 0.05: {lo} longer, {sh} shorter, {ct:.4f}) or along {g:+.1f} m (+5: {fa} and {ne}, {cg:.4f}): {'HOLDS' if ok else 'MISSED'}")
table('Medium',M); table('Big',B)
print('\nThe pump begun later (order 23, first question)'); harmless(M,'Medium'); harmless(B,'Big'); harmless(M+B,'both')
print('\nTold: the lead of the search. Medium, the steepest face under the board in the first 0.3 s, the white where the surfer stands up; longest of all who turn')
turns=lambda w:[x['T'] for h,x in R[w].items() if h!='straight']
for lab,ok in (('white at the surfer (within 0.5 m)',lambda w:WHITE.get(w) is not None and WHITE[w]<=.5),('under 14 deg, no white',lambda w:not(WHITE.get(w) is not None and WHITE[w]<=.5) and FACE.get(w,0)<14),('14 deg and more, no white',lambda w:not(WHITE.get(w) is not None and WHITE[w]<=.5) and FACE.get(w,0)>=14)):
    K=[w for w in M if ok(w)]
    if K: print(f"  {lab:36} {len(K):3} waves; somebody who turns up at 5 s on {sum(max(turns(w))>=5 for w in K)}, at 8 s on {sum(max(turns(w))>=8 for w in K)}; today's three down by 5 s {mean(down5(R[w][h]) for w in K for h in TODAY.values()):.0f} in 100"+''.join(f", {n} {mean(down5(R[w][f'{r}-{s}']) for w in K for s in STANCES.values() if f'{r}-{s}' in R[w]):.0f}" for r,n in(('one','rule 1'),('pace','rule 2')) if any(f'{r}-l2' in R[w] for w in K)))
