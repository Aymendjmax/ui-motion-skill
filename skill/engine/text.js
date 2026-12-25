/* Word-timed text with wrapping, right-to-left and mixed-script support. Animates whole words (safe for Arabic).
   Motion.words(ctx, { words, times, t, x, y, maxWidth, lineHeight, rtl, enter })
   words: string[]; times: seconds each word appears; x,y: centre of the block; enter(ctx, p): optional style per word */
(() => {
  const RTL = /[\u0590-\u08FF\uFB1D-\uFEFC]/;
  function words(ctx, o) {
    const rtl = o.rtl ?? o.words.some(w => RTL.test(w)), size = parseFloat(ctx.font.match(/(\d+(\.\d+)?)px/)[1]);
    const gap = ctx.measureText(' ').width, max = o.maxWidth ?? ctx.canvas.width * .86, lh = o.lineHeight ?? size * 1.5;
    const lines = [[]]; let width = 0;
    o.words.forEach((text, i) => {
      const w = ctx.measureText(text).width;
      if (lines.at(-1).length && width + gap + w > max) { lines.push([]); width = 0; }
      width += (lines.at(-1).length ? gap : 0) + w; lines.at(-1).push({ text, w, i });
    });
    lines.forEach((line, n) => {
      let order = line;
      if (rtl) {                                   // visual left-to-right order; Latin runs keep their own order
        const runs = [];
        for (const item of line) {
          const ltr = !RTL.test(item.text), last = runs.at(-1);
          if (ltr && last?.ltr) last.items.push(item); else runs.push({ ltr, items: [item] });
        }
        order = runs.reverse().flatMap(r => r.items);
      }
      let x = o.x - (line.reduce((a, b) => a + b.w, 0) + gap * (line.length - 1)) / 2;
      const y = o.y + (n - (lines.length - 1) / 2) * lh;
      for (const item of order) {
        const u = Math.min(1, Math.max(0, (o.t - o.times[item.i]) / .25)), p = 1 - (1 - u) ** 3;
        if (u > 0) {
          ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = RTL.test(item.text) ? 'rtl' : 'ltr';
          ctx.translate(x + item.w / 2, y);
          if (o.enter) o.enter(ctx, p); else { ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * size * .25); }
          ctx.fillText(item.text, 0, 0); ctx.restore();
        }
        x += item.w + gap;
      }
    });
  }
  (window.Motion ||= {}).words = words;
})();
