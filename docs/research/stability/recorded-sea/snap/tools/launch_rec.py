"""Record or ride a sea (`SEA_TAG`, `SEA_ADD`: e.g. `&canyonLine=straight&canyonHold=on&canyonPocket=on`), run from the top of the tree.
launch.py rec <seed> | pol <seed> <out> <policies.json> <names> <groups> [bundle] | ride <seed> <out>"""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
A = os.environ.get('BENCH', os.path.abspath('for-codex'))  # the bench folder: bin/, sea/, lens/, runs/, logs/
job = next(l for l in open(f'{HERE}/jobs-p1.txt') if l.startswith('A|')).strip().split('|')
name, variants, _, swell, scripts, extra, _, pairs = job[:8]
mode, seed = sys.argv[1], sys.argv[2]
tag = os.environ.get('SEA_TAG', 'steep')
add = os.environ.get('SEA_ADD', '&canyonPocket=on' if tag.startswith('steep') else '')
env = dict(os.environ, MODE='organic', SWELL=swell, SEED=seed, PERIODS='12', SCRIPTS=scripts + ',hisway', EXTRA=extra + add,
           HOLD='5', TURN_AT=os.environ.get('STICK_AT', '1'), TURN_FOR='1', KNOBS='')
for p in filter(None, pairs.split(',')):
    k, v = p.split('=', 1)
    env[k] = v
FOR = {'T1': 'only=TT@1,8', 'T2': 'only=LR@2,8', 'T3': 'only=LR@3,8', 'T5': 'only=LR@5,8', 'C': 'only=CL@1,8', 'S': 'only=S@1,8', 'A': 'only=A@1,8', 'U': 'only=U@1,8', 'V': 'only=U@1,16', 'W': 'only=U@1,24'}
bundle = os.environ.get('REC_BUNDLE', 'sea-probe')
sea = f'{A}/sea/{tag}_s{seed}' if tag != 'today' else f'{A}/sea/big_s{seed}'  # tags: today, steep, today16, steep16
if mode in ('rec', 'ride'):
    vs = [v for v in variants.split(';') if v.startswith('on/')] + ['on/S=&fastRail=on&lq=on&only=S@1,' + os.environ.get('REC_FOR', '8')]
    out = f'{A}/runs/{"rec_" + tag if mode == "rec" else sys.argv[3]}'
    env['REC_SEA' if mode == 'rec' else 'RIDE_SEA'] = sea
    if mode == 'ride' and len(sys.argv) > 4:
        env['RIDE_WAVES'] = sys.argv[4]
    env['VARIANTS'] = ';'.join(vs)
else:
    out, pol, names, groups = f'{A}/runs/{sys.argv[3]}', sys.argv[4], sys.argv[5].split(','), sys.argv[6].split(',')
    bundle = sys.argv[7] if len(sys.argv) > 7 else 'policy'
    POL = json.load(open(pol))
    env['SCRIPTS'] += ''.join(f',hisway:angle{d}{c}' for d in (15, 30, 45) for c in ('', ':c')) if 'A' in groups else ''
    env['SCRIPTS'] += ',' + os.environ['SURF'] if set(groups) & {'U', 'V', 'W'} else ''
    env.update(SLIM='on', FORK='on', PLACEROW='on', POL=os.path.abspath(pol), RIDE_SEA=sea)
    env['VARIANTS'] = ';'.join(f'{n}/{g}={POL[n].get("search", "&fastRail=on")}&pol={n}&{FOR[g]}' for n in names for g in groups)
env['OUT_DIR'] = out
env['OUT'] = f'{A}/runs/tap/{mode}_{os.path.basename(out)}_s{seed}.jsonl'
os.makedirs(out, exist_ok=True)
os.makedirs(f'{A}/runs/tap', exist_ok=True)
os.makedirs(f'{A}/logs', exist_ok=True)
log = open(f'{A}/logs/{mode}_{os.path.basename(out)}_s{seed}.log', 'w')
r = subprocess.run(['node', '--max-old-space-size=6000', *os.environ.get('NODEARGS', '').split(), f'{A}/bin/{bundle}.mjs'], env=env, stdout=log, stderr=log)
print(mode, seed, 'exit', r.returncode)
sys.exit(r.returncode)
