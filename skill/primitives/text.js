import { clamp, lerp, expoOut, quintOut, cubicOut } from './curves.js';
function paint(ctx, text, x, y, alpha, blur = 0, scale = 1) {
  if (alpha <= .01) return;
  ctx.save(); ctx.globalAlpha *= clamp(alpha); if (blur > .3) ctx.filter = `blur(${blur}px)`;
  ctx.translate(x, y); ctx.scale(scale, scale); ctx.fillText(text, 0, 0); ctx.restore();
}
/** p: in 0..1, out: exit 0..1 */
export const focusWord = (ctx, t, x, y, p, out = 0, blur = 10, drop = 6) =>
  paint(ctx, t, x, y + drop * (1 - p) - 4 * out, p ** .85 * (1 - out), blur * (1 - p) + 6 * out, 1 + .07 * out);
export const zoomWord = (ctx, t, x, y, u) => { const p = expoOut(clamp(u)); paint(ctx, t, x, y, clamp(u * 3), 14 * (1 - p), lerp(2.4, 1, p)); };
/** centred line that re-centres as words arrive; prog[i] in 0..1. ctx.textAlign must be 'center'. */
export function wordLine(ctx, words, cx, y, prog, rtl = false) {
  const gap = ctx.measureText(' ').width, w = words.map((s, i) => ctx.measureText(s).width * prog[i]);
  const total = w.reduce((a, b) => a + b, 0) + prog.slice(1).reduce((a, p, i) => a + gap * Math.min(p, prog[i]), 0);
  ctx.direction = rtl ? 'rtl' : 'ltr';
  let pos = 0;
  words.forEach((s, i) => {
    if (i) pos += gap * Math.min(prog[i], prog[i - 1]);
    focusWord(ctx, s, cx + (rtl ? -1 : 1) * (pos + w[i] / 2 - total / 2), y, cubicOut(prog[i]));
    pos += w[i];
  });
}
/** Latin scripts only. ctx.textAlign must be 'left'. */
export function typed(ctx, text, x, y, progress) {
  let cursor = 0;
  [...text].forEach((ch, i, all) => {
    const p = clamp(progress * all.length - i);
    paint(ctx, ch, x + cursor, y + 5 * (1 - p), p, 4 * (1 - p));
    cursor += ctx.measureText(ch).width;
  });
}
/** steps: array of swap start frames; list[0] is visible first */
export function roller(ctx, list, x, y, f, steps, line = 40) {
  const pos = steps.reduce((a, s) => a + quintOut(clamp((f - s) / 9)), 0);
  list.forEach((w, i) => { const d = i - pos; if (d <= .01) paint(ctx, w, x, y + d * line, 1 + d * .7); });
}
