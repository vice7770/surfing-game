"""Frame-level checks for the hull, sorted by sea, wave, script and fork timestamp."""
from score import *
import csv
def collect(run):
    g=read('station' if run=='build' else run,False)
    out={}
    for i in ('TZ','T30Z','PZ','30Z','DZ','15Z'):
        for sign in ([1,-1] if i in ('30Z','T30Z') else [1]):
            z={}
            for key,group in g.items():
                t=group[i]['trace']
                if t[0][3]<.25:continue
                for j,u in enumerate(t[25:61],25):
                    if sign*u[2]<=18 or u[35]*60<=100:continue
                    p=t[j-1]
                    board=sum(u[k]-p[k] for k in range(27,32))*60
                    z[(*key,j)]=[u[36]/u[35],u[9],u[10],board,u[17],(u[27]-p[27])*60,u[15],u[2],u[18],u[21],u[35]*60,u[13]]
            out[i,sign]=z
    return out
def report(label,data):
    print(label)
    for (i,s),z in data.items():
        a=list(z.values())
        print(i,s,'frames',len(z),'starts',len({k[:-1] for k in z}),'station,body,request,board,pair,pressureBoard,pressurePair,attack,local,immersion,N,normal',
              *[round(med(c),4) for c in zip(*a)],'positive pair',sum(v[4]>0 for v in a),'local >18 count station pair',sum(s*v[8]>18 for v in a),
              *[round(med(v[k] for v in a if s*v[8]>18),4) for k in (0,4)])
    t=data['TZ',1];b=data['T30Z',1]
    k=t.keys()&b.keys()
    print('matched frame and fork, both sliding loaded',len(k),'from',len({x[:-1] for x in k}),'median station change',med(b[x][0]-t[x][0] for x in k),'median pair change',med(b[x][4]-t[x][4] for x in k))
    print('matched pair moments TZ T30Z',med(t[x][4] for x in k),med(b[x][4] for x in k))
    local=[x for x in k if min(t[x][8],b[x][8])>18]
    print('both local >18',len(local),'from',len({x[:-1] for x in local}),'median station change',med(b[x][0]-t[x][0] for x in local))
    with open(root/(label+'-station-frames.csv'),'w',newline='') as f:
        out=csv.writer(f)
        out.writerow(['id','sign','file','wave','script','from','tick','station','body','target','hullBoard','hullPair','pressureBoard','pressurePair','angle','local','wetC','load','normal'])
        for (i,s),z in data.items():
            for k,v in sorted(z.items()):out.writerow([i,s,*k,*v])
if __name__=='__main__':
    for run in sys.argv[1:]:report(run,collect(run))
