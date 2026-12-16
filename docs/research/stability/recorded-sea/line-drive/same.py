"""same.py <bench root/arm> <port root/arm> <seeds>: is every row of every ride the same, number for number, when the game's own switch rides in place of the bench's balance?"""
import json,sys
a,b,seeds=sys.argv[1],sys.argv[2],sys.argv[3].split(',')
def load(p):
    R={}
    for l in open(p):
        d=json.loads(l)
        if d['kind'] in('ride','summary'): R[(d['kind'],d.get('wave'),d.get('script'))]=d
    return R
tot=same=0; worst=0
for s in seeds:
    try: A=load(f'runs/{a}/U/big_s{s}.jsonl'); B=load(f'runs/{b}/U/big_s{s}.jsonl')
    except FileNotFoundError as e: print('missing',e); continue
    ks=[k for k in A if k in B]; only=[k for k in B if k not in A]
    for k in ks:
        if k[0]!='ride': continue
        tot+=1; x,y=A[k],B[k]; first=None
        for f in x:
            if not isinstance(x[f],list): continue
            for i,(p,q) in enumerate(zip(x[f],y[f])):
                if p!=q:
                    if first is None or i<first[0]: first=(i,f,p,q)
                    break
            if len(x[f])!=len(y[f]) and (first is None or min(len(x[f]),len(y[f]))<first[0]): first=(min(len(x[f]),len(y[f])),f,'len',(len(x[f]),len(y[f])))
        e=A[('summary',)+k[1:]].get('fellAfterStand'),B[('summary',)+k[1:]].get('fellAfterStand')
        if first is None and e[0]==e[1]: same+=1
        else: print('sea',s,k[1:],'first difference at step',first,'falls',e)
print(a,'against',b,':',same,'of',tot,'rides the same in every saved number')
