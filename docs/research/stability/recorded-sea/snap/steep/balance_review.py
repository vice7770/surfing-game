"""Recount RB release, board support and motor response from the saved lineup pairs."""
import gzip
import json
import math
from itertools import groupby

from lineup_review import check_csv, measure, read, rounded
from wave import here

# AttachedRider.predictiveBank follows heldTwist through humanBalance.MOTOR_LAG.
# An interval can straddle a command change. Recover the constant input that
# gives the same end value, not either instantaneous controller output.
DECAY = math.exp(-1 / (60 * .05))
CAP = 100
# pressRow rounds both active torque endpoints to six decimal places.
ERROR = .5e-6 * (1 + DECAY) / (1 - DECAY) + 1e-10
END = 306  # 5.1 s
AT = [*range(0, 61, 6), 72, 90, 120, 150]
KEY = ('seed', 'wave', 'climb', 'target')


def equivalent(trace, i):
    assert i >= 1
    return (trace[i][11] - DECAY * trace[i-1][11]) / (1 - DECAY)


def motor(ride):
    """Check the interval averages against sparse, full-share planner commands."""
    t = ride['trace']
    # One nominal substep at the old command, then 15 at the new one.
    # This phase is inferred from the data, not directly logged.
    old = (math.exp(-15 / (16 * 60 * .05)) - DECAY) / (1 - DECAY)
    held = [0.]  # influence of the unknown first command is <1e-12 by tick 12
    for i in range(1, len(t)):
        u = equivalent(t, i)
        assert abs(u) <= CAP + ERROR
        held.append((u - old * held[-1]) / (1 - old))
    assert max(map(abs, held[12:])) <= CAP + .000004
    errors = []
    at = dict(zip((i for i in AT if i < len(t)), ride['rows'], strict=True))
    for i, row in at.items():
        e = ride['exposure'][i]
        assert abs(e[9] - row[4]) <= .00051
        if i >= 12 and math.isclose(e[6], 1):
            # pressRow signs the water candidate toward the requested turn.
            errors.append(abs(held[i] - row[19]))
    return held, at, errors


def cap_runs(values, start, threshold=CAP - ERROR):
    """Signed runs at the strength bound in the first 0.6 s, including onset."""
    def bound(i):
        u = values[i]
        return 0 if abs(u) < threshold else (1 if u > 0 else -1)

    runs = []
    signs = []
    for sign, ticks in groupby(range(start, start + 36), bound):
        if sign:
            span = list(ticks)
            runs.append(f"{'+' if sign > 0 else '-'}{span[0]}..{span[-1]}")
            if not signs or sign != signs[-1]:
                signs.append(sign)
    flips = any(signs[i:i+3] == [1, -1, 1] for i in range(len(signs)-2))
    return ' '.join(runs), flips


def summary(ride, control, held):
    t, e = ride['trace'], ride['exposure']
    baseline = control['exposure']
    pressed = [i for i, x in enumerate(e) if x[5]]
    start, off = pressed[0], pressed[-1] + 1
    assert pressed == list(range(start, off)) and len(t) >= start + 36
    assert all(x[6] == 0 and math.isclose(x[11], -.2205) for x in e[start:off])
    stop = min(off + 30, len(t))
    for i in range(off, stop):
        assert math.isclose(e[i][6], (i - off + 1)/30), (ride['id'], i)
    assert all(x[7:9] == [0, -1] for x in e[start-1:stop])
    last = off - 1
    mid = off + 14
    assert mid < stop
    ticks = range(start, start + 36)
    effort = {i: equivalent(t, i) for i in ticks}
    runs, reversal = cap_runs(effort, start)
    # Check the result using the inferred phase and a looser threshold separately.
    assert reversal == cap_runs(held, start, CAP - .000004)[1]
    near = cap_runs(effort, start, 99)[1]
    control_runs, control_reversal = cap_runs({i: equivalent(control['trace'], i) for i in ticks}, start)
    fall = ride.get('fall') or {}
    return rounded(dict(
        arm=ride['id'], start=start, off=off, lastReturnSample=stop-1,
        firstNeutralControl=next(i for i, x in enumerate(baseline[1:], 1) if x[11] == 0),
        targetBefore=e[start-1][11], targetOff=e[off][11], controlTargetOff=baseline[off][11],
        bankHeld=e[last][9], bankOff=e[off][9], bankStep=e[off][9]-e[last][9],
        loadOff=e[off][10], copOff=e[off][12], rearHeld=e[last][13], rearOff=e[off][13],
        rearHalf=e[mid][13], controlRearHalf=baseline[mid][13], marginOff=t[off][4],
        minHeld=min(x[4] for x in t[start:off]), minReturn=min(x[4] for x in t[off:stop]),
        minControl=min(x[4] for x in control['trace'][off:stop]),
        firstZeroReturn=next((i for i in range(off, stop) if not t[i][4]), None),
        capRuns=runs, reversal=reversal, reversal99=near,
        controlRuns=control_runs, controlReversal=control_reversal,
        up306=len(t) > END, fallTick=len(t) if fall else None, fallTest=fall.get('test'),
        toward=fall.get('toward'), past=fall.get('past'), across=fall.get('across'),
        terminalMargin=fall.get('margin'), terminalPosture=fall.get('posture')))


def samples(ride, ticks, held, at):
    # The board's actual roll is only in the sparse AT rows of press.ts.
    for i in sorted(ticks):
        if i >= len(ride['trace']):
            break
        t, e = ride['trace'][i], ride['exposure'][i]
        row = at.get(i)
        yield rounded(dict(
            arm=ride['id'], tick=i, rb=e[5], steer=e[4], faceShare=e[6],
            bank=e[9], roll=row[5] if row else None, pitch=row[15] if row else None,
            activeTwist=t[11], effectiveTwist=equivalent(ride['trace'], i) if i else None,
            inferredTwist=held[i] if i >= 12 else None, faceTwist=row[19] if row else None,
            targetZ=e[11], cop=e[12], rear=e[13], body=t[9], load=e[10], margin=t[4],
            grip=t[5], knee=t[6], posture=t[7], flight=t[8], speed=e[3], slope=e[0]))


def main():
    with gzip.open(here/'lineup-pairs.jsonl.gz', 'rt') as f:
        groups = [json.loads(line) for line in f]
    pairs, detail, scores, checks = [], [], [], []
    for group in groups:
        key = {k: group[k] for k in KEY}
        rides = group['rides']
        # Includes identical histories before each RB tap, steering, gain,
        # score and the shared prefixes of the three holds starting at 25.
        scores.extend(key | row for row in measure(rides))
        control = rides[0]
        ticks = {0, 1, 24, 25, 30, 33, 36, 39, 40, 42, 47, 48, 51, 52, 53, 54, 60,
                 66, 69, 72, 80, 81, 120, 150, 180, 240, 300, END}
        for ride in rides:
            if ride.get('fall') and ride['id'] in ('rb25x15', 'rb37x15'):
                end = len(ride['trace'])
                ticks.add(end-1)
                if ride['id'] == 'rb37x15':
                    ticks.update(range(end-35, end, 5))
                    # Follow the forward pressure shift and the second rise in face share.
                    ticks.update(i for i in (169, 250, 260, 270) if i < end)
        for ride in rides:
            t, e = ride['trace'], ride['exposure']
            assert len(t) == len(e) and (len(t) > END or ride.get('fall'))
            assert bool(ride.get('fall')) == (ride['fell'] is not None)
            assert all(abs(e[i][11] - target) < 1e-9 for i, target in enumerate([0, .063]))
            held, at, errors = motor(ride)
            checks.extend(errors)
            if ride is not control:
                pairs.append(key | summary(ride, control, held))
            if ride['id'] in ('tick80', 'rb25x15', 'rb37x15'):
                detail.extend(key | row for row in samples(ride, ticks, held, at))
    # Verify the source cohort against the prior review, even in --write mode.
    assert read('lineup-turns.csv') == [
        {k: '' if v is None else str(v) for k, v in row.items()} for row in scores]
    assert len({tuple(row[k] for k in (*KEY, 'arm', 'tick')) for row in detail}) == len(detail)
    assert len(checks) == 203 and max(checks) < .000505
    print(len(checks), 'full-share commands, largest absolute error', max(checks), 'N m')
    check_csv('balance-pairs.csv', pairs)
    check_csv('balance-samples.csv', detail)
    for name in dict.fromkeys(r['arm'] for r in pairs):
        rows = [r for r in pairs if r['arm'] == name]
        print(name, 'reversal / fell / both / control reversal',
              sum(r['reversal'] for r in rows), sum(not r['up306'] for r in rows),
              sum(r['reversal'] and not r['up306'] for r in rows),
              sum(r['controlReversal'] for r in rows))
    print(len(pairs), 'comparisons,', len(detail), 'samples,',
          sum(r['rearHalf'] > r['rearHeld'] for r in pairs), 'with higher rear share by half return')


if __name__ == '__main__':
    main()
