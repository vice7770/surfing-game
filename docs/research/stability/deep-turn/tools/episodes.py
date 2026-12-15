"""Round B: the falls, the deep leans and the deck's 30 deg crossings, one definition for every reader (REGISTRATION.md §2).

Signs: sg = +1 when the lean is toward the board's +x (the `o` row's `bank` > 0), else -1; every angle and moment a
reader prints is toward that side ("into the turn").
"""
import statistics as st


def fall_class(e):
    """3.9z's classes at 8 s (rider-water/REGISTRATION.md): lasting; takeoff (fell before tS 2.0); stall (the median
    speed through the water in [t - 0.6, t - 0.3] s under 6 m/s); balance (the summary's cause); other."""
    s = e['s_']; t = s['fellAfterStand']
    if t is None or t >= 8: return 'lasting', None
    if t < 2: return 'takeoff', t
    v = [r['vW'] for r in e['f'].values() if t - 0.6 <= r['tS'] <= t - 0.3]
    if v and st.median(v) < 6: return 'stall', t
    return ('balance' if s['cause'] == 'balance' else 'other'), t


def end_step(e):
    t = e['s_']['fellAfterStand']
    return round((t if t is not None else 8) * 60)


def deep_leans(e):
    """The coordinator's rule, kept so its counts can be recounted: an episode starts on the first step with
    |bank| >= 45 deg that is 0.4 s (24 steps) or more before the ride's end and more than 0.5 s (30 steps) after the last
    such step, a new one only after |bank| has been under 30 deg; it 'comes back' if |bank| is under 30 deg on a later
    step more than 0.2 s (12 steps) before the end, else it 'fell first'.
    Returns [{'k45', 'sg', 'z' (the first step with the deck at 30 deg or more toward sg after its last step under it,
    before k45; None if the deck was never under 30 before), 'up' (the step it came back, or None), 'out'}]."""
    o = e['o']; ks = sorted(o); end = end_step(e); out = []; on = False; last = -999
    for k in ks:
        r = o[k]
        if abs(r['bank']) >= 45 and k < end - 24:
            if not on and k - last > 30:
                on = True; sg = 1 if r['bank'] > 0 else -1
                up = next((q for q in ks if q > k and abs(o[q]['bank']) < 30 and q < end - 12), None)
                zb = next((q for q in reversed(ks) if q < k and o[q]['roll'] * sg < 30), None)
                z = None if zb is None else next((q for q in ks if q > zb), None)
                out.append({'k45': k, 'sg': sg, 'z': z, 'up': up, 'out': 'back' if up is not None else 'fell'})
            last = k
        elif abs(r['bank']) < 30: on = False
    return out


def crossings(e, first=60):
    """Every upward crossing of 30 deg by the deck, either side, from tS 1.0 s (step `first`): the first step with
    sg * roll >= 30 whose previous step has sg * roll < 30. [(z, sg)]."""
    o = e['o']; ks = sorted(o); out = []
    for i in range(1, len(ks)):
        k, kp = ks[i], ks[i - 1]
        if k < first or k - kp != 1: continue
        for sg in (1, -1):
            if o[k]['roll'] * sg >= 30 and o[kp]['roll'] * sg < 30: out.append((k, sg))
    return out


def twin_key(e, z):
    """Two rides that are the same ride up to step z (a climb whose S-line starts at tS 1.0 and the plain turn of the same
    side; T1 and T2) have the same rows there: the key is the wave's f and o rows at z, as text-equal numbers."""
    f = e['f'][z]; o = e['o'][z]
    return (f['t'], f['vW'], f['vG'], f['yaw'], o['roll'], o['bank'], o['hdg'])
