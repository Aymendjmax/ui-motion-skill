#!/usr/bin/env python3
"""Automatic checks. Page: text outside the safe area, too small, low contrast. Video: freezes, one-frame flashes, blank frames.
Warnings are evidence to inspect, not proof; a clean run does not mean the video is good."""
import argparse, pathlib, subprocess
p = argparse.ArgumentParser(description=__doc__)
p.add_argument("--page"); p.add_argument("--video"); p.add_argument("--size"); p.add_argument("--step", type=float, default=.25)
a = p.parse_args(); problems = []
HOOK = """(()=>{window.TEXTS=[];const P=CanvasRenderingContext2D.prototype,orig=P.fillText;
P.fillText=function(s,x,y,...r){const c=this.canvas,m=this.getTransform(),t=this.measureText(s);
 if(this.globalAlpha>.9&&this.filter==='none'&&typeof this.fillStyle==='string'&&String(s).trim()){
  const pts=[[x-t.actualBoundingBoxLeft,y-t.actualBoundingBoxAscent],[x+t.actualBoundingBoxRight,y-t.actualBoundingBoxAscent],[x-t.actualBoundingBoxLeft,y+t.actualBoundingBoxDescent],[x+t.actualBoundingBoxRight,y+t.actualBoundingBoxDescent]].map(q=>m.transformPoint({x:q[0],y:q[1]}));
  const xs=pts.map(q=>q.x),ys=pts.map(q=>q.y);
  window.TEXTS.push({s:String(s),color:this.fillStyle,size:parseFloat(this.font.match(/([\\d.]+)px/)[1])*Math.hypot(m.c,m.d),box:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)],W:c.width,H:c.height});}
 return orig.call(this,s,x,y,...r)}})()"""
CHECK = """f=>{window.TEXTS=[];window.render(f);const c=document.getElementById('c'),W=c.width,H=c.height,out=[];
const d=c.getContext('2d'),lum=v=>{const l=v.map(n=>{n/=255;return n<=.03928?n/12.92:((n+.055)/1.055)**2.4});return .2126*l[0]+.7152*l[1]+.0722*l[2]};
const tall=H/W>1.5,m=tall?[.12,.08,.2,.06]:[.04,.04,.04,.04];
for(const t of window.TEXTS){if(t.W!==W||t.H!==H)continue;const[x0,y0,x1,y1]=t.box;
 if(x0<W*m[3]||x1>W*(1-m[1])||y0<H*m[0]||y1>H*(1-m[2]))out.push(['outside safe area',t.s]);
 if(t.size<Math.min(W,H)*.028)out.push(['text too small',t.s]);
 if(t.color[0]==='#'&&x1>x0&&y1>y0&&x0>=0&&y0>=0&&x1<=W&&y1<=H){
  const px=d.getImageData(x0,y0,Math.max(1,x1-x0),Math.max(1,y1-y0)).data,all=[];for(let i=0;i<px.length;i+=16)if(px[i+3]>250)all.push(lum([px[i],px[i+1],px[i+2]]));
  if(all.length>20){all.sort((a,b)=>a-b);const bg=all[all.length>>1],fg=lum([1,3,5].map(i=>parseInt(t.color.slice(i,i+2),16))),ratio=(Math.max(bg,fg)+.05)/(Math.min(bg,fg)+.05);
   if(ratio<3)out.push(['low contrast '+ratio.toFixed(1),t.s]);}}}
return out}"""
if a.page:
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b = pw.chromium.launch(); g = b.new_page(); errors = []; g.on("pageerror", lambda e: errors.append(str(e)))
        g.add_init_script(HOOK)
        if a.size: g.add_init_script("window.FORMAT={width:%s,height:%s}" % tuple(a.size.split("x")))
        g.goto(pathlib.Path(a.page).resolve().as_uri()); g.wait_for_function("window.render && window.TOTAL"); g.evaluate("window.ready")
        fps, total = g.evaluate("[window.FPS, window.TOTAL]"); seen = {}
        for f in range(0, total, max(1, round(fps * a.step))):
            for kind, text in g.evaluate(CHECK, f): seen.setdefault((kind, text), []).append(f / fps)
        for (kind, text), ts in seen.items():
            if len(ts) >= 2: problems.append(f"{kind}: '{text}' at {ts[0]:.2f}-{ts[-1]:.2f}s")
        problems += [f"page error: {e}" for e in errors[:3]]; b.close()
if a.video:
    W, H = 160, 90
    raw = subprocess.check_output(["ffmpeg","-v","error","-i",a.video,"-vf",f"fps=30,scale={W}:{H},format=gray","-f","rawvideo","-"])
    fr = [raw[i:i + W * H] for i in range(0, len(raw) - W * H + 1, W * H)]
    diff = lambda x, y: sum(abs(i - j) for i, j in zip(x, y)) / (W * H)
    d = [0] + [diff(fr[i - 1], fr[i]) for i in range(1, len(fr))]
    start = None
    for i, v in enumerate(d[1:] + [99], 1):
        if v < .05: start = start or i
        else:
            if start and i - start > 45 and i < len(fr): problems.append(f"freeze {start / 30:.2f}-{i / 30:.2f}s")
            start = None
    for i in range(1, len(fr) - 1):
        if d[i] > 15 and d[i + 1] > 15 and diff(fr[i - 1], fr[i + 1]) < 3: problems.append(f"one-frame flash at {i / 30:.2f}s")
        if max(fr[i]) - min(fr[i]) < 3 and i % 15 == 0: problems.append(f"blank frame at {i / 30:.2f}s")
if not (a.page or a.video): p.error("give --page and/or --video")
print("\n".join(problems) if problems else "no automatic warnings (still review by eye)")
