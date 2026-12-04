"""3.9a: 3.8h's level budget (`after-turn/tools/budget.py`, its `h` terms), read from the `s` rows (REGISTRATION.md §6).

Between consecutive standing frames (dt 1/60 s), the speed through the water u = |v_board - w|_level along its own level
direction e (at the step's middle), split exactly into:
  slope  the face's slope along e pushing the water forces' support along (gravity along the face: -sigma sum F_y / M dt);
  <part> each force's push along the surface's track, (F.e + sigma F_y) / M dt: the board's water parts (Fb buoyancy,
         Fp pressure, Fam added mass, Frad radiation, Ffr friction, Fbed bed, Ffin fins, Frl rails, Ffro froth, Fsuc
         suction), the water on the body Fr (the step's mean, all parts and hands; 3.8h used the last substep's Frw), and
         the old rider's three pushes on the body (as COMPRESS_PULL, cy CARVE_CARRY, lo LEAN_OUT_PULL; zero on the new
         surfer), which have no reaction and so are external to the pair;
  rel    the rider's motion on the board, -(m_r / M) e . delta(v_r - v_b);
  wch    the water's own change along the board's path, -e . delta(w);
  res    the residual: delta u less the rest.
Also per step: the closure R = M dV/dt - sum F - M g (the pair's momentum, V its centre of mass's velocity), N, and the mean
force along the track (N) of each part, F.e + sigma F_y.
"""
import math

G = 9.81
PARTS = ['Fb', 'Fp', 'Fam', 'Frad', 'Ffr', 'Fbed', 'Ffin', 'Frl', 'Ffro', 'Fsuc', 'Fr', 'as', 'cy', 'lo']
HTERMS = ['slope'] + PARTS + ['rel', 'wch', 'res']


def sub(a, b):
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]


def norm(a):
    return math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2])


def steps(frames):
    """Per step between consecutive standing frames: dict of terms (m/s over the step), forces along the track (N), R (N)."""
    out = []
    prev = None
    for fr in frames:
        if fr.get('tS') is None or fr.get('at') != 1 or fr.get('ph') != 'standing':
            prev = None
            continue
        if prev is not None and 0 < fr['t'] - prev['t'] < 0.02:
            dt = fr['t'] - prev['t']
            mb, mr = fr['mb'], fr['mr']
            M = mb + mr
            u0 = sub(prev['vb'], prev['w'])
            u1 = sub(fr['vb'], fr['w'])
            ex, ez = u0[0] + u1[0], u0[2] + u1[2]
            n = math.hypot(ex, ez)
            if n < 1e-9:
                prev = fr
                continue
            ex, ez = ex / n, ez / n
            sig = fr['sl'][0] * ex + fr['sl'][1] * ez
            h = {'slope': -sig * sum(fr[p][1] for p in PARTS) / M * dt}
            N = {}
            for p in PARTS:
                along = fr[p][0] * ex + fr[p][2] * ez + sig * fr[p][1]
                N[p] = along
                h[p] = along / M * dt
            r0 = sub(prev['vr'], prev['vb'])
            r1 = sub(fr['vr'], fr['vb'])
            h['rel'] = -(mr / M) * (ex * (r1[0] - r0[0]) + ez * (r1[2] - r0[2]))
            h['wch'] = -(ex * (fr['w'][0] - prev['w'][0]) + ez * (fr['w'][2] - prev['w'][2]))
            h['du'] = math.hypot(u1[0], u1[2]) - math.hypot(u0[0], u0[2])
            h['res'] = h['du'] - sum(h[k] for k in HTERMS if k != 'res')
            V0 = [(mb * prev['vb'][i] + mr * prev['vr'][i]) / M for i in range(3)]
            V1 = [(mb * fr['vb'][i] + mr * fr['vr'][i]) / M for i in range(3)]
            F = [sum(fr[p][i] for p in PARTS) for i in range(3)]
            F[1] -= M * G
            R = [M * (V1[i] - V0[i]) / dt - F[i] for i in range(3)]
            out.append({'fr': fr, 'h': h, 'N': N, 'R': norm(R) / (M * G), 'M': M, 'sig': sig, 'e': (ex, ez)})
        prev = fr
    return out


def window(st, a, b):
    return [x for x in st if a + 1e-9 < x['fr']['tS'] <= b + 1e-9]


def sums(sel):
    """The window's integrals (m/s) of each term, and the mean force along the track of each part (N)."""
    if not sel:
        return None
    out = {k: sum(x['h'][k] for x in sel) for k in HTERMS + ['du']}
    for p in PARTS:
        out[f'N.{p}'] = sum(x['N'][p] for x in sel) / len(sel)
    out['n'] = len(sel)
    out['dur'] = len(sel) / 60
    return out
