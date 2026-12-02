"""3.8i, read before the registration: rides' timelines every 0.05 s from the release (vS, the lean asked, bank, roll, yaw, the ankle at its bound, the hip's and twist's torques toward the steer) (usage: view.py <run> <key,key,...>)."""
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools'))
from rows import load_run, standing, side_of, stance_of
run = sys.argv[1]
keys = sys.argv[2].split(',')
REL = 3.0
rides, labels, _ = load_run(run)
for k in keys:
    side = side_of(k)
    s = standing(rides[k])
    lab = labels[k]
    e = next((f for f in s if f['tS'] > REL and f['vS'] < 4), None)
    print(f"{k} fell {lab['fellAt']} {lab['cause']} entry {e['tS'] if e else None} bank@entry {side*e['bank'] if e else None}")
    print('   t   vS   ask  bank  roll   yaw  aSat  swT   tw')
    for f in s:
        if f['tS'] >= REL - 0.001 and abs((f['tS'] - REL) * 20 - round((f['tS'] - REL) * 20)) < 0.01:
            print(f"  {f['tS']:.2f} {f['vS']:4.1f} {side*f['ask']:5.1f} {side*f['bank']:5.1f} {side*f['roll']:5.1f} {side*f['yaw']:+5.0f} {f['aSat']:3d} {side*f['swT']:+5.0f} {side*f['tw']:+5.0f}")
