# What a second order in the worker's mailbox would win, worked out from a recorded ride: python3 mailbox.py <from> <to> <file.json …>
# Today the page sends an order only after it has read the answer to the last one; while it draws, it reads nothing, and the worker waits.
# The same pictures and the same times of work, once as today (to check the model against the ride) and once with the next order already there.
import json, sys, bisect
lo, hi = float(sys.argv[1]), float(sys.argv[2])
STEP, QUEUE = 1000 / 60, 6
def model(frames, busy, work, ahead):
    """frames: when a picture begins; busy: (from, to) of the page's work; work: ms of each order of two steps. Gives the steps done and the time."""
    ends = [b for a, b in busy]; starts = [a for a, b in busy]
    def free(t):  # when the page can read a message that comes at t
        i = bisect.bisect_right(starts, t) - 1
        return ends[i] if i >= 0 and t < ends[i] else t
    pending, acc, done, i, k = 0, 0.0, 0, 0, 0
    orders = []           # when each order of two steps is with the worker
    last_end = frames[0]; inflight_until = None; mailbox = None; lost = 0
    events = []
    t_prev = frames[0]; worker_free = frames[0]; answer_read = frames[0]
    out = []
    waiting = []          # steps asked for that are not sent
    # walk through the pictures; between two pictures only answers happen
    sent = []             # (time sent)
    fi = 0
    def send(t):
        nonlocal pending, k, worker_free, done
        if k >= len(work): return False
        start = max(t, worker_free); worker_free = start + work[k]; k += 1; pending -= 2; done += 2
        sent.append(worker_free); return True
    while fi < len(frames):
        t = frames[fi]
        nxt = frames[fi + 1] if fi + 1 < len(frames) else t
        acc += t - t_prev; t_prev = t
        n = int(acc // STEP); n = min(n, 4); acc -= int(acc // STEP) * STEP
        if pending + n > QUEUE: lost += pending + n - QUEUE
        pending = min(QUEUE, pending + n)
        # the orders under way at t whose answers have been read
        def under_way(at): return sum(1 for e in sent[-4:] if free(e) > at)
        limit = 2 if ahead else 1
        while pending >= 2 and under_way(t) < limit:
            if not send(t): return done, t - frames[0], lost
        # answers read before the next picture let the next order go
        while pending >= 2:
            reads = sorted(free(e) for e in sent[-4:] if free(e) > t)
            if not reads or reads[0] >= nxt: break
            at = reads[0]
            while pending >= 2 and under_way(at) < limit:
                if not send(at): return done, at - frames[0], lost
            if under_way(at) >= limit and at == reads[0]:
                t = at
                continue
            t = at
        fi += 1
    return done, frames[-1] - frames[0], lost
for f in sys.argv[3:]:
    d = json.load(open(f)); rows = [p for p in d['rows'] if lo <= p[5] <= hi]
    if not d.get('diary') or not rows or len(rows[0]) < 14: print(f, 'has no diary'); continue
    t0, t1 = rows[0][10], rows[-1][10]
    pairs, now = [], None
    for i in range(0, len(d['diary']), 3):
        what, t, steps = d['diary'][i:i + 3]
        if what == 0: now = dict(begin=t, steps=steps); pairs.append(now)
        elif now is not None and what == 3: now['end'] = t
    pairs = [p for p in pairs if 'end' in p and t0 <= p['begin'] <= t1 and p['steps'] == 2]
    work = [p['end'] - p['begin'] for p in pairs]
    frames = [p[10] for p in rows]
    busy = [(p[10], p[10] + max(0, (p[12] or p[10]) - p[10]) + 0.5) for p in rows]
    real = (rows[-1][5] - rows[0][5]) / ((rows[-1][0] - rows[0][0]) / 1000)
    more = work + [sum(work) / len(work)] * 4000
    a, ta, la = model(frames, busy, more, False); b, tb, lb = model(frames, busy, more, True)
    gaps = [q['begin'] - p['end'] for p, q in zip(pairs, pairs[1:])]
    print(f"{d['arm']:16s} {d.get('as') or '1x1':9s} {lo:.0f}-{hi:.0f}: work {sum(work)/len(work):5.1f} ms, the worker waits {sum(gaps)/len(gaps):4.1f}; sea in the ride {real:.3f}, model as today {a*STEP/ta:.3f} (lost {la}), with the next order there {b*STEP/tb:.3f} (lost {lb})")
