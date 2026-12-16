"""aimjumps.py <min deg> <files>…: the steps on which the aim's lean jumps by more than <min> deg from one to the next while the lean asked by the stick goes by less: when, where, at what speed, tilt and lean."""
import json,sys
lo=float(sys.argv[1]); tot=0; n=0; rides=0
for f in sys.argv[2:]:
    for l in open(f):
        if not l.startswith('{"kind":"ride"'): continue
        d=json.loads(l)
        if 'aim' not in d: continue
        rides+=1; J=[]
        for i in range(len(d['aim'])-1):
            a,b=d['aim'][i],d['aim'][i+1]
            if not a or not b: continue
            tot+=1; j=b[0]-a[0]
            if abs(j)>lo and abs(d['as'][i+1]-d['as'][i])<3: J.append((i,j))
        n+=len(J)
        if J:
            i=J[0][0]; print(f.split('/')[-3][:8], f[-9:-6], d['wave'], d['script'][12:], '%d jumps,'%len(J), 'first %.2f s of %.2f:'%(i/60,len(d['v'])/60), 'asked %.0f, aim %.0f -> %.0f, plan %.0f, tilt %.0f, body %.0f, roll %.0f, %.1f m/s, slope %.0f, load %.2f, bar %.2f | seconds with a jump: %s'%(d['as'][i],d['aim'][i][0],d['aim'][i+1][0],d['aim'][i][1],d['aim'][i][2],d['b'][i],d['r'][i],d['v'][i],d['sl'][i],d['ld'][i],d['q'][i] or 0,' '.join(sorted({'%.1f'%(x/60) for x,_ in J})[:8])))
print(rides,'rides',tot,'steps',n,'jumps over',lo)
