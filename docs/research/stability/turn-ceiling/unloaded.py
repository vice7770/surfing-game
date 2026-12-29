"""The falls of unload.ts by way into the lean, each ride beside the same ride with the quick way in.

  python3 unloaded.py make <out.jsonl> <rides.jsonl ...>   one short line a ride (a file name ends in -<LET>.jsonl: when R2 was let go)
  python3 unloaded.py show results/unloaded.jsonl          the table, a cap at a time
  python3 unloaded.py short results/unloaded.jsonl         the falls and the price, caps together
"""
import json, statistics as st, sys

middle = lambda x: st.median(x) if x else float('nan')
ARMS = ('base', 'last40', 'last25', 'last15', 'soft200', 'soft250', 'soft300', 'soft350', 'soft400', 'in50', 'in25')


def make(out, files):
    lines = {}
    for name in files:
        rides = [json.loads(line) for line in open(name)]
        col = {k: i for i, k in enumerate(rides[0]['columns'])}
        let = name.rsplit('-', 1)[1][:-6]
        for r in rides[1:]:
            q, stick = r['rows'], r['out']
            pull = [z[col['pull']] for z in q]
            hands = r['hands'] + (' ' + let if r['hands'].startswith('r2') else '')
            load = lambda keep: min([z[col['load']] for z in q if keep(z[0])] or [9])
            lines[(r['speed'], r['cap'], hands, stick, r['arm'])] = dict(
                speed=r['speed'], cap=r['cap'], hands=hands, out=stick, arm=r['arm'], fell=r['fell'] and round(r['fell'], 2),
                loadIn=round(load(lambda t: 0.3 <= t <= stick + 0.05), 2), loadOut=round(load(lambda t: t > stick + 0.05), 2),
                pull=round(max((sum(pull[i:i + 30]) / 30 for i in range(len(pull) - 29)), default=0), 2),
                round1=round(sum(z[col['pull']] * 9.81 / max(1, z[col['speed']]) for z in q if z[0] <= 1) / 60 * 57.3, 1),
                lean30=next((round(z[0], 2) for z in q if z[col['lean']] >= 30), None),
                reserve=round(min(z[col['reserve']] for z in q), 2))
    with open(out, 'w') as f:
        for key in sorted(lines, key=str):
            f.write(json.dumps(lines[key]) + '\n')


def show(name):
    rides = [json.loads(line) for line in open(name)]
    at = {(r['speed'], r['cap'], r['hands'], r['out'], r['arm']): r for r in rides}
    print('| Speed, cap | Way in | Falls | Saved, new | Least load on the way in | On the way out | 30° of lean at | Best 0.5 s | Beside the quick one | Round after 1 s | Least reserve |')
    print('|---|---|---|---|---|---|---|---|---|---|---|')
    for speed, cap in sorted({(r['speed'], r['cap']) for r in rides if r['cap']}):
        for arm in ARMS:
            mine = [r for r in rides if (r['speed'], r['cap'], r['arm']) == (speed, cap, arm)]
            pairs = [(b, r) for b, r in ((at.get((speed, cap, r['hands'], r['out'], 'base')), r) for r in mine) if b]
            if not pairs: continue
            up = [r for _, r in pairs if not r['fell']]
            both = [r['pull'] - b['pull'] for b, r in pairs if not r['fell'] and not b['fell']]
            lost = sum(bool(b['fell']) for b, _ in pairs)
            saved = sum(bool(b['fell']) and not r['fell'] for b, r in pairs)
            new = sum(bool(r['fell']) and not b['fell'] for b, r in pairs)
            print(f"| {speed:g} m/s, {cap} | {arm} | {len(pairs) - len(up)} of {len(pairs)} | " + (f"{saved} of {lost}, {new}" if arm != 'base' else '')
                  + f" | {middle([r['loadIn'] for _, r in pairs]):.2f}, under 0.7 in {sum(r['loadIn'] < 0.7 for _, r in pairs)}"
                  + f" | {middle([r['loadOut'] for r in up]):.2f}, under 0.7 in {sum(r['loadOut'] < 0.7 for r in up)}"
                  + f" | {middle([r['lean30'] for r in up if r['lean30']]):.2f} s | {middle([r['pull'] for r in up]):.2f} g | "
                  + (f"{middle(both):+.2f} g ({len(both)})" if arm != 'base' and both else '')
                  + f" | {middle([r['round1'] for r in up]):.0f}° | {middle([r['reserve'] for r in up]):.2f} |")


def short(name):
    rides = [json.loads(line) for line in open(name)]
    at = {(r['speed'], r['cap'], r['hands'], r['out'], r['arm']): r for r in rides}
    names = dict(base='today', last25='free, last 15° at 25°/s', last15='free, last 15° at 15°/s', in50='50°/s from 20°', in25='25°/s from 20°')
    print('| Speed, caps | Way in | Falls | Kept, thrown anew | Load under 0.7 on the way in | 30° of lean at | Pull beside the same ride with the quick way |')
    print('|---|---|---|---|---|---|---|')
    for speed, caps in ((9, (50,)), (10.5, (45, 50)), (12, (35,)), (12, (40, 45, 50))):
        for arm in ARMS:
            pairs = [(at.get((speed, r['cap'], r['hands'], r['out'], 'base')), r) for r in rides if r['speed'] == speed and r['cap'] in caps and r['arm'] == arm]
            pairs = [(b, r) for b, r in pairs if b]
            if not pairs or arm == 'last40': continue
            both = [r['pull'] - b['pull'] for b, r in pairs if not r['fell'] and not b['fell']]
            lost, saved, new = sum(bool(b['fell']) for b, _ in pairs), sum(bool(b['fell']) and not r['fell'] for b, r in pairs), sum(bool(r['fell']) and not b['fell'] for b, r in pairs)
            way = names.get(arm) or f'smooth, T {int(arm[4:]) / 1000:g} s'
            print(f"| {speed:g} m/s, {' + '.join(f'{c}°' for c in caps)} | {way} | {sum(bool(r['fell']) for _, r in pairs)} of {len(pairs)} | " + (f"{saved} of {lost}, {new}" if arm != 'base' else '')
                  + f" | {sum(r['loadIn'] < 0.7 for _, r in pairs)} | {middle([r['lean30'] for _, r in pairs if r['lean30'] and not r['fell']]):.2f} s | " + (f"{middle(both):+.2f} g" if arm != 'base' else f"({middle([r['pull'] for _, r in pairs if not r['fell']]):.2f} g)") + ' |')


make(sys.argv[2], sys.argv[3:]) if sys.argv[1] == 'make' else short(sys.argv[2]) if sys.argv[1] == 'short' else show(sys.argv[2])
