import { clamp } from './curves.js';
/** draw(ctx, f) must paint a full opaque frame. speedPx(f) = largest movement in px per frame. */
export function motionBlur(ctx, draw, f, speedPx, shutter = .5, max = 16) {
  const k = clamp(Math.ceil(speedPx(f) * shutter / .8), 1, max);
  if (k === 1) return draw(ctx, f);
  const { width, height } = ctx.canvas;
  const make = () => Object.assign(document.createElement('canvas'), { width, height }).getContext('2d');
  const sub = make(), acc = make();
  for (let i = 0; i < k; i++) {
    draw(sub, f + (i / (k - 1) - .5) * shutter);
    acc.globalAlpha = 1 / (i + 1);      // running average
    acc.drawImage(sub.canvas, 0, 0);
  }
  ctx.drawImage(acc.canvas, 0, 0);
}
