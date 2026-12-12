"""3.9k part 5: one climb's time series, from the join to the release or 2 s after the lie.

usage: python3 -I trace.py <file.jsonl> <fall key> [climb n] [step s]
The fall key is the flat segment (standing5:both) or the Canyon script/wave (both/w9).

  t      s from the join; ps the climb's share done (- once lying)
  gx gy gz  the body's centre in the board's frame, m (x across; y up; z to the nose)
  tw     the board's roll toward the side the body joined from, degrees (past 90: the deck's normal points down)
  rate   the roll rate toward that side, degrees/s; pit the pitch, degrees
  by     the share of the body's weight the water carries; Jy the contact's pull along the board's up, body weights (+ the deck pushes the body up)
  rid b p am rad tot   the board's roll ledger toward that side, N m per ... as the game's `board.roll` reads it: the rider's contact, buoyancy,
         pressure, added mass, radiation, the total
  bal    the prone balance's shift across, m; pe the posture error, m; lim the binding contact limit; fli s off the deck
"""
import json
import math
import sys

path, key = sys.argv[1], sys.argv[2]
n = int(sys.argv[3]) if len(sys.argv) > 3 else 1
step = float(sys.argv[4]) if len(sys.argv) > 4 else 0.1
rows = [json.loads(line) for line in open(path)]


def of(r):
    return r['seg'] if 'seg' in r else f"{r.get('script')}/w{r.get('wave')}"


cj = [r for r in rows if r.get('kind') == 'cj' and of(r) == key and r['n'] == n][0]
later = [r['t'] for r in rows if r.get('kind') == 'cj' and of(r) == key and r['t'] > cj['t']]
cs = [r for r in rows if r.get('kind') == 'cs' and of(r) == key and r['t'] > cj['t'] and (not later or r['t'] <= later[0])]
end = cs[0]['t'] if cs else float('inf')
on = [r for r in rows if r.get('kind') == 'cd' and of(r) == key and r.get('at') == 1 and cj['t'] - 1e-6 <= r['t'] <= end + 1e-6 and (not later or r['t'] < later[0])]
sign = -math.copysign(1, cj['pre']['sc'][0])
lie = next((r['t'] for r in on if r['cl'] == 0), None)
stop = (lie if lie is not None else cj['t'] + 1.2) + 2.0
pre = cj['pre']
print(f"{key} climb {n}: joined at t {cj['t']}, the body at {pre['sc']} (board frame), against the board at {pre['rv']} m/s, its spin {pre['ssp']} rad/s; "
      f"the board's spin {pre['wb']} -> {cj['post']['wb']} rad/s; the pair's momentum {cj['post']['before']} -> {cj['post']['after']} kg m/s; reel {pre.get('le')}, leash {pre.get('ll')} m")
print('     t    ps |    gx    gy    gz |    tw   rate   pit |   by    Jy |    rid      b      p     am    rad    tot |   bal    pe lim     fli')
nxt = cj['t']
for r in on + cs:
    last = r.get('kind') == 'cs'
    if r['t'] > stop:
        break
    if r['t'] + 1e-6 < nxt and not last and r['t'] != lie:
        continue
    nxt = r['t'] + step - 1e-6
    roll = r['rol'] if r['up'] >= 0 else math.copysign(180 - abs(r['rol']), r['rol'])
    q = r['rl']
    ps = '   -' if r['ps'] is None or not r['cl'] else f"{r['ps']:.2f}"
    print(f"{r['t'] - cj['t']:6.2f}  {ps} | {r['g'][0]:+.2f} {r['g'][1]:+.2f} {r['g'][2]:+.2f} | {sign * roll:+5.0f} {sign * r['wr']:+6.0f} {r['pit']:+5.0f} | {r['by']:.2f} {r['J'][1]:+.2f} | "
          f"{sign * q['rid']:+6.1f} {sign * q['b']:+6.1f} {sign * q['p']:+6.1f} {sign * q['am']:+6.1f} {sign * q['rad']:+6.1f} {sign * q['tot']:+6.1f} | {r['bal']:+.2f} {r['pe']:.2f} {r['lim']:7s} {r['fli']:.2f}"
          + ('  <- lies down' if r['t'] == lie else '') + (f"  <- RELEASED: {r['cause']} / {r['ft']} / {r['lim']}" if last else ''))
