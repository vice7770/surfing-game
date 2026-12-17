"""lens_log.py <sea folder name> <seed> [bundle]: log the foam layer's state of the live sea with the straight, held wave, over the recorded waves' steps"""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
A = os.environ.get('BENCH', os.path.abspath('for-codex'))  # the bench folder: bin/, sea/, lens/, runs/, logs/
sea, seed = sys.argv[1:3]; bundle = sys.argv[3] if len(sys.argv) > 3 else 'probe'
job = next(l for l in open(f'{HERE}/jobs-p1.txt') if l.startswith('A|')).strip().split('|')
_, _, _, swell, scripts, extra, _, pairs = job[:8]
env = dict(os.environ, MODE='organic', SWELL=swell, SEED=seed, PERIODS='12', SCRIPTS=scripts + ',hisway', EXTRA=extra + os.environ.get('SEA_ADD', '&canyonLine=straight&canyonHold=on'), HOLD='5', TURN_AT='1', TURN_FOR='1', KNOBS='',
           LENS_LOG=f'{A}/lens/{sea}', LENS_WINDOWS=f'{A}/sea/{sea}', VARIANTS='zero/S=&fastRail=on&only=S@1,8', OUT_DIR=f'{A}/runs/live_lens', OUT=f'{A}/runs/tap/live_{sea}.jsonl')
for p in filter(None, pairs.split(',')):
    k, v = p.split('=', 1); env[k] = v
os.makedirs(env['OUT_DIR'], exist_ok=True)
log = open(f'{A}/logs/lens_{sea}.log', 'w')
r = subprocess.run(['node', '--max-old-space-size=6000', f'{A}/bin/{bundle}.mjs'], env=env, stdout=log, stderr=log)
print('lens', sea, 'exit', r.returncode); sys.exit(r.returncode)
