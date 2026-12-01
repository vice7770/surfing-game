"""3.8b: a test-wave probe ride's trace every 0.1 s (o, w and f rows): twist angle (deg), its active torque (N·m), the
balance's twist command, the predicted board yaw rate, heading, bank, roll, reserve; and the fall."""
import json, sys
for path in sys.argv[1:]:
    o, w, f, end = {}, {}, {}, None
    for l in open(path):
        r = json.loads(l)
        k = r['kind']
        if k == 'o': o[r['tS']] = r
        elif k == 'w': w[r['tS']] = r
        elif k == 'f': f[r['tS']] = r
        elif k == 'summary': end = r
    last = max(f) if f else None
    print(path.rsplit('/', 1)[-1], 'last standing tS', last, 'summary', {k: end.get(k) for k in ('fell', 'fellAfterStand', 'cause')} if end else None)
    for t in sorted(o):
        if abs(t * 10 - round(t * 10)) < 1e-6 and t <= 3.0:
            a, b, c = o[t], w.get(t, {}), f.get(t, {})
            print(f" {t:.1f} tw {b.get('twA', 0) * 57.3:6.1f} act {b.get('twAct', 0):6.1f} uT {a['uT']:6.1f} pYaw {a['pYaw']:7.1f} yaw {c.get('yaw', 0):7.1f} hdg {a['hdg']:6.1f} bank {a['bank']:6.1f} roll {a['roll']:6.1f} res {c.get('res', 0):.2f} lim {c.get('lim')}")
