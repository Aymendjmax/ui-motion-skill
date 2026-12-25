import { lerp, clamp } from './curves.js';
const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join()})`;
/** a,b: {x,y,w,h,r,color:[r,g,b]} (x,y = centre); content callbacks cross over at the middle */
export function morph(ctx, a, b, t, before, after) {
  const k = n => lerp(a[n], b[n], t), w = k('w'), h = k('h');
  ctx.save(); ctx.translate(k('x'), k('y'));
  ctx.fillStyle = mix(a.color, b.color, t);
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, k('r')); ctx.fill();
  if (before && t < .45) { ctx.globalAlpha = clamp(1 - t / .45); before(ctx); }
  if (after && t > .55) { ctx.globalAlpha = clamp((t - .55) / .45); after(ctx); }
  ctx.restore();
}
