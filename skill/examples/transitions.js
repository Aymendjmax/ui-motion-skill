import { clamp, lerp, expoOut, cubicIn } from './curves.js';
/** Sharp slanted stripes; u 0..1 over ~28 frames. Swap the content under them while u < .15 */
export function stripes(ctx, u, color, { count = 3, slant = 90, dir = 1 } = {}) {
  const { width: W, height: H } = ctx.canvas, enter = expoOut(clamp(u / .15)), thin = expoOut(clamp((u - .1) / .9));
  const half = lerp(W / count * .42, 1, thin);
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const cx = (i + .5) * W / count - dir * W * (1 - enter) + dir * u * 40 + dir * (W + slant) * cubicIn(clamp((u - .7) / .3));   // leave the frame, never pop off
    ctx.beginPath();
    ctx.moveTo(cx + slant - half * 1.4, -10); ctx.lineTo(cx + slant + half * 1.4, -10);
    ctx.lineTo(cx + half, H / 2); ctx.lineTo(cx - slant + half * 1.4, H + 10);
    ctx.lineTo(cx - slant - half * 1.4, H + 10); ctx.lineTo(cx - half, H / 2);
    ctx.fill();
  }
}
/** outward burst: apply to each element position */
export function burst(x, y, u, cx, cy) {
  const b = cubicIn(clamp(u)), k = 1 + 2.6 * b;
  return { x: cx + (x - cx) * k, y: cy + (y - cy) * k, blur: 5 * b, alpha: 1 - b * b };
}
