"""flat.py OLD.jsonl NEW.jsonl [FREE_OLD FREE_NEW]: the steady turn on level water (`turn-ceiling/steady.ts`) on two hulls side by side, by the same rules of what holds as `turn-ceiling/tables.py`: feet within 130 mm of the board's middle line, ankles within the
room the rail rule leaves, knees under their strength, grip, and steady. First the hardest pull that holds, by stance and speed, and what ends it; then the feet's press, the pull and the speed lost at the same roll; then what the game's own balance settles at (`free.ts`)."""
import json, sys
room = lambda rail: 14.32 * max(0, 1 - max(0, rail - 48) / 4)
holds = {'feet': lambda r: abs(r['press']) <= .130, 'ankles': lambda r: -room(r['rail']) <= r['rest'] <= 14.32, 'knees': lambda r: r['knees'] <= 1, 'grip': lambda r: r['grip'] <= 1}
steady = lambda r: r['sLean'] < 1.5 and r['sPull'] < .25 and abs(r['moment']) < 12
S = [[json.loads(l) for l in open(f)] for f in sys.argv[1:3]]; ST = {'stand': 'Mid', 'crouch': 'Crouch', 'compress': 'Low'}; V = sorted({r['v0'] for r in S[0]})
pick = lambda A, s, v: sorted((r for r in A if r['stance'] == s and r['v0'] == v), key=lambda r: r['ask'])
def last(A, s, v, edge=.130):
    best, why = None, 'nothing up to the last roll'
    for r in pick(A, s, v):
        if r['ask'] < 15: continue
        bad = [k for k, t in holds.items() if not (t(r) if k != 'feet' else abs(r['press']) <= edge)]
        if bad or not steady(r): why = ', '.join(bad) or 'not steady'; break
        best = r
    return best, why
cell = lambda b: '-' if b[0] is None else '%.2f g | %.0f deg | %.0f | %.0f mm | %.1f | %s' % (b[0]['pull'], b[0]['rail'], b[0]['lean'], 1000 * abs(b[0]['press']), b[0]['drag'], b[1])
for edge in (.130, .137, .100):
    print('\nThe hardest steady turn with the feet no further than %d mm inside: pull | roll | lean | press | speed lost, m/s a second | what ends it' % (1000 * edge))
    for v in V:
        for s in ST: print('%4.1f m/s %-6s old: %-62s new: %s' % (v, ST[s], cell(last(S[0], s, v, edge)), cell(last(S[1], s, v, edge))))
print('\nAt the same roll, old -> new: pull g, press mm, lean, speed lost, trim')
for v in V:
    for s in ST:
        print('%4.1f m/s %-6s' % (v, ST[s]), ' | '.join('%d: %.2f -> %.2f g, %.0f -> %.0f mm, %.0f -> %.0f deg, %.1f -> %.1f, %.0f -> %.0f' % ((a['ask'], a['pull'], b['pull'], 1000 * abs(a['press']), 1000 * abs(b['press']), a['lean'], b['lean'], a['drag'], b['drag'], a['pitch'], b['pitch'])) for a, b in zip(pick(S[0], s, v), pick(S[1], s, v)) if a['ask'] in (20, 30, 40, 48)))
if len(sys.argv) > 4:
    F = [{(r['stance'], r['v0'], r['ask']): r for r in map(json.loads, open(f))} for f in sys.argv[3:5]]
    print('\nThe game\'s own balance with the stick held, old | new: pull, roll, lean, press, speed lost; up for')
    g = lambda r: 'none' if r.get('pull') is None else '%.2f g %3.0f deg lean %3.0f %4.0f mm %4.1f, up %.1f s%s' % (r['pull'], r['rail'], r['lean'], 1000 * abs(r['press']), r['drag'], r['up'], '' if r['up'] > 4.9 else ' FELL ' + str(r.get('test')))
    for k in F[0]: print('%4.1f m/s %-6s stick %.2f  %-62s | %s' % (k[1], ST[k[0]], k[2], g(F[0][k]), g(F[1][k])))
