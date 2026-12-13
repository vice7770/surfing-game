"""Shared by 3.9v's readers: the game's constants as the rows need them, and small statistics. Run with python3 -I."""
import math, statistics as st

MASS = 73.0
G = 9.81
BW = MASS * G
# src/physics/standingBody.ts: KNEE_TORQUE, BONE_LENGTH, ANKLE_HEIGHT; the riding stance's hip-ankle line is 0.705 m.
KNEE_TORQUE = 300.0
BONE = 0.45
HIP_ANKLE_TALL = 0.705


def knee_strength(hip_to_ankle, torque=KNEE_TORQUE):
    half = max(0.0, hip_to_ankle) / 2
    d = math.sqrt(max(0.0, BONE * BONE - half * half))
    return 2 * torque / d if d > 1e-6 else float('inf')


def knee_cap(s):
    """The knees' cap (N) at the leg's length of the step's end: kneeStrength(0.705 + leg.extension)."""
    return knee_strength(HIP_ANKLE_TALL + s['le'])


def knee_angle(hip_to_ankle):
    """The knee's included angle, deg (180 straight), for two BONE bones over hip_to_ankle."""
    return 2 * math.degrees(math.asin(max(0.0, min(1.0, hip_to_ankle / (2 * BONE)))))


def normal_of(s):
    """The feet's push along the deck's normal at the step's last substep, N (the contact force, world, on the board's up)."""
    cf, bu = s.get('cf'), s.get('bu')
    if cf is None or bu is None:
        return float('nan')
    return cf[0] * bu[0] + cf[1] * bu[1] + cf[2] * bu[2]


def med(xs, nd=2):
    xs = [x for x in xs if x is not None and not (isinstance(x, float) and math.isnan(x))]
    return round(st.median(xs), nd) if xs else None


def q(xs, p, nd=2):
    xs = sorted(x for x in xs if x is not None and not (isinstance(x, float) and math.isnan(x)))
    if not xs:
        return None
    i = p * (len(xs) - 1)
    lo = int(math.floor(i))
    hi = min(len(xs) - 1, lo + 1)
    return round(xs[lo] + (xs[hi] - xs[lo]) * (i - lo), nd)


def mean(xs, nd=2):
    xs = [x for x in xs if x is not None and not (isinstance(x, float) and math.isnan(x))]
    return round(sum(xs) / len(xs), nd) if xs else None


def standing(rd):
    return [s for s in rd['steps'] if s.get('ph') == 'standing' and s.get('at') == 1 and 'roll' in s]
