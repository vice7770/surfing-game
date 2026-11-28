#!/usr/bin/env python3
"""3.6p Part 1 (README §1): the balance falls after the steer, from saved switch-off rows only.

    python3 -I after.py --scratch <scratchpad> [--json out.json] > results/part1.md

The rows (all switch off, his address `&cueLater=on&plantFloor=6`, 3.6j's first-probe bundle):
  bench    : 36j/scr/off Big compress|crouch:left|right (seeds 1-3) + 36j/scr/off/tw (the test wave's eight deep turns)
  hisway   : 36j/scr/off Big hisway:left|right
  release0 : 36j/scr/off Big release0:left|right
  held     : 36j/ext/off Big compress|crouch|none:long (the stick held +1 for 2 s, tS 1.0-3.0)
  controls : tall turns none:left|right, Snap snap:left|right, the straight twins compress|crouch:straight (36j/scr/off)
The steer: +-1 from tS 1.0 for 1.0 s (2.0 s for :long); "after the steer" = a balance fall (the report's cause rule) at
tS >= the steer's end E (2.0; 3.0 for :long). Times are after the stand (tS) or after E (dt).
Signs: every across quantity x steer (s = +1 left), so + is toward the inside of the turn just made; the side as 3.6i's
side.py --convention geometric (cA x s > 0 at the classing frame = into the turn; 3.6j's run of it on these rows: not flipped).
Frames: angles the rider's (deg; bank the body's lean from the world's vertical about the heading, roll the board's, rail
the board's roll from the water's surface under it, tR = roll - bank); yaw the board's rate about the world's up (deg/s);
course the ground track's change from tS 1.0 (world x-z, deg); vW the board's speed through the water (m/s); pfX/pfZ the
pair's felt specific force on the deck's axes, across (+x, the steer's side for s = +1) and along (+z, the nose), m/s^2;
cA the capture point across the feet (m, board x), cSA the body's sideways speed relative to the feet (m/s), headroom =
half-width + reach - |cA| (m); lL the leg's load (N); aRaw the ankle's raw command (rad), tw the twist sent (N m).
"""
import argparse, json, os, statistics as st, sys
from collections import Counter, defaultdict

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tools'))
from rows import load  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument('--scratch', required=True)
ap.add_argument('--json')
ap.add_argument('--dir', help='an arm\'s screening dir (big_s1..3.jsonl, rides.jsonl, tw/), read in place of 3.6j\'s off scr rows (the held turn is then left out)')
a = ap.parse_args()
S = a.scratch

DEEP = ['compress:left', 'compress:right', 'crouch:left', 'crouch:right']
if a.dir:
    r1, f1 = load(a.dir, os.path.join(a.dir, 'tw'))
    r2, f2 = {}, {}
else:
    r1, f1 = load(f'{S}/36j/scr/off', f'{S}/36j/scr/off/tw')
    r2, f2 = load(f'{S}/36j/ext/off')


def place_of(rid, R):
    g, s = R['group'], R['script']
    if g in ('tw-catch', 'tw-ride'):
        return 'bench' if s in DEEP else None
    if s in DEEP: return 'bench'
    if s.startswith('hisway:') and s != 'hisway': return 'hisway'
    if s in ('release0:left', 'release0:right'): return 'release0'
    if s.endswith(':long'): return 'held'
    if s in ('none:left', 'none:right'): return 'tall'
    if s in ('snap:left', 'snap:right'): return 'snap'
    if s.endswith(':straight'): return 'straight'
    return None


rides, frames = {}, {}
for rr, ff in ((r1, f1), (r2, f2)):
    for rid, R in rr.items():
        p = place_of(rid, R)
        if p:
            rides[rid] = dict(R, place=p)
            frames[rid] = ff.get(rid, [])


def steer_of(s):
    return 1 if s.endswith(':left') or s.endswith(':long') else -1 if s.endswith(':right') else 0


def end_of(R):
    return 3.0 if R['script'].endswith(':long') else 2.0


def at(fr, t, key=None):
    """The frame nearest t (within a frame), with the key present if given."""
    best = None
    for x in fr:
        if key is not None and x.get(key) is None:
            continue
        if best is None or abs(x['tS'] - t) < abs(best['tS'] - t):
            best = x
    return best if best is not None and abs(best['tS'] - t) < 0.02 else None


def wrap(d):
    return (d + 180) % 360 - 180


def stance(R):
    return R['script'].split(':')[0]


# Classify every ride that stood and caught (the report's 'wave' cause is a missed catch, left out as the report does).
out = []
for rid, R in sorted(rides.items()):
    if not R['stood'] or R['cause'] == 'wave':
        continue
    fr = frames[rid]
    s = steer_of(R['script'])
    E = end_of(R) if s != 0 else 2.0
    bal = R['fell'] and R['cause'] == 'balance'
    when = None
    if R['fell']:
        when = 'before' if R['fellAt'] < 1.0 else 'during' if R['fellAt'] < E else 'after'
    rec = {'id': rid, 'place': R['place'], 'stance': stance(R), 'script': R['script'], 'group': R['group'], 'steer': s, 'E': E,
           'fell': R['fell'], 'fellAt': R['fellAt'], 'cause': R['cause'], 'when': when, 'balance': bal, 'escapeAt': R['escapeAt'],
           'standVW': R['standVW'], 'lowest': R['lowest']}
    g = s if s != 0 else 1
    f0 = at(fr, 1.0, 'crs')
    # The outgoing state at E (rides standing at E).
    xE = at(fr, E, 'ask')
    if xE is not None and f0 is not None and (not R['fell'] or R['fellAt'] > E + 1e-6):
        win = [x for x in fr if E - 0.5 - 1e-6 <= x['tS'] <= E + 1e-6 and x.get('yaw') is not None]
        yw = [x['yaw'] * g for x in win]
        rec.update({
            'vW_E': xE['vW'], 'course_E': wrap(xE['crs'] - f0['crs']) * g, 'yaw_E': xE['yaw'] * g,
            'ask_E': xE['ask'] * g, 'bank_E': xE['bank'] * g, 'roll_E': xE['roll'] * g, 'rail_E': xE['rail'] * g,
            'tR_E': (xE['roll'] - xE['bank']) * g, 'rBank_E': xE['rBank'] * g, 'rRoll_E': xE['rRoll'] * g,
            'cA_E': xE['cA'] * g, 'cSA_E': xE['cSA'] * g, 'head_E': (xE.get('cHalf') or 0) + (xE.get('cR') or 0) - abs(xE['cA']),
            'pfX_E': xE['pfX'] * g, 'res_E': xE.get('res'),
            # the swing over the steer's last half second: the yaw rate's range and its SD about its mean
            'yawPP_E': (max(yw) - min(yw)) if yw else None, 'yawSD_E': st.pstdev(yw) if len(yw) > 2 else None,
            'aSat_E': sum(1 for x in win if x.get('aSat')) / max(1, len(win)),
            'twSat_E': sum(1 for x in win if x.get('tw') is not None and abs(x['tw']) >= 99.9) / max(1, len(win)),
        })
    if bal and when == 'after':
        fell = R['fellAt']
        post = [x for x in fr if E - 1e-6 <= x['tS'] <= fell + 1e-6 and x.get('ask') is not None]
        w = [x for x in post if x.get('cA') is not None]
        esc = R['escapeAt']
        beyond = next((x for x in w if x['tS'] >= esc - 1e-9 and x.get('bey') == 1), None)
        frame = beyond or (w[-1] if w else None)
        side = None
        if frame is not None:
            side = 'nose/tail' if frame.get('cT') in ('nose', 'tail') else 'into' if frame['cA'] * g > 0 else 'outward'
        ask0 = next((x['tS'] for x in post if abs(x['ask']) < 1.0), None)
        ref0 = next((x['tS'] for x in post if abs(x['rBank']) < 1.0), None)
        rail_min = min(post, key=lambda x: x['rail'] * g) if post else None
        # The swing after E: the yaw rate's range over [E, min(E + 0.5, escape)].
        yw = [x['yaw'] * g for x in post if x['tS'] <= min(E + 0.5, esc) + 1e-6]
        # "renewed": after the lean asked is back (|ask| < 1 deg), the first frame on which |pfX| exceeds 1 m/s^2 or the
        # yaw rate exceeds 40 deg/s again, toward either side (its sign kept)
        ren = None
        if ask0 is not None:
            ren = next((x for x in post if x['tS'] >= ask0 and (abs(x['pfX']) > 1.0 or abs(x['yaw']) > 40)), None)
        head = [((x.get('cHalf') or 0) + (x.get('cR') or 0) - abs(x['cA']), x) for x in w]
        hmin = min(head, key=lambda t: t[0]) if head else None
        h10 = next((x for hh, x in head if hh < 0.10), None)
        sat = sum(1 for x in post if x.get('aSat')) / max(1, len(post))
        twsat = sum(1 for x in post if x.get('tw') is not None and abs(x['tw']) >= 99.9) / max(1, len(post))
        xesc = at(fr, esc, 'ask') or (post[-1] if post else None)
        rec.update({
            'dt': fell - E, 'side': side, 'beyond': beyond is not None, 'frameAt': frame['tS'] if frame else None,
            'vW_min': min(x['vW'] for x in post) if post else None, 'vW_fall': post[-1]['vW'] if post else None,
            'course_fall': wrap(post[-1]['crs'] - f0['crs']) * g if post and f0 else None,
            'course_max': max(wrap(x['crs'] - f0['crs']) * g for x in post) if post and f0 else None,
            'ask0': None if ask0 is None else ask0 - E, 'ref0': None if ref0 is None else ref0 - E,
            'rail_min': rail_min['rail'] * g if rail_min else None, 'rail_minAt': rail_min['tS'] - E if rail_min else None,
            'yawPP_post': (max(yw) - min(yw)) if yw else None,
            'renewAt': None if ren is None else ren['tS'] - E, 'renewPfX': None if ren is None else ren['pfX'] * g,
            'renewYaw': None if ren is None else ren['yaw'] * g,
            'head_min': hmin[0] if hmin else None, 'head_minAt': hmin[1]['tS'] - E if hmin else None,
            'head10At': None if h10 is None else h10['tS'] - E, 'lL_h10': None if h10 is None else h10.get('lL'),
            'aSat_post': sat, 'twSat_post': twsat,
        })
        if frame is not None:
            o = at(fr, frame['tS'], 'bank')
            rec.update({'bank_f': o['bank'] * g, 'roll_f': o['roll'] * g, 'rail_f': o['rail'] * g, 'tR_f': (o['roll'] - o['bank']) * g,
                        'ask_f': o['ask'] * g, 'vW_f': o['vW'], 'cA_f': frame['cA'] * g, 'cSA_f': frame['cSA'] * g,
                        'pfX_f': o['pfX'] * g, 'pfZ_f': o['pfZ'], 'lL_f': o.get('lL'), 'yaw_f': o['yaw'] * g,
                        'tilt_f': (o['roll'] - o['rail']) * g, 'aRaw_f': (o.get('aRaw') or 0) * g, 'tw_f': (o.get('tw') or 0) * g})
        if xesc is not None:
            rec.update({'bank_esc': xesc['bank'] * g, 'roll_esc': xesc['roll'] * g, 'vW_esc': xesc['vW'], 'ask_esc': xesc['ask'] * g})
    out.append(rec)

# The straight twin on the same wave (same seed, wave and stance; the bench's and the held turn's): its fate.
by_id = {x['id']: x for x in out}
for x in out:
    if x['group'] == 'big' and x['stance'] in ('compress', 'crouch', 'none', 'hisway', 'release0') and x['steer'] != 0:
        base = x['id'].rsplit(':', 2)[0]
        # his way and the release ride Compress until the steer (on Big his way is the Compress turn, 1.1): their twin is Compress's.
        twin = rides.get(f"{base}:{'compress' if x['stance'] in ('hisway', 'release0') else x['stance']}:straight")
        if twin is not None:
            x['twin'] = 'lasts' if not twin['fell'] else f"{twin['fellAt']:.2f} {twin['cause']}"
            x['twinFell'] = twin['fellAt'] if twin['fell'] else None


def fmt(v, n=2):
    return '-' if v is None else f'{v:+.{n}f}' if isinstance(v, float) else str(v)


def med(sel, k, n=2):
    v = [x[k] for x in sel if x.get(k) is not None]
    return f'{st.median(v):+.{n}f}' if v else '-'


P = print
P('## Part 1 tables (generated by `after.py`; switch off; rows read only)\n')
P('### 1.1 The balance falls by set, stance and time\n')
P('Rides that stood and caught (the report\'s `wave` cause, a missed catch, left out). During = tS in [1.0, E); after = tS >= E '
  '(E = 2.0 s, 3.0 s for the held turn). dt = the fall\'s time after E (s).\n')
P('| set | stance | rides | balance falls | during | after | after, dt (s) |')
P('| --- | --- | --- | --- | --- | --- | --- |')
order = ['bench', 'hisway', 'release0', 'held', 'tall', 'snap', 'straight']
for place in order:
    sel = [x for x in out if x['place'] == place]
    for stn in sorted(set(x['stance'] for x in sel)):
        ss = [x for x in sel if x['stance'] == stn]
        bal = [x for x in ss if x['balance']]
        dur = [x for x in bal if x['when'] == 'during']
        aft = [x for x in bal if x['when'] == 'after']
        P(f"| {place} | {stn} | {len(ss)} | {len(bal)} | {len(dur)} | {len(aft)} | {', '.join('%.2f' % x['dt'] for x in sorted(aft, key=lambda y: y['dt']))} |")
    bal = [x for x in sel if x['balance']]
    P(f"| **{place}** | all | {len(sel)} | {len(bal)} | {sum(1 for x in bal if x['when'] == 'during')} | {sum(1 for x in bal if x['when'] == 'after')} | |")

aft_all = [x for x in out if x['balance'] and x['when'] == 'after' and x['place'] in ('bench', 'hisway', 'release0', 'held')]
P('\n**The pooled line\'s three places** (bench, hisway, release0): '
  f"{sum(1 for x in aft_all if x['place'] in ('bench', 'hisway', 'release0'))} falls after the steer; "
  f"dt bins (s): " + ', '.join(f"{lo}-{hi}: {sum(1 for x in aft_all if x['place'] != 'held' and lo <= x['dt'] < hi)}" for lo, hi in ((0, 0.25), (0.25, 0.5), (0.5, 0.75), (0.75, 1.0), (1.0, 2.0), (2.0, 3.1))))

# hisway against compress on Big: identical?
same = 0; tot = 0
for x in out:
    if x['place'] == 'hisway' and x['group'] == 'big':
        c = x['id'].replace('hisway:', 'compress:')
        if c in frames:
            tot += 1
            same += frames[x['id']] == frames[c]
P(f'\nhisway:left|right against compress:left|right on Big: {same} of {tot} rides identical in every frame field (so on Big his way is the Compress turn).\n')

P('### 1.2 Each fall after the steer: Codex\'s sequence, then the added quantities\n')
P('Per fall: (1) the outgoing speed and course at E, and the lowest speed and the course by the fall; (2) the wave position: the '
  'face\'s tilt under the board across the heading (roll - rail) and the along-deck felt force pfZ on the classing frame, and the '
  'straight twin\'s fate on the same wave; (3) renewed lateral acceleration: after the lean asked is back (< 1 deg), the first frame '
  'with |pfX| > 1 m/s^2 or |yaw| > 40 deg/s, its time after E and values; (4) the loaded capture: the least headroom and when, the '
  'first frame with headroom < 0.10 m and the leg load then. Added: the lean asked\'s return (when |ask| < 1 deg after E), the '
  'reference bank\'s (when |rBank| < 1 deg), the rail\'s least value after E and when, the body against the board (tR = roll - bank) '
  'and the side on the classing frame (side.py\'s rule), the swing (the yaw rate\'s range over E to E + 0.5 s or the escape), and how '
  'often the ankle or the twist sat at its limit after E.\n')
P('| ride | dt | (1) vW E / min / fall; course E / fall | (2) tilt; pfZ; twin | (3) renew at; pfX; yaw | (4) least headroom (at); < 0.10 at; lL | ask 0 at; rBank 0 at | rail E / least (at) | yaw range E..+0.5 | bank / roll / tR on the frame | side (beyond?) | ankle / twist at limit |')
P('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for x in sorted(aft_all, key=lambda y: (order.index(y['place']), y['id'])):
    P(f"| {x['id']} ({x['place']}) | {x['dt']:.2f} | {fmt(x.get('vW_E'), 1)} / {fmt(x.get('vW_min'), 1)} / {fmt(x.get('vW_f'), 1)}; {fmt(x.get('course_E'), 0)} / {fmt(x.get('course_fall'), 0)} | "
      f"{fmt(x.get('tilt_f'), 1)}; {fmt(x.get('pfZ_f'), 1)}; {x.get('twin', '-')} | {fmt(x.get('renewAt'))}; {fmt(x.get('renewPfX'), 1)}; {fmt(x.get('renewYaw'), 0)} | "
      f"{fmt(x.get('head_min'))} ({fmt(x.get('head_minAt'))}); {fmt(x.get('head10At'))}; {fmt(x.get('lL_h10'), 0)} | {fmt(x.get('ask0'))}; {fmt(x.get('ref0'))} | "
      f"{fmt(x.get('rail_E'), 1)} / {fmt(x.get('rail_min'), 1)} ({fmt(x.get('rail_minAt'))}) | {fmt(x.get('yawPP_post'), 0)} | "
      f"{fmt(x.get('bank_f'), 1)} / {fmt(x.get('roll_f'), 1)} / {fmt(x.get('tR_f'), 1)} | {x.get('side')} ({'yes' if x.get('beyond') else 'no'}) | {x.get('aSat_post', 0):.2f} / {x.get('twSat_post', 0):.2f} |")

P('\n### 1.3 The outgoing state at E: rides standing at E that fall after it, against those that last 5 s (medians)\n')
keys = [('vW_E', 'vW', 2), ('course_E', 'course', 1), ('yaw_E', 'yaw', 0), ('yawPP_E', 'yaw range E-0.5..E', 0), ('yawSD_E', 'yaw SD', 0),
        ('ask_E', 'ask', 1), ('bank_E', 'bank', 1), ('roll_E', 'roll', 1), ('rail_E', 'rail', 1), ('tR_E', 'tR', 1), ('rBank_E', 'rBank', 1),
        ('cA_E', 'cA', 2), ('cSA_E', 'cSA', 2), ('head_E', 'headroom', 2), ('pfX_E', 'pfX', 2), ('res_E', 'reserve', 2), ('aSat_E', 'ankle at limit', 2), ('twSat_E', 'twist at limit', 2)]
P('| set | group (n) | ' + ' | '.join(k[1] for k in keys) + ' |')
P('| --- | --- | ' + ' | '.join('---' for _ in keys) + ' |')
for place in ('bench', 'hisway', 'release0', 'held', 'tall'):
    stood = [x for x in out if x['place'] == place and x.get('vW_E') is not None]
    for lab, sel in (('fall after', [x for x in stood if x['balance'] and x['when'] == 'after']),
                     ('last 5 s', [x for x in stood if not x['fell']]),
                     ('other falls after', [x for x in stood if x['fell'] and not x['balance']])):
        if sel:
            P(f"| {place} | {lab} ({len(sel)}) | " + ' | '.join(med(sel, k, n) for k, _, n in keys) + ' |')

# Sides and the groups by time.
P('\n### 1.4 The side and the time after E\n')
P('| set | dt < 0.75 s: into / outward / nose-tail (no beyond frame) | dt >= 0.75 s: into / outward / nose-tail (no beyond frame) |')
P('| --- | --- | --- |')
for place in ('bench', 'hisway', 'release0', 'held'):
    sel = [x for x in aft_all if x['place'] == place]
    cells = []
    for early in (True, False):
        ss = [x for x in sel if (x['dt'] < 0.75) == early]
        c = Counter(x['side'] for x in ss)
        cells.append(f"{c['into']} / {c['outward']} / {c['nose/tail']} ({sum(1 for x in ss if not x['beyond'])})")
    P(f'| {place} | ' + ' | '.join(cells) + ' |')

P('\n### 1.5 Medians over the falls after the steer, by time after E\n')
mk = [('vW_E', 'vW E', 1), ('vW_f', 'vW frame', 1), ('course_E', 'course E', 0), ('course_fall', 'course fall', 0), ('yawPP_post', 'yaw range', 0),
      ('ask0', 'ask 0 at', 2), ('rail_E', 'rail E', 1), ('rail_min', 'rail least', 1), ('bank_f', 'bank', 1), ('roll_f', 'roll', 1), ('tR_f', 'tR', 1),
      ('ask_f', 'ask', 1), ('cSA_f', 'cSA', 2), ('pfX_f', 'pfX', 1), ('pfZ_f', 'pfZ', 1), ('tilt_f', 'tilt', 1), ('lL_f', 'lL', 0), ('aRaw_f', 'aRaw', 2), ('tw_f', 'tw', 0)]
P('| falls (pooled three places) | n | ' + ' | '.join(k[1] for k in mk) + ' |')
P('| --- | --- | ' + ' | '.join('---' for _ in mk) + ' |')
three = [x for x in aft_all if x['place'] != 'held']
for lab, sel in (('dt < 0.75 s', [x for x in three if x['dt'] < 0.75]), ('dt >= 0.75 s', [x for x in three if x['dt'] >= 0.75]),
                 ('dt >= 0.75 s, twin lasts', [x for x in three if x['dt'] >= 0.75 and x.get('twin') == 'lasts'])):
    P(f'| {lab} | {len(sel)} | ' + ' | '.join(med(sel, k, n) for k, _, n in mk) + ' |')

if a.json:
    json.dump(out, open(a.json, 'w'), indent=1, default=str)


# ---------------------------------------------------------------------------------------------------------------------
# 1.6 The order of events after E, per fall; the type each fall's frames give; the body against the falling reference.
# ---------------------------------------------------------------------------------------------------------------------
def series(rid, t0, t1, k):
    return [x for x in frames[rid] if t0 - 1e-6 <= x['tS'] <= t1 + 1e-6 and x.get(k) is not None]


def post_measures(x):
    """For a ride standing at E: the body's lead over the reference after E and what the feet and the board did then."""
    rid, E, g = x['id'], x['E'], (x['steer'] or 1)
    win = series(rid, E, E + 0.6, 'rBank')
    if not win:
        return {}
    lead = max(win, key=lambda y: (y['bank'] - y['rBank']) * g)
    peak = max(win, key=lambda y: y['bank'] * g)
    f0 = at(frames[rid], 1.0, 'crs')
    c05 = at(frames[rid], E + 0.5, 'crs')
    v10 = at(frames[rid], E + 1.0, 'vW')
    rest = [y['aRest'] * g for y in win if y.get('aRest') is not None]
    out = {'lead': (lead['bank'] - lead['rBank']) * g, 'leadAt': lead['tS'] - E, 'bankPeak': peak['bank'] * g, 'bankPeakAt': peak['tS'] - E,
           'rollRise': max(y['roll'] * g for y in win) - (win[0]['roll'] * g), 'yawMax': max(y['yaw'] * g for y in win),
           'restMin': min(rest) if rest else None, 'course05': wrap(c05['crs'] - f0['crs']) * g if c05 and f0 else None,
           'vW10': v10['vW'] if v10 else None}
    stall = next((y for y in series(rid, E, 9, 'vW') if y['vW'] < 4.0), None)
    out['stallAt'] = stall['tS'] - E if stall else None
    return out


for x in out:
    if x.get('vW_E') is not None:
        x.update(post_measures(x))
    if x['balance'] and x['when'] == 'after':
        tw = x.get('twinFell')
        if tw is not None and abs(tw - x['fellAt']) <= 0.25:
            x['type'] = "wave's (twin falls within 0.25 s)"
        elif x['escapeAt'] is not None and x['escapeAt'] < x['E'] - 1e-6:
            x['type'] = 'escape began in the steer'
        elif x['dt'] < 0.75:
            x['type'] = 'early (< 0.75 s)'
        elif (x.get('vW_f') or 99) < 4.0:
            x['type'] = 'carried on, stalled'
        else:
            x['type'] = 'late, other'

P('\n### 1.6 The order of events after E, and each fall\'s type\n')
P('Types, in this order: **wave\'s** = the straight twin (same seed, wave and stance) falls within 0.25 s of this fall; **escape '
  'began in the steer** = the final escape (the report\'s `escapeAt`) starts before E; **early** = falls within 0.75 s of E; '
  '**carried on, stalled** = later, with the board under 4 m/s through the water on the classing frame; **late, other** = the rest. '
  'Per fall: the body\'s largest lead over the reference bank in E..E+0.6 s (bank - rBank) and when; the body\'s peak bank then and when; '
  'the board\'s roll rise and largest yaw rate then; the least delivered ankle rest (aRest, rad; - = the feet rolling the board onto '
  'the turn\'s rail under the body, the counter-steer that stands a body up); the course at E+0.5 s; the speed at E+1.0 s; when the '
  'board first drops under 4 m/s; when the headroom first drops under 0.10 m; the fall.\n')
P('| ride | type | lead (at) | bank peak (at) | roll rise; yaw max | rest least | course E+0.5 | vW E+1.0 | under 4 m/s at | headroom < 0.10 at | fall dt | escape - E |')
P('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for x in sorted(aft_all, key=lambda y: (order.index(y['place']), y['id'])):
    P(f"| {x['id']} ({x['place']}) | {x['type']} | {fmt(x.get('lead'), 1)} ({fmt(x.get('leadAt'))}) | {fmt(x.get('bankPeak'), 1)} ({fmt(x.get('bankPeakAt'))}) | "
      f"{fmt(x.get('rollRise'), 1)}; {fmt(x.get('yawMax'), 0)} | {fmt(x.get('restMin'), 3)} | {fmt(x.get('course05'), 0)} | {fmt(x.get('vW10'), 1)} | "
      f"{fmt(x.get('stallAt'))} | {fmt(x.get('head10At'))} | {x['dt']:.2f} | {fmt(x['escapeAt'] - x['E'] if x['escapeAt'] is not None else None)} |")
P('\n| set | ' + ' | '.join(['wave\'s', 'escape began in the steer', 'early (< 0.75 s)', 'carried on, stalled', 'late, other']) + ' |')
P('| --- | --- | --- | --- | --- | --- |')
for place in ('bench', 'hisway', 'release0', 'held'):
    c = Counter(x['type'] for x in aft_all if x['place'] == place)
    P(f'| {place} | ' + ' | '.join(str(c[t]) for t in ["wave's (twin falls within 0.25 s)", 'escape began in the steer', 'early (< 0.75 s)', 'carried on, stalled', 'late, other']) + ' |')

P('\n### 1.7 After E: the falls after the steer against the rides that last 5 s (rides standing at E; medians)\n')
mk2 = [('lead', 'lead over rBank', 1), ('leadAt', 'at', 2), ('bankPeak', 'bank peak', 1), ('rollRise', 'roll rise', 1), ('yawMax', 'yaw max', 0),
       ('restMin', 'rest least', 3), ('course05', 'course E+0.5', 0), ('vW10', 'vW E+1.0', 1)]
P('| set | group (n) | ' + ' | '.join(k[1] for k in mk2) + ' |')
P('| --- | --- | ' + ' | '.join('---' for _ in mk2) + ' |')
for place in ('bench', 'release0', 'held', 'tall'):
    stood = [x for x in out if x['place'] == place and x.get('vW_E') is not None]
    for lab, sel in (('fall after, early', [x for x in stood if x['balance'] and x['when'] == 'after' and x['dt'] < 0.75]),
                     ('fall after, >= 0.75 s', [x for x in stood if x['balance'] and x['when'] == 'after' and x['dt'] >= 0.75]),
                     ('last 5 s', [x for x in stood if not x['fell']])):
        if sel:
            P(f"| {place} | {lab} ({len(sel)}) | " + ' | '.join(med(sel, k, n) for k, _, n in mk2) + ' |')

# ---------------------------------------------------------------------------------------------------------------------
# 1.8 The mirror pairs and the named pair.
# ---------------------------------------------------------------------------------------------------------------------
P('\n### 1.8 The mirror pairs: a bench Big fall after the steer whose mirror (same seed, wave and stance, the other steer) lasts 5 s\n')
pairs = []
for x in aft_all:
    if x['place'] == 'bench' and x['group'] == 'big':
        m = x['id'].replace(':left', ':RIGHT').replace(':right', ':left').replace(':RIGHT', ':right')
        y = by_id.get(m)
        if y is not None and not y['fell']:
            pairs.append((x, y))
P('| fall (dt) | mirror | at E: vW; course; bank; cSA; yaw range | lead over rBank | bank peak | yaw max | rest least | course E+0.5 | vW E+1.0 |')
P('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for x, y in pairs:
    for z, lab in ((x, f"{x['id']} ({x['dt']:.2f})"), (y, '  mirror ' + y['id'])):
        P(f"| {lab} | | {fmt(z.get('vW_E'), 1)}; {fmt(z.get('course_E'), 0)}; {fmt(z.get('bank_E'), 1)}; {fmt(z.get('cSA_E'))}; {fmt(z.get('yawPP_E'), 0)} | "
          f"{fmt(z.get('lead'), 1)} | {fmt(z.get('bankPeak'), 1)} | {fmt(z.get('yawMax'), 0)} | {fmt(z.get('restMin'), 3)} | {fmt(z.get('course05'), 0)} | {fmt(z.get('vW10'), 1)} |")
dts = sorted(x['dt'] for x, _ in pairs)
if pairs:
    mdt = st.median(dts)
    name = min(pairs, key=lambda p: (abs(p[0]['dt'] - mdt), p[0]['id']))
    x, y = name
    P(f"\n**The named pair** (the rule: of the mirror pairs, the fall whose dt is nearest their median, {mdt:.2f} s): the fall `{x['id']}` "
      f"(balance, +{x['fellAt']:.2f} s, {x['dt']:.2f} s after the steer) and the survivor `{y['id']}` (lasts 5 s); stand speed {rides[x['id']]['standVW']:.2f} and "
      f"{rides[y['id']]['standVW']:.2f} m/s. Each toward its own turn's inside (x its steer); every 0.05 s from E - 0.2 s. ask = the lean asked, rBank / rRoll / rYaw the "
      'reference\'s bank / roll / yaw rate, uA / aRest the ankle\'s command sent and the rest delivered (rad), uT / twAct the twist sent and delivered (N m), '
      'cSA the body\'s sideways speed relative to the feet (m/s), course from tS 1.0 (deg), vW (m/s).\n')
    cols = ['ask', 'rBank', 'bank', 'rRoll', 'roll', 'rail', 'rYaw', 'yaw', 'uA', 'aRest', 'uT', 'twAct', 'cSA', 'crs', 'vW', 'head']
    for z in (x, y):
        rid = z['id']; g = z['steer']; E = z['E']; f0 = at(frames[rid], 1.0, 'crs')
        P(f"`{rid}`\n")
        P('| tS | ' + ' | '.join(cols) + ' |')
        P('| --- | ' + ' | '.join('---' for _ in cols) + ' |')
        end = (z['fellAt'] or 5.0) + 1e-6
        for q in frames[rid]:
            t = q['tS']
            if t < E - 0.2 - 1e-6 or t > min(end, E + 2.9) or round(t * 60) % 3 or q.get('ask') is None:
                continue
            vals = []
            for c in cols:
                if c == 'crs': v = wrap(q['crs'] - f0['crs']) * g
                elif c == 'vW': v = q['vW']
                elif c == 'head': v = (q.get('cHalf') or 0) + (q.get('cR') or 0) - abs(q.get('cA') or 0)
                elif c == 'uA': v = -(q.get('uA') or 0) * g  # the predictor's sent ankle, in the rider's sign (heldAnkle = -raw)
                elif c == 'uT': v = (q.get('tw') or 0) * g
                else: v = (q.get(c) or 0) * g
                vals.append(f'{v:+.2f}' if c in ('uA', 'aRest', 'cSA', 'head') else f'{v:+.1f}' if c not in ('rYaw', 'yaw', 'uT', 'twAct') else f'{v:+.0f}')
            P(f'| {t:.2f} | ' + ' | '.join(vals) + ' |')
        P('')
if a.json:
    json.dump(out, open(a.json, 'w'), indent=1, default=str)
