"""Recount only, no simulator. Inputs are the saved JSONL files, not precomputed group summaries."""
from score import *
from collections import Counter
import csv
def number(x,n=1):
    return '–' if x is None or math.isnan(x) else f'{round(x,n) or 0:.{n}f}'
def summary(run,G):
    S=eligible(G)
    print('inputs',run,'seas',Counter(k[0] for k in G),'kept',len(S),'control up',sum(len(g['S']['trace'])>120 for g in S))
    print('dropped',[(k[0],k[1],k[2][15:22],g['S']['trace'][0][3]) for k,g in G.items() if g not in S])
    for c in (0,3,6,12,20):
        data=[g['S']['rows'][0][c] for g in S if g['S']['rows'][0][c]!=None]
        print('start column',c, min(data),med(data),max(data))
    with open(root/(run+'-starts.csv'),'w',newline='') as fp,open(root/(run+'-table.md'),'w') as tm:
        writer=csv.writer(fp)
        writer.writerow(['file','wave','script','from','id','q','S up2','up1','up2','fell','test','limiter','nose.3','nose.5','nose.7','nose1','own1','most.5','deadline_max','t5','t90','own90','fin_ms','actual_fin_ms','fast','slide','joint','snap','fin','pressure','rails','buoyancy','added','other','gyro','rider','board'])
        print('|Arm|N|↑1/2|Nose .3/.5/.7/1|Best ½|By deadline|>18° ms|Own 1|Fast/slide/3/Snap|F|P|R|B|A|O|G|Rider|Δ|',file=tm)
        print('|:--|'+'--:|'*17,file=tm)
        for i in S[0]:
            A=[]; J=[]; base=[]
            for key,g in G.items():
                r=g[i]
                if r['trace'][0][3]<.25:continue
                q=calc(r);A.append(q)
                j=r['rows'][10][21:] if q['up1'] else [None]*9
                J.append(j)
                control=len(g['S']['trace'])>120
                slide=q['dwell']>=.15
                q['slide']=slide
                q['joint']=q['fast'] and 45<=q['own']<=75 and slide
                if control:base.append(q)
                writer.writerow([*key,i,r['trace'][0][3],control,q['up1'],q['up'],r['fell'],r.get('fall',{}).get('test'),r.get('fall',{}).get('limit'),
                    *(value(q['n'],k) for k in (18,30,42,60)),value(q['o'],60),q['half'],q['gate'],
                    *(q[z]/60 if q[z]!=None else None for z in ('a','b')),q['own'],1000*q['dwell'],1000*q['local'],q['fast'],slide,q['joint'],q['ok'],*j])
            def m(k):return med(q[k] for q in A)
            cnt=lambda k:sum(q[k] for q in base)
            slash=lambda seq:'/'.join(map(str,seq))
            # Angles are actual turns in a single fixed world frame. First order to 90° includes the first 5°.
            nos=slash(number(med(value(q['n'],k) for q in A),0) for k in (18,30,42,60))
            js=[number(med(c),2 if k in (6,8) else 1) for k,c in enumerate(zip(*J))]
            up=slash(sum(q[k] for q in A) for k in ('up1','up'))
            counts=slash(cnt(k) for k in ('fast','slide','joint','ok'))
            print('|'+ '|'.join([i,str(len(A)),up,nos,number(m('half'),0),number(m('gate'),0),number(m('dwell')*1000,0),number(med(value(q['o'],60) for q in A),0),counts,*js])+'|',file=tm)
            fast=[q for q in base if q['fast']]
            # Sensitivity: at any point in the timed window, own and nose both in range.
            def alongside(q):
                end=min(q['a']+30,len(q['n'])-1)
                for k in range(math.floor(q['b']),math.ceil(end)):
                    lo=max(q['b'],k);hi=min(k+1,end)
                    for a,b,target in [(q['n'][k],q['n'][k+1],90),(q['o'][k],q['o'][k+1],45),(-q['o'][k],-q['o'][k+1],-75)]:
                        if a<b:lo=max(lo,k+(target-a)/(b-a))
                        elif a>b:hi=min(hi,k+(target-a)/(b-a))
                        elif a<target:hi=-1
                    if lo<=hi:return True
                return False
            print(i, 'n',len(base),'counts',counts,'all fast/slide/joint/ok',*(sum(q[x] for q in A) for x in ('fast','slide','joint','ok')), 'up-fast',sum(q['up'] for q in fast),'own-fast',number(med(q['own'] for q in fast)), 'local slide',sum(q['local']>=.15 for q in base), 'alt any,own1,95,local',sum(q['up'] and q['slide'] and alongside(q) for q in fast),sum(q['up'] and q['slide'] and 45<=q['o'][60]<=75 for q in fast),sum(q['up'] and q['gate']>=95 and q['slide'] and 45<=value(q['o'],crossing(q['n'],95))<=75 for q in fast),sum(q['up'] and q['local']>=.15 and 45<=q['own']<=75 for q in fast))
def budget():
    steps=seconds=0
    for f in sorted(root.glob('runs/*/press/V/big*.jsonl')):
        for l in open(f):
            if l.startswith('{"kind":"replayed"'):steps+=json.loads(l)['riderSteps']
            if l.startswith('{"kind":"done"'):seconds+=json.loads(l)['seconds']
    print(steps,'steps at 60 Hz =',steps/3600/60,'hours;',seconds,'summed process seconds')
if __name__=='__main__':
    for run in sys.argv[1:]:
        G=read(run)
        check(run,G)
        summary(run,G)
    budget()
