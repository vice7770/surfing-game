# tick.py TAG sea wave arm "name" from to [step]: one ride tick by tick
import sys; sys.path.insert(0,sys.path[0]); from lib import *
_,tag,sea,wave,arm,name,a,b,*st=sys.argv; st=int(st[0]) if st else 6
for r in runs(tag,[sea]):
    if r.wave!=int(wave) or r.arm!=arm or r.name!=name: continue
    print(r.name,r.arm,'begins',r.begins,'fell',r.fell,r.cause,r.test)
    print('     t stick  r2  l2 snap | above seen rate | thr    vg   vy  face ahead H   crest | lean want cap  roll rail | load ext  rest | press mm margin reserve grip knee | twist shoulders slip wet')
    for i in range(at(r,float(a)),min(len(r.t),(at(r,float(b)) or len(r.t))),st):
        c=lambda k:r.c(k)[i]
        print('%6.2f %5.2f %3.1f %3.1f %3.1f | %5.0f %4.0f %5.0f | %4.1f %5.1f %5.1f %5.2f %5.1f %4.1f %5.1f | %4.0f %4.0f %4.0f %4.0f %4.0f | %4.2f %5.2f %5.2f | %4.0f %6.2f %5.2f %4.2f %4.2f | %5.0f %5.0f %4.0f %4.2f'%(r.t[i],c('stick'),c('r2'),c('l2'),c('snap'),r.round[i],r.seen[i],r.rate[i],c('through'),r.vg[i],c('vy'),c('face'),c('ahead'),c('faceHeight'),c('crest'),c('bank'),c('want'),c('cap'),c('roll'),c('rail'),c('load'),c('ext'),c('rest'),1000*c('copx'),c('margin'),c('reserve'),c('grip'),c('knee'),c('twist'),c('shoulders'),c('slip'),c('wetted')))
