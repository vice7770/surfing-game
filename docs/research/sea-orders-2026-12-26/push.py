# Per push, measured: python3 push.py <from> <to> <file.json ...>   (rides made with orders.js)
import json, sys, bisect, collections
lo, hi = float(sys.argv[1]), float(sys.argv[2])
m=lambda v: sum(v)/len(v) if v else 0
q=lambda v,p: sorted(v)[int(p*(len(v)-1))] if v else 0
for f in sys.argv[3:]:
    d=json.load(open(f)); every=[p[10] for p in d['rows']]; rows=[p for p in d['rows'] if lo<=p[5]<=hi]; t0,t1=rows[0][10],rows[-1][10]
    sent=[t for t,w in d['marks'] if 'order' in w]; read=[t for t,w in d['marks'] if 'read' in w]; renew=[t for t,w in d['marks'] if 'renew' in w]
    come=[];out=[];back=[]
    for i in range(0,len(d['diary']),3):
        w,t,s=d['diary'][i:i+3]
        (come if w==0 else out if w==3 else back if w==2 else []).append(t)
    while come and come[0]<sent[0]-1: come.pop(0)
    while out and out[0]<come[0]: out.pop(0)
    # When the marks begin an order may be at work already: then the first answers belong to it. The shift with the fewest impossible pairs is the right one.
    def bad(o): return sum(1 for k in range(1,min(len(come),len(o))) if o[k]-max(come[k],o[k-1])<8)
    tries=[(bad(out[x:]),x) for x in range(3)]; shift=min(tries)[1]; out=out[shift:]
    def odd(r): return sum(1 for a,b in zip(out,r) if not -.5<=b-a<400)+sum(b-a for a,b in zip(out,r))/1e6
    reads=[(odd(read[x:]),x) for x in range(5)]; read=read[min(reads)[1]:]
    n=min(len(sent),len(come),len(out),len(read)); pic=lambda t: bisect.bisect_right(every,t)-1
    # An order takes its input when its first water is back: the first back after its work could begin.
    take=[]; j=0
    for k in range(n):
        start=max(come[k],out[k-1] if k else 0); i=bisect.bisect_left(back,start); take.append(back[i] if i<len(back) and back[i]<out[k] else start)
    took=[]
    for k in range(n):
        own=pic(sent[k]); r=bisect.bisect_left(renew,take[k])-1
        took.append(max(own, pic(renew[r]) if r>=0 and renew[r]>sent[k] else own))
    seen={}; last=took[0]
    for k in range(1,n):
        i=bisect.bisect_left(every,read[k])
        if i>=len(every): break
        for a in range(last+1,took[k]+1): seen[a]=every[i]-every[a]
        last=max(last,took[k])
    v=[x for a,x in seen.items() if a>=0 and t0<=every[a]<=t1]
    ks=[k for k in range(1,n) if t0<=sent[k]<=t1]
    older=[pic(read[k-1] if read[k-1]>sent[k]+1 else sent[k])-took[k] for k in ks]; run=best=0; runs=0
    for x in older:
        run=run+1 if x>0 else 0; best=max(best,run); runs+= run==2
    span=(rows[-1][0]-rows[0][0])/1000
    never=sum(1 for a,b in zip(ks,ks[1:]) if bisect.bisect_left(every,read[a])==bisect.bisect_left(every,read[b]))
    print('  shifts (impossible pairs, shift):',tries,[(round(a,2),x) for a,x in reads][:4])
    print(f"{f.split('/')[-1]:17s} sea {(rows[-1][5]-rows[0][5])/span:.3f} pictures {(len(rows)-1)/span:.1f} | orders {len(ks)}, renewals {sum(t0<=r<=t1 for r in renew)}, worker waits {m([max(0,come[k]-out[k-1]) for k in ks]):.1f} | push to picture: mean {m(v):.1f} half {q(v,.5):.1f} 90% {q(v,.9):.1f} 99% {q(v,.99):.1f} most {max(v):.0f}; over 150 ms {sum(x>150 for x in v)} of {len(v)} | older than today's rule {sum(x>0 for x in older)}, two or more in a row {runs} times (longest {best}) | never shown {never}")
    steps=collections.Counter(min(6,bisect.bisect_left(every,every[a]+x-.01)-a) for a,x in seen.items() if a>=0 and t0<=every[a]<=t1); gaps=[b-a for a,b in zip(every,every[1:]) if t0<=a<=t1]
    print('  pictures long: '+', '.join(f'{k}: {100*steps[k]/len(v):.1f} %' for k in sorted(steps)),f'| pictures over 40 ms {100*sum(g>40 for g in gaps)/len(gaps):.1f} %, over 60 {100*sum(g>60 for g in gaps)/len(gaps):.1f} %')
    if '--keep' in sys.argv: pass
