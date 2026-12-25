#!/usr/bin/env python3
"""Composite a transparent engine page over the user's footage, frame for frame, keeping the original audio."""
import argparse, base64, io, json, pathlib, subprocess
from fractions import Fraction
from PIL import Image
from playwright.sync_api import sync_playwright
p = argparse.ArgumentParser(description=__doc__)
p.add_argument("footage"); p.add_argument("page"); p.add_argument("--out", default="edited.mp4")
p.add_argument("--protect", action="append", default=[], help="x,y,w,h that graphics must not cover (face)")
p.add_argument("--still", type=float, help="write one composited PNG at this second")
a = p.parse_args()
info = json.loads(subprocess.check_output(["ffprobe","-v","error","-select_streams","v:0","-show_streams","-show_format","-of","json",a.footage]))
s = info["streams"][0]; W, H = s["width"], s["height"]
rot = next((d.get("rotation", 0) for d in s.get("side_data_list", []) if "rotation" in d), 0)
if abs(int(rot)) % 180 == 90: W, H = H, W                      # ffmpeg auto-rotates on decode
rate = s["avg_frame_rate"] if s["avg_frame_rate"] != "0/0" else s["r_frame_rate"]
fps = float(Fraction(rate)); duration = float(info["format"]["duration"])
zones = [tuple(map(int, z.split(","))) for z in a.protect]; hits = {}
with sync_playwright() as pw:
    b = pw.chromium.launch(); g = b.new_page(); errors = []
    g.on("pageerror", lambda e: errors.append(str(e)))
    g.add_init_script(f"window.FOOTAGE={json.dumps(dict(width=W, height=H, fps=fps, duration=duration))}")
    g.goto(pathlib.Path(a.page).resolve().as_uri()); g.wait_for_function("window.render && window.TOTAL")
    g.evaluate("window.ready")
    if errors: raise SystemExit(errors[0])
    def frame(f):
        png = base64.b64decode(g.evaluate("f=>{window.render(f);return document.getElementById('c').toDataURL()}", f).split(",")[1])
        if zones:
            alpha = Image.open(io.BytesIO(png)).getchannel("A")
            for x, y, w, h in zones:
                if alpha.crop((x, y, x + w, y + h)).getextrema()[1] > 40: hits.setdefault((x, y, w, h), []).append(f)
        return png
    base = f"[0:v]fps={rate},format=rgba[v];[v][1:v]overlay=0:0:format=auto:eof_action=pass"
    if a.still is not None:
        png = frame(round(a.still * fps))
        subprocess.run(["ffmpeg","-v","error","-y","-ss",str(a.still),"-i",a.footage,"-f","image2pipe","-i","-","-filter_complex","[0:v][1:v]overlay","-frames:v","1",a.out], input=png, check=True)
    else:
        enc = subprocess.Popen(["ffmpeg","-v","error","-y","-i",a.footage,"-f","image2pipe","-framerate",rate,"-i","-",
            "-filter_complex", base + ",pad=ceil(iw/2)*2:ceil(ih/2)*2,format=yuv420p[o]","-map","[o]","-map","0:a?",
            "-c:v","libx264","-crf","18","-c:a","aac","-b:a","192k",a.out], stdin=subprocess.PIPE)
        for f in range(round(duration * fps)): enc.stdin.write(frame(f))
        enc.stdin.close()
        if enc.wait(): raise SystemExit("ffmpeg failed")
    b.close()
for z, fr in hits.items(): print(f"WARNING protected zone {z} covered in {len(fr)} frames, first at {fr[0] / fps:.2f}s")
print(a.out)
