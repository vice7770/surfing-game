"""How ordinary low turns meet the wall beside the nine arrivals from which a turn was found. usage: why.py <runs folder> <list of the search's twelve, .json> <fresh low turns, .json>
Reads the `arrival` lines of why-*.jsonl (`top.ts`, `do: arrive`): the first tick at which the water under the board stands at 35 deg (`foot`)."""
import json,sys,glob,itertools
import numpy as np
R=sys.argv[1].rstrip('/')+'/'; twelve=set(json.load(open(sys.argv[2]))); fresh={d['name'] for d in json.load(open(sys.argv[3]))} if len(sys.argv)>3 else set()
NINE=['b1-1|a45z175|b0.4|Low|1.4','b1-1|a45z175|b0.8|Crouch|1.1','b1-3|a45z175|b0.1|Crouch|2.0','m1-3|a55z179|b1.2|Low|1.4','m1-4|a50z170|b0.1|Crouch|1.4','m1-4|a45z170|b0.1|Crouch|1.4','m2-6|a50z179|b0.1|Low|1.4','m2-10|a55z170|b0.4|Low|1.4','SE5|climb5-a']
A={}
for f in glob.glob(R+'why-*.jsonl'):
    for d in map(json.loads,filter(str.strip,open(f))):
        if d['kind']=='arrival' and d['start']==[0,0]: A[d['name']]=d
K=[('above','nose below the crest line, deg'),('through','speed over the water, m/s'),('comes','crest closing square to the wall, m/s'),('face','height on the wave, 0 to 1'),('ahead','m in front of the crest'),('roll','deck laid over to the wave against the wall, deg'),('load','weight on the feet'),('height','height of the wave, m')]
met={n:d['foot'] for n,d in A.items() if 't' in d.get('foot',{})}; g=lambda L:[n for n in L if n in met]
groups=[('the nine',NINE),('the search\'s twelve',sorted(twelve)),('fresh',sorted(fresh)),('all others',sorted(set(A)-set(NINE)-{'SE5|climb5-b'}))]
wave=lambda n:n.split('|')[0]
for lab,L in groups: L=[n for n in L if n in A]; print(f"{lab}: {len(L)} low turns on {len({wave(n) for n in L})} waves; the wall came under the board in {len(g(L))}, at {np.median([met[n]['t']-A[n]['t'] for n in g(L)] or [0]):+.2f} s from the crest 4.5 m behind; never steeper than (middle) {np.median([A[n]['foot'].get('steepest',99) for n in L if n not in met] or [0]):.0f}")
print('| | '+' | '.join(l for l,_ in groups)+' |')
for k,u in K:
    print(f'| {u} | '+' | '.join((lambda v:f'{np.median(v):.2f} ({np.quantile(v,.1):.2f} to {np.quantile(v,.9):.2f})' if len(v) else '-')(np.array([met[n][k] for n in g(L)],float)) for _,L in groups)+' |')
nine=g(NINE); rest=g(groups[3][1]); print('each of the nine:'); [print('  ',n,{k:round(met[n][k],2) for k,_ in K}) for n in nine]
# A window that holds all of the nine (or all but one): how many of the others stand in it too. The fewer, the better it separates.
def inside(k,L,lo,hi): return {n for n in L if lo<=met[n][k]<=hi}
def windows(k):
    v=sorted(met[n][k] for n in nine); return [(v[0],v[-1])],[(v[0],v[-2]),(v[1],v[-1])]
print(f'| read | the nine lie between | others inside, of {len(rest)} | a line through one side: others beyond it | with one of the nine left out |'); 
for k,u in K:
    (lo,hi),=windows(k)[0]; one=min(len(inside(k,rest,a,b)) for a,b in windows(k)[1]); up=sum(met[n][k]>=lo for n in rest); dn=sum(met[n][k]<=hi for n in rest)
    print(f'| {u} | {lo:.2f} to {hi:.2f} | {len(inside(k,rest,lo,hi))} | at least {lo:.2f}: {up}; at most {hi:.2f}: {dn} | {one} |')
P=[]
for (a,_),(b,_) in itertools.combinations(K,2): P.append((len(inside(a,rest,*windows(a)[0][0])&inside(b,rest,*windows(b)[0][0])),a,b))
print('two together, others inside both:',sorted(P)[:6]); allk=set(rest)
for k in ('above','through','comes','face','roll'): allk&=inside(k,rest,*windows(k)[0][0])
print('inside all five asked for:',len(allk),'on waves',sorted({wave(n) for n in allk}))
# By rank: the share of (one of the nine, another) pairs in which the nine's value is the higher; 0.5 says nothing.
for k,u in K: a=np.array([met[n][k] for n in nine]); b=np.array([met[n][k] for n in rest]); print(f'{k}: {np.mean((a[:,None]>b)+.5*(a[:,None]==b)):.2f}',end='  ')
print()
# One line each: the read's one-sided line that keeps eight of the nine and the fewest others; then two such lines together. Of all low turns, those without a wall under the board counted out.
def line(k,s): v=sorted((s*met[n][k] for n in nine),reverse=True); return s*v[len(nine)-2]
keep={}
for k,_ in K:
    for s in(1,-1): l=line(k,s); keep[(k,s,round(l,2))]={n for n in met if s*met[n][k]>=s*l-1e-9}
allo=[n for n in groups[3][1] if n in A]; print(f'of the {len(allo)} others the wall comes under the board of {len(rest)}; with one more line that keeps eight of the nine:'); one=sorted((len(v&set(rest)),k) for k,v in keep.items()); print('  ',one[:5])
two2=sorted((len(a&b&set(rest)),len(a&b&set(nine)),i,j) for (i,a),(j,b) in itertools.combinations(keep.items(),2) if len(a&b&set(nine))>=8); print('   two lines, eight of the nine:',two2[:4])
for d,L in (('others with the wall',rest),('others without',[n for n in allo if n not in met])): f=np.array([99 if A[n]['fell'] is None else A[n]['fell']-A[n]['t'] for n in L]); print(f'{d}: fallen within 0.6 s of the crest 4.5 m behind {np.sum(f<.6)}, 0.6 to 1 s {np.sum((f>=.6)&(f<1))}, later or not {np.sum(f>=1)}; steepest water under the board, middle',f"{np.median([A[n]['foot'].get('steepest',99) for n in L]):.0f}")
print('the wall came under the board, by wave:',{w:f"{sum(n in met for n in allo if wave(n)==w)} of {sum(wave(n)==w for n in allo)}" for w in sorted({wave(n) for n in allo})})
print('at the crest 4.5 m behind (all of them), the middle of the nine and of the others, and the share of pairs in which the nine is higher:')
for k,u in (('above','nose below the line'),('nose','nose for the beach'),('through','speed over the water'),('closing','crest closing'),('deck','deck'),('load','load'),('wall','steepest water in front in 0.7 s')): a=np.array([A[n][k] for n in NINE if n in A]); b=np.array([A[n][k] for n in allo]); print(f'   {u}: {np.median(a):.1f}, {np.median(b):.1f}, {np.mean((a[:,None]>b)+.5*(a[:,None]==b)):.2f}')
