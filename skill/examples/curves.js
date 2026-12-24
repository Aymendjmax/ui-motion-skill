export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const cubicOut = t => 1 - (1 - t) ** 3;
export const cubicIn = t => t ** 3;
export const cubicInOut = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
export const quartOut = t => 1 - (1 - t) ** 4;
export const quintOut = t => 1 - (1 - t) ** 5;
export const expoOut = t => t >= 1 ? 1 : 1 - 2 ** (-10 * t);
/** progress of frame f inside [a,b], eased */
export const range = (f, a, b, ease = t => t) => ease(clamp((f - a) / (b - a)));
export const spring = (u, decay = 3.6, freq = 9) => u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-decay * u) * Math.cos(freq * u);
/** anticipation -> snap -> settle */
export function squeezeSnap(u) {
  u = clamp(u);
  if (u < .3) return .2 * (u / .3) ** 2.2;
  if (u < .5) return .2 + .62 * cubicInOut((u - .3) / .2);
  return .82 + .18 * cubicOut((u - .5) / .5);
}
/** keys: [[frame, value], ...]; monotone cubic, no overshoot, no mid stops */
export function monoSpline(keys) {
  const n = keys.length, s = [], m = [];
  for (let i = 0; i < n - 1; i++) s[i] = (keys[i + 1][1] - keys[i][1]) / (keys[i + 1][0] - keys[i][0]);
  for (let i = 0; i < n; i++) m[i] = i === 0 ? s[0] : i === n - 1 ? s[n - 2] : s[i - 1] * s[i] <= 0 ? 0 : (s[i - 1] + s[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (!s[i]) { m[i] = m[i + 1] = 0; continue; }
    const h = Math.hypot(m[i] / s[i], m[i + 1] / s[i]);
    if (h > 3) { m[i] *= 3 / h; m[i + 1] *= 3 / h; }
  }
  return f => {
    if (f <= keys[0][0]) return keys[0][1];
    if (f >= keys[n - 1][0]) return keys[n - 1][1];
    let i = 0; while (f > keys[i + 1][0]) i++;
    const [x0, y0] = keys[i], [x1, y1] = keys[i + 1], h = x1 - x0, t = (f - x0) / h, t2 = t * t, t3 = t2 * t;
    return (2*t3 - 3*t2 + 1) * y0 + (t3 - 2*t2 + t) * h * m[i] + (3*t2 - 2*t3) * y1 + (t3 - t2) * h * m[i + 1];
  };
}
