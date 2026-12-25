#!/usr/bin/env python3
"""Motion analysis of a time range / region: energy curve, cuts, holds, moving box, motion trail."""
import argparse, json, os, subprocess
from PIL import Image, ImageChops, ImageDraw
p = argparse.ArgumentParser(description=__doc__)
p.add_argument("video"); p.add_argument("--start", type=float, default=0); p.add_argument("--end", type=float)
p.add_argument("--crop", help="x,y,w,h"); p.add_argument("--fps", type=float, default=30); p.add_argument("--width", type=int, default=480)
p.add_argument("--threshold", type=int, default=20); p.add_argument("--out", default="motion"); a = p.parse_args()
vf = (["crop={2}:{3}:{0}:{1}".format(*a.crop.split(","))] if a.crop else []) + [f"fps={a.fps}", f"scale={a.width}:-2"]
rng = ["-ss", str(a.start)] + (["-t", str(a.end - a.start)] if a.end else [])
os.makedirs(a.out, exist_ok=True)
tmp = os.path.join(a.out, "_f"); os.makedirs(tmp, exist_ok=True)
subprocess.run(["ffmpeg","-v","error","-y",*rng,"-i",a.video,"-vf",",".join(vf),f"{tmp}/%05d.png"], check=True)
files = sorted(os.listdir(tmp)); rows = []; prev = None; trail = None
for i, f in enumerate(files):
    im = Image.open(f"{tmp}/{f}").convert("RGB")
    if prev:
        diff = ImageChops.difference(im, prev).convert("L"); mask = diff.point(lambda v: 255 if v > a.threshold else 0)
        hist = diff.histogram(); energy = sum(k * c for k, c in enumerate(hist)) / (im.width * im.height)
        box = mask.getbbox()
        rows.append({"frame": i, "t": round(a.start + i / a.fps, 3), "energy": round(energy, 2), "box": box,
                     "center": [(box[0] + box[2]) // 2, (box[1] + box[3]) // 2] if box else None})
    trail = im if trail is None else (Image.blend(trail, im, 0.35) if i % 3 == 0 else trail)
    prev = im
if not rows: raise SystemExit("need at least 2 frames")
med = sorted(r["energy"] for r in rows)[len(rows) // 2]
big = [r for r in rows if r["energy"] > max(20, 6 * med)]
cuts = [r["t"] for i, r in enumerate(big) if i == 0 or r["frame"] - big[i - 1]["frame"] > 3]   # one entry per burst
holds, s = [], None
for r in rows + [{"energy": 99, "t": rows[-1]["t"]}]:
    if r["energy"] < 0.15: s = r["t"] if s is None else s
    else:
        if s is not None and r["t"] - s >= 0.3: holds.append([s, r["t"]])
        s = None
json.dump({"size": list(prev.size), "cuts": cuts, "holds": holds, "frames": rows}, open(f"{a.out}/motion.json", "w"))
g = Image.new("RGB", (900, 220), "#111"); d = ImageDraw.Draw(g); top = max(r["energy"] for r in rows) or 1
d.line([(i / max(1, len(rows) - 1) * 899, 200 - r["energy"] / top * 180) for i, r in enumerate(rows)], fill="#4fd1bf", width=2)
for k in range(11):
    d.text((min(860, k * 90), 205), f"{a.start + k / 10 * len(rows) / a.fps:.1f}s", fill="#aaa")
g.save(f"{a.out}/energy.png"); trail.save(f"{a.out}/trail.png")
for f in files: os.remove(f"{tmp}/{f}")
os.rmdir(tmp)
print(json.dumps({"cuts": cuts, "holds": holds, "out": a.out}))
