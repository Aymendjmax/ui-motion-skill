import { lerp, range, cubicInOut } from './curves.js';
/** log-space zoom toward `target`; returns a function that applies the camera */
export function zoomTo(f, start, frames, zoom, target, center) {
  const z = Math.exp(lerp(0, Math.log(zoom), range(f, start, start + frames, cubicInOut)));
  const p = zoom === 1 ? 0 : (1 - 1 / z) / (1 - 1 / zoom);        // straight focus path
  const fx = lerp(center.x, target.x, p), fy = lerp(center.y, target.y, p);
  return ctx => { ctx.translate(center.x, center.y); ctx.scale(z, z); ctx.translate(-fx, -fy); };
}
