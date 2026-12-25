#!/usr/bin/env python3
"""Export an HTML page exposing window.FPS, window.TOTAL, window.render(frame) and a <canvas id=c> to MP4, or one PNG."""
import argparse, base64, pathlib, subprocess
from playwright.sync_api import sync_playwright
p = argparse.ArgumentParser(description=__doc__); p.add_argument("page"); p.add_argument("--out", default="out.mp4")
p.add_argument("--audio"); p.add_argument("--size", help="WxH, e.g. 1080x1920 (engine pages)"); p.add_argument("--still", type=int, help="export only this frame as PNG"); a = p.parse_args()
def shot(g, f): return base64.b64decode(g.evaluate("f=>{window.render(f);return document.getElementById('c').toDataURL('image/png')}", f).split(",")[1])
with sync_playwright() as pw:
    b = pw.chromium.launch(); g = b.new_page()
    if a.size: g.add_init_script("window.FORMAT={width:%s,height:%s}" % tuple(a.size.split("x")))
    g.goto(pathlib.Path(a.page).resolve().as_uri()); g.wait_for_function("window.render && window.TOTAL")
    g.evaluate("document.fonts.ready.then(()=>window.ready)")
    if a.still is not None: open(a.out, "wb").write(shot(g, a.still))
    else:
        fps, total = g.evaluate("[window.FPS, window.TOTAL]")
        cmd = ["ffmpeg","-v","error","-y","-f","image2pipe","-framerate",str(fps),"-i","-"] + (["-i", a.audio] if a.audio else [])
        cmd += ["-c:v","libx264","-pix_fmt","yuv420p","-crf","18","-vf","pad=ceil(iw/2)*2:ceil(ih/2)*2"] + (["-c:a","aac","-shortest"] if a.audio else []) + [a.out]
        enc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        for f in range(total): enc.stdin.write(shot(g, f))
        enc.stdin.close()
        if enc.wait(): raise SystemExit("ffmpeg failed")
    b.close()
print(a.out)
