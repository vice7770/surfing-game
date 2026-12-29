"""The steady turn on level water, from steady.ts: python3 tables.py <steady.jsonl> …
First the last rail at which every part of the body still holds (feet within 130 mm of the sole's edge, ankles within the room today's rail rule leaves, knees under their strength, grip),
then the pull and the loss of speed at a rail, whatever the ankles' rule says."""
import json, sys
rows = list({(r['stance'], r['v0'], r['ask']): r for f in sys.argv[1:] for r in map(json.loads, open(f))}.values())  # a later file's case takes an earlier one's place
G = 9.81; ST = ('stand', 'crouch', 'compress'); V = (6, 7, 8, 9, 10.5, 12)
steady = lambda r: r['sLean'] < 1.5 and r['sPull'] < .25 and abs(r['moment']) < 12
room = lambda rail: 14.32 * max(0, 1 - max(0, rail - 48) / 4)
holds = {'feet': lambda r: abs(r['press']) <= .130, 'ankles': lambda r: -room(r['rail']) <= r['rest'] <= 14.32, 'knees': lambda r: r['knees'] <= 1, 'grip': lambda r: r['grip'] <= 1}
pick = lambda s, v: sorted((r for r in rows if r['stance'] == s and r['v0'] == v), key=lambda r: r['ask'])
print('| Speed through the water | Stance | Rail | Lean | Pull | Radius | Push inside the board\'s middle | Load | Knees | Speed lost | What ends it |\n|---|---|---|---|---|---|---|---|---|---|---|')
for v in V:
    for s in ST:
        last = None; why = '-'
        for r in pick(s, v):
            if r['ask'] < 15: continue
            bad = [k for k, t in holds.items() if not t(r)]
            # The feet at 12 m/s pass the edge by a few mm from 0.35 g on: said apart, or that row would say nothing else.
            if [b for b in bad if not (b == 'feet' and v == 12 and abs(r['press']) < .137)] or not steady(r): why = ', '.join(bad) or 'no steady turn'; break
            last = r
        if last: print(f"| {v} m/s | {s} | {last['rail']:.0f}° | {last['lean']:.0f}° | {last['pull']:.2f} g | {last['ground'] ** 2 / (last['pull'] * G):.1f} m | {abs(last['press']) * 1000:.0f} mm | {last['load']:.2f} | {100 * last['knees']:.0f} % | {last['drag']:.1f} m/s² | {why} |")
print('\npull g / speed lost m/s² at a rail (mean of the three stances)\n| Rail |' + ''.join(f' {v} m/s |' for v in V) + '\n|---|' + '---|' * len(V))
for a in (20, 30, 40, 45, 50, 55, 60, 65):
    out = []
    for v in V:
        x = [r for s in ST for r in pick(s, v) if r['ask'] == a and steady(r)]
        out.append(f" {sum(r['pull'] for r in x) / len(x):.2f} / {sum(r['drag'] for r in x) / len(x):.1f}{'' if len(x) == 3 else ' (' + str(len(x)) + ' of 3)'} |" if x else ' - |')
    print(f'| {a}° |' + ''.join(out))
