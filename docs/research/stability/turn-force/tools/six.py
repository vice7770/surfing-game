# six.py OLD NEW NOSTICK by [words]: the count's table: OLD-today beside NEW-fin, by size and by = stick or stick,stance; falls within 2.5 s of the stick, how many of them the bar shown had been red for 0.3 s or more, how many
# other rides show red for 0.1 s or more in those 2.5 s; and how many of the falls the same surfer without a stick on the same wave has too, within half a second of the same moment (NOSTICK, a tag of rides without a stick)
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
old,new,nos,by=sys.argv[1],sys.argv[2],sys.argv[3],sys.argv[4].split(','); words=sys.argv[5:]
alone={}
for r in runs(nos):
    n=r.name.split()
    if n[-1]!='new': continue
    s={'stand':'tall','crouch':'crouch','compress':'compress'}.get(n[1])
    if s: alone[r.sea,r.wave,s]=r.fell
def longest(m):
    b=best=0
    for v in m: b=b+1 if v else 0; best=max(best,b)
    return best/60
rows=[]
for tag,arm in ((old,'today'),(new,'fin')):
    for r in runs(tag):
        n=r.name.split()
        if len(n)<6 or n[0]!='count' or n[4]!=arm or not all(w in n for w in words) or not derive(r): continue
        T=float(n[3]); q=turn(r,T,-1)
        if q is None: continue
        i=at(r,T); early=r.fell is not None and r.fell-T<=2.5; bar=turnbar(r) if arm=='fin' else r.res; m=bar[i:]<.3
        q.update(k='Big' if r.sea[0]=='b' else 'Medium',arm=arm,stick=n[2],stance=n[1],wait=n[3],early=early,least=bar[i:i+120].min())
        q['warned']=early and len(m)>0 and m[-1] and (len(m)-last_run(m))/60>=.3; q['red']=not early and longest(bar[i:i+150]<.3)>=.1
        f=alone.get((r.sea,r.wave,n[1]),'?'); q['known']=f!='?'; q['alone']=early and f not in('?',None) and f-r.fell<.5
        rows.append(q)
both=set.intersection(*[{(q['sea'],q['wave']) for q in rows if q['arm']==a} for a in('today','fin')]); rows=[q for q in rows if (q['sea'],q['wave']) in both]
if __name__=='__main__':
    print('| Sea | '+' | '.join(by)+' | | waves / rides | km/h | pull, g | best s | lean | round 1 s | up 2 s | up 5 s | least bar | falls within 2.5 s | the same without a stick | warned 0.3 s | others red |\n|'+'---|'*(16+len(by)))
    order=['tall','crouch','compress']
    for k in ('Medium','Big'):
        g=[q for q in rows if q['k']==k]
        for b in sorted({tuple(q[x] for x in by) for q in g},key=lambda x:tuple(order.index(y) if y in order else float(y) for y in x)):
            for a in ('today','fin'):
                x=[q for q in g if q['arm']==a and tuple(q[y] for y in by)==b]
                if not x: continue
                m=lambda key:bywave(x,key)[0]; pc=lambda key:'%.0f %%'%(100*sum(q[key] for q in x)/len(x)); e=[q for q in x if q['early']]; kn=any(q['known'] for q in e)
                print('| '+' | '.join([k,*b,'today' if a=='today' else '**new**','%d / %d'%(len({(q['sea'],q['wave']) for q in x}),len(x)),'%.0f'%(3.6*m('v0')),'%.2f'%m('pull'),'%.2f'%m('pull1'),'%.0f'%m('bank'),'%.0f'%m('deg1'),pc('up2'),pc('up5'),'%.2f'%m('least'),str(len(e)),str(sum(q['alone'] for q in e)) if kn else '-','%d of %d'%(sum(q['warned'] for q in e),len(e)),'%d of %d'%(sum(q['red'] for q in x),len(x)-len(e))])+' |')
