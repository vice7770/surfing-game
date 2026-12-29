# one.py TAG SEA WAVE NAME [from to every]: a single ride read tick by tick
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from lib import *
tag,sea,wave,name=sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4]; a,b,ev=(list(map(float,sys.argv[5:8]))+[0,9,6])[:3] if len(sys.argv)>7 else (0,9,6)
for r in runs(tag,[sea]):
    if r.wave!=wave or r.name!=name or not derive(r): continue
    print(r.sea,r.wave,r.name,'fell',r.fell,r.cause)
    H=['t','km/h','thru','stick','depth','ask','cap','body','force','deck','rail','cop','load','rate','pull','bar','marg','grip','knee','aimL','aimR','planL','planR','rawA','sntA','share','face','ahead']
    print(' '.join('%6s'%h for h in H))
    X=[r.t,r.vg*3.6,c(r,'through'),c(r,'stick'),c(r,'depth'),c(r,'ask'),c(r,'cap'),r.bank,r.force,r.roll,r.rail,r.cop,r.load,r.rate,r.pull,r.res,c(r,'margin'),c(r,'grip'),c(r,'knee'),c(r,'aimLean'),c(r,'aimRoll'),c(r,'planLean'),c(r,'planRoll'),c(r,'rawAnkle'),c(r,'sentAnkle'),c(r,'share'),c(r,'face'),c(r,'ahead')]
    dp={0:2,1:0,2:1,3:2,4:2,12:2,14:2,15:2,16:2,17:2,18:2,25:2,26:2,27:1}
    for i in range(len(r.t)):
        if a-1e-6<=r.t[i]<=b+1e-6 and i%int(ev)==0: print(' '.join('%6.*f'%(dp.get(k,0),x[i]) for k,x in enumerate(X)))
