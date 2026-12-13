"""One ride's time line, for reading a fall by eye.  python3 -I trace.py <root> <variant> <seed> <wave> <script> [from] [to] [every]

Columns: tS; stick; speed through the water; yaw rate deg/s; heading; board roll and rail (to the water); body bank; lean asked;
the reserve and its three (capture margin, grip, knees) with the nearest limit and the flags (1 cop at the edge across, 2 a
substep solved apart, 3 capture beyond the reach, f past the feet along); the feet's push along the deck normal in body weights
and the knees' cap there; the leg's rest and extension; the capture point across (m), the centre of mass's place across the
felt vertical, its speed across, the half width, the side; the ankle's torque; the slip (deg); the body's water force (N);
the height on the face; metres ahead of the crest.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load import load
from common import BW, knee_cap, normal_of


def main():
    root, variant, seed, wave, script = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
    t0 = float(sys.argv[6]) if len(sys.argv) > 6 else 0
    t1 = float(sys.argv[7]) if len(sys.argv) > 7 else 99
    every = int(sys.argv[8]) if len(sys.argv) > 8 else 3
    rides = load(root, variant, (seed,))
    rd = rides[(variant, seed, wave, script)]
    print(rd['sum'])
    print('   tS st    vW   yaw   hdg  roll  rail  bank   ask |  res    mg    gr    kn lim   fl | N/BW  cap    lr     le   hk |    cA    cPA    cSA  half sd   cop |    aT  slip   Frw   ff   aoc')
    for s in rd['steps']:
        if s['tS'] < t0 or s['tS'] > t1 or (s['n'] % every and s.get('ph') == 'standing' and s['tS'] < t1 - 0.2):
            continue
        if s.get('ph') != 'standing' or 'roll' not in s:
            print(f"{s['tS']:5.2f} {s.get('ph')} at {s.get('at')} ft {s.get('ft')} vW {s.get('vW')}")
            continue
        n = normal_of(s)
        cap = knee_cap(s)
        frw = math.hypot(*s['Frw']) if 'Frw' in s else 0
        fl = ''.join(c for c, k in (('1', 'm1'), ('2', 'm2'), ('3', 'm3'), ('f', 'mf')) if s.get(k))
        slip = math.degrees(math.atan2(s['vx'], s['vz']))
        print(f"{s['tS']:5.2f} {s['st']:2.0f} {s['vW']:5.2f} {s['yaw']:5.0f} {s['hdg']:5.0f} {s['roll']:5.1f} {s['rail']:5.1f} {s['bank']:5.1f} {s['ask']:5.1f} |"
              f" {s['res']:4.2f} {s['mg']:5.2f} {s['gr']:5.2f} {s['kn']:5.2f} {s['lim'][:4]:4s} {fl:4s} | {n / BW:4.2f} {cap / BW:4.2f} {s['lr']:5.2f} {s['le']:6.3f} {s['hk']:4.2f} |"
              f" {s['cA']:5.2f} {s['cPA']:6.3f} {s['cSA']:6.2f} {s['cHalf']:5.2f} {s['cT'][:1]} {s['copX']:5.2f} | {s['aT']:5.0f} {slip:5.1f} {frw:5.0f} {s.get('ff', 0):4.2f} {s.get('aoc', 0):5.1f}")


main()
