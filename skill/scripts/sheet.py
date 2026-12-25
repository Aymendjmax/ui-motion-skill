#!/usr/bin/env python3
"""Labelled contact sheet from any part of a video."""
import argparse, os, subprocess, io, json
from PIL import Image, ImageDraw
p = argparse.ArgumentParser(description=__doc__)
p.add_argument("video"); p.add_argument("--start", type=float, default=0); p.add_argument("--end", type=float)
g = p.add_mutually_exclusive_group(); g.add_argument("--step", type=float, help="seconds between frames"); g.add_argument("--frames", type=int, help="number of frames")
p.add_argument("--crop", help="x,y,w,h in source pixels"); p.add_argument("--cols", type=int, default=6)
p.add_argument("--width", type=int, default=270, help="thumbnail width"); p.add_argument("--max", type=int, default=72, help="frames per image")
p.add_argument("--out", default="sheet.png"); a = p.parse_args()
info = json.loads(subprocess.check_output(["ffprobe","-v","error","-select_streams","v:0","-show_entries","stream=r_frame_rate:format=duration","-of","json",a.video]))
n, d = map(int, info["streams"][0]["r_frame_rate"].split("/")); fps = n / d; dur = float(info["format"]["duration"])
end = min(a.end or dur, dur); span = end - a.start
step = a.step or span / (a.frames or 36)
times = [a.start + i * step for i in range(int(span / step - 1e-6) + 1)]
vf = (["crop={2}:{3}:{0}:{1}".format(*a.crop.split(","))] if a.crop else []) + [f"scale={a.width}:-2"]
thumbs = []
for t in times:
    raw = subprocess.check_output(["ffmpeg","-v","error","-ss",f"{t:.4f}","-i",a.video,"-frames:v","1","-vf",",".join(vf),"-f","image2pipe","-vcodec","png","-"])
    if raw: thumbs.append((t, Image.open(io.BytesIO(raw)).convert("RGB")))
os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
base, ext = os.path.splitext(a.out)
for page in range(0, len(thumbs), a.max):
    part = thumbs[page:page + a.max]; w, h = part[0][1].size
    sheet = Image.new("RGB", (a.cols * (w + 4), -(-len(part) // a.cols) * (h + 18)), "#222")
    draw = ImageDraw.Draw(sheet)
    for i, (t, im) in enumerate(part):
        x, y = i % a.cols * (w + 4), i // a.cols * (h + 18)
        sheet.paste(im, (x, y + 18)); draw.text((x + 3, y + 3), f"{t:.2f}s  f{round(t * fps)}", fill="#ffd54a")
    out = a.out if len(thumbs) <= a.max else f"{base}-{page // a.max + 1}{ext}"
    sheet.save(out); print(out)
