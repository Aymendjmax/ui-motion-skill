/* Minimal scene engine. Classic script (works from file://). No looks, no presets: you design every pixel.
   Motion.create({ width, height, fps, duration, scenes, layers, camera, blur, images, fonts, safe })
   scenes: [{ from, to?, draw(ctx, local, info) }]  (seconds; scenes may overlap, later ones draw on top)
   layers: [(ctx, frame, info) => {}] drawn above all scenes and the camera (captions, cursor)
   camera: (t, info) => ({ x, y, zoom, rotate })   x,y = point kept at the centre
   blur:   (t) => largest travel in px per frame (0 = none)
   Exposes window.FPS / TOTAL / render(frame) / ready for scripts/export.py and scripts/overlay.py */
(() => {
  const load = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('image: ' + src.slice(0, 60))); i.src = src; });
  function create(o) {
    const host = window.FOOTAGE || null;                 // injected by overlay.py
    const size = window.FORMAT || null;                  // injected by export.py / qa.py --size
    const W = host?.width ?? size?.width ?? o.width ?? 1920, H = host?.height ?? size?.height ?? o.height ?? 1080;
    const fps = host?.fps ?? o.fps ?? 30, duration = host?.duration ?? o.duration;
    const total = Math.round(duration * fps);
    const canvas = document.getElementById('c') || document.body.appendChild(Object.assign(document.createElement('canvas'), { id: 'c' }));
    canvas.width = W; canvas.height = H; canvas.style.width = '100%';
    const out = canvas.getContext('2d');
    const buffer = () => Object.assign(document.createElement('canvas'), { width: W, height: H }).getContext('2d');
    const sub = buffer(), acc = buffer(), images = {};
    const info = { W, H, fps, total, images, safe: o.safe || [], footage: !!host, unit: Math.min(W, H) / 100, portrait: H > W };
    // content area for text and key elements. 9:16 leaves room for app UI (approximate; check the target platform)
    const m = H / W > 1.5 ? [.12, .08, .20, .06] : [.05, .05, .05, .05];   // top right bottom left
    info.area = { x: W * m[3], y: H * m[0], w: W * (1 - m[1] - m[3]), h: H * (1 - m[0] - m[2]) };

    function paint(ctx, f) {
      const t = f / fps;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
      ctx.save();
      const cam = o.camera?.(t, info);
      if (cam) { ctx.translate(W / 2, H / 2); ctx.rotate(cam.rotate || 0); ctx.scale(cam.zoom || 1, cam.zoom || 1); ctx.translate(-(cam.x ?? W / 2), -(cam.y ?? H / 2)); }
      for (const s of o.scenes) if (t >= s.from && t < (s.to ?? duration)) { ctx.save(); s.draw(ctx, t - s.from, { ...info, t, frame: f }); ctx.restore(); }
      ctx.restore();
      for (const layer of o.layers || []) { ctx.save(); layer(ctx, f, { ...info, t }); ctx.restore(); }
    }
    function render(f) {
      const travel = o.blur?.(f / fps) || 0, k = Math.min(16, Math.max(1, Math.ceil(travel * .5 / .8)));
      if (k === 1) return paint(out, f);
      acc.clearRect(0, 0, W, H); acc.globalCompositeOperation = 'lighter'; acc.globalAlpha = 1 / k;   // true average, alpha-safe
      for (let i = 0; i < k; i++) { paint(sub, f + (i / (k - 1) - .5) * .5); acc.drawImage(sub.canvas, 0, 0); }
      out.clearRect(0, 0, W, H); out.drawImage(acc.canvas, 0, 0);
    }
    const ready = Promise.all([
      ...(o.fonts || []).map(spec => document.fonts.load(spec)),
      ...Object.entries(o.images || {}).map(async ([k, src]) => { images[k] = await load(src); }),
    ]).then(() => { render(0); if (!navigator.webdriver) player(); });

    function player() {                                  // preview controls for humans
      const bar = document.body.appendChild(document.createElement('div')); bar.dir = 'ltr';
      bar.innerHTML = '<button>▶</button> <input type="range" min="0" value="0" style="width:75%"> <span></span>';
      const [btn, range, label] = bar.children; range.max = total - 1;
      let f = 0, on = false, last;
      const show = () => { render(Math.floor(f)); range.value = f; label.textContent = (f / fps).toFixed(2) + 's'; };
      btn.onclick = () => { on = !on; btn.textContent = on ? '❚❚' : '▶'; };
      range.oninput = () => { f = +range.value; show(); };
      requestAnimationFrame(function loop(ms) { if (on) { f = (f + (ms - (last ?? ms)) / 1000 * fps) % total; show(); } last = ms; requestAnimationFrame(loop); });
    }
    Object.assign(window, { FPS: fps, TOTAL: total, render, ready });
    return { render, info };
  }
  (window.Motion ||= {}).create = create;
})();
