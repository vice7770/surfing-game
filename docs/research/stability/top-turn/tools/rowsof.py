# rowsof.py TAG "name" WAVE ARM from to [every]: the rows of one ride
import sys; sys.path.insert(0,sys.path[0]); from lib import *
tag,name,wave,arm,a,b=sys.argv[1:7]; k=int(sys.argv[7]) if len(sys.argv)>7 else 5
for r in runs(tag,None):
    if r.name!=name or str(r.wave)!=wave or r.arm!=arm: continue
    c=r.c; print(name,arm,'fell',r.fell,r.test)
    for i in range(0,len(r.t),k):
        if float(a)<=r.t[i]<=float(b): print('  %.2f st %5.2f ask %4.0f bank %4.0f round %4.0f seen %4.0f rate %4.0f | v %.1f load %.2f wet %.2f face %.2f cop %4.0f ankle %3.0f twist %3.0f rest %.2f reserve %.2f'%(r.t[i],c('stick')[i],c('ask')[i],c('bank')[i],r.round[i],r.seen[i],r.rate[i],c('through')[i],c('load')[i],c('wetted')[i],c('face')[i],1000*c('copx')[i],c('sentAnkle')[i],c('twist')[i],c('rest')[i],c('reserve')[i]))
