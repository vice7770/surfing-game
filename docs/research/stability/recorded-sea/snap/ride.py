"""Rides the surf drive on recorded waves and copies every ride at its order to turn back, at the top of the wave, once for each press in a file (sea-probe.ts header 24, press.ts).
python3 for-codex/ride.py <out> <press.json> [--seas hold16_s4,held_s1] [--sizes 70,80] [--waves 1,3] [--arm press] [--bundle snap] [--after 2.7] [--cut 0.5] [--jobs 3]
Run it from the top of the tree. Rows: for-codex/runs/<out>/<arm>/V/big_s<seed>.jsonl (one row `press` for each copy, one `ride` for the ride it came from). Logs: for-codex/logs/.
--cut: the order comes that many seconds after the stick and R2 were let go. --after: how long a ride goes on after the order, s. --sizes: how far round the climb goes, degrees off straight in."""
import argparse, json, os, subprocess, time
from concurrent.futures import ThreadPoolExecutor
a = argparse.ArgumentParser(); a.add_argument('out'); a.add_argument('press')
for k, d in (('seas', 'hold16_s4,held_s1'), ('sizes', '70,80'), ('waves', ''), ('arm', 'press'), ('bundle', 'snap'), ('after', '2.7'), ('cut', '0.5'), ('jobs', '3')): a.add_argument('--' + k, default=d)
a = a.parse_args(); H = os.path.abspath('for-codex'); ARMS = json.load(open(H + '/arms.json'))
SCRIPTS = 'hisway:left,hisway:right,hisway:rev,hisway:revR,hisway:climb,hisway:climb1'
EXTRA = '&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday&walkGait=smooth&bothHeld=deeper'
surf = ','.join(f'hisway:surf0.2-{g}-1.5{d}c1.5n4-60-20' for g in a.sizes.split(',') for d in 'LR')
def lane(sea):
    seed = sea.split('_s')[1]; out = f'{H}/runs/{a.out}'; os.makedirs(out, exist_ok=True)
    env = dict(os.environ, MODE='organic', SWELL='big', SEED=seed, PERIODS='12', SCRIPTS=SCRIPTS + ',hisway,' + surf, SURF=surf, EXTRA=EXTRA + '&canyonLine=straight&canyonHold=on&foamLayer=steady',
        HOLD='5', TURN_AT='1', TURN_FOR='1', KNOBS='', SLIM='on', FORK='on', POL=H + '/arms.json', RIDE_SEA=f'{H}/sea/{sea}', LENS_FROM=f'{H}/lens/{sea}', PITCH='on', PLACE='on', BODYROW='on', CAPROW='on', PLACEROW='on',
        LIP_HOLD='0', LEGROW='on', LOADROW='on', BACKROW='on', CLIP_REST='0.01', CLIP_CUT=a.cut, PRESS=os.path.abspath(a.press), AFTER_ORDER=a.after,
        VARIANTS=f'{a.arm}/V=' + ARMS[a.arm]['search'] + f'&pol={a.arm}&only=U@1,16', OUT_DIR=out, OUT=f'{H}/logs/{a.out}_{sea}.jsonl')
    if a.waves: env['RIDE_WAVES'] = a.waves
    t = time.time(); r = subprocess.run(['nice', '-n', '5', 'node', '--max-old-space-size=6000', f'{H}/bin/{a.bundle}.mjs'], env=env, stdout=open(f'{H}/logs/{a.out}_{sea}.log', 'w'), stderr=subprocess.STDOUT)
    print(sea, 'exit', r.returncode, f'{time.time() - t:.0f} s', flush=True)
with ThreadPoolExecutor(min(3, int(a.jobs))) as p: list(p.map(lane, a.seas.split(',')))
