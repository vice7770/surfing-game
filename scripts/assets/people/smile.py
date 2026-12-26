"""The closed smile of the menu's preview (`Smile`, `SunSmile`), worked out from each surfer's own mouth and lids (`<id>-face.json`, `skin.py`).

Places and moves in millimetres from the middle of the eyes: side, up, ahead. The lips stay closed: both move by the same amount at
their line. The corners go up, out and back round the teeth, the cheeks rise, the lower lids follow, the brows' outer ends a little.
`SunSmile` is the same against a low sun: wider, the eyes nearly closed.
"""
import numpy as np


def bump(d, wide):
    return np.exp(-(d / wide) ** 2)


def smile(r, face, ball, sun=False):
    """r: points (side, up, ahead); ball: the left eye's middle and radius. Returns their moves."""
    side, u, z, y = np.sign(r[:, 0]), np.abs(r[:, 0]), r[:, 1], r[:, 2]
    lips = face["lips"]
    ends, level = lips["line"][0][-1], lips["line"][1][-1]
    line = np.interp(u, *lips["line"])
    much = 1.22 if sun else 1.0
    ahead = 1 / (1 + np.exp(-(y + 22) / 4))  # nothing at the back of the head and of the mouth
    # Along the mouth: out by as much as a point lies from the middle, up mostly at the corners; both fade away over the cheek.
    share = np.minimum(u / ends, 1)
    past = bump(np.maximum(u - ends, 0), 15)
    high = bump(np.maximum(np.abs(z - line) - 4, 0), 12)
    mouth = high * past * much
    move = np.zeros_like(r)
    move[:, 0] += 4.6 * share * mouth
    move[:, 1] += (5.2 * share ** 2.4 - 0.6 * (1 - share)) * mouth
    move[:, 2] -= (1.0 + 2.2 * share ** 2) * mouth
    # Drawn wide, the lips are thinner.
    red = bump(z - line, 9) * (1 - np.clip((u - ends + 4) / 6, 0, 1)) * much
    move[:, 1] -= 0.21 * np.clip(z - line, -9, 9) * red
    # The cheeks: up and out over the bone, and the fold between them and the mouth.
    cheek = bump(u - (ends + 9), 15) * bump(z - (level + 27), 14) * much
    move += np.c_[1.2 * cheek, 3.6 * cheek, 3.0 * cheek]
    a, b = np.array([15.0, level + 33]), np.array([ends + 9, level + 7])
    t = np.clip(((np.c_[u, z] - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)
    fold = bump(np.hypot(*(np.c_[u, z] - a - t[:, None] * (b - a)).T), 3.6) * np.sin(np.pi * np.clip(0.1 + 0.85 * t, 0, 1))
    move[:, 2] -= 1.1 * fold * much
    # The nostrils a little wider.
    move[:, 0] += 0.6 * bump(u - face["nostril"][0] - 5, 6) * bump(z - face["nostril"][1], 8)
    # The lids.
    lid, under = np.array(face["lid"], float), np.array(face["under"], float)
    top, low = np.interp(u, lid[::-1, 0], lid[::-1, 1]), np.interp(u, under[::-1, 0], under[::-1, 1])
    inside = np.clip((u - lid[-1, 0]) / 7, 0, 1) * np.clip((lid[0, 0] - u) / 7, 0, 1)
    middle = (top + low) / 2
    lower, upper = z < middle, z >= middle
    gap = np.maximum(top - low, 1)
    rise, fall = (0.40, 0.34) if sun else (0.17, 0.05)
    move[:, 1] += np.where(lower, rise * gap * bump(np.maximum(low - z, 0), 6), -fall * gap * bump(np.maximum(z - top, 0), 5)) * inside
    move[:, 2] += 0.9 * bump(z - low + 5, 4) * inside * lower * much
    move[:, 1] += 1.0 * bump(u - 46, 13) * bump(z - 19, 8) * (-1.2 if sun else 1)
    move *= ahead[:, None]
    # A lid slides over the eyeball: no point of it comes nearer to the ball's middle than it was.
    centre, radius = np.array(ball[:3]), ball[3]
    at, to = np.c_[u, z, y] - centre, np.c_[u, z, y] + move - centre
    was, now = np.linalg.norm(at, axis=1), np.linalg.norm(to, axis=1)
    near = (was < radius + 5) & (now < was)
    move[near] += to[near] * (was[near] / np.maximum(now[near], 1e-6) - 1)[:, None]
    move[:, 0] *= side
    move[np.abs(move).max(1) < 0.02] = 0
    return move
