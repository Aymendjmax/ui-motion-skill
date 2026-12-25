#!/usr/bin/env python3
"""Annotated storyboard image: arrows / frames / numbers over a still, with a legend (Arabic-safe).
keys.json: [{"type":"enter|move|exit|text|note","text":"...","box":[x,y,w,h]} or {"...","arrow":[x1,y1,x2,y2],"curve":40}]"""
import argparse, base64, html, json, os
from PIL import Image
from playwright.sync_api import sync_playwright
p = argparse.ArgumentParser(description=__doc__); p.add_argument("image"); p.add_argument("keys"); p.add_argument("--out", default="board.png"); a = p.parse_args()
C = {"enter": "#1faa59", "move": "#2f80ed", "exit": "#e5484d", "text": "#e6a700", "note": "#9b59d0"}
W, H = Image.open(a.image).size; u = max(2, W / 320); svg = ""; legend = ""
for i, k in enumerate(json.load(open(a.keys, encoding="utf-8")), 1):
    c = C[k.get("type", "note")]
    if "box" in k:
        x, y, w, h = k["box"]; svg += f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{u*3}" fill="none" stroke="{c}" stroke-width="{u}" stroke-dasharray="{u*4} {u*2}"/>'; lx, ly = x, y
    else:
        x1, y1, x2, y2 = k["arrow"]; bend = k.get("curve", 0)
        svg += f'<path d="M{x1} {y1} Q{(x1+x2)/2} {(y1+y2)/2-bend} {x2} {y2}" fill="none" stroke="{c}" stroke-width="{u}" marker-end="url(#{c[1:]})"/>'; lx, ly = x1, y1
    svg += f'<circle cx="{lx}" cy="{ly}" r="{u*5}" fill="{c}"/><text x="{lx}" y="{ly}" fill="#fff" font-size="{u*6}" text-anchor="middle" dominant-baseline="central">{i}</text>'
    legend += f'<li><b style="background:{c}">{i}</b>{html.escape(k["text"])}</li>'
marks = "".join(f'<marker id="{c[1:]}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="{c}"/></marker>' for c in C.values())
src = base64.b64encode(open(a.image, "rb").read()).decode()
page = f'''<!doctype html><meta charset="utf-8"><style>body{{margin:0;width:{W}px;font:{max(14, W//55)}px/1.8 system-ui,sans-serif;background:#111;color:#eee}}svg{{display:block}}ul{{direction:rtl;list-style:none;padding:1em;margin:0}}b{{display:inline-block;width:1.6em;text-align:center;border-radius:50%;margin-inline-end:.6em;color:#fff}}</style>
<svg width="{W}" height="{H}"><defs>{marks}</defs><image href="data:image/png;base64,{src}" width="{W}" height="{H}"/>{svg}</svg><ul>{legend}</ul>'''
os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
with sync_playwright() as pw:
    b = pw.chromium.launch(); g = b.new_page(viewport={"width": W, "height": H}); g.set_content(page); g.screenshot(path=a.out, full_page=True); b.close()
print(a.out)
