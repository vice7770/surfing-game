"""What best.ts found: python3 found.py <best.jsonl> …   One line a case: the game's own turn, then the found one."""
import json, sys
rows = [json.loads(l) for f in sys.argv[1:] for l in open(f)]
base = {(r['kind'], r['rule'], r.get('ask', r['speed']), r['stance']): r for r in rows if not r.get('rides')}
print('| Turn | Stance | Speed at 0.8 s | Best 0.5 s, nose (path) | Best 0.3 s | Round in 0.96 s | Largest roll | Lean | Push | Load | Knees | Least reserve | Least speed after | Today: 0.5 s, round in 0.96 s |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|')
own = [r for r in rows if not r.get('rides')]
for r in rows:
    if not r.get('rides'): last = r; continue
    b = last; least = min(x[11] for x in r['rows'][:150]) if r.get('rows') else r['kept']
    print(f"| {r['kind']}, rule {r['rule'].split(':')[0]} | {r['stance']} | {r['speed']:.1f} m/s | {r['b5']:.2f} g ({r['path']:.2f}) | {r['b3']:.2f} | {r['most1']:.0f}° | {r['rail']:.0f}° | {r['lean']:.0f}° | {r['press']:.0f} mm | {r['load']:.1f} | {100 * r['knees']:.0f} % | {r['least']:.2f} | {least:.1f} m/s | {'falls at ' + format(b['up'], '.1f') + ' s' if b['fell'] else format(b['b5'], '.2f') + ' g, ' + format(b['most1'], '.0f') + '°'} |")
