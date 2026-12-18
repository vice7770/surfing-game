"""Two matched S timelines. Run after why.py. No interpolation beyond saved samples."""
from why import HZ, here, identity, read, table

INK, MUTED, GRID = "#132f40", "#455f70", "#d9e3ea"
COLORS = {"plain": "#007d80", "pocket": "#bc4619"}
WIDTH, HEIGHT = 460, 110
svg = ['<svg xmlns="http://www.w3.org/2000/svg" width="1160" height="890" viewBox="0 0 1160 890">',
       '<title>Canyon reversal, two matched S approaches</title>',
       '<rect width="1160" height="890" fill="white"/>',
       '<g font-family="Helvetica Neue,Arial,sans-serif">']


def text(x, y, label, size=16, color=INK, bold=400, align="start"):
    svg.append(f'<text x="{x}" y="{y}" text-anchor="{align}" font-size="{size}" fill="{color}" font-weight="{bold}">{label}</text>')


def path(points, color, width=1, dash=""):
    coords = " ".join(f"{x:.2f},{y:.2f}" for x, y in points)
    style = f' stroke-dasharray="{dash}"' if dash else ""
    svg.append(f'<polyline points="{coords}" stroke="{color}" stroke-width="{width}" fill="none" stroke-linejoin="round"{style}/>')


def line(x1, y1, x2, y2, *args):
    path([(x1, y1), (x2, y2)], *args)


def series(r, samples, metric, stop):
    if metric == "margin":
        return [(j, x[4]) for j, x in enumerate(r["trace"][:stop+1])]
    if metric == "lateral":
        return [(j, e[2]) for j, e in enumerate(r["exposure"][:stop+1])]
    points = []
    for row in samples:
        j = int(row["frame"])
        if j <= stop:
            value = float(row["load"]) if metric == "load" else (float(row["railLo"])+float(row["railHi"]))/2
            points.append((j, value))
    return points


def panel(data, rows, left, tick, stop, label):
    key, = {identity(row) for row in rows}
    pocket = data["pocket"][key]["S"]
    x = lambda frame: left + WIDTH * frame / stop
    end = x(len(pocket["trace"]))
    text(left, 101, label, 21, INK, 650)
    text(left, 127, f'Tick {tick}   /   {pocket["fall"]["test"]} fall at {pocket["fell"]:.3f} s', 17, COLORS["pocket"], 500)
    axes = [
        ("rail", "Board roll relative to the face  ·  degrees", [-100, -50, 0, 50]),
        ("load", "Foot force magnitude  ·  body weights", [0, 1, 2]),
        ("lateral", "Foot force into the turn  ·  body weights", [-.2, 0, .4, .8, 1.2]),
        ("margin", "Capture margin  ·  0 at the recovery limit", [0, .5, 1])
    ]
    for i, (metric, title, labels) in enumerate(axes):
        top = 182 + i*163
        bottom = top + HEIGHT
        y = lambda n: bottom - HEIGHT * (n-labels[0])/(labels[-1]-labels[0])
        text(left, top-14, title, 17, INK, 550)
        for t in range(0, stop+1, stop//6):
            line(x(t), top, x(t), bottom, GRID)
            if i == 3:
                text(x(t), bottom+25, f"{t/HZ:.1f}", 15, MUTED, 400, "middle")
        for value in labels:
            line(left, y(value), left+WIDTH, y(value), "#90a8b5" if value == 0 else GRID)
            text(left-12, y(value)+5, f"{value:g}", 14, MUTED, 400, "end")
        line(end, top, end, bottom, COLORS["pocket"], 1.4, "4 4")
        for side, color in COLORS.items():
            samples = [v for v in rows if v["side"] == side]
            values = series(data[side][key]["S"], samples, metric, stop)
            assert all(labels[0] <= v <= labels[-1] for _, v in values)
            path([(x(j), y(v)) for j, v in values], color, 3)
            if metric in ("rail", "load"):
                for j, v in values:
                    svg.append(f'<circle cx="{x(j):.2f}" cy="{y(v):.2f}" r="4" fill="{color}" stroke="white" stroke-width="1"/>')
    text(left+WIDTH//2, 834, "Seconds after the fork", 16, MUTED, 500, "middle")


text(42, 48, "Where the rider loses the turn", 30, INK, 700)
for pos, side in ((730, "pocket"), (895, "plain")):
    line(pos, 39, pos+37, 39, COLORS[side], 4)
    text(pos+47, 45, side.title(), 18, COLORS[side], 600)
text(1070, 45, "Fall", 17, MUTED)
line(1055, 25, 1055, 51, COLORS["pocket"], 2, "4 4")
data, samples = read(), table("support.csv")
for tick, left, stop, label in [(671, 86, 36, "Big 1   /   wave 9   /   original R70"),
                                (917, 655, 72, "Big 4   /   wave 1   /   shifted R55")]:
    panel(data, [v for v in samples if int(v["tick"]) == tick and v["arm"] == "S"], left, tick, stop, label)
text(42, 871, "Positive angles and lateral forces point into the turn. Dots mark saved samples. Rail angle uses the centre of its estimated range.", 16, MUTED)
(here / "support.svg").write_text("\n".join(svg + ["</g></svg>", ""]))
