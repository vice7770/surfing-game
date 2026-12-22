"""Steep Snap, paired on the running solver without multi-GB dense recordings."""
import argparse
import json

from lineup import GRID
from run import b, extra, job, press, run
from snap_trials import pulse
from wave import script


def variants():
    tap = pulse(25, 15)
    return [pulse(0, 0), tap,
            *[dict(tap, id=k, copy=k) for k in ('ankle', 'twist', 'ankle+twist')],
            dict(tap, id='throw', tw=[[24/60, 0], [24.5/60, 100], [32.5/60, 100], [33/60, 0]], holdFrom=24.5/60, hold=8/60),
            dict(tap, id='face', keepFace=True), pulse(37, 15)]


def launch(name, seed, waves, drives, actions, *, legacy=False, paired=False):
    tag = name + str(seed)
    arms = b/'logs'/(tag+'.arms')
    plan = b/'logs'/(tag+'.plan')
    plan.write_text('{}')
    arms.write_text(json.dumps([dict(a, legs=[[0, 1], [6, 1]]) for a in actions]))
    surf = ','.join(drives)
    play = press.replace('&backFoot=press', '')
    query = extra if legacy else extra.replace('&canyonSwell=legacy', '')
    opts = 'stock/steep='+play+'&pol=press&only=U@1,16'
    if paired:
        opts += ';keep/steep='+play+'&snapFace=keep&pol=press&only=U@1,16'
    run(tag, seed, bundle='live-snap', RIDE_SEA='', LENS_FROM='', LENS_CHECK='',
        LAST_WAVE=str(max(waves)), SELECT_WAVES=json.dumps(waves),
        EXPECT_SPREAD='150' if legacy else '600', FORK='on',
        SURF=surf, SCRIPTS=job[4]+',hisway,'+surf, EXTRA=query+'&flowW=pocket',
        SLIM='on', PLAN=str(plan), PRESS=str(arms), AFTER_ORDER='5.1',
        VARIANTS=opts)


# Revisit the third placement on each current sea. Seed 4 includes every
# order seen there with usable entry reserve. Seed 6 includes neighbours.
TRANSFER = {
    4: [(1.1,t) for t in (44,50,55,60,65,70)] + [(t,44) for t in (0,.2,.5,.8)],
    6: [(1.1,60),(.2,52),(0,50),(.2,50),(.2,54),(.2,55),(.2,56),(.2,48),(.5,50),(0,55)],
}


def transfer_arms():
    return [pulse(0,0),pulse(25,15),dict(pulse(25,15),id='face',keepFace=True),pulse(37,15),
            dict(pulse(37,15),id='face37',keepFace=True)]


# Only ordinary button inputs. Each game configuration goes through the
# normal address parser before the prone paddle. Include nearby approaches.
GAME = {
    12: (4, [(.2, g) for g in range(42, 49)] + [(.1, 44), (.3, 44)]),
    6: (2, [(.2, g) for g in (54, 55, 56)]),
}
BUTTONS = [pulse(0, 0), pulse(25, 15), pulse(37, 15)]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('stage', choices=['aligned', 'channel', 'transfer', 'wider', 'game'])
    parser.add_argument('seeds', type=int, nargs='*')
    args = parser.parse_args()
    if args.stage == 'game':
        for seed in args.seeds or GAME:
            wave, drives = GAME[seed]
            launch('game', seed, [wave], [script(t,g,'R') for t,g in drives],
                   BUTTONS, legacy=seed==6, paired=True)
    elif args.stage == 'channel':
        launch('channel', 6, [2], [script(.2, a, 'R') for a in (54, 55, 56)], variants(), legacy=True)
    elif args.stage == 'wider':
        drives = [script(t,g,'R') for t in (0,.2,.5) for g in (44,50,52,55,60)]
        for seed in args.seeds or (7,8,12,13):
            launch('wider',seed,[1,2,3,4],drives,transfer_arms())
    elif args.stage == 'transfer':
        for seed in args.seeds or TRANSFER:
            launch('transfer', seed, [3], [script(t, g, 'R') for t, g in TRANSFER[seed]], transfer_arms())
    else:
        for seed in args.seeds or (4, 6, 11):
            launch('aligned', seed, [1, 2, 3, 4], [script(c, g, 'R') for c in GRID for g in GRID[c]],
                   variants()[:2])


if __name__ == '__main__':
    main()
