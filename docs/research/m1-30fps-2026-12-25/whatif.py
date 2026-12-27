# What the sea's pace would be, second by second, if a part of a pair of steps were cheaper: python3 whatif.py <from> <to> <file.json>
import json, sys, subprocess
out = subprocess.run(['python3', sys.argv[0].replace('whatif', 'bysecond'), *sys.argv[1:4]], capture_output=True, text=True).stdout.splitlines()[2:]
rows = [[float(x) for x in l.replace('|', ' ').split()] for l in out]
GAP = 1.2
def pace(f):
    v = []
    for s, n, w1, b1, w2, b2, rest, gap, cyc, fps, sea, real in rows:
        w1, b1, w2, b2, rest = f(w1, b1, w2, b2, rest); v.append(min(1, 33.33 / (w1 + b1 + w2 + b2 + rest + min(gap, GAP))))
    q = sorted(v); return f'{sum(v)/len(v):.3f} mean, {q[len(q)//10]:.2f} one in ten below, {q[0]:.2f} worst'
print('the ride itself:', f"{sum(min(1, r[10]) for r in rows)/len(rows):.3f}")
same = lambda *a: a
print('model as it is            ', pace(same))
print('body at most 9 ms a step  ', pace(lambda w1, b1, w2, b2, r: (w1, min(b1, 9), w2, min(b2, 9), r)))
print('body 1 ms cheaper a step  ', pace(lambda w1, b1, w2, b2, r: (w1, b1 - 1, w2, b2 - 1, r)))
print('waits 1 and 5 at most     ', pace(lambda w1, b1, w2, b2, r: (min(w1, 1), b1, min(w2, 5), b2, r)))
print('both: body 9, waits 1, 5  ', pace(lambda w1, b1, w2, b2, r: (min(w1, 1), min(b1, 9), min(w2, 5), min(b2, 9), r)))
print('and body 1 ms cheaper too ', pace(lambda w1, b1, w2, b2, r: (min(w1, 1), min(b1, 9) - 1, min(w2, 5), min(b2, 9) - 1, r)))
# Both waters of a pair ordered in one go, at the end of the pair before: one wait, 3 ms longer for the second water; what is only drawn (2.5 ms) no longer lies in the second wait.
one = lambda w1, b1, w2, b2, r: (w1 + 3, b1, 0, b2, r + 2.5)
print('both waters in one go     ', pace(one))
print('... and body at most 9    ', pace(lambda w1, b1, w2, b2, r: one(w1, min(b1, 9), w2, min(b2, 9), r)))
