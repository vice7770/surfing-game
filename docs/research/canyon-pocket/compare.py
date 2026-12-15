"""Summarise the paired face and attached-board rows from report:stability."""
import json
import sys
from collections import defaultdict
from statistics import median


def measure(path):
    faces = defaultdict(list)
    last = {}
    drives = defaultdict(list)
    for line in open(path, encoding="utf-8"):
        row = json.loads(line)
        if row["kind"] == "f" and row["at"]:
            drives[row["wave"], row["script"]].append(row)
        if row["kind"] != "face":
            continue
        group = row["group"]
        # The original face.py requires a 1 m face at the foam and
        # motion of at least 0.2 m between readings no more than 0.35 s apart.
        if not row["profiles"][0]["off"]:
            continue
        prev = last.get(row["id"])
        last[row["id"]] = row
        if not prev or row["t"] - prev["t"] > 0.35:
            continue
        if (row["front"] - prev["front"]) * row["direction"] < 0.2:
            continue
        for p in row["profiles"]:
            if p["off"] and p["on"] and p["off"]["half"] is not None and p["on"]["half"] is not None:
                faces[group, p["d"]].append(p)
    print("Moving fronts, paired faces at least 1 m high. Slopes in degrees, radius in metres.")
    print("| Arm | Ahead (m) | Pairs | Half off | Half on | Min 25–80% on¹ | Max on | Radius¹ |")
    print("| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |")
    for (group, d), pairs in sorted(faces.items()):
        off = median(p["off"]["half"] for p in pairs)
        on = median(p["on"]["half"] for p in pairs)
        band = min(p["on"]["min"] for p in pairs)
        peak = max(p["on"]["max"] for p in pairs)
        bend = min((p["on"]["bend"] for p in pairs if p["on"]["bend"] is not None), default=float("nan"))
        print(f"| {group} | {d} | {len(pairs)} | {off:.1f} | {on:.1f} | {band:.1f} | {peak:.1f} | {bend:.2f} |")
    print("\n¹ Minimum across samples. Half-height angles are medians. Max is the largest reading.")
    for g in (1, 4):
        pairs = [p for (group, d), rows in faces.items() if group == g for p in rows]
        if pairs:
            print("Arm", g, "max absolute differences in cm for crest and trough",
                  *(round(100 * max(abs(p["on"][k] - p["off"][k]) for p in pairs), 2) for k in ("crest", "low")))
    print("\nEntry proxy requires 2–5 m ahead, 0–5 m shoreward of the crest and strength ≥0.68.")
    print("| Wave | Input | Last attached (s) | Speed at +1 s (km/h) | First entry (s) | Total inside (s) |")
    print("| --- | --- | ---: | ---: | ---: | ---: |")
    for (wave, script), frames in sorted(drives.items()):
        inside = [f for f in frames if (p := f.get("pocket")) and 2 <= p["ahead"] <= 5
                  and 0 <= f["z"] - p["crestZ"] <= 5 and p["strength"] >= 0.68]
        at = next((f for f in frames if f["tS"] >= 1), None)
        first = round(inside[0]["tS"], 2) if inside else "—"
        speed = round(3.6 * at["vG"], 1) if at else "—"
        print(f'| {wave} | {script} | {frames[-1]["tS"]:.2f} | {speed} | {first} | {len(inside)/60:.2f} |')


if __name__ == "__main__":
    measure(sys.argv[1])
