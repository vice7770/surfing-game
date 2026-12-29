"""bends.py <look...> : the bend in each caught wave's crest line, by the time after the catch (the press that stands the surfer up).

The line of the crest from above, z(x). Its bend at x: how far the line lies nearer the beach there than the straight line between its places 15 m
either side (m, + toward the beach). Its turn: the sharpest change of the line's way between the 8 m before and the 8 m after a place, degrees.
Solver: the sea's own water; drawn: with the steep wall on it, as the game shows it and the surfer feels it.
"""
import json, sys
import numpy as np

def series(frame, key): return np.array([np.nan if v is None else v for v in frame[key]], float)

def whole(z, reach):
    """False where the followed line jumps to another crest (more than 2.5 m between two neighbouring metres) within reach: that is no bend."""
    jump = np.abs(np.diff(z, append=z[-1])) > 2.5; return np.convolve(jump, np.ones(2 * reach + 1), 'same') < .5

def bend(z, half=15):
    z = np.where(whole(z, half), z, np.nan); out = np.full(len(z), np.nan); out[half:-half] = z[half:-half] - (z[2 * half:] + z[:-2 * half]) / 2; return out

def turn(z, reach=8):
    """Degrees between the line's way on the left (-x) and on the right of each place; + : the place sticks out toward the beach."""
    z = np.where(whole(z, reach), z, np.nan); out = np.full(len(z), np.nan); left = np.degrees(np.arctan((z[reach:-reach] - z[:-2 * reach]) / reach)); right = np.degrees(np.arctan((z[2 * reach:] - z[reach:-reach]) / reach))
    out[reach:-reach] = left - right; return out

def facts(look, wave, lo=-40, hi=118):
    x = np.arange(look['w']) + look['x0']; keep = (x >= lo) & (x <= hi); rows = []
    for f in wave['frames']:
        row = dict(t=f['t'])
        for name, zk, ak in (('own', 'z', 'a'), ('drawn', 'zd', 'ad')):
            z, a = series(f, zk), series(f, ak); b = np.where(keep, bend(z), np.nan); k = turn(z); k = np.where(keep, k, np.nan)
            if np.all(np.isnan(b)): row[name] = None; continue
            i = int(np.nanargmax(b)); near = slice(max(0, i - 15), i + 16)
            back = np.nanmin(k[near]) if np.any(~np.isnan(k[near])) else np.nan
            row[name] = dict(x=int(x[i]), bend=float(b[i]), angle=float(np.nanmax(a[near])), out=float(np.nanmax(k[near])), back=float(back), z=float(z[i]))
        rows.append(row)
    return rows

if __name__ == '__main__':
    for path in sys.argv[1:]:
        look = json.load(open(path + '.json'))
        for w in look['waves']:
            rows = facts(look, w); print(f"\n{path.split('/')[-1]} wave {w['wave']}   (solver | drawn): where x, z; bend m; turn deg out / back; steepest face within 15 m")
            for r in rows:
                if r['t'] < -0.6 or abs(r['t'] * 1 - round(r['t'])) > 0.06: continue
                print(f"  {r['t']:5.1f} " + ' | '.join('-' if r[n] is None else f"x {r[n]['x']:4d} z {r[n]['z']:6.0f} bend {r[n]['bend']:4.1f} turn {r[n]['out']:5.1f} {r[n]['back']:6.1f} face {r[n]['angle']:4.0f}" for n in ('own', 'drawn')))
