"""3.8o: the readers' tests (no game process). usage: python3 -I test_readers.py [3.8k b1 braced folder]

1. The labels (`ride.label`) against 3.8k's own report labels (`rides.jsonl`, the report's `measure`) on 3.8k's b1 braced rows,
   every ride: stood, fell, fellAt and cause equal.
2. The events on synthetic rides: the reversal instant, the signs both ways, "already", "not reached", the heading change.
"""
import json
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import reverse  # noqa: E402
from ride import load  # noqa: E402

K38 = sys.argv[1] if len(sys.argv) > 1 else '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38k/runs/b1/braced'


class Labels(unittest.TestCase):
    def test_against_the_report(self):
        if not os.path.exists(f'{K38}/rides.jsonl'):
            self.skipTest('no 3.8k labels')
        want = {json.loads(l)['id']: json.loads(l) for l in open(f'{K38}/rides.jsonl')}
        # Only the f rows are needed for the labels: keep every script, read the three seeds.
        got = load(K38, 'big', (1, 2, 3))
        n = 0
        for rid, w in want.items():
            g = got[rid].label
            self.assertEqual(g['stood'], w['stood'], rid)
            self.assertEqual(g['fell'], w['fell'], rid)
            if w['fell']:
                self.assertAlmostEqual(g['fellAt'], w['fellAt'], places=4, msg=rid)
                self.assertEqual(g['cause'], w['cause'], rid)
            n += 1
        print(f'labels: {n} of {len(want)} rides equal to 3.8k\'s report labels')
        self.assertGreater(n, 100)


def synth(path, script, s1, seq, wave=1, stand=10.0, fell=None):
    """One ride, rows f and o per frame: seq is a list of (tS, stick, fields for the o row, yaw)."""
    rows = [{'kind': 'control', 'hold': 5, 'turnFor': 1}]
    for tS, stick, o, yaw in seq:
        rows.append({'kind': 'f', 'script': script, 'wave': wave, 'tS': tS, 'st': stick, 'res': 0.5, 'fr': 0, 'yaw': yaw, 'crs': 0})
        rows.append({'kind': 'o', 'script': script, 'wave': wave, 'tS': tS, **o})
    rows.append({'kind': 'tw', 'wave': wave, 't': round(stand + 0.7, 4), 'vW': 6.0})
    rows.append({'kind': 'summary', 'script': script, 'wave': wave, 'stand': stand, 'fellAfterStand': fell})
    with open(path, 'w') as f:
        for r in rows:
            f.write(json.dumps(r, separators=(',', ':')) + '\n')


class Events(unittest.TestCase):
    def ride(self, s1, script):
        d = tempfile.mkdtemp()
        seq = []
        for k in range(0, 301):
            tS = round(k / 60, 4)
            stick = s1 if 1.0 <= tS < 2.0 else -s1 if 2.0 <= tS < 3.0 else 0
            # (The synthetic's own rounding may put a crossing one frame late: the tests allow one frame.)
            # The first turn's lean is s1 * 10; after the reversal the ask flips at once, the bank crosses at +0.2 s, the
            # yaw rate at +0.5 s (in the first turn's sign before), the heading turns the new way after +0.5 s.
            dt = tS - 2.0 + 1 / 60  # time since t_rev (t_rev = 2.0 - 1/60: the last frame with the first stick)
            ask = s1 * 10 if dt <= 0 else -s1 * 10
            bank = s1 * 10 if dt <= 0 else s1 * (10 - 50 * dt)
            yaw = s1 * 20 if dt <= 0 else s1 * (20 - 40 * dt)
            hdg = 0 if dt <= 0.5 else -s1 * 30 * (dt - 0.5)
            seq.append((tS, stick, {'ask': ask, 'bank': bank, 'bankRate': 0 if dt <= 0 else -s1 * 50, 'hdg': hdg, 'rail': s1 * 5, 'roll': s1 * 5}, yaw))
        synth(f'{d}/big_s1.jsonl', script, s1, seq)
        rides = reverse.rides_of(d, 'big', (1,))
        return reverse.per_ride(next(iter(rides.values())), 1.0)

    def check(self, x):
        self.assertAlmostEqual(x['t_rev'], round(2.0 - 1 / 60, 4), places=4)
        self.assertAlmostEqual(x['ask 0'], 1 / 60, places=3)
        self.assertAlmostEqual(x['bank rate +'], 1 / 60, places=3)
        self.assertAlmostEqual(x['bank 0'], 0.2, delta=0.02)
        self.assertAlmostEqual(x['yaw rate 0'], 0.5, delta=0.02)
        self.assertAlmostEqual(x['yaw rate 10'], 0.75, delta=0.02)
        self.assertIsNone(x['rail 0'])  # the rail never changes here: not reached
        self.assertAlmostEqual(x['H1.0'], 15.0, places=1)
        self.assertEqual(x['H0.5'], 0)
        self.assertEqual(x['phase'], 'lasts')

    def test_left_first(self):
        self.check(self.ride(1, 'compress:rev'))

    def test_right_first(self):
        self.check(self.ride(-1, 'compress:revR'))

    def test_already(self):
        frames = [{'tS': 1.0, 'res': 1, 'yaw': -5}, {'tS': 1.0167, 'res': 1, 'yaw': -6}]
        self.assertEqual(reverse.event_time(frames, 1.0, -1, 'yaw', None, lambda v: v >= 0), 0)

    def test_censored_median(self):
        self.assertIsNone(reverse.censored_median([0.1], 2))
        self.assertEqual(reverse.censored_median([0.1, 0.2], 3), 0.2)


if __name__ == '__main__':
    unittest.main(argv=[sys.argv[0], '-v'])
