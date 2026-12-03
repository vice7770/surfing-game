"""3.8x: the lab table and the registered decision (REGISTRATION.md §2). Usage: python3 table.py <lab dir> [arms...]"""
import json, sys, math
d = sys.argv[1]
arms = sys.argv[2:] or ['off', 'wet', 'hull', 'free', 'freewet']
rows = {a: {(x['v'], x['rail']): x for x in map(json.loads, open(f'{d}/{a}.jsonl'))} for a in arms}
def cell(x):
    if x['lost']:
        return f"lost@{x['lostAfter']:.2f}s"
    return f"{x['G']:.3f} {x['state'][0]} slip{x['skidDeg']:+.1f}"
print('## G, state (s steady / r ringing), slip deg')
print('v rail | ' + ' | '.join(arms))
for k in sorted(rows['off']):
    print(f'{k[0]} {k[1]} | ' + ' | '.join(cell(rows[a][k]) for a in arms))
print('\n## the split (held cells): vertical share of W and share of G per group; buoyancy along hull up; pressure tilt; sumG')
for a in arms:
    print(f'-- {a}')
    print('v rail | G | v_press g_press | v_buoy g_buoy buoyUp | v_wInert | g_fins g_rails g_fric | pressTilt sumG | draft pitch yawPP')
    for k in sorted(rows[a]):
        x = rows[a][k]
        if x['lost']:
            t = x['tail']
            print(f"{k[0]} {k[1]} | LOST {x['lostAfter']}s tail: slip {t['slip']} yaw {t['yawRate']} path {t['pathRate']} draft {t['draft']} vSum {t['vertSum']} v_press {t['v_pressure']} v_buoy {t['v_buoyancy']} v_wI {t['v_waterInertia']} | yawM press {t['m_pressure']} buoy {t['m_buoyancy']} fric {t['m_friction']} fins {t['m_fins']} rails {t['m_rails']} | g press {t['g_pressure']} buoy {t['g_buoyancy']} fins {t['g_fins']} sumG {t['sumG']}")
            continue
        print(f"{k[0]} {k[1]} | {x['G']:.3f} | {x['v_pressure']:.3f} {x['g_pressure']:.3f} | {x['v_buoyancy']:.3f} {x['g_buoyancy']:.3f} {x['buoyUp']:.3f} | {x['v_waterInertia']:.3f} | {x['g_fins']:.3f} {x['g_rails']:.3f} {x['g_friction']:.3f} | {x['pressTilt']:.3f} {x['sumG']:.3f} | {x['draft']:.3f} {x['pitch']:.1f} {x['yawPP']:.2f}")
if 'off' in rows and 'free' in rows:
    print('\n## the registered decision (deep cells 4-6 m/s x 30, 40, 45)')
    low = []; yes = 0
    for v in (4, 5, 6):
        for rail in (30, 40, 45):
            o = rows['off'][(v, rail)]; f = rows['free'][(v, rail)]
            if o['lost']:
                low.append((v, rail)); ok = not f['lost']
                print(f'{v} {rail}: off lost; free {"held" if ok else "lost"} -> {"direction" if ok else "not"}')
            elif o['G'] <= 0.85:
                low.append((v, rail)); gap = 1 - o['G']
                st = o['v_buoyancy'] >= 0.5 * gap
                dy = (not f['lost']) and (f['G'] - o['G'] >= 0.5 * gap)
                ok = st and dy
                gf = 'lost' if f['lost'] else '%.3f' % f['G']
                gn = '-' if f['lost'] else '%+.3f' % (f['G'] - o['G'])
                print(f"{v} {rail}: G_off {o['G']:.3f} gap {gap:.3f}; static v_buoy {o['v_buoyancy']:.3f} vs {0.5*gap:.3f} {'yes' if st else 'no'}; dynamic G_free {gf} gain {gn} vs {0.5*gap:.3f} {'yes' if dy else 'no'} -> {'direction' if ok else 'not'}")
            else:
                print(f"{v} {rail}: G_off {o['G']:.3f} > 0.85, not low"); ok = False
            yes += ok and (v, rail) in low
    need = math.ceil(2 * len(low) / 3)
    build = len(low) >= 3 and yes >= need
    print(f'low-or-lost: {len(low)}; direction main cause on {yes}; need {need} -> {"BUILD" if build else "STOP"}')
