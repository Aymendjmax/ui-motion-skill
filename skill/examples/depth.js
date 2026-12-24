export function layer(ctx, { x, y, scale = 1, blur = 0, alpha = 1, tilt = 0 }, draw) {
  if (alpha <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(scale, scale);
  ctx.globalAlpha *= alpha; if (blur > .3) ctx.filter = `blur(${blur}px)`;
  draw(ctx); ctx.restore();
}
/** breathing bottom glow; rgb like '40,120,255' */
export function glow(ctx, f, rgb, alpha = .26) {
  const { width: W, height: H } = ctx.canvas, x = W / 2 + 40 * Math.sin(f * .05);
  const g = ctx.createRadialGradient(x, H * 1.15, 10, x, H * 1.15, W * .55);
  g.addColorStop(0, `rgba(${rgb},${alpha})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
export function orbit(i, n, f, cx, cy, rx, ry) {
  const t = Math.min(1, f / 35), a = (22 + 220 * (1 - (1 - t) ** 4) + 42 * f / 79) * Math.PI / 180 + i / n * Math.PI * 2;
  return { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry };
}
