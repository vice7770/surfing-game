"""The table of the versions, for the write-up: python3 -I lawtab.py   (reads the same files as laws.txt)"""
import re
T=open('out3/laws.txt').read(); parts=T.split('BIG, seas 1 6 10'); names={'slow up':'the first version: from 7.5 m/s down, at once','small':'the same, fading out from 10 to 16° of lean','armed':'the same, once the lean has been under 12°','armed, 4 deg':'that, with 4° of the water\'s tilt at most','armed, from 6':'**that, from 6 m/s down: the one kept**','armed, 4 deg, from 6':'both'}
def rd(t):
    D={}
    for b in re.split(r'\n\n',t):
        m=re.match(r'\s*(.+?) against now: (\d+) rides, (\d+) waves, (\d+) seas; mean ([\d.]+) -> ([\d.]+) s, longer (\d+), shorter (\d+); up at 5/8/10 s (\S+) -> (\S+)',b)
        if not m: continue
        q=re.search(r'; 4 s ([+-]\d+) \(worst fifth ([+-]\d+), >10 less (\d+)/(\d+)\)',b); D[m[1]]=(m,q)
    return D
M,B=rd(parts[0]),rd(parts[1]); a=M['slow up'][0]; b=B['slow up'][0]
print(f"| | Medium, {a[2]} rides on {a[3]} waves: mean | longer / shorter | the nose at 4 s, middle | more than 10° less | Big, {b[2]} rides on {b[3]} waves: mean | longer / shorter | the nose at 4 s, middle | more than 10° less |")
print("| --- | --- | --- | --- | --- | --- | --- | --- | --- |"); print(f"| today | {a[5]} s | | | | {b[5]} s | | | |")
for n,t in names.items():
    m,q=M[n]; k,z=B[n]; print(f"| {t} | {m[6]} | {m[7]} / {m[8]} | {q[1].replace('-0','0').replace('+0','0').replace('-','−')}° | {q[3]} of {q[4]} | {k[6]} | {k[7]} / {k[8]} | {z[1].replace('-0','0').replace('+0','0').replace('-','−')}° | {z[3]} of {z[4]} |")
