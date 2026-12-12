"""3.9k part 5: the climb rows of one fall over a stretch of time (for a release long after a climb).

usage: python3 -I window.py <file.jsonl> <fall key> <from s> <to s> [step s]
Times are s from the fall. Per row: whether he is on the board (and climbing), the board's roll and pitch (degrees) and
their rates (degrees/s), the water's flow at the board (m/s, level), the board's speed through that water (m/s), its centre
under the surface (m), the contact's limit, the posture error (m) and the time the contact has carried nothing (s).
"""
import json
import math
import sys

path, key, t0, t1 = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
step = float(sys.argv[5]) if len(sys.argv) > 5 else 0.1


def of(r):
    return r['seg'] if 'seg' in r else f"{r.get('script')}/w{r.get('wave')}"


rows = [json.loads(line) for line in open(path)]
fall = next((r for r in rows if r.get('kind') in ('fwx', 'swx') and of(r) == key), {})
base = fall.get('tSep') or 0
print(f'{key}, {t0}-{t1} s')
print('     t  on climb |  roll   rate pitch   rate | flow through under | limit   error   off')
nxt = -1
for r in rows:
    if r.get('kind') == 'cs' and of(r) == key and t0 <= r['t'] - base <= t1:
        print(f"  {r['t'] - base:6.2f}  RELEASED: {r.get('cause')} / {r.get('ft')} / {r.get('lim')}, {r.get('sinceLie')} s after the lie")
    if r.get('kind') != 'cd' or of(r) != key:
        continue
    t = r['t'] - base
    if t < t0 or t > t1 or t < nxt:
        continue
    nxt = t + step - 1e-6
    fl = r.get('fl') or [0, 0, 0]
    print(f"  {t:6.2f}   {r.get('at')}   {1 if r.get('cl') else 0}   | {r['rol']:+5.0f} {r['wr']:+6.0f} {r['pit']:+5.0f} {r['wq']:+6.0f} | {math.hypot(fl[0], fl[2]):4.1f} {r.get('dr', 0):7.1f} {r['eta'] - r['y']:+5.2f} | "
          f"{str(r.get('lim', '-')):7s} {r.get('pe', 0) or 0:5.2f} {r.get('fli', 0) or 0:5.2f}")
