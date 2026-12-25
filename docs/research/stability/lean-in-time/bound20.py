"""bound20.py: how fast a body can be tipped over its feet, by feet alone and with the board going out from under it. The real body: de Leva's segments in the game's three stances (predictiveBalance.ts: 9.686, 7.010, 5.620 kg m2 at
73 kg, middle 0.84, 0.65, 0.55 m over the feet); the game's: the same weight as a point. Pressure at the edge of the sole, 0.13 m, full weight, whole angle (not the small one)."""
import math
G=9.81; M=73
ST=[('standing tall',0.84,9.686,35),('Crouch',0.65,7.010,40),('Compress',0.55,5.620,45)]
def run(h,J,d,rise,a,upto=1.0,late=0.0,load=1.0):
    """lean in degrees every 0.05 s. d: pressure outward, m; rise: seconds the feet take to get there; a(t): the board's push outward, m/s2; late: seconds before anything starts"""
    th=w=0.0; dt=0.001; out=[]; I=M*h*h+J
    for n in range(int(upto/dt)+1):
        if n%50==0: out.append(math.degrees(th))
        t=n*dt-late; p=0 if t<0 else d*min(1,t/rise) if rise else d
        q=0 if t<0 else a(t)
        w+=dt*(M*G*load*h*math.sin(th)+M*G*load*p*math.cos(0)+M*h*q*math.cos(th))/I; th+=dt*w
    return out
if __name__=='__main__':
    none=lambda t:0.0
    print('feet alone, at the edge at once | 0.1 s to get there | feet in the middle, the board carried out at 2 m/s2 from 0.1 s on | both | both with 5 m/s2, the strongest seen in the rides')
    for n,h,J,cap in ST:
        for who,j in(('a real body',J),('the game\'s',0.0)):
            s='%-14s %-12s'%(n,who)
            for o in(run(h,j,0.13,0,none),run(h,j,0.13,0.1,none),run(h,j,0,0,lambda t:2.0*min(1,t/0.1)),run(h,j,0.13,0.1,lambda t:2.0*min(1,t/0.1)),run(h,j,0.13,0.1,lambda t:5.0*min(1,t/0.1))):
                t=lambda a:next((i*0.05 for i,x in enumerate(o) if x>=a),9)
                s+=' | %3.0f %3.0f %3.0f, 30 deg at %.2f s'%(o[6],o[10],o[16] if o[16]<90 else 90,t(30))
            print(s)
