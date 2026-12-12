"""3.9k part 5: the hold before each fall's first climb: where the body is beside the board, from the grab to the join.

usage: python3 -I holds.py <label>=<file.jsonl> ...
Per fall: the grab's time, then every 0.2 s of the hold: the body's centre and the chest in the board's frame (x across, y up, z to
the nose, m), the chest's distance past the rail (m; the hold pulls it in only from more than 0.35 m), the deck's tilt
(roll and pitch, degrees), the board's spin (rad/s; the climb waits for less than 1.5), whether the hands have it turned and
deck-up (al), and whether the swimmer strokes (the cord: in the hand while it is reeled, at the ankle once the tail is in the hand).
"""
import json
import sys

HALF_WIDTH = 0.232


def of(r):
    return r['seg'] if 'seg' in r else f"{r.get('script')}/w{r.get('wave')}"


for arg in sys.argv[1:]:
    label, path = arg.split('=', 1)
    rows = [json.loads(l) for l in open(path)]
    print(f'## {label}')
    keys = []
    for r in rows:
        if r.get('kind') == 'cj' and of(r) not in keys:
            keys.append(of(r))
    for key in keys:
        j = next(r for r in rows if r.get('kind') == 'cj' and of(r) == key)
        x = next((r for r in rows if r.get('kind') in ('fwx', 'swx') and of(r) == key), {})
        t0 = x.get('tSep') or 0
        held = [r for r in rows if r.get('kind') == 'cd' and of(r) == key and r.get('at') == 0 and r['t'] < j['t'] and r.get('rec') == 'holding']
        print(f"  {key}: grab {x.get('grab')}, first climb at {j['t'] - t0:.3f} s from the fall ({len(held)} steps held)")
        nxt = -1
        for i, r in enumerate(held):
            if r['t'] < nxt and i != len(held) - 1:
                continue
            nxt = r['t'] + 0.2 - 1e-6
            past = abs(r['ch'][0]) - HALF_WIDTH
            print(f"      {r['t'] - t0:5.2f} | body {r['sc'][0]:+.2f} {r['sc'][1]:+.2f} {r['sc'][2]:+.2f} | chest {r['ch'][0]:+.2f} {r['ch'][1]:+.2f} {r['ch'][2]:+.2f} (past the rail {past:+.2f}) | "
                  f"roll {r['rol']:+5.0f} pitch {r['pit']:+5.0f} spin {r['spin']:.2f} al {r.get('al')} | cord {r.get('le')} {r.get('ll')} m | under {r['eta'] - r['y']:+.2f}")
