# python3 live.py live-<tag>.json: each arm beside "off" and thick beside thin, place by place; every round is shown, not only the middle.
import json,sys,statistics as S
R=json.load(open(sys.argv[1])); K=['gap50','gap95','gap99','gpu50','gpu95','gpu99','gpuOver','late','fps','gapMax','page50','page95','own50','own95','seaPace','step50']
print('the game:',' | '.join(sorted({r.get('waves','not noted: older than 24 December 2026, 07:20 UTC') for r in R})))
print('round arm part',*K,'load, rides, sea, canvas, errors')
for r in R: print(r['round'],r['arm'],r['part'],*[r[k] for k in K],'alive',r['alive'],'load',r['load'],r['rides'],f"{r['seaFrom']}-{r['seaTo']}",r['canvas'],r['errors'])
at=lambda arm,part,n: next((r for r in R if r['arm']==arm and r['part']==part and r['round']==n),None)
rounds=sorted({r['round'] for r in R})
for part in ('ride','close','full','dense'):
    print(f'\n{part}: middle of the rounds [each]')
    for arm in ('off','thin','thick'):
        q=[x for n in rounds if (x:=at(arm,part,n))]
        if q: print(f'  {arm:6}',' '.join(f"{k} {S.median(r[k] for r in q):.2f} {[r[k] for r in q]}" for k in ('gpu50','gpu95','gpu99','gap50','gap95','gap99','late','fps','page50','own50','seaPace')))
    for a,b in (('thin','off'),('thick','off'),('thick','thin')):
        for k in ('gpu50','gpu95','gpu99','page50','own50'):
            d=[round(x[k]-y[k],2) for n in rounds if (x:=at(a,part,n)) and (y:=at(b,part,n))]
            if d: print(f'  {a} - {b} {k} {S.mean(d):+.2f} {d}')
# Without a limit on the picture rate many pictures show the sea of the one before: the engine's step is only in the others.
def new(r): return sorted(ms for _,ms,*n in r['gpuRows'] if n and n[0] and n[0]>=1)
if any(new(r) for r in R):
    print('\npictures in which the sea went on: graphics ms, median / 95th / 99th [each round]')
    for part in ('ride','close','full','dense'):
        got={}
        for arm in ('off','thin','thick'):
            q=[(v:=new(x),len(v)/max(1,len(x['gpuRows']))) for n in rounds if (x:=at(arm,part,n)) and new(x)]
            if not q: continue
            got[arm]=[[v[min(len(v)-1,int(p*len(v)))] for p in (.5,.95,.99)] for v,_ in q]
            print(f"  {part:6}{arm:6}",' '.join(' / '.join(f'{m:.2f}' for m in g) for g in got[arm]),f"| {100*S.mean(s for _,s in q):.0f} % of the pictures")
        if 'off' in got and 'thick' in got: print(f"  {part:6}thick - off",' / '.join(f"{S.mean(g[k] for g in got['thick'])-S.mean(g[k] for g in got['off']):+.2f}" for k in range(3)))
print('\nslow pictures: is the foam slow, or the machine? A second of the sea that is slow in both rounds of an arm is the arm\'s own.')
for part in ('ride','close','full','dense'):
    for arm in ('off','thin','thick'):
        q=[x for n in rounds if (x:=at(arm,part,n))]
        if len(q)<2: continue
        def seconds(r):
            B={}
            for sea,ms,*_ in r['gpuRows']: B.setdefault(int(sea),[]).append(ms)
            return {s:S.median(v) for s,v in B.items() if len(v)>20}
        A,B=seconds(q[0]),seconds(q[1]); both=sorted(set(A)&set(B)); late=[{int(g[0]) for g in r['gapRows']} for r in q[:2]]
        far=S.median(abs(A[s]-B[s]) for s in both) if both else float('nan'); worst=max(both,key=lambda s:min(A[s],B[s])) if both else None
        print(f"  {part:6}{arm:6} the same second differs by {far:.2f} ms between the rounds; dearest second {worst}: {A.get(worst,0):.2f} and {B.get(worst,0):.2f} ms; seconds with a late picture {len(late[0])} and {len(late[1])}, in both {len(late[0]&late[1])}")
