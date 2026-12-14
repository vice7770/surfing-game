"""3.9w gate 0 (REGISTRATION.md §5): the probe's plan from the on arm's first pass. Read only.

usage: python3 -I plan.py <runs dir> <out json> [ARM=on] [SEEDS=1,2,3,4,5]
  reads <runs dir>/<arm>/big_s<seed>.jsonl with `climbread.py`'s own loader and labels; writes
  {"<seed>|<script>|<wave>": {"k0": the label's step (1/60 s from the first standing step), "hdg": [the board's world
  heading, deg (the `o` row's hdg), at each step from the label to the ride's last standing step]}} for every first climb
  labelled on the two climb drives. A step without an `o` row inside the record is interpolated (counted on stderr).
"""
import importlib.util
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location('climbread39h', os.path.join(HERE, 'climbread.py'))
CR = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(CR)


def main():
    root, out = sys.argv[1], sys.argv[2]
    arm = sys.argv[3] if len(sys.argv) > 3 else 'on'
    seeds = [int(x) for x in (sys.argv[4] if len(sys.argv) > 4 else '1,2,3,4,5').split(',')]
    plan = {}
    filled = 0
    for seed in seeds:
        rides = CR.load(f'{root}/{arm}/big_s{seed}.jsonl')
        for (script, wave), rd in sorted(rides.items()):
            if 'climb' not in script or rd.get('summary', {}).get('stand') is None or 's' not in rd:
                continue
            turns = CR.up_turns(rd, True)
            if not turns:
                continue
            k0 = turns[0][0]
            F, O = rd.get('f', {}), rd.get('o', {})
            tf = rd.get('summary', {}).get('fellAfterStand')
            last = max(F) if F else k0
            if tf is not None:
                last = min(last, round(tf * 60))
            hdg = [O[k]['hdg'] if k in O else None for k in range(k0, last + 1)]
            while hdg and hdg[-1] is None:
                hdg.pop()
            for i, h in enumerate(hdg):
                if h is None:
                    a = next(j for j in range(i - 1, -1, -1) if hdg[j] is not None)
                    b = next(j for j in range(i + 1, len(hdg)) if hdg[j] is not None)
                    d = (hdg[b] - hdg[a] + 180) % 360 - 180
                    hdg[i] = hdg[a] + d * (i - a) / (b - a)
                    filled += 1
            plan[f'{seed}|{script}|{wave}'] = {'k0': k0, 'hdg': [round(h, 3) for h in hdg]}
    with open(out, 'w') as f:
        json.dump(plan, f)
    print(f'{len(plan)} rides planned; {filled} steps interpolated', file=sys.stderr)


if __name__ == '__main__':
    main()
