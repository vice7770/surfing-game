# table.py label=rows.jsonl ... [--peaks start,far] : markdown rows of the lines L1-L7 for the report
import sys,json
from read import summary,PEAKS
import subprocess
def two(f):
    out=subprocess.run(['python3','twosided.py',f],capture_output=True,text=True).stdout
    a=b=0
    for l in out.splitlines():
        if 'two-sided' in l and ('100 to 50' in l or '150 to 100' in l or 'inside 50' in l):
            p=l.split('two-sided')[1].split('crest')[0].split('of'); a+=int(p[0]); b+=int(p[1])
    return a,b
f1=lambda v,n=1:('%.*f'%(n,v)) if isinstance(v,(int,float)) and v==v else '–'
peaks=[a.split('=')[1].split(',') for a in sys.argv[1:] if a.startswith('--peaks=')]
peaks=peaks[0] if peaks else ['start','far']
print('| Screen | Sea | Peak | L1: off the line, m | L1: tilt, ° | L1: worst 15 m, ° | Waves inside L1 | L2: starts within 15 m of the tip | L2: white along the wave, m/s (−x / +x) | L2: over 60 m in 1 s | L3: height at the peak / 40 m along, m | Breaks at, m out (depth) | L4: ξb | L4: face, typical / steepest, ° | L5: two-sided, crest readings inside 150 m | L7: step, ms (shared machine) |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for a in sys.argv[1:]:
    if a.startswith('--'): continue
    label,f=a.split('=',1)
    t=two(f)
    pk=['start','middle','far'] if label.endswith('@all') else peaks
    label=label.replace('@all','')
    for p in pk:
        S,_=summary(f,p,PEAKS[p])
        print('| %s | %s, seed %d | %s | %s | %s | %s | %d of %d | %d of %d | %s (%s / %s) | %d of %d | %s / %s | %s (%s) | %s | %s / %s | %d of %d | %s |'%(label,S['swell'].capitalize(),S['seed'],p,f1(S['L1_off']),f1(S['L1_tilt']),f1(S['L1_loc']),S['L1_pass'],S['L1_n'],S['start15'],S['broke'],f1(S['speed']),f1(S['speed_m']),f1(S['speed_p']),S['wide60'],S['broke'],f1(S['Hpeak'],2),f1(S['H40'],2),f1(-S['z0'],0) if S['z0']==S['z0'] else '–',f1(S['d0'],2),f1(S['xi'],2),f1(S['face']),f1(S['faceMax']),t[0],t[1],f1(S['stepMs']) if S['stepMs'] else '–'))
