"""3.9k part 5: each climb's state at the join, at the lie and at the release (or 2 s after the lie).

usage: python3 -I states.py <label>=<file.jsonl> ...

  place   the body's centre in the board's frame, m: across (0 the stringer), up (off the board's centre), along (to the nose).
          The lying place is 0.38 m behind the board's centre and 0.19 m above it; the prone balance moves it up to 0.10 m across.
  roll    toward the side the body joined from, degrees (past 90: the deck's normal points down); rate, degrees/s
  pitch   degrees (+ the nose up); rate, degrees/s
  water   the share of the body's weight the water carries
  deck    the contact's force along the board's up, in body weights (+ the deck pushes the body up, - the body hangs from it)
  limit   the contact limit acting (flight: the pull past the lying grip, 0.6 of the weight); off: s the contact has carried nothing
  error   the posture error, m (released past 0.25 with a limit acting)
At the join also: the body against the board, m/s; the board's spin before and the pair's after, rad/s; the pair's linear momentum
before and after, kg m/s (world).
"""
import json
import math
import sys


def of(r):
    return r['seg'] if 'seg' in r else f"{r.get('script')}/w{r.get('wave')}"


def line(tag, r, sign):
    roll = r['rol'] if r['up'] >= 0 else math.copysign(180 - abs(r['rol']), r['rol'])
    g = r.get('g') or r['sc']
    extra = ''
    if 'by' in r:
        extra = f" | water {r['by']:.2f} deck {r['J'][1]:+.2f} | limit {r['lim']:6s} off {r['fli']:.2f} error {r['pe']:.2f} | balance {r['bal']:+.2f}"
    return (f"      {tag:8s} place {g[0]:+.2f} {g[1]:+.2f} {g[2]:+.2f} | roll {sign * roll:+5.0f} rate {sign * r['wr']:+5.0f} | pitch {r['pit']:+4.0f} rate {r['wq']:+5.0f}" + extra)


for arg in sys.argv[1:]:
    label, path = arg.split('=', 1)
    rows = [json.loads(l) for l in open(path)]
    print(f'## {label}')
    for j in [r for r in rows if r.get('kind') == 'cj']:
        key = of(j)
        later = [r['t'] for r in rows if r.get('kind') == 'cj' and of(r) == key and r['t'] > j['t']]
        cs = [r for r in rows if r.get('kind') == 'cs' and of(r) == key and r['t'] > j['t'] and (not later or r['t'] <= later[0])]
        on = [r for r in rows if r.get('kind') == 'cd' and of(r) == key and r.get('at') == 1 and r['t'] >= j['t'] - 1e-6 and (not later or r['t'] < later[0]) and (not cs or r['t'] <= cs[0]['t'] + 1e-6)]
        lie = next((r for r in on if r['cl'] == 0), None)
        sign = -math.copysign(1, j['pre']['sc'][0])
        pre, post = j['pre'], j['post']
        fell = cs[0] if cs else None
        when = '' if fell is None else f", released {fell['t'] - j['t']:.2f} s after the join" + ('' if fell.get('sinceLie') is None else f" ({fell['sinceLie']:.2f} s after the lie)") + f": {fell['cause']} / {fell['ft']} / {fell['lim']}"
        print(f"  {key} climb {j['n']}, joined at {j['t']:.3f}{when or ', held'}")
        print(f"      at the join: the body against the board {pre['rv']} m/s; the board's spin {pre['wb']} -> the pair's {post['wb']} rad/s; momentum {post['before']} -> {post['after']} kg m/s; "
              f"the board's centre {pre['eta'] - pre['y']:+.2f} m under the surface; the cord in the {pre.get('le')}")
        print(line('join', {**pre, 'g': pre['sc']}, sign))
        if lie is not None:
            print(line('lie', lie, sign))
            if fell is None:
                end = [r for r in on if r['t'] <= lie['t'] + 2.0 + 1e-6]
                print(line('lie+2 s', end[-1], sign))
        if fell is not None:
            print(line('release', fell, sign))
