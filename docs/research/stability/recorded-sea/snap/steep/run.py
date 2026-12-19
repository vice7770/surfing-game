"""Paired live sea recording, parity and replay runner. Run from repository root."""
import json, os, subprocess, sys
from pathlib import Path
here=Path(__file__).resolve().parent
s=here.parent
b=Path('for-codex').resolve()
press=json.loads((s/'arms.json').read_text())['press']['search']
job=next(l for l in (s/'tools/jobs-p1.txt').read_text().splitlines() if l.startswith('A|')).split('|')
# Keep the recorded M4 water at its original spreading exponent (150).
extra=job[5]+'&canyonSwell=legacy&canyonLine=straight&canyonHold=on&canyonPocket=on&foamLayer=steady'
def run(mode,seed,wave=None,*,bundle='steep',**overrides):
    sea='allon16_s'+str(seed)
    out=b/'runs'/mode
    out.mkdir(exist_ok=True,parents=True)
    label=f'{mode}-{seed}-{wave or "all"}'
    surf='hisway:surf0.2-70-1.5Lc1.5n4-60-20'
    env=dict(os.environ,MODE='organic',SWELL='big',SEED=str(seed),PERIODS='12',HOLD='5',TURN_AT='1',TURN_FOR='1',KNOBS='',
       EXTRA=extra,
       PITCH='on',PLACE='on',BODYROW='on',CAPROW='on',PLACEROW='on',LIP_HOLD='0',LEGROW='on',LOADROW='on',BACKROW='on',
       CLIP_REST='0.01',CLIP_CUT='0.5',POL=str(b/'arms.json'),SURF=surf,SCRIPTS=job[4]+',hisway,'+surf,
       VARIANTS=';'.join(f'{v}/S=&fastRail=on&lq=on&only=S@1,16;{v}/V={press}&pol=press&only=U@1,16' for v in ['pocket','plain']),
       OUT_DIR=str(out),OUT=str(b/'logs'/f'{label}.jsonl'))
    if mode=='direct':
        bundle='probe'
        env.update(EXTRA=env['EXTRA'].replace('&canyonPocket=on',''),VARIANTS=';'.join(v for v in env['VARIANTS'].split(';') if v.startswith('plain/')))
    elif mode=='live':
        env.update(REC_SEA=str(b/'sea'/sea))
    else:
        env.update(RIDE_SEA=str(b/'sea'/sea),RIDE_WAVES=str(wave),LENS_FROM=str(b/'lens'/sea),LENS_CHECK='on')
    env.update(overrides)
    with (b/'logs'/f'{label}.log').open('w') as log:
        subprocess.run(['node','--max-old-space-size=4200',str(b/'bin'/(bundle+'.mjs'))],env=env,stdout=log,stderr=log,check=True)
if __name__=='__main__':
    run(*sys.argv[1:])
