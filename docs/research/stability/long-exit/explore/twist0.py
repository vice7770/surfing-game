"""3.8i, read before the registration: the twist asked (kTw) on every row, and the twist command / twist angle / yaw rate toward the steer every 0.1 s after the release on 3.8h's 13 slow-end rides (usage: twist0.py <run>)."""
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools'))
from rows import load_run, standing, side_of, stance_of
run = sys.argv[1]
rides, labels, _ = load_run(run)
nz = 0; n = 0
for k, fr in rides.items():
    for f in fr:
        if 'kTw' in f:
            n += 1
            if abs(f['kTw']) > 1e-9: nz += 1
print('frames with kTw', n, 'nonzero', nz)
S = ['big:s1:w11:compress:left','big:s1:w6:compress:left','big:s1:w6:compress:right','big:s2:w6:compress:left','big:s3:w6:compress:right','big:s3:w7:compress:right',
     'big:s1:w11:crouch:left','big:s1:w11:crouch:right','big:s1:w6:crouch:left','big:s1:w6:crouch:right','big:s2:w6:crouch:left','big:s2:w6:crouch:right','big:s3:w7:none:right']
for k in S:
    side = side_of(k)
    s = standing(rides[k])
    lab = labels[k]
    line = []
    for dt in [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6]:
        c = [f for f in s if abs(f['tS'] - (3.0 + dt)) < 0.009]
        if not c: line.append('   --   '); continue
        f = c[0]
        line.append(f"{side*f['tw']:+6.1f}/{side*f['twA']*57.3:+5.1f}/{side*f['yaw']:+5.0f}")
    print(f"{k:28s} fell {lab['fellAt']:.2f} | " + ' '.join(line))
