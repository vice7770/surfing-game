"""The map of what can still be brought up: python3 upmap.py [-q] ["arm=today|tall 2-3|stick back"] <up.jsonl> …      (up.ts; level water; results/up.jsonl holds all three)
A cell: the deepest lean from which every ride up to it came back within 10 deg of upright and did not fall before / the same for still standing 2 s after the stick went back. The two
differ where the board stops: it sinks under a surfer who is already up. In brackets the least balance reserve on the way of the first one; "-" none over 8 deg."""
import json, sys
rows = [json.loads(l) for f in sys.argv[1:] if f != '-q' and not f.startswith('arm=') for l in open(f)]
arm = next((a[4:] for a in sys.argv if a.startswith('arm=')), 'today'); rows = [r for r in rows if r.get('arm', arm) == arm]
speeds = sorted({r['speed'] for r in rows})
for slope, name in ((1, 'with a push along the nose as strong as the straight drag'), (0, 'without any push')):
    print(f'\n{name}\n\n| Held in | Hands | ' + ' | '.join(f'{v:g} m/s' for v in speeds) + ' |\n|---|---|' + '---|' * len(speeds))
    for stance in ('stand', 'crouch', 'compress'):
        for hands in dict.fromkeys(r['hands'] for r in rows if r['stance'] == stance):
            out = []
            for v in speeds:
                x = sorted((r for r in rows if (r['stance'], r['hands'], r['slope'], r['speed']) == (stance, hands, slope, v)), key=lambda r: r['ask'])
                def deepest(ok):
                    safe = None
                    for r in x:
                        if not ok(r): break
                        safe = r
                    return safe
                up, stood = deepest(lambda r: r['level'] >= 0 and r['ask'] >= 0), deepest(lambda r: r['fell'] is None)
                out.append('?' if not x else ('-' if up is None or up['ask'] <= 8 else f"**{up['ask']}°** ({up['least']:.2f})") + ' / ' + ('-' if stood is None else f"{stood['ask']}°"))
            print(f'| {stance} | {hands} | ' + ' | '.join(out) + ' |')
if '-q' in sys.argv: sys.exit()
print('\nThe held turn before the stick goes back (Crouch): roll, pull, the reserve')
for v in speeds:
    x = [r for r in rows if (r['stance'], r['hands'], r['slope'], r['speed']) == ('crouch', 'keep', 1, v)]
    if x: print(f"{v:g} m/s: " + '; '.join(f"{r['ask']}°: {r['roll']:.0f}° {r['pull']:.2f} g {r['reserve0']:.2f}" for r in x if r['ask'] % 12 == 0))
