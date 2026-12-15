"""Round B: the balance's ankle command recomputed under other pictures at the logged estimates (`replay.ts`). Not
registered. Two steps:
  DT1=<round scratch> python3 -I replay.py export <in.json> [seeds a-b]     the climbs' deep leans (`L` rows), z - 0.4 s to z + 0.4 s
  python3 -I replay.py table <out.jsonl from replay.mjs>                   the control and the medians, falls beside come-backs
"""
import json, math, os, statistics as st, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
med = lambda v: st.median(v) if v else float('nan')
OFFS = (-24, -18, -12, -6, 0, 6, 12, 18, 24)
if sys.argv[1] == 'export':
    import load as ld, episodes as ep
    x, y = (sys.argv[3] if len(sys.argv) > 3 else '1-5').split('-'); seeds = tuple(range(int(x), int(y) + 1))
    R = ld.load('new', 'L', seeds); out = []
    for key, e in sorted(R.items()):
        end = ep.end_step(e)
        for d in ep.deep_leans(e):
            z, sg = d['z'], d['sg']
            if z is None: continue
            for off in OFFS:
                k = z + off; q = e.get('lq', {}).get(k); b = e['b'].get(k); o = e['o'].get(k)
                if not (q and b and o) or k >= end - 6: continue
                # the tick's own inputs (the `b` row's tick read): the speed, the depth, the lean asked (deg, the rider's sign), the schedule's rail (deg)
                out.append({'id': f'{key[1]}|{key[2]}|{key[3]}|{z}', 'out': d['out'], 'off': off, 'sg': sg, 'v': b['kSp'], 'depth': b['kDep'], 'bank': -math.radians(b['kLean']), 'twist': -b['kTw'],
                            'railSched': math.radians(b['kRail']), 'railReal': math.radians(abs(o['rail'])), 'xh': q['xh'], 'b0': q['b0'], 'raw': q['raw']})
    json.dump(out, open(sys.argv[2], 'w'))
    print(len(out), 'records')
else:
    rows = [json.loads(l) for l in open(sys.argv[2])]
    err = sorted(abs(r['today']['u'] - r['raw']) for r in rows)
    print(f'the control: today\'s picture gives back the logged command: n {len(err)}, median gap {med(err):.2e} rad, largest {err[-1]:.2e}')
    for lab in ('fell', 'back'):
        g = [r for r in rows if r['out'] == lab]
        print(f'\n  {"that fell first" if lab == "fell" else "that came back"} ({len({r["id"] for r in g})} leans): the rest asked, rad (+ toward the turn; a lower rest presses the inside rail and stands the body up against the deck)')
        print('    ' + ' ' * 34 + ''.join(f'{o / 60:+8.1f}' for o in OFFS))
        print('    ' + f'{"n":34s}' + ''.join(f'{sum(1 for r in g if r["off"] == o):8d}' for o in OFFS))
        print('    ' + f'{"the speed the balance is given, m/s":34s}' + ''.join(f'{med([r["v"] for r in g if r["off"] == o]):8.2f}' for o in OFFS))
        print('    ' + f'{"its estimate of the deck, deg":34s}' + ''.join(f'{med([r["roll"] for r in g if r["off"] == o]):8.1f}' for o in OFFS))
        mixed = lambda r: (lambda w: (1 - w) * r['today']['u'] + w * r['early']['u'])(max(0.0, min(1.0, (r['roll'] - 15) / 10)))
        print('    ' + f'{"B (mix by the deck, 15 to 25 deg)":34s}' + ''.join(f'{med([mixed(r) for r in g if r["off"] == o]):8.3f}' for o in OFFS))
        print('    ' + f'{"early less today":34s}' + ''.join(f'{med([r["early"]["u"] - r["today"]["u"] for r in g if r["off"] == o]):8.3f}' for o in OFFS))
        print('    ' + f'{"B less today":34s}' + ''.join(f'{med([mixed(r) - r["today"]["u"] for r in g if r["off"] == o]):8.3f}' for o in OFFS))
        for pic in ('today', 'early', 'rail', 'both'):
            for part in ('u', 'steady', 'roll', 'bank', 'turn'):
                vals = [med([r[pic][part] for r in g if r['off'] == o]) for o in OFFS]
                print('    ' + f'{pic + ": " + {"u": "the rest asked", "steady": "the steady turn", "roll": "the board roll term", "bank": "the body bank term", "turn": "the turn term"}[part]:34s}' + ''.join(f'{v:8.3f}' for v in vals))
            print('    ' + f'{pic + ": the aim: roll deg, yaw deg/s":34s}' + ''.join(f'{med([r[pic]["refRoll"] for r in g if r["off"] == o]):4.0f}/{med([r[pic]["refYaw"] for r in g if r["off"] == o]):<3.0f}' for o in OFFS))
