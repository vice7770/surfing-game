# Public physics: a water drop in air, drag by Schiller and Naumann (1935): Cd = 24/Re (1 + 0.15 Re^0.687).
import math
rho_a, mu, rho_w, g = 1.2, 1.8e-5, 1025, 9.81
def cd(re): return 24/re*(1+0.15*re**0.687) if re>1e-9 else 1e9
def acc(v,d): # drag per mass
    re=rho_a*abs(v)*d/mu
    return 0.75*rho_a/rho_w/d*cd(max(re,1e-9))*v*abs(v)
for d in (0.05e-3,0.1e-3,0.2e-3,0.3e-3,0.5e-3,1e-3,2e-3):
    v=0
    for _ in range(200000):
        v+=(g-acc(v,d))*1e-5*5
    # level throw of 7 m/s: when is it down to a tenth, and how far has it come
    u,t,x=7.0,0,0
    while u>0.7: u-=acc(u,d)*1e-4; x+=u*1e-4; t+=1e-4
    print(f'{d*1e3:.2f} mm sinks {v:.2f} m/s; from 7 m/s to 0.7 in {t:.2f} s over {x:.2f} m')
